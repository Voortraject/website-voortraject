// Actie "adres_wijzigen" van subsidiecheck-mail: de bezoeker ziet op het resultaat naar welk
// adres zijn overzicht ging, en verbetert een typefout. Werkt de bestaande lead bij; er komt
// geen tweede lead.
//
// Een puur bestand naast de function, zodat vitest het rechtstreeks kan importeren
// (src/test/subsidiecheckAdresWijzigen.test.ts).
//
// Wie mag dit? Het lead-id alleen is geen bewijs: wie een adres invult dat vandaag al een
// overzicht kreeg, krijgt dat id gewoon terug (eerderOverzicht in index.ts). Daarom geeft de
// function bij een NIEUWE lead een wijzigbewijs mee: een handtekening over lead-id en adres.
// Alleen de browser die de lead aanmaakte, heeft hem. Na een wijziging hoort er een nieuw
// adres bij de lead, en dus een nieuw bewijs.

import { VENSTER_PER_ADRES_MS } from "./beveiliging.ts";

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

const hmacSleutel = (geheim: string, gebruik: "sign" | "verify") =>
  crypto.subtle.importKey("raw", new TextEncoder().encode(geheim), { name: "HMAC", hash: "SHA-256" }, false, [gebruik]);

// De vaste kop houdt deze handtekening apart van elk ander gebruik van hetzelfde geheim.
const bericht = (leadId: string, email: string) =>
  new TextEncoder().encode(`subsidiecheck-adres-wijzigen\n${leadId.toLowerCase()}\n${email.trim().toLowerCase()}`);

/** Het bewijs dat deze browser de lead heeft aangemaakt. */
export async function maakWijzigbewijs(geheim: string, leadId: string, email: string): Promise<string> {
  return hex(await crypto.subtle.sign("HMAC", await hmacSleutel(geheim, "sign"), bericht(leadId, email)));
}

export async function wijzigbewijsKlopt(
  geheim: string,
  leadId: string,
  email: string,
  bewijs: unknown,
): Promise<boolean> {
  if (typeof bewijs !== "string" || !/^[0-9a-f]{64}$/.test(bewijs)) return false;
  const bytes = Uint8Array.from(bewijs.match(/../g) ?? [], (b) => parseInt(b, 16));
  // crypto.subtle.verify vergelijkt in vaste tijd.
  return crypto.subtle.verify("HMAC", await hmacSleutel(geheim, "verify"), bytes, bericht(leadId, email));
}

/**
 * Sleutel waarmee Resend een tweede overzicht naar hetzelfde adres binnen 24 uur weigert.
 * Nodig naast eerderOverzicht: die kijkt naar het huidige adres van een lead, en dat kan de
 * bezoeker nu veranderen. Zonder deze sleutel was heen en weer wijzigen een weg om de limiet
 * heen. Gehasht, want de sleutel belandt in logs.
 */
export async function overzichtSleutel(email: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(email.trim().toLowerCase()));
  return `subsidieoverzicht/${hex(hash)}`;
}

/** Alleen het stukje client dat we gebruiken. PromiseLike: de builders van supabase-js zijn thenables. */
type Bijwerken = PromiseLike<{ data: Record<string, unknown>[] | null; error: unknown }> & {
  eq: (kolom: string, waarde: string) => Bijwerken;
  is: (kolom: string, waarde: null) => Bijwerken;
  gte: (kolom: string, waarde: string) => Bijwerken;
  select: (kolommen: string) => Bijwerken;
};
export type WijzigClient = {
  from: (tabel: string) => { update: (rij: Record<string, unknown>) => Bijwerken };
};

export type GewijzigdeLead = { voornaam: string | null; bouwjaar: number | null };

/**
 * Zet het nieuwe adres op de lead, en geeft terug wat de mail van de lead nodig heeft.
 *
 * Eén update met alle voorwaarden erin, zodat er niets tussen lezen en schrijven kan komen:
 * de lead is van de subsidietool, heeft nog het oude adres, is hooguit een dag oud en staat
 * nog open. Een gearchiveerde lead is vaak al een bewoner geworden; die heeft zijn eigen
 * mailadres en daar komt deze route niet aan. Geen rij → null.
 */
export async function wijzigLeadAdres(
  supabase: WijzigClient,
  args: { leadId: string; tenantId: string; oud: string; nieuw: string; nu?: number },
): Promise<GewijzigdeLead | null> {
  const sinds = new Date((args.nu ?? Date.now()) - VENSTER_PER_ADRES_MS).toISOString();
  const { data, error } = await supabase
    .from("leads_bewoners")
    .update({ email: args.nieuw })
    .eq("id", args.leadId)
    .eq("tenant_id", args.tenantId)
    .eq("formulier", "subsidietool")
    .eq("email", args.oud)
    .is("gearchiveerd_op", null)
    .gte("aangemaakt_op", sinds)
    .select("voornaam, bouwjaar");
  if (error) throw error;
  const rij = data?.[0];
  if (!rij) return null;
  return {
    voornaam: typeof rij.voornaam === "string" ? rij.voornaam : null,
    bouwjaar: typeof rij.bouwjaar === "number" ? rij.bouwjaar : null,
  };
}
