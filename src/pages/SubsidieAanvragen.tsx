import {
  Building2,
  FileCheck,
  FolderCheck,
  Globe,
  ListChecks,
  Scale,
  Send,
  Star,
  Trees,
} from "lucide-react";
import type { ReactNode } from "react";

import { CtaButton } from "@/components/CtaButton";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Seo } from "@/components/Seo";
import {
  Accent,
  HeroLijst,
  Kop2,
  PijlLink,
  Rondje,
  Sectie,
  SlotCta,
  Stappen,
  SubsidieFaq,
  SubsidieHero,
  TussenCta,
  VinkRegel,
  WaaromTegels,
  type RondjeKleur,
  type Vraag,
} from "@/components/subsidies/SubsidiePagina";
import { CIJFER_GOOGLE } from "@/config/cijfers";
import { useGoogleReviews } from "@/hooks/useGoogleReviews";
import { AANMELDEN_URL, aanmeldUrl, type AanmeldRegeling } from "@/lib/aanmelden";

// De subsidiedienst: Voortraject doet de subsidieaanvraag van een bewoner, ook
// zonder dat het werk via ons loopt. Aanmelden gebeurt in het bewonersportaal op
// mijn.voortraject.nl (zie src/lib/aanmelden.ts).
//
// Geen bedragen of percentages op deze pagina (eigenaar 01-12-2026): met een
// prijs op de site denken mensen dat ze ook voor onze gratis hulp via de
// uitvoerders moeten betalen. De vergoeding ziet de bewoner pas op de eigen
// pagina, in de voorwaarden, voordat die akkoord geeft.
//
// Schrijfregels van de eigenaar voor de dienst: je-vorm, luchtig, geen bezwaar
// voorzeggen, en geen "gratis" of "kost" (hier betaal je wel iets). Eén
// uitzondering (eigenaar 25-11-2026): de uitleg "gratis via onze uitvoerders,
// anders tegen een vergoeding", die op alle subsidiepagina's gelijk luidt.

const LAATST_BIJGEWERKT = "december 2026";

const faqs: Vraag[] = [
  {
    q: "Voor welke subsidies doen jullie de aanvraag?",
    a: "Nij Begun (ook met terugwerkende kracht), VVG en ISDE. Nij Begun en VVG zijn voor Groningen en een deel van Drenthe, ISDE kan in heel Nederland.",
  },
  {
    q: "Moet het werk al klaar zijn?",
    a: "Nee. Bij Nij Begun vragen we aan voordat het werk begint. Bij ISDE en Nij Begun met terugwerkende kracht is het werk al gedaan.",
  },
  {
    q: "En als mijn aanvraag wordt afgewezen?",
    a: "Dan kijken we of bezwaar kans maakt en maken we het voor je. Levert het niets op, dan betaal je niets.",
  },
  {
    q: "Ik las dat ik jullie niets betaal. Hoe zit dat?",
    a: "Via onze uitvoerders is onze hulp gratis: dan betaalt de uitvoerder ons. Anders vragen we een vergoeding, bijvoorbeeld als het werk al klaar is.",
  },
];

const stappen = [
  { n: "01", t: "Start je aanvraag", d: "Vul je adres in en beantwoord een paar vragen." },
  { n: "02", t: "Geef akkoord", d: "Op je eigen pagina lees je de afspraken en geef je akkoord." },
  { n: "03", t: "Stuur je stukken", d: "Zet ze op je pagina en teken de machtiging." },
  { n: "04", t: "Wij dienen in", d: "Bij SNN of RVO. Op je pagina zie je hoe het ervoor staat." },
];

/**
 * Onze Google-score als derde punt in de hero: wie ons niet kent, geeft hier
 * zijn aanvraag uit handen, en dan is vertrouwen de grootste drempel. Live uit
 * de Google-sync, met dezelfde gemeten terugval als het cijferblok op de
 * homepage. Geen link: een uitgang naast de hoofdknop willen we niet.
 */
