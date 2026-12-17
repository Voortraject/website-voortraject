// Actie "mailcheck" van subsidiecheck-mail: bestaat het postvak vóór de @?
//
// Een puur bestand naast de function, zodat vitest het rechtstreeks kan importeren
// (src/test/subsidiecheckPostvak.test.ts). Zelfde patroon als beveiliging.ts.
//
// Aanleiding (december 2026): de browser vangt sinds november typefouten ná de @, maar
// elk adres dat daarna nog bouncete had een bestaand domein (gmail.com, ziggo.nl) en een
// typefout ervóór. Dat kan alleen een dienst zien die het aan de mailserver vraagt.
// We gebruiken Verifalia, net als de function `email-check` in de CRM-repo, met hetzelfde
// account en dezelfde cachetabel `email_checks`: een adres kost zo maar één keer een credit.
//
// FAIL OPEN: alleen een zeker "nee" telt. Geen credits, een storing, een time-out of een
// domein dat alles aanneemt is "onbekend", en dan merkt de bezoeker niets. De aanroeper
// krijgt ook niet te zien dat een adres wél bestaat: alleen "bestaat_niet" of "onbekend".

/** Wat de browser te horen krijgt. */
export type PostvakOordeel = "bestaat_niet" | "onbekend";

/** Een rij voor `email_checks`. De waarden staan vast in een CHECK op die tabel (CRM-repo). */
export type CacheRij = {
  resultaat: "geldig" | "ongeldig" | "onbekend";
  reden: "postvak_bestaat_niet" | "catch_all" | "wegwerpadres" | null;
};

const VERIFALIA_URL = "https://api.verifalia.com/v2.7/email-validations";

/** Zo lang wacht Verifalia zelf op de mailserver. Korter dan in het CRM: hier vult een bezoeker een formulier in. */
export const VERIFALIA_WACHT_MS = 8_000;

/**
 * Hooguit zoveel nieuwe adressen per 24 uur, website en CRM samen (geteld in `email_checks`).
 * De drukste dag tot nu toe had 44 aanvragen; hierboven is het geen bezoek maar misbruik, en
 * dan mag niemand ons tegoed leegtrekken. Bewust niet via `rem_publieke_route`: die emmer
 * (30 per uur voor alle bezoekers samen) is van de leads zelf.
 */
export const MAX_NIEUW_PER_DAG = 100;

/** Alleen het stukje client dat we gebruiken. PromiseLike: de builders van supabase-js zijn thenables. */
export type PostvakClient = {
  from: (tabel: string) => {
    select: (
      kolommen: string,
      opties?: { count: "exact"; head: true },
    ) => {
      eq: (
        kolom: string,
        waarde: string,
      ) => { maybeSingle: () => PromiseLike<{ data: { resultaat?: unknown } | null; error: unknown }> };
      gte: (kolom: string, waarde: string) => PromiseLike<{ count: number | null; error: unknown }>;
    };
    upsert: (rij: Record<string, unknown>, opties: { onConflict: string }) => PromiseLike<{ error: unknown }>;
  };
};

/**
 * Vertaalt het antwoord van Verifalia naar een cacherij, of null als het geen definitief
 * oordeel is. Gelijk aan vertaalVerifalia in de CRM-function `email-check`.
 */
export function vertaalVerifalia(antwoord: unknown): CacheRij | null {
  const entries = (antwoord as { entries?: { data?: unknown[] } } | null)?.entries?.data;
  const entry = (entries?.[0] ?? {}) as { classification?: unknown; status?: unknown };
  if (entry.classification === "Deliverable") return { resultaat: "geldig", reden: null };
  if (entry.classification === "Undeliverable") return { resultaat: "ongeldig", reden: "postvak_bestaat_niet" };
  if (entry.classification === "Risky") {
    return { resultaat: "onbekend", reden: String(entry.status ?? "").includes("Disposable") ? "wegwerpadres" : "catch_all" };
  }
  return null;
}

