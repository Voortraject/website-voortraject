import { Briefcase, Building2, Check, Home, KeyRound, type LucideIcon } from "lucide-react";

import { BEWONERTYPE_LABELS, type Bewonertype } from "@/lib/subsidies";

const TYPE_ICONS: Record<Bewonertype, LucideIcon> = {
  woningeigenaar: Home,
  huurder: KeyRound,
  vve: Building2,
  verhuurder: Briefcase,
};

// Volgorde in het raster (twee kolommen, rij voor rij): de lange labels links,
// zodat "Woningeigenaar" op een telefoon in de bredere linkerkolom op één regel past.
const TYPE_VOLGORDE: Bewonertype[] = ["woningeigenaar", "huurder", "verhuurder", "vve"];

interface BewonertypeKeuzeProps {
  waarde: Bewonertype;
  onKies: (type: Bewonertype) => void;
}

// Bewonertype als grote tapbare tegels (radiogroup). Controlled, zodat het
// zowel los als binnen de gecombineerde eerste stap gebruikt kan worden.
// Huisstijl van oktober 2026: witte tegels met schaduw, de gekozen tegel krijgt
// een blauw verloop en een vinkje dat inveert (.instap-keus in src/index.css).
// Alleen het label, zonder uitlegregel eronder (eigenaar 01-12-2026): de vier
// woorden spreken voor zich, en zo past stap 1 met de keuzes open in beeld.
export const BewonertypeKeuze = ({ waarde, onKies }: BewonertypeKeuzeProps) => (
  <div className="grid grid-cols-[1.4fr_1fr] gap-2.5 sm:grid-cols-2 sm:gap-3" role="radiogroup" aria-label="Type bewoner">
    {TYPE_VOLGORDE.map((type) => {
      const Icon = TYPE_ICONS[type];
      const actief = waarde === type;
      return (
        <button
          key={type}
          type="button"
          role="radio"
          aria-checked={actief}
          onClick={() => onKies(type)}
          className="instap-keus relative flex min-h-[56px] items-center gap-2 rounded-[18px] px-2.5 py-3 text-left text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:gap-3 sm:px-4"
        >
          <Icon size={20} strokeWidth={1.8} className="shrink-0 sm:h-[22px] sm:w-[22px]" aria-hidden="true" />
          <span className="text-[13.5px] font-bold leading-snug sm:pr-5 sm:text-[15.5px]">{BEWONERTYPE_LABELS[type]}</span>
          {/* Op een telefoon is de tegel te smal voor een vinkje naast het label;
              daar zegt het blauwe verloop met de rand genoeg. */}
          {actief && (
            <span
              className="instap-vinkje absolute right-2.5 top-1/2 -mt-[11px] hidden h-[22px] w-[22px] items-center justify-center rounded-full sm:flex"
              aria-hidden="true"
            >
              <Check size={13} strokeWidth={3} />
            </span>
          )}
        </button>
      );
    })}
  </div>
);
