import type { ReactNode } from "react";

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Seo } from "@/components/Seo";

// De algemene voorwaarden van Voortraject zelf (advies, woningopname, offerte en
// bemiddeling). De tekst is juridisch vastgesteld: niet herformuleren, alleen
// letterlijk overnemen. Op de offerte verwijzen we naar dit adres, dus het pad
// /algemene-voorwaarden mag niet veranderen.

const LINK = "font-semibold text-primary underline underline-offset-2 hover:text-accent-hover";

const Mail = () => (
  <a href="mailto:info@voortraject.nl" className={LINK}>
    info@voortraject.nl
  </a>
);

interface Artikel {
  titel: string;
  /** Genummerde onderdelen (1.1, 1.2, ...); zonder onderdelen staat er alleen `tekst`. */
  onderdelen?: ReactNode[];
  tekst?: ReactNode;
}

const artikelen: Artikel[] = [
  {
    titel: "1. Wie zijn wij en wanneer gelden deze voorwaarden",
    onderdelen: [
      <>
        Voortraject VOF, Viaductstraat 3-15, 9725 BG Groningen, KvK 42066892, <Mail />, 050 211 2689.
        <br />
        In deze voorwaarden noemen we Voortraject "wij" en de bewoner die ons om hulp vraagt "jij".
      </>,
      "Deze voorwaarden gelden voor alles wat wij voor je doen. Voor onze betaalde subsidiedienst gelden daarnaast de subsidiedienstvoorwaarden. Wijken die af van deze voorwaarden, dan gaan de subsidiedienstvoorwaarden voor.",
      "Voor het werk aan je woning gelden de algemene voorwaarden van de vakspecialist die het uitvoert.",
      "Afspraken die afwijken van deze voorwaarden gelden alleen als we ze schriftelijk of per mail met je maken.",
    ],
  },
  {
    titel: "2. Wat we voor je doen",
    onderdelen: [
      "We adviseren je over het verduurzamen van je bestaande woning: welke maatregelen zinvol zijn en welke subsidies of leningen er mogelijk voor zijn.",
      "We bekijken en meten je woning bij een woningopname en maken op basis daarvan een prijsindicatie of offerte.",
      "We brengen je in contact met een vakspecialist die het werk kan doen. Dit heet bemiddeling.",
      "We doen ons werk zo zorgvuldig als je van ons mag verwachten. We beloven geen bepaald resultaat.",
    ],
  },
  {
    titel: "3. Begin en einde",
    onderdelen: [
      "De afspraak met ons begint zodra je ons vraagt om advies, een woningopname, een prijsindicatie of een offerte.",
      "Hij eindigt als het werk van de vakspecialist is opgeleverd en de subsidie (als die er is) is afgehandeld.",
      "Zowel jij als wij kunnen de afspraak altijd eerder beëindigen, met een mail. Wij doen dat bijvoorbeeld als er geen geschikte vakspecialist is.",
    ],
  },
  {
    titel: "4. Wat het kost",
    onderdelen: [
      "Ons advies, de woningopname, de prijsindicatie, de offerte en de bemiddeling zijn gratis voor jou, tenzij we vooraf schriftelijk iets anders afspreken.",
      "De vakspecialist betaalt ons een vergoeding als je het werk via ons laat uitvoeren.",
    ],
  },
  {
    titel: "5. Prijsindicatie en offerte",
    onderdelen: [
      "Een prijsindicatie is een inschatting waar je nog niet aan vastzit. De vakspecialist meet daarna zelf in en maakt de definitieve offerte.",
      "Een offerte maken wij namens de vakspecialist. De prijzen, de uitvoering en de garantie zijn die van de vakspecialist. Als je de offerte tekent, sluit je de overeenkomst voor het werk met de vakspecialist, niet met ons. De vakspecialist beoordeelt voor de uitvoering zelf of het werk technisch kan.",
      "Bij de opname kijken we alleen naar wat zichtbaar en bereikbaar is. Wat we niet konden zien, zoals verborgen gebreken, vocht of de staat van de spouwmuur, kan de prijs of de uitvoering veranderen. Dat regel je met de vakspecialist.",
      "Gegevens uit openbare bronnen, zoals het energielabel, het kadaster of het bouwjaar, nemen we over zoals ze daar staan. We zijn niet verantwoordelijk als die gegevens niet kloppen.",
    ],
  },
  {
    titel: "6. Subsidies",
    onderdelen: [
      "We kunnen je wijzen op subsidies en leningen die we kennen. Regelingen veranderen vaak; ons overzicht is daarom nooit volledig. Je bent er zelf verantwoordelijk voor om na te gaan welke regelingen voor jou gelden.",
      "Of je een subsidie krijgt en hoeveel, beslist de subsidieverstrekker (zoals SNN of RVO), niet wij.",
      "Bedragen die we noemen (subsidie, besparing, terugverdientijd) zijn schattingen en geen garantie.",
      "Lever stukken die nodig zijn voor een subsidie op tijd aan. Verloopt een termijn doordat jij of de vakspecialist stukken te laat aanleverde, dan zijn we daarvoor niet aansprakelijk.",
    ],
  },
  {
    titel: "7. Aansprakelijkheid",
    onderdelen: [
      "Geef ons juiste en volledige informatie over je woning en je situatie. Voor schade doordat je ons onjuiste of onvolledige informatie gaf, zijn we niet aansprakelijk.",
      "Maken we een fout waardoor jij schade hebt, dan vergoeden we alleen de directe schade. Dat is de schade die rechtstreeks door onze fout ontstaat. Gevolgschade, zoals gemiste besparing, gemiste subsidie of gederfde inkomsten, vergoeden we niet.",
      "We zijn per afspraak aansprakelijk tot maximaal het bedrag dat onze verzekering in dat geval uitkeert, plus het eigen risico. Keert de verzekering niets uit, dan is het maximum € 2.500. In geen geval zijn we aansprakelijk voor meer dan € 500.000 per afspraak.",
      "We zijn niet aansprakelijk voor het werk van de vakspecialist, ook niet als hij zijn afspraken of garantie niet nakomt of failliet gaat. Ook voor besluiten van een subsidieverstrekker zijn we niet aansprakelijk.",
      "Deze beperkingen gelden ook voor onze medewerkers en voor iedereen die we voor ons werk inschakelen.",
      "Deze beperkingen gelden niet bij opzet of bewuste roekeloosheid van ons, niet bij letsel of overlijden, en niet als de wet ze verbiedt.",
    ],
  },
  {
    titel: "8. Schade melden",
    onderdelen: [
      "Meld schade zo snel mogelijk nadat je die ontdekte.",
      "Wil je ons aansprakelijk stellen, doe dat dan binnen 1 jaar nadat je de schade ontdekte of had kunnen ontdekken, en uiterlijk 5 jaar na het einde van de afspraak. Daarna vervalt je recht.",
    ],
  },
  {
    titel: "9. Privacy",
    tekst: (
      <>
        Hoe we met je gegevens omgaan, staat in onze{" "}
        <a href="/privacy" className={LINK}>
          privacyverklaring
        </a>{" "}
        op voortraject.nl.
      </>
    ),
  },
  {
    titel: "10. Klachten en recht",
    onderdelen: [
      <>
        Heb je een klacht, mail dan naar <Mail />.
      </>,
      "Op deze voorwaarden en alle afspraken met ons is Nederlands recht van toepassing. Een geschil leggen we voor aan de bevoegde rechter.",
    ],
  },
  {
    titel: "11. Slotbepalingen",
    onderdelen: [
      <>
        Deze voorwaarden gelden vanaf 1 december 2026 en staan op{" "}
        <a href="/algemene-voorwaarden" className={LINK}>
          voortraject.nl/algemene-voorwaarden
        </a>
        .
      </>,
      "We mogen ze aanpassen. Voor een lopende afspraak blijft de versie gelden die gold toen die afspraak begon.",
      "Is een regel uit deze voorwaarden ongeldig, dan blijven de andere regels gewoon gelden.",
    ],
  },
];

