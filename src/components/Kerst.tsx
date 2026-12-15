import boomGroot from "@/assets/kerst/kerstboom.webp";
import boomKlein from "@/assets/kerst/kerstboom-klein.webp";
import muts from "@/assets/kerst/kerstmuts.webp";
import slinger from "@/assets/kerst/kerstslinger.webp";
import { isKerst } from "@/config/kerst";
import "@/styles/kerst.css";

// De kerstaankleding van de site. Puur versiering: onzichtbaar voor
// schermlezers, vangt geen klikken en neemt geen ruimte in, zodat de pagina
// eronder precies gelijk blijft als de kerst voorbij is (src/config/kerst.ts).

/**
 * Kerstmuts op de linkerbovenhoek van de ouder; die moet `relative` zijn en mag
 * niet afkappen. `logo` is de kleine maat voor de logopil in de header.
 */
export const Kerstmuts = ({ maat = "tegel" }: { maat?: "tegel" | "logo" }) =>
  isKerst() ? (
    <img
      src={muts}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={maat === "logo" ? "kerst-muts kerst-muts-logo" : "kerst-muts kerst-muts-tegel"}
    />
  ) : null;

/** Slinger langs de bovenrand van de pagina, achter de header. Scrollt mee weg. */
export const Kerstslinger = () =>
  isKerst() ? (
    <div className="kerst-slinger-plek" aria-hidden="true">
      <div className="kerst-slinger" style={{ backgroundImage: `url(${slinger})` }} />
    </div>
  ) : null;

/** De grote boom rechts in de hero van de homepagina (alleen op een breed scherm). */
export const KerstboomHero = () =>
  isKerst() ? (
    <img
      src={boomGroot}
      alt=""
      aria-hidden="true"
      draggable={false}
      // Op de telefoon staat hij op display: none; met lazy haalt de browser hem daar niet op.
      loading="lazy"
      className="kerst-boom-hero"
    />
  ) : null;

/**
 * Boompjes die op de bovenrand van de footer staan, links en rechts van de
 * subsidiecheck. `breed`: de inhoud neemt de hele kolom in (het resultaat), dan
 * staan ze er alleen als er naast die kolom echt plek is.
 */
export const Kerstboompjes = ({ breed = false }: { breed?: boolean }) =>
  isKerst() ? (
    <div className="kerst-boompjes" data-breed={breed} aria-hidden="true">
      <img src={boomKlein} alt="" draggable={false} loading="lazy" className="kerst-boompje kerst-boompje-links" />
      <img src={boomKlein} alt="" draggable={false} loading="lazy" className="kerst-boompje kerst-boompje-rechts" />
    </div>
  ) : null;
