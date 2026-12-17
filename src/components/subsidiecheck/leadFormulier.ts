import { SUPABASE_EXTERNAL_ANON_KEY, supabaseExternal } from "@/integrations/supabase/external-client";
import { MailFunctieFout } from "@/lib/formulierFout";
import { leesHerkomst } from "@/lib/herkomst";
import { normalizePostcode, type PdokAdres } from "@/lib/pdok";
import { TELEFOON_FOUT, validatePhoneNL } from "@/lib/telefoon";
import {
  ALLE_MAATREGELEN,
  MAATREGEL_LABELS,
  type Maatregel,
  type SubsidieCheckInput,
} from "@/lib/subsidies";

// Gedeelde logica voor de twee lead-formulieren van de subsidiecheck: de
// gegevens-poort (StapGegevens) en het "mail mij dit overzicht"-blok
// (MailOverzicht). Eén plek voor de validatie én voor de `leads_bewoners`-insert
// zodat de kolommen niet uiteenlopen (data-integriteit, CLAUDE.md-regel 2).

// Alle schrijfroutes naar het CRM lopen door dit bestand: de poort, het
// mailblok en het vraagblok. Daarom zit de testmodus-check hier en niet in de
// componenten. Eén plek, geen pad dat er per ongeluk langs kan.
import { isTestmodus } from "@/config/testmodus";
import type { ToestemmingVelden } from "./toestemming";

/** Logt wat er in testmodus níet is weggeschreven, zodat je het toch kunt nalezen. */
function meldTestmodus(wat: string, payload: unknown): void {
  console.info(`[subsidiecheck testmodus] ${wat}. Dit zou naar het CRM zijn gegaan:`, payload);
}