const AlgemeneVoorwaarden = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Seo
        title="Algemene voorwaarden | Voortraject"
        description="De algemene voorwaarden van Voortraject voor advies, woningopname, prijsindicatie, offerte en bemiddeling bij het verduurzamen van je woning."
        path="/algemene-voorwaarden"
      />
      <Header />
      <main className="flex-1">
        <section className="py-12 md:py-20">
          <div className="container-content max-w-3xl mx-auto">
            <h1 className="hs-h2 text-[24px] md:text-[40px]">
              Algemene voorwaarden Voortraject
            </h1>
            <p className="hs-tekst mt-2 mb-8 text-[15px] italic md:mb-10">
              Geldig vanaf 1 december 2026
            </p>

            {artikelen.map((artikel) => {
              const nummer = artikel.titel.split(".")[0];
              return (
                <div key={artikel.titel} className="mb-8 md:mb-10">
                  <h2 className="hs-h3 mb-3">
                    {artikel.titel}
                  </h2>
                  <div className="hs-tekst text-[15px] leading-[1.7] md:text-[16px]">
                    {artikel.onderdelen ? (
                      <ol className="space-y-3">
                        {artikel.onderdelen.map((onderdeel, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="shrink-0 min-w-[2.25rem] font-semibold text-primary tabular-nums">
                              {nummer}.{i + 1}
                            </span>
                            <span>{onderdeel}</span>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p>{artikel.tekst}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default AlgemeneVoorwaarden;
