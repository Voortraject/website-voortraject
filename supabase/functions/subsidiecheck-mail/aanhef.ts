// De aanhef van de overzichtsmail, als puur bestand naast de function zodat vitest het
// rechtstreeks kan importeren (src/test/subsidiecheckAanhef.test.ts).
//
// Besluit eigenaar 07-12-2026, voor alle mails aan bewoners: de voornaam, en nooit
// voorletters ("Hallo HJ"). Het formulier vraagt geen meneer of mevrouw, dus zonder
// echte voornaam is het gewoon "Hallo".
//
// `isBruikbareVoornaam` is een kopie van de regel in de CRM-repo
// (supabase/functions/_gedeeld/naam.ts): verander je hem daar, dan hier ook.

const KLINKER = /[aeiouy]/i;
/** Twee hoofdletters zijn voorletters (JE, HE), behalve deze korte namen als iemand ze in hoofdletters typt. */
const KORTE_NAMEN = new Set(["ab", "ad", "al", "an", "ap", "bo", "cy", "ed", "ib", "ko", "jo", "li", "lu", "mo", "ot", "ty", "wi"]);

function isVoorletterdeel(deelnaam: string): boolean {
  // Zonder accenten, zodat de ü in "Bü" als klinker telt.
  const t = deelnaam.normalize("NFD").replace(/\p{M}/gu, "");
  if (!/^\p{L}+$/u.test(t)) return false;
  if (t.length === 1) return true;
  if (/^[A-Z]{2}$/.test(t)) return !KORTE_NAMEN.has(t.toLowerCase());
  // Een naam kun je uitspreken (Jan, Tim), voorletters meestal niet (JFK, HJP).
  return /^[A-Za-z]{2,5}$/.test(t) && !KLINKER.test(t);
}

/** Is dit een voornaam waarmee je iemand kunt begroeten (dus niet leeg en niet alleen voorletters)? */
export function isBruikbareVoornaam(v: string | null | undefined): boolean {
  const delen = (v ?? "").trim().split(/[\s.-]+/).filter(Boolean);
  return delen.length > 0 && !delen.every(isVoorletterdeel);
}

const metHoofdletter = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * De aanhefregel zonder komma: "Hallo Jan" of "Hallo". `naam` is het ene naamveld van oude
 * gecachte bundels; die sturen geen voornaam.
 */
export function mailAanhef(n: { voornaam?: string | null; naam?: string | null }): string {
  const naam = (n.voornaam?.trim() || n.naam?.trim() || "").replace(/\s+/g, " ");
  // Het eerste woord telt: ook "HJ de Vries" begint met voorletters.
  return isBruikbareVoornaam(naam.split(/[\s.-]+/)[0]) ? `Hallo ${metHoofdletter(naam)}` : "Hallo";
}