// Dezelfde regels als de edge function (supabase/functions/subsidiecheck-mail/
// beveiliging.ts), zodat een bezoeker de melding bij het veld ziet in plaats van
// een storing na het verzenden. src/test/subsidiecheckMailBeveiliging.test.ts
// bewaakt dat de kopieën gelijk blijven. Een `+` in het adres mag.
export const EMAIL_RE =
  /^(?!\.)(?!.*\.\.)[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}(?<!\.)@(?=.{1,253}$)(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;
export const EMAIL_MAX = 254;

/** Adressen van systemen, niet van mensen. Bewust níet info@ (info@achternaam.nl). */
export const SYSTEEMADRESSEN = ["abuse", "postmaster", "noreply", "no-reply", "mailer-daemon"] as const;

export function isSysteemadres(email: string): boolean {
  const lokaal = email.split("@")[0]?.split("+")[0]?.toLowerCase() ?? "";
  return (SYSTEEMADRESSEN as readonly string[]).includes(lokaal);
}

export { MIN_INVULTIJD_MS } from "@/lib/invultijd";

export const NAME_RE = /^[\p{L}\s'-]+$/u;

// De nummercheck woont in src/lib/telefoon.ts en wordt gedeeld met het
// contactformulier. Hier ook geëxporteerd zodat bestaande imports blijven werken.
export { validatePhoneNL };

// Bewust géén HTML-escaping op de invoer: wat we opslaan moet exact zijn wat de
// bezoeker typte. Escapen hoort bij het renderen (React doet dat zelf, en het
// CRM toont deze kolommen als platte tekst), niet bij het opslaan.

// Ruwe invoer uit de formuliervelden.
export interface ContactVelden {
  voornaam: string;
  tussenvoegsel: string;
  achternaam: string;
  email: string;
  telefoon: string;
}

// Getrimde, gevalideerde waarden (tussenvoegsel is "" als het leeg is).
export interface ContactSchoon {
  voornaam: string;
  tussenvoegsel: string;
  achternaam: string;
  email: string;
  telefoon: string;
}

export type ContactResultaat = { fout: string } | { waarden: ContactSchoon };

// Valideert de contactvelden en geeft óf de eerste foutmelding, óf de schone
// waarden terug. Pure functie (geen state/side effects) zodat beide formulieren
// exact dezelfde regels delen en dit los te testen is.
export function valideerContact(
  velden: ContactVelden,
  opties: {
    /** False op de vraag-route van het resultaat: daar is bellen niet het doel. */
    telefoonVerplicht?: boolean;
  } = {},
): ContactResultaat {
  const telefoonVerplicht = opties.telefoonVerplicht ?? true;
  const voornaam = velden.voornaam.trim();
  if (!voornaam) return { fout: "Vul je voornaam in." };
  if (voornaam.length > 100 || !NAME_RE.test(voornaam)) return { fout: "Je voornaam bevat ongeldige tekens." };

  const tussenvoegsel = velden.tussenvoegsel.trim();
  if (tussenvoegsel && (tussenvoegsel.length > 25 || !NAME_RE.test(tussenvoegsel)))
    return { fout: "Het tussenvoegsel bevat ongeldige tekens." };

  const achternaam = velden.achternaam.trim();
  if (!achternaam || achternaam.length < 2 || achternaam.length > 100 || !NAME_RE.test(achternaam))
    return { fout: "Vul je achternaam in." };

  const email = velden.email.trim();
  if (!EMAIL_RE.test(email) || email.length > EMAIL_MAX) return { fout: "Dit lijkt geen geldig e-mailadres." };
  if (isSysteemadres(email)) return { fout: "Gebruik een persoonlijk e-mailadres." };

  const telefoon = velden.telefoon.trim();
  if (!telefoon && telefoonVerplicht) return { fout: "Vul je telefoonnummer in." };
  // Een ingevuld nummer moet altijd kloppen, ook als het veld optioneel is: een
  // onbruikbaar nummer in het CRM is erger dan een leeg veld.
  if (telefoon && !validatePhoneNL(telefoon)) return { fout: TELEFOON_FOUT };

  return { waarden: { voornaam, tussenvoegsel, achternaam, email, telefoon } };
}

// De aangevinkte interesses als platte tekst voor `subsidiecheck_interesses`,
// bijvoorbeeld "Isolatie & glas, Warmtepomp, Thuisbatterij". Altijd in de
// volgorde waarin de chips op de site staan (ALLE_MAATREGELEN), niet in
// klikvolgorde, zodat het CRM leest zoals de bezoeker het zag. Rauwe tekst: de
// `&` blijft een gewone ampersand (escapen hoort bij het renderen).
export function bouwSubsidiecheckInteresses(maatregelen: Maatregel[]): string {
  return ALLE_MAATREGELEN.filter((m) => maatregelen.includes(m))
    .map((m) => MAATREGEL_LABELS[m])
    .join(", ");
}

// Schrijft de subsidiecheck-lead rechtstreeks in het CRM (`leads_bewoners`),
// exact dezelfde tabel/kolommen als het contactformulier — alleen `bron` en
// `formulier` verschillen. De kolom `naam` bewust niet meesturen: een BEFORE INSERT-trigger in
// het CRM stelt die zelf samen uit voornaam/tussenvoegsel/achternaam.
//
// `notities` blijft leeg (die kolom is voor het team zelf) en
// `gewenste_maatregelen` raken we niet aan; de aangevinkte onderwerpen gaan naar
// de eigen kolom `subsidiecheck_interesses`.
/**
 * Wat we uit publieke bronnen al weten over de woning en meesturen naar het CRM,
 * zodat het team het niet hoeft op te zoeken. Alleen kolommen die daar al bestaan.
 */
export interface LeadVerrijking {
  /** Energieklasse uit EP-Online, bijv. "C". Alleen als er echt een label is. */
  energielabel?: string;
  /** Bouwjaar uit de BAG. */
  bouwjaar?: number;
}

/** Laat de verrijkingsvelden weg als ze leeg zijn (geen lege kolommen schrijven). */
function verrijkingsVelden(verrijking?: LeadVerrijking): Record<string, string | number> {
  const velden: Record<string, string | number> = {};
  if (verrijking?.energielabel) velden.energielabel = verrijking.energielabel;
  if (typeof verrijking?.bouwjaar === "number") velden.bouwjaar = verrijking.bouwjaar;
  return velden;
}

// De toestemmingskolommen liften mee op dezelfde "extra"-bak als de verrijking,
// en dat is bewust: die bak heeft al een terugval waarbij de insert het zonder
// die velden opnieuw probeert, zodat een geweigerde kolom nooit een lead kost.
//
// Let op: sinds het toestemmingsbewijs niet meer óók in `notities` staat, is die
// terugval voor deze twee kolommen geen vangnet meer maar verlies. Hij hoort dus
// niet stil te gebeuren; de fout eronder wordt gelogd.
function toestemmingsVelden(toestemming?: ToestemmingVelden): Record<string, string> {
  return toestemming ? { ...toestemming } : {};
}

export async function schrijfSubsidiecheckLead(args: {
  waarden: ContactSchoon;
  input: SubsidieCheckInput;
  adres: Pick<PdokAdres, "straatnaam" | "woonplaatsnaam">;
  /** Vraag van de bezoeker, of de gekozen termijn. Gaat als platte tekst naar `notities`. */
  notitie?: string;
  verrijking?: LeadVerrijking;
  /** Bewijs van toestemming voor opvolging; zie toestemming.ts. */
  toestemming?: ToestemmingVelden;
}): Promise<void> {
  const { waarden, input, adres, notitie, verrijking, toestemming } = args;
  if (isTestmodus()) return void meldTestmodus("lead-insert overgeslagen", { waarden, input, notitie });
  const extra = { ...verrijkingsVelden(verrijking), ...toestemmingsVelden(toestemming) };
  const { error } = await supabaseExternal.from("leads_bewoners").insert({
    ...extra,
    tenant_id: "00000000-0000-0000-0000-000000000001",
    voornaam: waarden.voornaam,
    tussenvoegsel: waarden.tussenvoegsel || null,
    achternaam: waarden.achternaam,
    email: waarden.email,
    // Leeg nummer als NULL, niet als lege string: de vraag-route op het resultaat
    // vraagt het telefoonnummer niet verplicht.
    telefoon: waarden.telefoon || null,
    postcode: normalizePostcode(input.postcode),
    huisnummer: input.huisnummer,
    toevoeging: input.toevoeging?.trim() || null,
    straat: adres.straatnaam,
    stad: adres.woonplaatsnaam,
    // Normaal leeg (die kolom is voor het team zelf); alleen een vraag van de
    // bezoeker zelf zetten we erin, ongewijzigd zoals getypt.
    notities: notitie?.trim() || null,
    subsidiecheck_interesses: bouwSubsidiecheckInteresses(input.maatregelen),
    // Het bewonertype uit stap 1, in de codes van het `Bewonertype`-type (ook de
    // waarden achter `?type=` in de deel-link). CHECK op de kolom: alleen NULL of
    // 'woningeigenaar' | 'huurder' | 'vve' | 'verhuurder' — het type dwingt dat
    // hier al af, dus geen extra vertaling.
    subsidiecheck_type_bewoner: input.bewonertype,
    // Welk formulier de lead opleverde. n8n bepaalt hiermee de taaktitel én of de
    // bevestigingsmail uitgaat: wie alleen de subsidiecheck deed krijgt die niet,
    // want die heeft het overzicht al. CHECK op de kolom: alleen
    // 'contactformulier', 'subsidietool' of NULL.
    formulier: "subsidietool",
    // Eigen lead uit onze eigen tool, dus bron "Voortraject". Het CRM normaliseert
    // dit (trigger `normaliseer_lead_bron`) via de naam in `lead_bronnen` naar de
    // code `voortraject`; vóór deze wijziging viel "Subsidiecheck" terug op
    // `website`. Welk formulier de lead opleverde staat in `formulier` hierboven.
    bron: "Voortraject",
    // `status`, `prioriteit` en `toegewezen_aan` sturen we bewust NIET mee: de
    // kolom heeft DEFAULT 'nieuw', en het CRM zet die drie bij een anonieme
    // insert toch terug (trigger `publieke_lead_velden_vastzetten`).
  } as never);
  if (!error) return;

  // De verrijkingskolommen zijn een extraatje: als het CRM er een weigert (bijv.
  // een CHECK op `energielabel` die "A+++" niet kent), mag dat nooit de lead
  // kosten. Eén keer opnieuw, zonder die velden. De toestemmingskolommen zitten
  // in dezelfde bak, en die zijn géén extraatje: gaat dit pad aan, dan staat de
  // lead er wel maar het toestemmingsbewijs niet. Vandaar de fout hieronder.
  if (Object.keys(extra).length > 0) {
    console.error("Lead-insert faalde met verrijking, opnieuw zonder (toestemmingsbewijs gaat verloren)", error);
    return schrijfSubsidiecheckLead({ waarden, input, adres, notitie });
  }
  throw error;
}

// Productie: de edge function (VITE_SUBSIDIECHECK_MAIL_URL) schrijft de lead én
// stuurt de bezoeker het overzicht per mail (Resend). Is de var niet gezet, dan
// valt alles terug op een directe lead-insert: dan gaat er geen mail uit, maar de
// lead gaat niet verloren.
const MAIL_FUNCTIE_URL = import.meta.env.VITE_SUBSIDIECHECK_MAIL_URL as string | undefined;

/** True als de mailfunctie geconfigureerd is (dan wordt het overzicht ook gemaild). */
export const kanOverzichtMailen = !!MAIL_FUNCTIE_URL;

// Schrijft de lead én stuurt (in productie) het overzicht per mail. Via de edge
// function als VITE_SUBSIDIECHECK_MAIL_URL gezet is; anders een directe
// lead-insert zonder mail (de lead gaat nooit verloren). Gedeeld door de
// gegevens-poort (StapGegevens) en het mail-blok onderaan het resultaat
// (MailOverzicht), zodat het maar op één plek staat.
//
// Geeft het lead-id terug zodra de function dat meestuurt. Daarmee kan een vraag
// die de bezoeker later op het resultaat stelt bij dezelfde lead landen, in
// plaats van als tweede, dubbele lead in het CRM.
export async function verstuurSubsidiecheckLead(args: {
  waarden: ContactSchoon;
  input: SubsidieCheckInput;
  adres: Pick<PdokAdres, "straatnaam" | "woonplaatsnaam">;
  /**
   * De hulpvragen uit de poort als tekstregel ("Wil hulp met: …"). De function
   * gebruikt sinds oktober 2026 `hulpvragen`; deze regel gaat alleen nog mee voor
   * een oudere versie van de function, en voor de directe insert hierboven.
   */
  notitie?: string;
  /** Labels van de gekozen tegels, voor `subsidiecheck_hulpvragen`. */
  hulpvragen?: string[];
  verrijking?: LeadVerrijking;
  /** Bewijs van toestemming voor opvolging; zie toestemming.ts. */
  toestemming?: ToestemmingVelden;
  overzichtUrl?: string;
  honeypot?: string;
  /** Hoe lang het formulier open stond; de function negeert te snelle inzendingen. */
  duurMs?: number;
  /** Token van de onzichtbare Turnstile-controle, als die geladen is. */
  turnstileToken?: string;
  /** Hetzelfde id als `event_id` in de `subsidiecheck_lead`-push (deduplicatie bij Meta). */
  eventId?: string;
}): Promise<{ leadId?: string; wijzigbewijs?: string }> {
  const {
    waarden,
    input,
    adres,
    notitie,
    hulpvragen,
    verrijking,
    toestemming,
    overzichtUrl,
    honeypot,
    duurMs,
    turnstileToken,
    eventId,
  } = args;

  if (isTestmodus()) {
    meldTestmodus("lead + overzichtmail overgeslagen", { waarden, input, hulpvragen, notitie });
    return {};
  }

  if (!MAIL_FUNCTIE_URL) {
    // Terugval: alleen de lead, geen mail.
    await schrijfSubsidiecheckLead({ waarden, input, adres, notitie, verrijking, toestemming });
    return {};
  }

  const res = await fetch(MAIL_FUNCTIE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // Vereist door de Supabase function-gateway; anon-key is publiek.
      apikey: SUPABASE_EXTERNAL_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_EXTERNAL_ANON_KEY}`,
    },
    body: JSON.stringify({
      voornaam: waarden.voornaam,
      tussenvoegsel: waarden.tussenvoegsel || undefined,
      achternaam: waarden.achternaam,
      email: waarden.email,
      telefoon: waarden.telefoon,
      honeypot: honeypot ?? "",
      duurMs,
      turnstileToken,
      // Tijdens de overgang allebei: `hulpvragen` voor de huidige function, de
      // tekstregel voor een oudere die nog draait. Cloudflare zet de site live
      // bij de merge, de function wordt los uitgerold. De nieuwe function negeert
      // de regel zodra `hulpvragen` er is.
      hulpvragen,
      notitie,
      energielabel: verrijking?.energielabel,
      bouwjaar: verrijking?.bouwjaar,
      // Toestemming voor opvolging. De function schrijft dit naar de eigen
      // kolommen. Dat is sinds 2026-08-10 de enige vastlegging: de leesbare regel
      // in `notitie` is eruit, omdat op een echte lead is geverifieerd dat de
      // kolommen zich vullen. De function die dat kan, staat sinds 2026-08-09
      // uitgerold; een oudere versie zou deze twee velden negeren.
      toestemmingOp: toestemming?.toestemming_op,
      toestemmingTekst: toestemming?.toestemming_tekst,
      input: {
        postcode: normalizePostcode(input.postcode),
        huisnummer: input.huisnummer,
        toevoeging: input.toevoeging?.trim() || undefined,
        bewonertype: input.bewonertype,
        maatregelen: input.maatregelen,
      },
      adres: { straatnaam: adres.straatnaam, woonplaatsnaam: adres.woonplaatsnaam },
      overzichtUrl,
      // Waar de bezoeker vandaan kwam (utm-tags, fbclid; zie src/lib/herkomst.ts)
      // en het id van het lead-event. De function schrijft ze naar eigen kolommen
      // op de lead en zet ze nooit in een mail.
      herkomst: leesHerkomst(),
      eventId,
      // Geen `regelingen` meer: de function haalt de lijst voor de mail sinds
      // oktober 2026 zelf op bij onze eigen bron en zet nooit tekst uit deze
      // request in de mail (zie supabase/functions/subsidiecheck-mail/overzichtMail.ts).
    }),
  });
  // Bewust géén terugval op de directe insert bij een fout: die insert is de
  // route die de volumerem in het CRM juist moet tegenhouden, dus terugvallen bij
  // een 429 zou de rem om zeep helpen. De fout draagt de status mee zodat het
  // formulier "te druk" van "storing" kan onderscheiden, en bij een 400 de
  // melding van de function ("Dit e-mailadres lijkt niet te bestaan").
  if (!res.ok) throw new MailFunctieFout(res.status, "subsidiecheck-mail", await leesMelding(res));

  // Het id is meegenomen sinds de function het teruggeeft; oudere versies (of een
  // gefaalde parse) leveren gewoon niets op en dan valt een later bericht terug
  // op een nieuwe lead. Nooit hierop laten struikelen: de lead staat al veilig.
  try {
    const data = (await res.json()) as { leadId?: unknown; wijzigbewijs?: unknown };
    return {
      ...(typeof data.leadId === "string" ? { leadId: data.leadId } : {}),
      ...(typeof data.wijzigbewijs === "string" ? { wijzigbewijs: data.wijzigbewijs } : {}),
    };
  } catch {
    return {};
  }
}

/**
 * Vraagt de function of het postvak bestaat (actie "mailcheck"). Voor useEmailControle.
 * Elke fout, en een oudere function die deze actie niet kent, is "onbekend".
 */
export async function controleerPostvak(email: string): Promise<"bestaat_niet" | "onbekend"> {
  if (isTestmodus() || !MAIL_FUNCTIE_URL) return "onbekend";
  const res = await fetch(MAIL_FUNCTIE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_EXTERNAL_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_EXTERNAL_ANON_KEY}`,
    },
    body: JSON.stringify({ actie: "mailcheck", email }),
  });
  if (!res.ok) return "onbekend";
  const data = (await res.json()) as { postvak?: unknown };
  return data.postvak === "bestaat_niet" ? "bestaat_niet" : "onbekend";
}

