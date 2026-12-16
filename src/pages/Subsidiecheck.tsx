import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";

import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Kerstboompjes, kerstSmal } from "@/components/Kerst";
import { Seo } from "@/components/Seo";
import { Binnenkort } from "@/components/subsidiecheck/Binnenkort";
import {
  adresUitIndexHtml,
  adresUitParams,
  adresUitState,
  bouwOverzichtUrl,
  type CheckAdres,
  checkParams,
  metAdres,
} from "@/components/subsidiecheck/checkStaat";
import { leesContact } from "@/components/subsidiecheck/contactOpslag";
import { LieverBellen } from "@/components/subsidiecheck/LieverBellen";
import { StapAdres } from "@/components/subsidiecheck/StapAdres";
import { StapGegevens } from "@/components/subsidiecheck/StapGegevens";
import { StapResultaat } from "@/components/subsidiecheck/StapResultaat";
import { Voortgang } from "@/components/subsidiecheck/Voortgang";
import { usePand3d } from "@/hooks/usePand3d";
import { usePandContour } from "@/hooks/usePandContour";
import { usePdokAdres } from "@/hooks/usePdokAdres";
import { useWoningInfo } from "@/hooks/useWoningInfo";
import { huisnummerGeldig, stadGeldig, straatGeldig, toevoegingGeldig } from "@/lib/adresVelden";
import { pushGtmEvent } from "@/lib/gtm";
import { normalizePostcode, type PdokAdres, POSTCODE_RE } from "@/lib/pdok";
import {
  ALLE_MAATREGELEN,
  type Bewonertype,
  type Maatregel,
  type SubsidieCheckInput,
} from "@/lib/subsidies";
import { SUBSIDIECHECK_LIVE } from "@/config/features";
import { isTestmodus, leesTestmodusUitUrl } from "@/config/testmodus";

const BEWONERTYPES: Bewonertype[] = ["woningeigenaar", "huurder", "vve", "verhuurder"];

// Buiten de component, want de funnel-meting hangt ervan af: een nieuwe array per
// render zou het stap-event bij élke render opnieuw laten vuren.
const STAPPEN = ["Jouw woning", "Je gegevens", "Resultaat"] as const;
const RESULTAAT_STAP = STAPPEN.length;

// Hoe lang het ingevulde formulier nog in beeld blijft terwijl het wegvaagt,
// voordat het resultaat de plek overneemt.
//
// Samen met MIN_OVERDRACHT_MS in StapGegevens (750ms klaarzetten) en de
// gefaseerde onthulling op het resultaat (0 / 120 / 260ms) is de hele overgang
// zo'n anderhalve seconde. Dat is bewust: bij 600ms las het als een
// schermwissel, hoe netjes de fade ook was.
const UITLOOP_MS = 340;