async function vraagVerifalia(
  email: string,
  inlog: { gebruiker: string; wachtwoord: string },
  doeFetch: typeof fetch,
): Promise<CacheRij | null> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), VERIFALIA_WACHT_MS + 2_000);
  try {
    const res = await doeFetch(`${VERIFALIA_URL}?waitTime=${VERIFALIA_WACHT_MS}`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${btoa(`${inlog.gebruiker}:${inlog.wachtwoord}`)}`,
        "Content-Type": "application/json",
      },
      // "Standard" kost één credit; de hogere niveaus duren te lang voor een formulier.
      body: JSON.stringify({ entries: [{ inputData: email }], quality: "Standard" }),
      signal: stop.signal,
    });
    // 202: niet op tijd klaar. 402 en 429: geen credits meer of te veel verzoeken.
    if (!res.ok || res.status === 202) {
      console.warn(`Postvakcheck: Verifalia gaf HTTP ${res.status}, geen oordeel`);
      return null;
    }
    return vertaalVerifalia(await res.json());
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Bestaat dit postvak? `email` is al op vorm gecontroleerd. Gooit nooit: elke fout is
 * "onbekend" en staat in de log, zonder het adres zelf.
 */
export async function controleerPostvak(
  emailRuw: string,
  deps: {
    supabase: PostvakClient;
    inlog: { gebruiker?: string; wachtwoord?: string };
    doeFetch?: typeof fetch;
    nu?: () => number;
  },
): Promise<PostvakOordeel> {
  const email = emailRuw.trim().toLowerCase();
  const { supabase, inlog } = deps;
  const doeFetch: typeof fetch = deps.doeFetch ?? ((invoer, opties) => globalThis.fetch(invoer, opties));
  const nu = (deps.nu ?? Date.now)();

  try {
    const bekend = await supabase.from("email_checks").select("resultaat").eq("email", email).maybeSingle();
    if (bekend.error) throw bekend.error;
    if (bekend.data) return bekend.data.resultaat === "ongeldig" ? "bestaat_niet" : "onbekend";

    if (!inlog.gebruiker || !inlog.wachtwoord) {
      console.error("Postvakcheck staat uit: VERIFALIA_USERNAME of VERIFALIA_PASSWORD ontbreekt");
      return "onbekend";
    }

    const sinds = new Date(nu - 24 * 60 * 60 * 1000).toISOString();
    const geteld = await supabase
      .from("email_checks")
      .select("id", { count: "exact", head: true })
      .gte("gecontroleerd_op", sinds);
    if (geteld.error) throw geteld.error;
    if ((geteld.count ?? 0) >= MAX_NIEUW_PER_DAG) {
      console.warn("Postvakcheck: daglimiet bereikt, geen oordeel");
      return "onbekend";
    }

    const rij = await vraagVerifalia(email, { gebruiker: inlog.gebruiker, wachtwoord: inlog.wachtwoord }, doeFetch);
    if (!rij) return "onbekend";

    const { error } = await supabase.from("email_checks").upsert({ email, ...rij }, { onConflict: "email" });
    // Niet kunnen bewaren kost hooguit later nog een credit; het oordeel zelf blijft goed.
    if (error) console.error("Postvakcheck: oordeel niet bewaard", error);
    return rij.resultaat === "ongeldig" ? "bestaat_niet" : "onbekend";
  } catch (err) {
    console.error("Postvakcheck mislukt, geen oordeel", err);
    return "onbekend";
  }
}

/**
 * Rem per bezoeker, in het geheugen van deze isolate: hooguit `max` per venster. Alleen een
 * eerste drempel; de harde grens is MAX_NIEUW_PER_DAG, want die telt in de database.
 */
export function maakIpRem(max = 10, vensterMs = 10 * 60 * 1000, nu: () => number = Date.now): (ip: string) => boolean {
  const tellers = new Map<string, { n: number; tot: number }>();
  return (ip) => {
    const t = nu();
    const teller = tellers.get(ip);
    if (!teller || teller.tot <= t) {
      if (tellers.size >= 5_000) tellers.clear();
      tellers.set(ip, { n: 1, tot: t + vensterMs });
      return true;
    }
    teller.n += 1;
    return teller.n <= max;
  };
}