/**
 * Verbetert het e-mailadres van de lead uit deze sessie en stuurt het overzicht naar het
 * nieuwe adres (actie "adres_wijzigen"). Geen naam of telefoon mee: de function leest die
 * van de lead zelf. `mailed` is false als het adres wel is aangepast maar er geen mail uitging.
 */
export async function wijzigEmailadres(args: {
  leadId: string;
  wijzigbewijs: string;
  oud: string;
  nieuw: string;
  input: SubsidieCheckInput;
  overzichtUrl?: string;
  turnstileToken?: string;
}): Promise<{ mailed: boolean; wijzigbewijs?: string }> {
  const { leadId, wijzigbewijs, oud, nieuw, input, overzichtUrl, turnstileToken } = args;
  if (isTestmodus() || !MAIL_FUNCTIE_URL) {
    meldTestmodus("e-mailadres niet aangepast", { leadId, nieuw });
    return { mailed: false };
  }
  const res = await fetch(MAIL_FUNCTIE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_EXTERNAL_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_EXTERNAL_ANON_KEY}`,
    },
    body: JSON.stringify({
      actie: "adres_wijzigen",
      leadId,
      wijzigbewijs,
      email: oud,
      nieuwEmail: nieuw,
      turnstileToken,
      input: {
        postcode: normalizePostcode(input.postcode),
        huisnummer: input.huisnummer,
        toevoeging: input.toevoeging?.trim() || undefined,
        bewonertype: input.bewonertype,
        maatregelen: input.maatregelen,
      },
      overzichtUrl,
    }),
  });
  if (!res.ok) throw new MailFunctieFout(res.status, "subsidiecheck-mail (adres wijzigen)", await leesMelding(res));
  const data = (await res.json()) as { mailed?: unknown; wijzigbewijs?: unknown };
  return {
    mailed: data.mailed === true,
    wijzigbewijs: typeof data.wijzigbewijs === "string" ? data.wijzigbewijs : undefined,
  };
}

/** Maximale lengte van een vraag, gelijk aan het bericht op het contactformulier. */
export const MAX_BERICHT = 1000;

/** Valideert een vrije vraag. Geeft de foutmelding, of null als het goed is. */
export function valideerBericht(bericht: string): string | null {
  const tekst = bericht.trim();
  if (!tekst) return "Vul je vraag in.";
  if (tekst.length > MAX_BERICHT) return `Je vraag is te lang (maximaal ${MAX_BERICHT} tekens).`;
  return null;
}

/**
 * Wat de bezoeker na de poort doet. Bepaalt in de function waar het landt:
 *  - "uitzoeken": de oker knop → `uitzoeken_aangevraagd_op` op de lead;
 *  - "beginnen":  de keuze bij "Waar wil je mee beginnen?" → `gewenste_maatregelen`;
 *  - "vraag":     een getypte vraag → de communicatietab, plus een mail aan het team.
 * Alleen een vraag geeft een teammail: een klik is een kenmerk van de lead.
 */
export type BerichtSoort = "uitzoeken" | "beginnen" | "vraag";

// Stuurt wat de bezoeker na de poort doet naar de function (actie "bericht").
// Met een bekend `leadId` (de bezoeker kwam net door de gegevens-poort) komt het
// bij díe lead: geen tweede lead voor dezelfde persoon. Zonder id maakt de
// function een nieuwe lead — een dubbele lead is vervelend, een verloren
// aanvraag is erger.
//
// Zonder edge function valt het terug op een directe insert met de tekst in
// `notities`, zoals voorheen; die terugval kent de nieuwe kolommen niet.
export async function verstuurSubsidiecheckBericht(args: {
  waarden: ContactSchoon;
  /**
   * De tekst. Bij een vraag de vraag zelf; bij een klik de oude vaste tekst, die
   * tijdens de overgang meegaat zodat een oudere function hem nog begrijpt.
   */
  bericht: string;
  soort: BerichtSoort;
  /** Alleen bij soort "beginnen": de gekozen maatregel. */
  keuzes?: string[];
  /** De hulpvragen uit de poort, voor als de function hier een nieuwe lead van maakt. */
  hulpvragen?: string[];
  input: SubsidieCheckInput;
  adres: Pick<PdokAdres, "straatnaam" | "woonplaatsnaam">;
  leadId?: string;
  overzichtUrl?: string;
  honeypot?: string;
  /** Hoe lang het formulier open stond; de function negeert te snelle inzendingen. */
  duurMs?: number;
}): Promise<void> {
  const { waarden, bericht, soort, keuzes, hulpvragen, input, adres, leadId, overzichtUrl, honeypot, duurMs } = args;

  if (isTestmodus()) return meldTestmodus("bericht niet verstuurd", { waarden, input, soort, keuzes, bericht });

  if (!MAIL_FUNCTIE_URL) {
    await schrijfSubsidiecheckLead({ waarden, input, adres, notitie: bericht });
    return;
  }

  const res = await fetch(MAIL_FUNCTIE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_EXTERNAL_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_EXTERNAL_ANON_KEY}`,
    },
    body: JSON.stringify({
      actie: "bericht",
      leadId,
      soort,
      keuzes,
      hulpvragen,
      bericht,
      voornaam: waarden.voornaam,
      tussenvoegsel: waarden.tussenvoegsel || undefined,
      achternaam: waarden.achternaam,
      email: waarden.email,
      telefoon: waarden.telefoon || undefined,
      honeypot: honeypot ?? "",
      duurMs,
      input: {
        postcode: normalizePostcode(input.postcode),
        huisnummer: input.huisnummer,
        toevoeging: input.toevoeging?.trim() || undefined,
        bewonertype: input.bewonertype,
        maatregelen: input.maatregelen,
      },
      adres: { straatnaam: adres.straatnaam, woonplaatsnaam: adres.woonplaatsnaam },
      overzichtUrl,
      // Alleen gebruikt als de function hier een nieuwe lead van maakt.
      herkomst: leesHerkomst(),
    }),
  });
  if (!res.ok) throw new MailFunctieFout(res.status, "subsidiecheck-mail (bericht)", await leesMelding(res));
}

/** De melding uit een 400 van de function, of undefined. Alleen bij 400: dat zijn invoerfouten. */
async function leesMelding(res: Response): Promise<string | undefined> {
  if (res.status !== 400) return undefined;
  try {
    const data = (await res.json()) as { error?: unknown };
    return typeof data.error === "string" && data.error.length <= 200 ? data.error : undefined;
  } catch {
    return undefined;
  }
}