// De stap-state leeft in de history: de keuzes in de URL (?type=…&m=…, plus
// edit/sit), het adres in de state van de history-entry (zie checkStaat.ts). Zo
// werkt de back-button gewoon en houdt een herlaad je resultaat vast, terwijl
// postcode en huisnummer nooit in de URL staan die trackers meesturen. Geen
// m-parameter = alle maatregelen.
const SubsidiecheckLive = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  // Het adres. Drie bronnen, in deze volgorde:
  //  1. adresparameters die tóch in de URL staan (een navigatie binnen de app
  //     naar /subsidiecheck?pc=…): het nieuwst, dus leidend;
  //  2. de state van de huidige history-entry: de normale route;
  //  3. wat index.html bij binnenkomst uit de URL haalde (de link in de mail).
  // 1 en 3 zijn er alleen tot AdresUitUrl (in App.tsx) ze in de state heeft gezet,
  // in hetzelfde commit als deze render. Zo is de eerste render al goed en
  // springt de stap niet om (dat zou subsidiecheck_stap dubbel tellen).
  const adresStaat: CheckAdres | null =
    adresUitParams(searchParams) ?? adresUitState(location.state) ?? adresUitIndexHtml();

  // Testmodus (?test=1, nooit op het productiedomein): de hele flow werkt, maar
  // er gaat niets naar het CRM en er vertrekt geen mail. Eén keer uitlezen bij
  // binnenkomst; daarna staat de keuze in sessionStorage, want de stappen
  // herschrijven de queryparameters.
  const [testmodus] = useState(() => {
    leesTestmodusUitUrl();
    return isTestmodus();
  });

  const pc = adresStaat?.pc ?? "";
  const hn = adresStaat?.hn ?? "";
  const tv = adresStaat?.tv ?? "";
  const typeParam = searchParams.get("type");
  const mParam = searchParams.get("m");
  // edit=1: gebruiker wil het adres aanpassen — toon stap 1 mét voorgevulde
  // velden en behoud van situatie/maatregelen, i.p.v. een lege reset.
  const editParam = searchParams.get("edit") === "1";
  // sit=1: bezoeker wil alleen z'n situatie/interesses aanpassen — toon stap 1
  // met het adres als compacte bevestiging en de situatie-uitklap open.
  const sitParam = searchParams.get("sit") === "1";

  // Alles wat hier uit de URL of de history-state komt kan de bezoeker zelf verzinnen en belandt via
  // de lead-insert in het CRM. Vandaar dezelfde grenzen als op het
  // contactformulier: een onbruikbaar huisnummer of een absurde toevoeging maakt
  // de parameters ongeldig, en dan vraagt stap 1 het adres gewoon opnieuw.
  // Bewust niet stil afkappen: dan zou er een ander adres in de lead staan dan
  // de bezoeker denkt.
  const paramsGeldig =
    POSTCODE_RE.test(pc) && huisnummerGeldig(hn.trim()) && toevoegingGeldig(tv.trim());
  const bewonertype: Bewonertype | null = BEWONERTYPES.includes(typeParam as Bewonertype)
    ? (typeParam as Bewonertype)
    : null;
  const maatregelen: Maatregel[] = useMemo(() => {
    if (mParam === null) return [];
    return mParam.split(",").filter((m): m is Maatregel => ALLE_MAATREGELEN.includes(m as Maatregel));
  }, [mParam]);

  const adresQuery = usePdokAdres(paramsGeldig ? pc : "", paramsGeldig ? hn : "", tv);
  // Handmatig adres (str/pl, net als de rest van het adres in de history-state): gebruikt als PDOK het adres niet herkent
  // (bv. nieuwbouw). Geen coördinaten → geen luchtfoto/3D, maar het overzicht
  // werkt gewoon op basis van de postcode.
  //
  // Deze twee gaan als `straat` en `stad` de CRM-database in, dus ze krijgen
  // dezelfde grenzen als de invoervelden op het contactformulier. Valt een
  // waarde buiten de grens, dan telt het adres simpelweg niet als handmatig
  // ingevuld en valt de check terug op de PDOK-opzoeking (en anders op de nette
  // "adres niet gevonden"-route). Zo kan een geprepareerde deel-link er geen
  // willekeurige tekst meer doorheen duwen.
  const handmatigStraat = adresStaat?.str ?? "";
  const handmatigPlaats = adresStaat?.pl ?? "";
  const handmatig =
    paramsGeldig &&
    handmatigStraat.trim() !== "" &&
    handmatigPlaats.trim() !== "" &&
    straatGeldig(handmatigStraat.trim()) &&
    stadGeldig(handmatigPlaats.trim());
  const adres: PdokAdres | null = useMemo(
    () =>
      handmatig
        ? { straatnaam: handmatigStraat, woonplaatsnaam: handmatigPlaats, gemeentenaam: "", provincienaam: "" }
        : paramsGeldig
          ? (adresQuery.data ?? null)
          : null,
    [handmatig, handmatigStraat, handmatigPlaats, paramsGeldig, adresQuery.data],
  );
  const adresZoeken = paramsGeldig && !handmatig && adresQuery.isPending;
  const adresNietGevonden = paramsGeldig && !handmatig && !adresQuery.isPending && !adres;
  // Al bevestigd adres (geldig, gevonden, niet in wijzig-modus): op stap 1 tonen
  // we dat compact i.p.v. de invulvelden (bv. wie via de homepage binnenkomt).
  const bevestigdAdres = !editParam && paramsGeldig && !adresNietGevonden ? adres : null;

  // Prefetch: zodra het adres bekend is, alvast het pand, het 3D-model en het
  // energielabel ophalen. Deze hooks delen hun react-query-cache met
  // StapResultaat (zelfde sleutels), dus op het resultaat staat het woningpaneel
  // al klaar i.p.v. dat het laden dan pas begint.
  const prefetchPand = usePandContour(adres?.centroideRd);
  usePand3d(prefetchPand.data?.pandId); // subject-model (snel)
  usePand3d(prefetchPand.data?.pandId, adres?.centroideRd); // + buurpanden
  useWoningInfo(paramsGeldig ? pc : "", paramsGeldig ? hn : "", tv);

  // De gegevens-poort: tussen "Jouw woning" en het resultaat zit de stap "Je
  // gegevens". Bewust client-state en niet in de URL: een gedeelde of ververste
  // link vraagt zo opnieuw om gegevens (meer leads).
  //
  // Er zat hier een schakelaar (SUBSIDIECHECK_GEGEVENS_POORT) waarmee de poort
  // uit kon. Die is weg: de poort is geen experiment meer maar hoe de check
  // werkt, en zolang de schakelaar bestond kon één verkeerd gezette boolean het
  // hele overzicht weggeven. Er is nu geen stand van de code waarin dat kan.
  //
  // Wat de poort openzet is óók geen losse vlag meer. Dat was
  // `sc_poort_ontgrendeld = "1"`: één regel in de console van elke browser en je
  // was binnen. Nu is het het bewaarde contact zelf — naam en e-mailadres van wie
  // het formulier heeft ingevuld (zie contactOpslag). Wie dat wil nabootsen moet
  // die gegevens alsnog invullen, en dan is precies gebeurd wat de poort vraagt.
  const [ontgrendeld, setOntgrendeld] = useState(() => !!leesContact());
  // Alleen waar op de rendering direct ná het verzenden van de poort. Bij een
  // herlaad of een gedeelde link leest `ontgrendeld` uit sessionStorage en blijft
  // dit false, want dan is er geen aankomst om te vieren.
  const [netBinnen, setNetBinnen] = useState(false);
  // Het formulier is aan het weggaan, het resultaat staat er nog niet. Zonder
  // dit tussenmoment knipt het scherm: het formulier verdwijnt in één frame en
  // het overzicht staat er al terwijl het nog aan het invaden is. Een korte
  // uitloop maakt er een overdracht van in plaats van een schermwissel.
  const [afscheid, setAfscheid] = useState(false);
  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  // De poort gaat alleen hier open, en alleen nadat StapGegevens het contact heeft
  // weggeschreven. Blijft die opslag leeg (private mode, volle opslag), dan werkt
  // deze sessie gewoon door op de state hieronder; alleen een herlaad vraagt de
  // gegevens dan opnieuw. Dat is de goede kant om op te falen.
  const ontgrendel = () => {
    if (reducedMotion) {
      setOntgrendeld(true);
      setNetBinnen(true);
      return;
    }
    setAfscheid(true);
    // Iets korter dan de uitloop zelf, zodat het overzicht begint te verschijnen
    // terwijl het formulier de laatste procenten dekking verliest. Twee losse
    // bewegingen die elkaar niet raken lezen als haperen.
    window.setTimeout(() => {
      setOntgrendeld(true);
      setNetBinnen(true);
    }, UITLOOP_MS);
  };

  // Stap 1 = adres + interesses + evt. situatie invullen. Zodra 'type' gezet is
  // (bij verzenden) is stap 1 klaar; met de poort volgt dan stap 2 (gegevens),
  // anders meteen het resultaat. De situatie staat standaard op woningeigenaar,
  // dus er is geen aparte situatiestap.
  const stap1Actief = editParam || sitParam || !paramsGeldig || adresNietGevonden || !bewonertype;
  const stap = stap1Actief ? 1 : !ontgrendeld ? 2 : RESULTAAT_STAP;

  // Eén navigatie binnen de check: de keuzes in de URL, het adres in de state van
  // de nieuwe history-entry. utm-tags en fbclid in de URL blijven staan (zie
  // checkParams); het adres komt er nooit in.
  const naar = (adres: CheckAdres, keuzes: Record<string, string>) =>
    setSearchParams(checkParams(searchParams, keuzes), { state: metAdres(adres) });

  // Situatie en maatregelen zoals ze nu staan, voor "adres wijzigen".
  const huidigeKeuzes = (): Record<string, string> => {
    const keuzes: Record<string, string> = {};
    if (typeParam) keuzes.type = typeParam;
    if (mParam !== null) keuzes.m = mParam;
    return keuzes;
  };

  // Terug naar stap 1 met het adres voorgevuld. Zonder handmatige straat en
  // plaats, net als vroeger: wie zijn adres aanpast, laat PDOK opnieuw zoeken.
  const adresWijzigen = () => naar({ pc, hn, tv: tv.trim(), str: "", pl: "" }, { ...huidigeKeuzes(), edit: "1" });

  // Link naar dit overzicht voor de mail, mét adres; zie bouwOverzichtUrl.
  const overzichtUrl = paramsGeldig
    ? bouwOverzichtUrl(
        {
          pc: normalizePostcode(pc),
          hn: hn.trim(),
          tv: tv.trim(),
          str: handmatig ? handmatigStraat.trim() : "",
          pl: handmatig ? handmatigPlaats.trim() : "",
        },
        { type: bewonertype, m: mParam === null ? null : maatregelen.join(",") },
      )
    : undefined;

  const checkInput: SubsidieCheckInput | null = useMemo(() => {
    if (!adres || !bewonertype) return null;
    return {
      postcode: normalizePostcode(pc),
      huisnummer: hn.trim(),
      toevoeging: tv.trim() || undefined,
      gemeente: adres.gemeentenaam,
      provincie: adres.provincienaam,
      bewonertype,
      maatregelen: maatregelen.length > 0 ? maatregelen : [...ALLE_MAATREGELEN],
    };
  }, [adres, bewonertype, pc, hn, tv, maatregelen]);

  // Focus-management: bij elke stapwissel naar de kop, zodat toetsenbord- en
  // screenreadergebruikers niet zwevend achterblijven.
  const kopRef = useRef<HTMLHeadingElement>(null);
  const eersteRender = useRef(true);
  useEffect(() => {
    if (eersteRender.current) {
      eersteRender.current = false;
      return;
    }
    kopRef.current?.focus({ preventScroll: false });
  }, [stap]);

  // Funnel: elke stap die de bezoeker te zien krijgt, inclusief stap 1. Zonder
  // die noemer is uitval niet te berekenen — subsidiecheck_start meet pas het
  // afrónden van stap 1, niet hoeveel mensen eraan begonnen. Bewust ook op de
  // eerste render: wie via een gedeelde link of de homepage binnenkomt, begint
  // meteen op stap 2 of 3, en dat is een echte instap die mee moet tellen.
  useEffect(() => {
    pushGtmEvent("subsidiecheck_stap", {
      stap,
      stap_naam: STAPPEN[stap - 1] ?? "",
    });
  }, [stap]);

  // Het resultaat heeft bewust géén subregel: de samenvatting in StapResultaat
  // vertelt daar het verhaal. De stap-1-kop past zich aan: met een al bekend
  // adres ligt de nadruk op de interesses.
  const kopVoorStap = (): { titel: string; sub?: string } => {
    if (stap === 1) {
      return bevestigdAdres
        ? {
            titel: "Nog één stap",
            sub: "Kies waar je in geïnteresseerd bent, dan zien we meteen jouw regelingen.",
          }
        : {
            // De kop belooft de uitkomst, niet het werk. "Waar staat jouw
            // woning?" beschreef de taak van de bezoeker, terwijl de veldlabels
            // ("Postcode", "Huisnummer") dat al doen; de reden om te beginnen
            // stond zo alleen in de kleine grijze subregel.
            //
            // Bewust "zijn er voor" en niet "krijg jij": we tonen welke
            // regelingen op dit adres van toepassing zijn, niet wat iemand
            // toegekend krijgt. Dat laatste zou een belofte zijn die wij niet
            // kunnen doen. Ook bewust zonder "als startpunt voor je
            // verduurzaming": dat veronderstelt dat de bewoner nog moet
            // beginnen, terwijl een deel al van alles heeft gedaan.
            titel: "Welke subsidies zijn er voor jouw huis?",
            // Géén subregel hier: die staat op deze ene plek in StapAdres zelf
            // (zoek op "Vul je adres in"). Reden: hij eindigt met het gemeten
            // gemiddelde, en dat cijfer tonen we alleen aan woningeigenaren.
            // Alleen StapAdres weet welke situatie er op dit moment gekozen is
            // (de bezoeker kan dat binnen het formulier omzetten naar huurder
            // zonder dat de URL meebeweegt), dus daar hoort de zin thuis. Zo
            // staan beide zinnen bovendien in één alinea in plaats van als twee
            // losse regels onder elkaar.
          };
    }
    if (stap === 2) {
      // De kop doet twee dingen tegelijk: laten voelen hoe dichtbij het einde is
      // (mensen versnellen richting de finish) en voorkomen dat het woningkaartje
      // eronder voor het overzicht zelf wordt aangezien.
      // Geen subregel meer. Hij zei alleen wat de titel al zegt en wat de
      // legenda boven de velden ("Waar mogen we je overzicht naartoe sturen?")
      // nóg een keer zegt. Drie keer dezelfde mededeling boven één formulier is
      // ruis; de regel eronder telt de gevonden regelingen en dát is de reden
      // om door te gaan.
      return { titel: "Nog één stap tot je overzicht" };
    }
    return { titel: "Jouw subsidieoverzicht" };
  };
  const kop = kopVoorStap();

  // Herkende PDOK-adres op stap 1, gemeld door StapAdres zelf (die typt live
  // mee). Alleen voor de voortgangsbalk: het adres zelf loopt via de history-state.
  const [adresHerkend, setAdresHerkend] = useState(false);

  // Hoe ver het lijntje naar de volgende stap alvast meeloopt. Nooit nul zolang
  // er een volgende stap is: wie hier staat is begonnen (zie Voortgang). Op stap
  // 1 loopt het door zodra we het adres herkennen, want dan is er ook echt iets
  // gebeurd.
  const deelVoortgang = stap === RESULTAAT_STAP ? 0 : stap === 1 && (adresHerkend || !!bevestigdAdres) ? 0.7 : 0.3;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Seo
        title="Subsidiecheck | Voortraject"
        description="Voortraject begeleidt bewoners door het verduurzamingstraject. Doe de gratis check op jouw adres en krijg inzicht in de subsidies en regelingen die bij jouw woning passen, als startpunt voor persoonlijk advies. Subsidie-informatie in samenwerking met Milieu Centraal."
        path="/subsidiecheck"
      />
      {/* Compacte header: de check is een funnel met precies één doel. De
          volledige navigatie (plus een "Check jouw subsidies"-knop die hiernaar
          verwijst) is op deze pagina louter uitgang; ze staat gewoon in de
          footer voor wie er toch langs wil. */}
      <Header compact />

      <main className="flex-1">
        {/* Compact verticaal ritme: de hele stap moet op één laptopscherm
            passen, inclusief de knop onderaan. */}
        <section className="relative pt-4 pb-28 md:pt-6 md:pb-24">
          <Kerstboompjes breed={stap === RESULTAAT_STAP} />
          <div className="container-content relative">
            {/* Stap 1 blijft smal (focus op de invoer); het resultaat krijgt de
                ruimte zodat groepen naast elkaar kunnen staan. De interesses
                staan standaard ingeklapt, dus stap 1 kan compacter dan voorheen. */}
            <div className="mx-auto w-full" style={{ maxWidth: stap === RESULTAAT_STAP ? 1040 : 640 }}>
              {/* Onmiskenbaar in beeld: anders denk je dat je een echte lead hebt
                  aangemaakt terwijl er niets is opgeslagen, of andersom. */}
              {testmodus && (
                <p
                  role="status"
                  className="mb-4 rounded-lg border-2 border-dashed border-accent px-4 py-2.5 text-center text-[13.5px] font-semibold text-primary"
                  style={{ backgroundColor: "hsl(var(--accent) / 0.12)" }}
                >
                  Testmodus. Je kunt alles invullen en versturen: er komt niets in het CRM en er gaat geen mail uit.
                  Uitzetten met <code>?test=0</code>.
                </p>
              )}

              <Voortgang
                stappen={STAPPEN}
                huidige={stap}
                deel={deelVoortgang}
                onStapKlik={adresWijzigen}
              />

              {/* Op stap 2 staat de kop op een telefoon op één regel: dat scheelt
                  een regel boven een formulier dat al lang genoeg is. De grootte
                  schaalt dan mee met de breedte (24px minus de paginamarges,
                  gedeeld door de breedte van de zin), met 23,5px als bovengrens. */}
              <h1
                ref={kopRef}
                tabIndex={-1}
                // Op het resultaat staat de titel zichtbaar in de hoofdtegel. Deze
                // h1 blijft dan voor schermlezers en voor de focus bij een stapwissel.
                className={`instap-display mt-7 text-balance text-center leading-[1.08] text-primary outline-none md:mt-8 ${
                  stap === 2
                    ? "whitespace-nowrap text-[length:min(23.5px,calc((100vw_-_48px)/12.6))] tracking-[-0.025em] sm:whitespace-normal sm:text-[length:clamp(28px,4vw,38px)] sm:tracking-[-0.02em]"
                    : "text-[length:clamp(28px,5vw,38px)]"
                } ${stap === RESULTAAT_STAP ? "sr-only" : ""}`}
              >
                {kop.titel}
              </h1>
              {kop.sub && (
                <p
                  className={`mx-auto mt-2 max-w-md text-center text-[14px] leading-relaxed text-muted-foreground sm:text-[15px] ${kerstSmal()}`}
                >
                  {kop.sub}
                </p>
              )}

              {/* Bevestigd adres als subtiele pill boven stap 2 en 3 —
                  visueel te onderscheiden van de content eromheen. */}
              {/* Het adres met "adres wijzigen" en "situatie aanpassen" stond hier
                  als pil boven het resultaat. Het adres staat nu bij de luchtfoto;
                  aanpassen kan via de stap "Jouw woning" in de voortgang. */}

              <div className="mt-6">
                {adresZoeken ? (
                  <p className="flex items-center justify-center gap-2 py-10 text-[15px] text-muted-foreground" aria-live="polite">
                    <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                    Adres controleren…
                  </p>
                ) : stap === 1 ? (
                  <StapAdres
                    initPostcode={pc}
                    initHuisnummer={hn}
                    initToevoeging={tv}
                    initBewonertype={bewonertype}
                    initMaatregelen={maatregelen}
                    bevestigdAdres={bevestigdAdres}
                    foutmelding={
                      adresNietGevonden
                        ? "We konden dit adres niet vinden. Check even je postcode en huisnummer."
                        : null
                    }
                    onStart={(nieuwPc, nieuwHn, nieuwTv, type, gekozen) => {
                      // Adres + situatie + interesses bevestigd → direct het overzicht.
                      const keuzes: Record<string, string> = { type };
                      // Alles geselecteerd = geen m-parameter (schonere URL).
                      if (gekozen.length !== ALLE_MAATREGELEN.length) keuzes.m = gekozen.join(",");
                      naar(
                        {
                          pc: normalizePostcode(nieuwPc),
                          hn: nieuwHn,
                          tv: nieuwTv.trim(),
                          // Behoud een handmatig adres (leeg bij een echt PDOK-adres).
                          str: handmatig ? handmatigStraat : "",
                          pl: handmatig ? handmatigPlaats : "",
                        },
                        keuzes,
                      );
                    }}
                    onHandmatig={(nieuwPc, nieuwHn, nieuwTv, type, gekozen, straat, stad) => {
                      // PDOK herkent het adres niet: ga verder met wat de bewoner
                      // zelf invulde (str/pl); overzicht werkt op de postcode.
                      const keuzes: Record<string, string> = { type };
                      if (gekozen.length !== ALLE_MAATREGELEN.length) keuzes.m = gekozen.join(",");
                      naar({ pc: normalizePostcode(nieuwPc), hn: nieuwHn, tv: nieuwTv.trim(), str: straat, pl: stad }, keuzes);
                    }}
                    onAdresWijzigen={adresWijzigen}
                    // sit=1 betekent: de bezoeker klikte op "situatie aanpassen",
                    // dus de situatiekeuze hoort meteen open te staan.
                    situatieOpen={sitParam}
                    onAdresHerkend={setAdresHerkend}
                    // Met de poort volgt er nog een stap, dus niet "Bekijk mijn
                    // subsidies" beloven; wél zeggen wat er gebeurt in plaats van
                    // het nietszeggende "Verder".
                    knopLabel="Zoek mijn subsidies"
                    // Voor wie de check niet wil invullen (vooral bezoekers uit een
                    // Meta-advertentie): via het contactformulier je nummer achterlaten.
                    uitweg={(uitwegAdres) => <LieverBellen adres={uitwegAdres} />}
                  />
                ) : stap === 2 ? (
                  checkInput &&
                  adres && (
                    // De uitloop: het formulier vaagt weg en zakt een paar pixels
                    // terug terwijl het overzicht al onderweg is. `pointer-events-none`
                    // omdat een half zichtbaar formulier geen tweede klik mag vangen.
                    <div
                      className={`transition-all duration-300 ease-out ${
                        afscheid ? "pointer-events-none translate-y-1 opacity-0" : "translate-y-0 opacity-100"
                      }`}
                    >
                      <StapGegevens
                        input={checkInput}
                        adres={adres}
                        onOntgrendeld={ontgrendel}
                        overzichtUrl={overzichtUrl}
                      />
                    </div>
                  )
                ) : (
                  checkInput && adres && (
                    // Adres of situatie aanpassen: via de stap "Jouw woning" in de
                    // voortgang hierboven (onStapKlik), die terugvoert naar stap 1.
                    <StapResultaat
                      input={checkInput}
                      adres={adres}
                      netBinnen={netBinnen}
                      overzichtUrl={overzichtUrl}
                    />
                  )
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

// Feature-gate: zolang de check nog niet echt live is (SUBSIDIECHECK_LIVE = false)
// tonen we de "binnenkort"-melding i.p.v. de postcodecheck. De check-code hierboven
// blijft intact; bij de launch volstaat het omzetten van de flag. De wrapper zelf
// roept geen hooks aan, dus de vaste hook-volgorde in SubsidiecheckLive blijft heel.
const Subsidiecheck = () => (SUBSIDIECHECK_LIVE ? <SubsidiecheckLive /> : <Binnenkort />);

export default Subsidiecheck;
