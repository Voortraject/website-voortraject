import { FormEvent, useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";

import { EmailHint } from "@/components/EmailHint";
import { useEmailControle } from "@/hooks/useEmailControle";
import { formulierFoutMelding } from "@/lib/formulierFout";
import type { SubsidieCheckInput } from "@/lib/subsidies";
import { useTurnstile } from "@/lib/turnstile";

import { leesContact, vulContactAan } from "./contactOpslag";
import { controleerPostvak, EMAIL_MAX, EMAIL_RE, isSysteemadres, wijzigEmailadres } from "./leadFormulier";

// "Je overzicht is ook gemaild naar …", met de mogelijkheid om een typefout te verbeteren.
//
// Geen controle ziet een typefout die toevallig het adres van iemand anders is. De bezoeker
// zelf wel, zodra hij zijn adres terugleest. Twee keer laten typen in het formulier kost
// aanvragen (besluit eigenaar, december 2026); dit kost niemand iets.
//
// Verbeteren werkt dezelfde lead bij en stuurt het overzicht opnieuw. De knop staat er alleen
// met een wijzigbewijs: dat geeft de function bij een nieuwe lead aan deze browser mee.

interface GemaildNaarProps {
  /** Het adres uit de poort. */
  adres: string;
  input: SubsidieCheckInput;
  overzichtUrl?: string;
  className?: string;
}

export const GemaildNaar = ({ adres, input, overzichtUrl, className = "" }: GemaildNaarProps) => {
  const [huidig, setHuidig] = useState(adres);
  const [gemaild, setGemaild] = useState(true);
  const [open, setOpen] = useState(false);
  const [nieuw, setNieuw] = useState(adres);
  const [fout, setFout] = useState<string | null>(null);
  const [bezig, setBezig] = useState(false);
  const controle = useEmailControle(
    nieuw,
    (waarde) => {
      setNieuw(waarde);
      setFout(null);
    },
    controleerPostvak,
  );
  const turnstile = useTurnstile(open);

  const contact = leesContact();
  const kanWijzigen = !!contact?.leadId && !!contact.wijzigbewijs;

  // Wie op "Pas het aan" klikt, wil typen.
  const { ref: veld } = controle;
  useEffect(() => {
    if (open) veld.current?.focus();
  }, [open, veld]);

  const verstuur = async (e: FormEvent) => {
    e.preventDefault();
    const bekend = leesContact();
    if (bezig || !bekend?.leadId || !bekend.wijzigbewijs) return;
    setFout(null);

    const schoon = nieuw.trim();
    if (!EMAIL_RE.test(schoon) || schoon.length > EMAIL_MAX) {
      setFout("Dit lijkt geen geldig e-mailadres.");
      return;
    }
    if (isSysteemadres(schoon)) {
      setFout("Gebruik een persoonlijk e-mailadres.");
      return;
    }
    if (schoon.toLowerCase() === huidig.toLowerCase()) {
      setFout("Dit is hetzelfde adres. Pas het aan of sluit dit veld.");
      return;
    }

    setBezig(true);
    if (!(await controle.magVersturen())) {
      setBezig(false);
      return;
    }
    try {
      const uitkomst = await wijzigEmailadres({
        leadId: bekend.leadId,
        wijzigbewijs: bekend.wijzigbewijs,
        oud: bekend.email,
        nieuw: schoon,
        input,
        overzichtUrl,
        turnstileToken: turnstile.token(),
      });
      // Een latere klik of vraag hoort bij dezelfde lead, en die heeft nu dit adres.
      vulContactAan({ email: schoon, wijzigbewijs: uitkomst.wijzigbewijs });
      setHuidig(schoon);
      setGemaild(uitkomst.mailed);
      setOpen(false);
    } catch (err) {
      console.error("E-mailadres aanpassen faalde", err);
      setFout(formulierFoutMelding(err, "Er ging iets mis. Probeer het zo nog eens."));
      // Een Turnstile-token is maar één keer bruikbaar.
      turnstile.reset();
    } finally {
      setBezig(false);
    }
  };

  const linkKnop =
    "-my-2 inline-block rounded-sm py-2 font-semibold text-primary underline decoration-primary/40 underline-offset-[3px] hover:decoration-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <div className={`mb-4 text-center text-[14px] text-[hsl(var(--rs-tekst-zacht))] ${className}`}>
      <p role="status">
        {/* In de zin zelf: als los blok staat het vinkje bij twee regels ver van de tekst. */}
        <Check
          size={15}
          strokeWidth={2.5}
          className="-mt-0.5 mr-2 inline text-[hsl(var(--subsidie))]"
          aria-hidden="true"
        />
        {gemaild ? "Je overzicht is ook gemaild naar " : "Je e-mailadres is aangepast naar "}
        <span className="break-words font-semibold text-foreground">{huidig}</span>
      </p>
      {kanWijzigen && !open && (
        <p className="mt-1">
          Klopt dit niet?{" "}
          <button
            type="button"
            className={linkKnop}
            onClick={() => {
              setNieuw(huidig);
              setFout(null);
              setOpen(true);
            }}
          >
            Pas het aan
          </button>
        </p>
      )}
      {open && (
        <form onSubmit={verstuur} noValidate className="mx-auto mt-3 max-w-md text-left">
          <label className="sr-only" htmlFor="sc-gemaild-email">
            Je juiste e-mailadres
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="sc-gemaild-email"
              ref={controle.ref}
              type="email"
              autoComplete="email"
              aria-required="true"
              aria-invalid={controle.ongeldig || !!fout}
              aria-describedby={controle.describedBy}
              className="instap-invoer min-h-[48px] w-full min-w-0 flex-1 px-4 text-[16px] font-medium"
              value={nieuw}
              maxLength={255}
              onChange={(e) => {
                setNieuw(e.target.value);
                setFout(null);
              }}
              onBlur={controle.controleer}
            />
            <button
              type="submit"
              disabled={bezig}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-5 text-[15px] font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70"
            >
              {bezig && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
              {bezig ? "Versturen…" : "Stuur opnieuw"}
            </button>
          </div>
          <EmailHint controle={controle} />
          {fout && (
            <p role="alert" className="mt-1.5 text-[13.5px] font-semibold text-destructive">
              {fout}
            </p>
          )}
          {/* Turnstile (onzichtbaar), net als in StapGegevens. */}
          <div ref={turnstile.ref} className="mt-2 empty:hidden" />
        </form>
      )}
    </div>
  );
};