const GoogleScore = () => {
  const { stats } = useGoogleReviews();
  const score = (stats?.rating ?? CIJFER_GOOGLE.terugval).toLocaleString("nl-NL", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return (
    <>
      Klanten geven ons een <strong>{score}</strong> op Google
    </>
  );
};

/**
 * De oker knop naar het aanmelden, zonder regeling: die kiest de bewoner zelf.
 * "Start je aanvraag" en niet "Meld je aan" (eigenaar 02-12-2026): aanmelden
 * klinkt als een account of een inschrijving, niet als "regel mijn subsidie".
 */
const KNOP_TEKST = "Start je aanvraag";
const AanmeldKnop = () => <CtaButton href={AANMELDEN_URL}>{KNOP_TEKST}</CtaButton>;

/**
 * Een tegel per regeling, met een link die meteen die regeling kiest. Naast
 * elkaar delen de drie tegels hun rijen (subgrid): kop, vinkjes en link staan
 * in elke tegel op dezelfde hoogte, zonder los gat boven de link.
 */
const RegelingTegel = ({
  titel,
  Icon,
  kleur,
  vlak,
  regels,
  regeling,
  linkTekst,
}: {
  titel: string;
  Icon: typeof Globe;
  kleur: RondjeKleur;
  vlak: string;
  regels: ReactNode[];
  regeling: AanmeldRegeling;
  linkTekst: string;
}) => (
  <div className={`hs-tegel ${vlak} flex flex-col p-[18px] md:p-7 lg:row-span-3 lg:grid lg:grid-rows-subgrid`} data-veer>
    <div className="flex items-center justify-between gap-3">
      <h3 className="hs-h3">{titel}</h3>
      <Rondje Icon={Icon} kleur={kleur} />
    </div>
    <ul className="mt-3">
      {regels.map((r, i) => (
        <VinkRegel key={i}>{r}</VinkRegel>
      ))}
    </ul>
    <div className="pt-3">
      <PijlLink href={aanmeldUrl(regeling)}>{linkTekst}</PijlLink>
    </div>
  </div>
);

const SubsidieAanvragen = () => (
  <div className="min-h-screen bg-background text-foreground">
    <Seo
      title="Subsidie aanvragen? Wij regelen het voor je | Voortraject"
      description="Wij doen je subsidieaanvraag voor Nij Begun, VVG en ISDE bij SNN of RVO. We checken of het past, controleren je stukken en dienen in. Meld je online aan."
      path="/subsidies/aanvragen"
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }}
    />
    <Header ctaNaElement="subsidie-hero-knop" cta={{ href: AANMELDEN_URL, label: KNOP_TEKST }} />

    <main>
      {/* 1. HERO */}
      <SubsidieHero
        titel={
          <>
            Wij regelen je <Accent>subsidieaanvraag</Accent>
          </>
        }
        intro="Is het werk al klaar of heb je al een aannemer? Wij doen je aanvraag bij SNN of RVO. Jij stuurt je stukken, wij doen de rest."
        knop={<AanmeldKnop />}
        naast={
          <HeroLijst
            vlak="hs-blauw-zacht"
            kleur="ink"
            items={[
              { Icon: FileCheck, tekst: <><strong>Nij Begun, VVG en ISDE</strong>, bij SNN of RVO</> },
              { Icon: Scale, tekst: <><strong>Bezwaar</strong> zit erbij in</> },
              { Icon: Star, tekst: <GoogleScore /> },
            ]}
          />
        }
      />

      {/* 2. WAT WE DOEN */}
      <Sectie>
        <Kop2 lead="Wij nemen het papierwerk van je over, van de eerste check tot het besluit.">
          Wat we voor je <Accent>doen</Accent>
        </Kop2>
        <WaaromTegels
          redenen={[
            { Icon: ListChecks, t: "We checken of het past", d: "Past de regeling niet, dan stoppen we." },
            { Icon: FolderCheck, t: "We controleren je stukken", d: "Je ziet precies wat er nodig is. Wij kijken alles na." },
            { Icon: Send, t: "We dienen de aanvraag in", d: "Namens jou, met een machtiging. Vragen van SNN of RVO doen wij." },
            { Icon: Scale, t: "Bezwaar zit erbij in", d: "Afgewezen? Dan maken we bezwaar als dat kans maakt." },
          ]}
        />
      </Sectie>

      {/* 3. VOOR WIE: regionaal in de provinciekleur, ISDE landelijk in inktblauw */}
      <Sectie band>
        <Kop2 midden lead="Kies je subsidie. Twijfel je? Start gewoon je aanvraag, dan zoeken wij het uit.">
          Voor <Accent>wie</Accent> is het?
        </Kop2>
        {/* lg:gap-y-0: de tegels delen hun rijen (subgrid), en een rijafstand
            zou dan ook tussen kop, vinkjes en link in elke tegel vallen. */}
        <div className="mx-auto mt-7 grid max-w-6xl grid-cols-1 gap-3 md:mt-10 md:gap-5 lg:grid-cols-3 lg:gap-y-0">
          <RegelingTegel
            titel="Nij Begun"
            Icon={Building2}
            kleur="provincie"
            vlak="hs-tint-provincie"
            regels={[
              <>Woning in Groningen of <span className="whitespace-nowrap">Noord-Drenthe</span></>,
              "Je gaat isoleren, of deed dat tussen april 2023 en juni 2025",
            ]}
            regeling="nij-begun"
            linkTekst="Start je aanvraag voor Nij Begun"
          />
          <RegelingTegel
            titel="VVG"
            Icon={Trees}
            kleur="provincie"
            vlak="hs-tint-provincie"
            regels={["Woning in de provincie Groningen of een deel van Drenthe", "Wij zoeken uit welk bedrag bij je past"]}
            regeling="vvg"
            linkTekst="Start je aanvraag voor VVG"
          />
          <RegelingTegel
            titel="ISDE, in heel Nederland"
            Icon={Globe}
            kleur="ink"
            vlak="hs-blauw-zacht"
            regels={["Je bent eigenaar en woont er zelf", "Een bedrijf heeft het werk al gedaan, zoals een warmtepomp"]}
            regeling="isde"
            linkTekst="Start je aanvraag voor ISDE"
          />
        </div>
      </Sectie>

      {/* 4. ZO WERKT HET */}
      <Sectie>
        <Kop2 lead="Alles loopt via je eigen pagina op mijn.voortraject.nl.">
          Zo <Accent>werkt</Accent> het
        </Kop2>
        <Stappen stappen={stappen} />
        <TussenCta
          kop="Zullen we je aanvraag regelen?"
          tekst="Je zit nergens aan vast tot je akkoord geeft."
          knop={<AanmeldKnop />}
        />
      </Sectie>

      {/* 5. FAQ */}
      <SubsidieFaq faqs={faqs} band />
    </main>

    <Footer
      cta={
        <SlotCta
          laatstBijgewerkt={LAATST_BIJGEWERKT}
          kop="Laat je subsidieaanvraag aan ons over"
          tekst={
            <>
              Liever eerst even overleggen? Bel ons op{" "}
              <a href="tel:+31502112689" className="whitespace-nowrap font-semibold text-primary-foreground underline underline-offset-2 hover:text-accent">
                050 211 2689
              </a>
              .
            </>
          }
          knop={<AanmeldKnop />}
        />
      }
    />
  </div>
);

export default SubsidieAanvragen;
