// ⚠️ KOPIE — bron van waarheid is src/lib/subsidies/aanvullingenGemeenten.ts.
// Gegenereerd, niet met de hand bewerken: zie de kop van tekst.ts hiernaast.

// Gemeentelijke subsidies in Groningen die Milieu Centraal niet levert, gevonden
// in de inventarisatie van 2026-12-07. Hoe ze op de lijst komen, en de regels voor
// de teksten, staan in lokaleAanvullingen.ts; dit bestand is alleen de gegevens.
//
// Per regeling: de bronnen met artikelnummers, gelezen op 2026-12-07 tenzij er iets
// anders staat. Gemeten met de edge function op postcodes in elk gebied: Milieu
// Centraal leverde geen van deze regelingen. Leningen staan er bewust niet bij.
//
// Einddatums zijn steeds het eerste moment ná de laatste dag, in Nederlandse tijd.

import type { LokaleAanvulling } from "./lokaleAanvullingen.ts";
import type { Postcodegebied } from "./postcodegebieden.ts";
import type { SubsidieRegeling } from "./types.ts";

const VASTGESTELD = "2026-12-07";
const PDOK = "https://api.pdok.nl/bzk/locatieserver/search/v3_1/free";
const VOLGORDE = "Het budget is beperkt: aanvragen gaan op volgorde van binnenkomst.";

// ---------------------------------------------------------------------------
// Het Hogeland
// ---------------------------------------------------------------------------

// Alle postcodegebieden van de gemeente volgens PDOK; geen enkel gebied wordt met
// een buurgemeente gedeeld.
export const HET_HOGELAND: Postcodegebied = {
  naam: "Gemeente Het Hogeland",
  bron: `${PDOK} (gemeentenaam Het Hogeland)`,
  versie: "afgeleid uit PDOK",
  vastgesteld: VASTGESTELD,
  postcodes: [
    "9771", "9773", "9774", "9781", "9784", "9785", "9925",
    "9951", "9953", "9954", "9955", "9956", "9957", "9959",
    "9961", "9962", "9963", "9964", "9965", "9966", "9967", "9968", "9969",
    "9971", "9972", "9973", "9974", "9975", "9976", "9977", "9978", "9979",
    "9981", "9982", "9983", "9984", "9985", "9986", "9988", "9989",
    "9995", "9996", "9997", "9998", "9999",
  ],
};

// Gemeentepagina (bronUrl) en https://lokaleregelgeving.overheid.nl/CVDR736837:
// voor wie en uitsluitingen (art. 3), maatregelen (art. 4), bouwjaar, WOZ en
// bouwdelen (art. 5), bedrag (art. 6), uiterste uitvoerdatum 31 december 2026
// (art. 7 lid 3), budget tot en met 31 december 2026 (art. 8). `letOp` is de
// "Let op" van de gemeentepagina.
export const HOGELAND_ISOLATIE: SubsidieRegeling = {
  id: "het-hogeland-aanvullende-isolatiesubsidie",
  titel: "Aanvullende isolatiesubsidie Het Hogeland",
  niveau: "gemeente",
  type: "subsidie",
  aanbieder: "Gemeente Het Hogeland",
  omschrijving:
    "Subsidie voor de isolatiemaatregelen die in je isolatieplan zijn geadviseerd. Ventilatie kan alleen in combinatie met isolatie. Je mag de maatregelen zelf uitvoeren of laten doen.",
  bedragIndicatie: "tot € 2.700",
  bedragToelichting:
    "Je kunt maximaal € 2.700 krijgen voor het uitvoeren van isolatie- en ventilatiemaatregelen aan je woning. Je mag deze vergoeding samen met andere subsidies gebruiken. Ga je zelf isoleren, dan krijg je alleen vergoeding voor de materiaalkosten.",
  letOp:
    "Je hebt geen recht op deze subsidie als jouw woning wordt versterkt door de NCG, dit minstens 4 maanden duurt en je in deze periode niet thuis kunt wonen. En ook niet als je 100% vergoeding tot maximaal € 40.000 kunt krijgen vanuit de Isolatieaanpak Groningen en Noord-Drenthe. Verder kun je de ISDE subsidie niet combineren met de doe-het-zelf subsidie uit deze regeling.",
  looptAfOp: "2026-12-31T23:00:00Z",
  beperktTot: "isolatie en glas, ventilatie",
  alleenAls:
    "je er zelf woont, je woning vóór 1994 is gebouwd, de WOZ-waarde lager is dan € 429.300 (peildatum 1 januari 2022) en uit je isolatieplan blijkt dat 2 of meer bouwdelen slecht zijn geïsoleerd",
  voorWie: "Eigenaren die zelf wonen in een woning in de gemeente Het Hogeland.",
  belangrijksteVoorwaarde: `De werkzaamheden moeten uiterlijk 31 december 2026 zijn uitgevoerd. ${VOLGORDE}`,
  bronUrl: "https://hethogeland.nl/subsidies-en-leningen/aanvullende-isolatiesubsidie-het-hogeland",
  maatregelen: ["isolatie", "ventilatie"],
  doelgroepen: ["woningeigenaar"],
};

// ---------------------------------------------------------------------------
// Midden-Groningen
// ---------------------------------------------------------------------------

export const MIDDEN_GRONINGEN: Postcodegebied = {
  naam: "Gemeente Midden-Groningen",
  bron: `${PDOK} (gemeentenaam Midden-Groningen)`,
  versie: "afgeleid uit PDOK",
  vastgesteld: VASTGESTELD,
  postcodes: [
    "9601", "9602", "9603", "9605", "9606", "9607", "9608", "9609",
    "9611", "9615", "9616", "9617", "9618", "9619",
    "9621", "9623", "9624", "9625", "9626", "9627", "9628", "9629",
    "9632", "9633", "9635", "9636", "9649", "9651", "9939",
  ],
};

const MIDDEN_GRONINGEN_PAGINA = "https://www.midden-groningen.nl/hulp-voor-bewoners";

// Gemeentepagina en https://lokaleregelgeving.overheid.nl/CVDR768825: label,
// bouwdelen en WOZ (art. 3), eigenaar-bewoner (art. 4), aanvullend op een
// toegekende Nij Begun-subsidie en eerst de postcodegebonden regeling (art. 5),
// bedrag (art. 6), bijlagen (art. 8), aanvragen tot uiterlijk 1 november 2028
// (art. 9; de regeling vervalt op die dag). Bijlage 1 noemt alleen isolatie en glas.
export const MIDDEN_GRONINGEN_ISOLATIE: SubsidieRegeling = {
  id: "midden-groningen-lokale-aanpak-isolatie",
  titel: "Lokale Aanpak Isolatie Midden-Groningen",
  niveau: "gemeente",
  type: "subsidie",
  aanbieder: "Gemeente Midden-Groningen",
  omschrijving:
    "Subsidie voor isolatiemaatregelen, zoals dakisolatie, vloerisolatie en spouwmuurisolatie. Deze subsidie is beschikbaar bovenop de isolatiesubsidie van Nij Begun.",
  bedragIndicatie: "tot € 1.750",
  bedragToelichting:
    "Maximaal € 1.750 per woning, voor maatregelen die niet volledig uit een andere subsidieregeling kunnen worden vergoed.",
  looptAfOp: "2028-10-31T23:00:00Z",
  beperktTot: "isolatie en glas",
  alleenAls:
    "je er zelf woont, je subsidie van de Isolatieaanpak Nij Begun toegekend hebt gekregen, je woning energielabel D, E, F of G of minimaal twee slecht geïsoleerde bouwdelen heeft en de WOZ-waarde maximaal € 477.000 is (peiljaar 2022)",
  voorWie: "Eigenaren die zelf wonen in een woning, appartement, woonboot of woonwagen in de gemeente Midden-Groningen.",
  belangrijksteVoorwaarde: `Bij de aanvraag horen de beschikking van Nij Begun, de factuur en het betaalbewijs. Kun je op basis van je postcode een andere subsidie van de gemeente krijgen voor dezelfde maatregelen, dan vraag je die eerst aan. ${VOLGORDE}`,
  bronUrl: MIDDEN_GRONINGEN_PAGINA,
  maatregelen: ["isolatie"],
  doelgroepen: ["woningeigenaar"],
};

// Gemeentepagina en https://lokaleregelgeving.overheid.nl/CVDR768824: inkomen tot
// 140% van het minimumloon, niet het sociaal minimum (art. 3), aanvullend op ISDE
// (art. 4), bedrag (art. 5), bijlagen (art. 7), aanvragen tot uiterlijk 1 november
// 2029 (art. 8), installaties (bijlage 1). De pagina noemt ook een WOZ-voorwaarde;
// de regeling kent die niet, dus hij staat niet op de kaart.
export const MIDDEN_GRONINGEN_INSTALLATIES: SubsidieRegeling = {
  id: "midden-groningen-duurzame-energie-installaties",
  titel: "Subsidie duurzame energie-installaties Midden-Groningen",
  niveau: "gemeente",
  type: "subsidie",
  aanbieder: "Gemeente Midden-Groningen",
  omschrijving:
    "Subsidie voor een (hybride) warmtepomp, warmtepompboiler, zonneboiler, zonnepanelen, elektrisch koken, warmteterugwinning uit de douche of ventilatie met warmteterugwinning. Beschikbaar bovenop de landelijke ISDE-subsidie.",
  bedragIndicatie: "tot € 2.200",
  bedragToelichting:
    "Maximaal € 2.200 per woning. Komt de maatregel in aanmerking voor ISDE, dan krijg je alleen een aanvulling voor zover de kosten niet volledig door die subsidie worden vergoed.",
  looptAfOp: "2029-10-31T23:00:00Z",
  alleenAls:
    "je er zelf woont en het gezamenlijke inkomen van je huishouden in het jaar vóór de aanvraag niet hoger is dan 140% van het minimumloon",
  voorWie: "Eigenaren die zelf wonen in een woning in de gemeente Midden-Groningen.",
  belangrijksteVoorwaarde: `Bij de aanvraag horen de facturen van de installateur, de ISDE-beschikking van RVO en een inkomensverklaring van de Belastingdienst. ${VOLGORDE}`,
  bronUrl: MIDDEN_GRONINGEN_PAGINA,
  maatregelen: ["warmtepomp", "zonneboiler", "zonnepanelen", "ventilatie", "elektrisch-koken"],
  doelgroepen: ["woningeigenaar"],
};

// Alleen de adressen in bijlage 1 van de regeling (57 straten). Van elk adres de
// postcode via PDOK; vijf straten heten in de BAG net anders (Burg v Roijenstr
// Oost, Groen van Prinstererstr, van der Duyn v Maasdamwg, van der Leeuwstraat,
// van Heemskerckstraat) en zijn opgezocht in de adreslijst op de gemeentepagina.
// Die lijst is langer dan de bijlage; de extra adressen zijn niet overgenomen.
// Niet elk huis in deze postcodes staat op de lijst, dus dat staat in `alleenAls`.
export const HOOGEZAND_VHF_GEBIED: Postcodegebied = {
  naam: "Volkshuisvestingsfonds Hoogezand",
  bron: "https://lokaleregelgeving.overheid.nl/CVDR723092 (bijlage 1)",
  bronPagina: "https://www.midden-groningen.nl/volkshuisvestingsfonds",
  versie: "CVDR723092, adressen naar postcode via PDOK",
  vastgesteld: VASTGESTELD,
  postcodes: [
    "9601 ED", "9601 ET", "9601 EX", "9601 EZ", "9601 GK", "9601 GM", "9601 GR", "9601 GT", "9601 GW",
    "9601 HA", "9601 HC", "9601 HD", "9601 HE", "9601 HG", "9601 HK", "9601 HL", "9601 HM", "9601 HN",
    "9601 JC", "9601 JE", "9601 JJ", "9601 JL", "9601 JM", "9601 JP", "9601 JS", "9601 JT", "9601 JW",
    "9601 KB", "9601 VA", "9601 XA", "9601 XL", "9601 XM", "9601 XT", "9601 XZ",
    "9602 AA", "9602 AB", "9602 AC", "9602 AD", "9602 AK", "9602 AL", "9602 AM", "9602 AN", "9602 AP",
    "9602 AR", "9602 AS", "9602 AT", "9602 AV", "9602 AW", "9602 AX", "9602 BB", "9602 BC", "9602 BD",
    "9602 CB", "9602 CD", "9602 CJ", "9602 CK", "9602 CL", "9602 CZ", "9602 DA",
    "9602 EA", "9602 EB", "9602 EC", "9602 ED", "9602 EE", "9602 EG",
    "9602 GN", "9602 GP", "9602 GS", "9602 GT", "9602 GV", "9602 GW", "9602 GX",
    "9602 HA", "9602 HB", "9602 HE", "9602 SB", "9602 SC", "9602 SE",
    "9602 TA", "9602 TE", "9602 TH", "9602 TR", "9602 TW",
    "9602 VA", "9602 VD", "9602 VH", "9602 VJ", "9602 VK", "9602 VL", "9602 VS",
    "9602 XA", "9602 XP", "9602 XR", "9602 XS", "9602 XT", "9602 XW", "9602 XX",
  ],
};

// Gemeentepagina en CVDR723092: doelgroep, bouwjaar en WOZ (art. 4), bedragen
// (art. 6), energieadvies (art. 8), aanvragen tot uiterlijk 1 januari 2031
// (art. 12). Het bedrag op de kaart is bewust alleen de € 7.500 uit het fonds zelf:
// de 50% of 100% uit art. 6 lid 1 ís ISDE plus Nij Begun (art. 6 lid 5), en die
// regelingen staan al op de lijst.
export const HOOGEZAND_VHF: SubsidieRegeling = {
  id: "midden-groningen-volkshuisvestingsfonds-hoogezand",
  titel: "Volkshuisvestingsfonds Hoogezand",
  niveau: "gemeente",
  type: "subsidie",
  aanbieder: "Gemeente Midden-Groningen",
  omschrijving:
    "Extra subsidie om je eigen bijdrage voor het isoleren te verkleinen, of voor extra verduurzaming of (achterstallig) onderhoud. De gemeente combineert dit met ISDE en Nij Begun en schiet het totaal aan subsidies in 1 keer voor.",
  bedragIndicatie: "tot € 7.500",
  bedragToelichting:
    "Maximaal € 7.500, alleen als je je huis door het isoleren verbetert met 3 labelstappen of tot minimaal energielabel B. Dit komt naast de subsidie voor het isoleren zelf uit ISDE en Nij Begun.",
  looptAfOp: "2030-12-31T23:00:00Z",
  alleenAls:
    "je adres op de lijst van de gemeente staat, je er zelf woont, je huis geen flat of appartement is, vóór 1992 is gebouwd en een WOZ-waarde van maximaal € 170.000 had (peiljaar 2021)",
  voorWie: "Eigenaren die zelf wonen in een aangewezen woning in Hoogezand. De gemeente stuurt hun een brief.",
  belangrijksteVoorwaarde: `Je hebt een energieadvies nodig van het adviesbureau dat de gemeente aanwijst. Dat advies is gratis, en de adviseur helpt je bij de aanvraag. ${VOLGORDE}`,
  bronUrl: "https://www.midden-groningen.nl/volkshuisvestingsfonds",
  maatregelen: ["isolatie", "ventilatie"],
  doelgroepen: ["woningeigenaar"],
};

// De proeftuin Steendam en Tjuchem (CVDR721658) staat hier niet: Milieu Centraal
// levert hem zelf, als "Subsidie aardgasvrije dorpen Midden-Groningen".

// ---------------------------------------------------------------------------
// Pekela
// ---------------------------------------------------------------------------

export const PEKELA: Postcodegebied = {
  naam: "Gemeente Pekela",
  bron: `${PDOK} (gemeentenaam Pekela)`,
  versie: "afgeleid uit PDOK",
  vastgesteld: VASTGESTELD,
  postcodes: ["9663", "9665"],
};

// Gemeentepagina en https://lokaleregelgeving.overheid.nl/CVDR757215: eigenaren,
// natuurlijke personen (art. 2), aangemeld voor het project en ISDE (art. 4),
// bedrag (art. 5), bijlagen en terugwerkende kracht (art. 7), tot en met
// 31 december 2035 (art. 9).
export const PEKELA_WARMTESUBSIDIE: SubsidieRegeling = {
  id: "pekela-warmtesubsidie-pekela-geeft-gas",
  titel: "Warmtesubsidie Pekela Geeft Gas 2.0",
  niveau: "gemeente",
  type: "subsidie",
  aanbieder: "Gemeente Pekela",
  omschrijving: "Aanvullende subsidie op de landelijke ISDE-subsidie voor de aanschaf van een (hybride) warmtepomp.",
  bedragIndicatie: "tot € 5.000",
  bedragToelichting:
    "De ISDE-subsidie op een (hybride) warmtepomp wordt verdubbeld, met een maximum van € 5.000 per adres. De regeling geldt met terugwerkende kracht vanaf oktober 2022.",
  looptAfOp: "2035-12-31T23:00:00Z",
  beperktTot: "warmtepomp",
  alleenAls: "je ISDE-subsidie voor de (hybride) warmtepomp krijgt en je woning is aangemeld voor het project Pekela Geeft Gas",
  voorWie: "Alle woningeigenaren in de gemeente Pekela.",
  belangrijksteVoorwaarde: `Bij de aanvraag horen de ISDE-beschikking en de factuur van de installateur. ${VOLGORDE}`,
  bronUrl: "https://www.pekela.nl/Homepage/Subsidies/Voor_inwoners/Warmtesubsidie_Pekela_Geeft_Gas_2_0",
  maatregelen: ["warmtepomp"],
  doelgroepen: ["woningeigenaar"],
};

// ---------------------------------------------------------------------------
// Stadskanaal
// ---------------------------------------------------------------------------

export const STADSKANAAL: Postcodegebied = {
  naam: "Gemeente Stadskanaal",
  bron: `${PDOK} (gemeentenaam Stadskanaal)`,
  versie: "afgeleid uit PDOK",
  vastgesteld: VASTGESTELD,
  postcodes: ["9501", "9502", "9503", "9581", "9584", "9585", "9591", "9661"],
};

// Gemeentepagina en https://lokaleregelgeving.overheid.nl/CVDR768401: voor wie en
// inkomen (art. 3), combinatie met Nij Begun en geen asbest (art. 4), rapport en
// offertes (art. 8), 12 weken vooraf (art. 9), bedrag (art. 11), vervalt op
// 1 januari 2035 (slotbepalingen). Geen `beperktTot`, net als bij het onderhoud in
// Oldambt: het gaat om onderhoud dat isoleren mogelijk maakt.
export const STADSKANAAL_ONDERHOUD: SubsidieRegeling = {
  id: "stadskanaal-achterstallig-onderhoud-bij-isolatie",
  titel: "Subsidie achterstallig onderhoud bij isolatie Stadskanaal",
  niveau: "gemeente",
  type: "subsidie",
  aanbieder: "Gemeente Stadskanaal",
  omschrijving:
    "Voor achterstallig onderhoud dat je eerst moet aanpakken voordat je je woning kunt isoleren met de subsidie van Nij Begun.",
  bedragIndicatie: "tot € 10.000",
  bedragToelichting:
    "Maximaal € 10.000 per woning, ook voor de kosten van een licht bouwkundig advies. Niet voor asbestverwijdering.",
  looptAfOp: "2034-12-31T23:00:00Z",
  alleenAls:
    "je jaarinkomen niet hoger is dan 170% van het sociaal minimum, je al op 1 januari 2025 eigenaar en bewoner van de woning was, je niet bij een VvE hoort en je ook minstens één isolatiemaatregel via Nij Begun uitvoert",
  voorWie: "Eigenaren met een laag inkomen die zelf wonen in een woning in de gemeente Stadskanaal.",
  belangrijksteVoorwaarde: `Je vraagt minimaal 12 weken voor de start van de werkzaamheden aan, met offertes en een licht bouwkundig rapport waaruit blijkt dat het onderhoud het isoleren belemmert. ${VOLGORDE}`,
  bronUrl:
    "https://www.stadskanaal.nl/inwoners/energie-besparen/subsidies-en-leningen/subsidie-achterstallig-onderhoud-bij-isolatie",
  maatregelen: ["isolatie", "ventilatie"],
  doelgroepen: ["woningeigenaar"],
};

export const STADSKANAAL_VHF_GEBIED: Postcodegebied = {
  naam: "Volkshuisvestingsfonds Stadskanaal",
  bron: "https://lokaleregelgeving.overheid.nl/CVDR757470 (art. 5)",
  versie: "CVDR757470",
  vastgesteld: VASTGESTELD,
  postcodes: ["9502", "9581"],
};

// https://lokaleregelgeving.overheid.nl/CVDR757470: voorwaarden (art. 3), wat wel en
// niet (art. 4), bedragen per gebied (art. 6), aanvraag tot en met 31 december 2033
// en 12 weken vooraf (art. 7). Geen eigen gemeentepagina gevonden, dus de bron is de
// regeling zelf. Vergoedt geen isolatie; hij staat bij isolatie in de filter omdat
// dak-, vloer- en gevelherstel daar vaak aan voorafgaat. De omschrijving zegt het.
export const STADSKANAAL_VHF: SubsidieRegeling = {
  id: "stadskanaal-volkshuisvestingsfonds-woningverbetering",
  titel: "Volkshuisvestingsfonds Stadskanaal: groot onderhoud",
  niveau: "gemeente",
  type: "subsidie",
  aanbieder: "Gemeente Stadskanaal",
  omschrijving:
    "Subsidie voor groot onderhoud, zoals dak- en vloervervanging, gevelherstel en constructieve aanpassingen. Niet voor isolatie, zonnepanelen of warmtepompen.",
  bedragIndicatie: "tot € 17.425",
  bedragToelichting:
    "100% van de noodzakelijke kosten inclusief btw, tot maximaal € 17.425 voor groot onderhoud. In Musselkanaal (9581) ook maximaal € 2.450 voor het verbeteren van de uitstraling, zoals schilderwerk, voegwerk, goten of kozijnen. De kosten zijn minimaal € 1.000.",
  looptAfOp: "2033-12-31T23:00:00Z",
  alleenAls:
    "je er zelf woont, je woning vóór 1992 is gebouwd, de WOZ-waarde niet hoger is dan € 225.000 (peildatum 2024) en een bouwkundig rapport laat zien dat het onderhoud nodig is",
  voorWie: "Eigenaren die zelf wonen in Stadskanaal Maarsveld (9502) of Musselkanaal (9581).",
  belangrijksteVoorwaarde: `Je vraagt minimaal 12 weken voor de start van de werkzaamheden aan, met offertes en een bouwkundig rapport van een bouwkundige die de gemeente aanwijst. ${VOLGORDE}`,
  bronUrl: "https://lokaleregelgeving.overheid.nl/CVDR757470",
  maatregelen: ["isolatie"],
  doelgroepen: ["woningeigenaar"],
};

// ---------------------------------------------------------------------------
// Oldambt (naast Oldambt Verwarmt in lokaleAanvullingen.ts)
// ---------------------------------------------------------------------------

export const OLDAMBT_VHF_GEBIED: Postcodegebied = {
  naam: "Volkshuisvestingsfonds Oldambt",
  bron: "https://lokaleregelgeving.overheid.nl/CVDR754778 (art. 3)",
  versie: "CVDR754778",
  vastgesteld: VASTGESTELD,
  postcodes: ["9673", "9693"],
};

// https://lokaleregelgeving.overheid.nl/CVDR754778: voorwaarden (art. 3), wat wel
// (art. 4, met de bijkomende bouwkundige kosten bij Nij Begun in lid 1 sub c),
// bedragen (art. 6), rapport en offertes (art. 7), tot en met 31 december 2029 en
// niet als het werk al begonnen is (art. 8). De gemeentesite laat zich niet
// automatisch lezen, dus de bron is de regeling zelf.
export const OLDAMBT_VHF: SubsidieRegeling = {
  id: "oldambt-volkshuisvestingsfonds-woningverbetering",
  titel: "Volkshuisvestingsfonds Oldambt: woningverbetering",
  niveau: "gemeente",
  type: "subsidie",
  aanbieder: "Gemeente Oldambt",
  omschrijving:
    "Subsidie voor groot onderhoud, zoals dak- en vloervervanging en gevelherstel, voor het verbeteren van de uitstraling en voor bijkomende bouwkundige kosten als je verduurzaamt met Nij Begun (maatregel 29).",
  bedragIndicatie: "tot € 25.000",
  bedragToelichting:
    "100% van de noodzakelijke kosten, tot maximaal € 25.000 voor groot onderhoud en maximaal € 2.500 voor uitstraling. Je kunt één of beide aanvragen. Niet voor kosten die op grond van een andere overheidsregeling voor subsidie in aanmerking komen. De kosten zijn minimaal € 1.000.",
  looptAfOp: "2029-12-31T23:00:00Z",
  alleenAls:
    "je er zelf woont, je woning vóór 1991 is gebouwd, de WOZ-waarde niet hoger is dan € 255.000 (peildatum 2025) en een bouwkundig rapport laat zien dat de maatregelen nodig zijn",
  voorWie: "Eigenaren die zelf wonen in Bad Nieuweschans (9693) of Winschoten-Zuid (9673).",
  belangrijksteVoorwaarde: `Je vraagt aan vóór de werkzaamheden starten, met offertes en een bouwkundig rapport van een bouwkundige die de gemeente aanwijst. ${VOLGORDE}`,
  bronUrl: "https://lokaleregelgeving.overheid.nl/CVDR754778",
  maatregelen: ["isolatie", "ventilatie"],
  doelgroepen: ["woningeigenaar"],
};

// ---------------------------------------------------------------------------
// Westerwolde
// ---------------------------------------------------------------------------

// De regeling noemt ook 9561 (Ter Apel), maar daar gaat hij pas op een later,
// nog bekend te maken moment in. Dan hier toevoegen.
export const WESTERWOLDE_WONINGVERBETERING_GEBIED: Postcodegebied = {
  naam: "Woningverbetering Westerwolde: Bellingwolde en Vlagtwedde",
  bron: "https://lokaleregelgeving.overheid.nl/CVDR764411 (art. 1)",
  bronPagina: "https://www.westerwolde.nl/subsidie-voor-het-verbeteren-van-uw-woning",
  versie: "CVDR764411, geldend vanaf 17-07-2026",
  vastgesteld: VASTGESTELD,
  postcodes: ["9541", "9695"],
};

// Gemeentepagina (alles op de kaart) en https://lokaleregelgeving.overheid.nl/CVDR764411
// (geldig tot en met 16 juli 2029, zomertijd). Vergoedt geen isolatie; zie de
// toelichting bij STADSKANAAL_VHF.
export const WESTERWOLDE_WONINGVERBETERING: SubsidieRegeling = {
  id: "westerwolde-woningverbetering",
  titel: "Subsidie woningverbetering Westerwolde: groot onderhoud",
  niveau: "gemeente",
  type: "subsidie",
  aanbieder: "Gemeente Westerwolde",
  omschrijving:
    "Subsidie voor noodzakelijk groot onderhoud aan bijvoorbeeld dak, gevel of vloer, en voor het verbeteren van de buitenkant van je woning. Niet voor verduurzaming, zoals isolatie of zonnepanelen.",
  bedragIndicatie: "tot € 18.000",
  bedragToelichting:
    "Maximaal € 18.000 inclusief btw voor groot onderhoud en maximaal € 2.500 inclusief btw voor het verbeteren van de uitstraling, zoals schilderwerk, voegwerk, goten of kozijnen. Krijg je ook andere subsidies voor dezelfde werkzaamheden, dan gaat dat bedrag eraf. De werkzaamheden kosten meer dan € 500.",
  looptAfOp: "2029-07-16T22:00:00Z",
  alleenAls:
    "je er zelf woont, je woning vóór 1991 is gebouwd en uit een rapport woningverbetering blijkt dat de maatregelen noodzakelijk zijn",
  voorWie: "Eigenaren die zelf wonen in Bellingwolde (9695) of Vlagtwedde (9541).",
  belangrijksteVoorwaarde:
    "Je vraagt eerst een rapport woningverbetering aan; de adviseur komt gratis bij je thuis. De werkzaamheden zijn nog niet begonnen. De subsidie wordt verstrekt zolang er budget is.",
  bronUrl: "https://www.westerwolde.nl/subsidie-voor-het-verbeteren-van-uw-woning",
  maatregelen: ["isolatie"],
  doelgroepen: ["woningeigenaar"],
};

// ---------------------------------------------------------------------------
// Westerkwartier
// ---------------------------------------------------------------------------

export const MOL_DORPEN: Postcodegebied = {
  naam: "Midwolde, Oostwold en Lettelbert",
  bron: "https://lokaleregelgeving.overheid.nl/CVDR699670 (art. 2)",
  bronPagina:
    "https://www.westerkwartier.nl/subsidie-aanvragen-voor-aardgasvrij-maken-van-uw-woning-in-de-mol-dorpen",
  versie: "CVDR699670",
  vastgesteld: VASTGESTELD,
  postcodes: ["9355", "9827", "9828"],
};

// Gemeentepagina en https://lokaleregelgeving.overheid.nl/CVDR699670: gasaansluiting
// op 10 maart 2022 (art. 2), bedrag (art. 4), laag inkomen en vermogen (art. 5),
// maatregelen (art. 6), inductie en 3-fasen (art. 7), zelf doen (art. 8), het
// Wat-is-Wijs-advies en particuliere verhuur (art. 10), tot en met 31 december 2029.
export const MOL_DORPEN_AARDGASVRIJ: SubsidieRegeling = {
  id: "westerkwartier-aardgasvrij-mol-dorpen",
  titel: "Subsidie aardgasvrij MOL-dorpen (Midwolde, Oostwold en Lettelbert)",
  niveau: "gemeente",
  type: "subsidie",
  aanbieder: "Gemeente Westerkwartier",
  omschrijving:
    "Subsidie voor isolatie, hoogrendementsglas, een (hybride) warmtepomp, zonneboiler en warmteterugwinning. Zonnepanelen en energieopslag kunnen ook, maar pas als alle gasbesparende maatregelen uit je advies zijn uitgevoerd.",
  bedragIndicatie: "tot € 6.500",
  bedragToelichting:
    "50% van de totale investering inclusief btw, tot maximaal € 6.500. Bij een laag inkomen en een laag eigen vermogen kun je de € 6.500 krijgen zonder zelf 50% bij te leggen. Voor inductie koken is er maximaal € 738 extra en voor een 3-fasenaansluiting maximaal € 262.",
  looptAfOp: "2029-12-31T23:00:00Z",
  alleenAls: "je woning op 10 maart 2022 een gasaansluiting had en je een Wat is Wijs advies hebt",
  voorWie: "Woningeigenaren in Midwolde, Oostwold en Lettelbert.",
  belangrijksteVoorwaarde:
    "Bij de aanvraag horen een Wat is Wijs advies en offertes of facturen. Doe je het werk zelf, dan krijg je alleen subsidie over de materiaalkosten. Het totale budget is beperkt.",
  bronUrl: "https://www.westerkwartier.nl/subsidie-aanvragen-voor-aardgasvrij-maken-van-uw-woning-in-de-mol-dorpen",
  maatregelen: ["isolatie", "warmtepomp", "zonneboiler", "zonnepanelen", "thuisbatterij", "elektrisch-koken"],
  doelgroepen: ["woningeigenaar", "verhuurder"],
};

export const GARNWERD: Postcodegebied = {
  naam: "Garnwerd",
  bron: "https://lokaleregelgeving.overheid.nl/CVDR756343 (art. 2)",
  bronPagina: "https://www.westerkwartier.nl/subsidie-voor-een-warmtepomp-in-garnwerd",
  versie: "CVDR756343",
  vastgesteld: VASTGESTELD,
  postcodes: ["9893"],
};

// Gemeentepagina en https://lokaleregelgeving.overheid.nl/CVDR756343: gasaansluiting
// op 1 november 2023 (art. 2), bedrag, stapelen met ISDE en terugwerkende kracht
// (art. 4), elektrisch of op de lijst hybride (art. 5), particuliere verhuur
// (art. 6), tot en met 31 oktober 2027 (de wintertijd gaat die dag in).
export const GARNWERD_WARMTEPOMP: SubsidieRegeling = {
  id: "westerkwartier-warmtepomp-garnwerd",
  titel: "Subsidie warmtepomp Garnwerd",
  niveau: "gemeente",
  type: "subsidie",
  aanbieder: "Gemeente Westerkwartier",
  omschrijving:
    "Subsidie voor de aanschaf en installatie van een volledig elektrische warmtepomp. Voor sommige adressen kan het ook een hybride warmtepomp zijn; de lijst staat op de pagina van de gemeente.",
  bedragIndicatie: "tot € 2.000",
  bedragToelichting:
    "Maximaal € 2.000 per woning. Je kunt deze subsidie stapelen met landelijke regelingen, zoals de ISDE. Aanvragen kan met terugwerkende kracht tot 1 november 2023.",
  looptAfOp: "2027-10-31T23:00:00Z",
  beperktTot: "warmtepomp",
  alleenAls: "je woning op 1 november 2023 een gasaansluiting had",
  voorWie: "Woningeigenaren in Garnwerd (9893).",
  belangrijksteVoorwaarde: `Bij de aanvraag hoort een offerte, of een factuur, betaalbewijs en foto's als de warmtepomp er al is. ${VOLGORDE}`,
  bronUrl: "https://www.westerkwartier.nl/subsidie-voor-een-warmtepomp-in-garnwerd",
  maatregelen: ["warmtepomp"],
  doelgroepen: ["woningeigenaar", "verhuurder"],
};

// ---------------------------------------------------------------------------
// Eemsdelta (naast het fonds voor koopwoningen in lokaleAanvullingen.ts)
// ---------------------------------------------------------------------------

export const EEMSDELTA_VHF_VVE_GEBIED: Postcodegebied = {
  naam: "Volkshuisvestingsfonds Eemsdelta, VvE's",
  bron: "https://lokaleregelgeving.overheid.nl/CVDR709760 (art. 4)",
  bronPagina: "https://www.eemsdelta.nl/subsidie-volkshuisvestingsfonds-voor-verenigingen-van-eigenaren",
  versie: "CVDR709760",
  vastgesteld: VASTGESTELD,
  postcodes: ["9901", "9933", "9934", "9936"],
};

// Gemeentepagina en https://lokaleregelgeving.overheid.nl/CVDR709760: het complex,
// de eigenaar sinds 2022 en het besluit van de ALV (art. 4), maatregelen (art. 5),
// bedrag en eigen bijdrage (art. 6), energieadvies en offertes (art. 7), minimaal
// € 1.000 en niet achteraf (art. 8), volgorde van binnenkomst (art. 12). Geen
// einddatum: de regeling noemt er geen.
// De labeleis staat op de gemeentepagina en als doel in art. 3, niet bij de
// weigeringsgronden (art. 8). Bij koopwoningen liet Voortraject hem weg (besluit
// 2026-11-25); voor VvE's is dat nog niet besloten, dus hier staat hij er wel.
export const EEMSDELTA_VHF_VVE: SubsidieRegeling = {
  id: "eemsdelta-volkshuisvestingsfonds-vve",
  titel: "Volkshuisvestingsfonds Eemsdelta: verduurzamen VvE",
  niveau: "gemeente",
  type: "subsidie",
  aanbieder: "Gemeente Eemsdelta",
  omschrijving:
    "Subsidie voor VvE's voor isolatie van dak, spouw, gevel en vloer, HR++-glas en kozijnen en ventilatie, met de renovatie die daarvoor nodig is. Niet voor warmtepompen of zonnepanelen.",
  bedragIndicatie: "tot € 13.000 per appartement",
  bedragToelichting:
    "70% van de kosten, tot maximaal € 13.000 inclusief btw per koopappartement. Andere subsidies mogen gebruikt worden om de eigen bijdrage mee te financieren. De kosten zijn gemiddeld minimaal € 1.000 per appartement.",
  beperktTot: "isolatie en glas, ventilatie",
  alleenAls:
    "het complex vóór 1991 is gebouwd, minimaal 4 woningen heeft, niet voor sloop-nieuwbouw is aangewezen en minimaal 1 eigenaar er sinds 1 januari 2022 woont",
  voorWie: "VvE's in Appingedam Centrum (9901), Delfzijl Noord (9933), Delfzijl West en Centrum (9934) en Farmsum (9936).",
  belangrijksteVoorwaarde: `De ledenvergadering stemt in met de aanvraag, en je vraagt aan vóór de werkzaamheden starten. Volgens de gemeente verbetert het energielabel met minimaal 3 stappen of wordt het minstens label B. ${VOLGORDE}`,
  bronUrl: "https://www.eemsdelta.nl/subsidie-volkshuisvestingsfonds-voor-verenigingen-van-eigenaren",
  maatregelen: ["isolatie", "ventilatie"],
  doelgroepen: ["vve"],
};

// ---------------------------------------------------------------------------
// Groningen (stad)
// ---------------------------------------------------------------------------

// Cluster 5: de huisnummerreeksen uit de toelichting bij het aanwijzingsbesluit,
// naar postcode via PDOK. Een postcode kan ook huisnummers buiten de reeks hebben,
// dus `alleenAls` noemt het aanwijzingsbesluit. De andere clusters staan er niet
// bij: de termijn van Paddepoel Midden-West liep af op 31 december 2025, en de
// Aquamarijnflat en Watermanflat vallen onder een oudere versie van de regeling.
export const GRONINGEN_VHF_CLUSTER5: Postcodegebied = {
  naam: "Volkshuisvestingsfonds Groningen, cluster 5 (Selwerd West en Paddepoel Noord)",
  bron: "https://lokaleregelgeving.overheid.nl/CVDR770392 (toelichting, adrestabel)",
  versie: "CVDR770392 (rectificatie van 27-11-2026), adressen naar postcode via PDOK",
  vastgesteld: VASTGESTELD,
  postcodes: [
    "9741 LB", "9741 LC", "9741 LJ", "9741 LK", "9741 LN", "9741 LP",
    "9741 LR", "9741 LS", "9741 LT", "9741 LV", "9741 NC", "9741 ND",
    "9742 EK", "9742 ES", "9742 ET", "9742 EV",
    "9742 JK", "9742 JL", "9742 JM", "9742 JN", "9742 JR", "9742 JS", "9742 JW",
    "9742 KA", "9742 KH", "9742 KJ", "9742 KK", "9742 KL", "9742 KM", "9742 KN",
  ],
};

// Aanwijzingsbesluit CVDR770392 (adressen, aanvragen van 1 januari 2027 tot en met
// 1 januari 2029) en paragraaf 8.15 van de Nadere regels subsidie gemeente
// Groningen, https://lokaleregelgeving.overheid.nl/CVDR123111: WOZ en bouwjaar
// (art. 8:97), maatregelen (8:98), bedrag en eigen bijdrage (8:99), meedoen met de
// clusteraanpak (8:101), inkomen als weigeringsgrond (8:102). Aanvragen kan nog niet
// op het moment van toevoegen; de omschrijving noemt daarom de startdatum.
export const GRONINGEN_VHF: SubsidieRegeling = {
  id: "groningen-volkshuisvestingsfonds-selwerd-paddepoel",
  titel: "Volkshuisvestingsfonds Groningen: Selwerd West en Paddepoel Noord",
  niveau: "gemeente",
  type: "subsidie",
  aanbieder: "Gemeente Groningen",
  omschrijving:
    "Subsidie voor isolatie en ventilatie binnen de gezamenlijke aanpak van de gemeente in aangewezen straten. Aanvragen kan van 1 januari 2027 tot en met 1 januari 2029.",
  bedragIndicatie: "tot € 10.000",
  bedragToelichting:
    "Maximaal 25% van de noodzakelijke kosten, tot maximaal € 10.000 per woning of appartement. Je betaalt zelf een eigen bijdrage van 25%.",
  looptAfOp: "2029-01-01T23:00:00Z",
  beperktTot: "isolatie en glas, ventilatie",
  alleenAls:
    "je huisnummer in het aanwijzingsbesluit staat, je er zelf woont, je woning vóór 1975 is gebouwd, de WOZ-waarde maximaal € 390.000 is (prijspeil 1 januari 2024) en je meedoet met de aanpak van de gemeente",
  voorWie: "Eigenaren die zelf in hun woning wonen, en VvE's, in aangewezen delen van Selwerd West en Paddepoel Noord.",
  belangrijksteVoorwaarde:
    "De maatregelen staan in de maatregelencatalogus van Nij Begun en zijn volgens je isolatieplan nodig. De gemeente kan de aanvraag weigeren als je inkomen maximaal 140% van het sociaal minimum is.",
  bronUrl: "https://lokaleregelgeving.overheid.nl/CVDR770392",
  maatregelen: ["isolatie", "ventilatie"],
  doelgroepen: ["woningeigenaar", "vve"],
};

// `bronTitelBevat` is bewust smal: in dezelfde gemeenten levert Milieu Centraal
// soms andere regelingen of leningen met de gemeentenaam in de titel.
const gemeten = (postcode: string) => `Milieu Centraal leverde hem op ${VASTGESTELD} niet (getest met ${postcode}).`;

export const AANVULLINGEN_GEMEENTEN: LokaleAanvulling[] = [
  {
    regeling: HOGELAND_ISOLATIE,
    alleenIn: HET_HOGELAND,
    bronTitelBevat: "isolatiesubsidie Het Hogeland",
    waarom: `Gemeente Het Hogeland, hele gemeente. ${gemeten("9977 TC")}`,
  },
  {
    regeling: MIDDEN_GRONINGEN_ISOLATIE,
    alleenIn: MIDDEN_GRONINGEN,
    bronTitelBevat: "Lokale Aanpak Isolatie",
    waarom: `Gemeente Midden-Groningen, hele gemeente. ${gemeten("9601 HA")}`,
  },
  {
    regeling: MIDDEN_GRONINGEN_INSTALLATIES,
    alleenIn: MIDDEN_GRONINGEN,
    bronTitelBevat: "duurzame energie-installaties",
    waarom: `Gemeente Midden-Groningen, hele gemeente. ${gemeten("9601 HA")}`,
  },
  {
    regeling: HOOGEZAND_VHF,
    alleenIn: HOOGEZAND_VHF_GEBIED,
    bronTitelBevat: "Volkshuisvestingsfonds",
    waarom: `Gemeente Midden-Groningen, aangewezen adressen in Hoogezand. ${gemeten("9601 HA en 9602 AA")}`,
  },
  {
    regeling: PEKELA_WARMTESUBSIDIE,
    alleenIn: PEKELA,
    bronTitelBevat: "Pekela Geeft Gas",
    waarom: `Gemeente Pekela, hele gemeente. ${gemeten("9665")}`,
  },
  {
    regeling: STADSKANAAL_ONDERHOUD,
    alleenIn: STADSKANAAL,
    bronTitelBevat: "achterstallig onderhoud",
    waarom: `Gemeente Stadskanaal, hele gemeente. ${gemeten("9502")}`,
  },
  {
    regeling: STADSKANAAL_VHF,
    alleenIn: STADSKANAAL_VHF_GEBIED,
    bronTitelBevat: "Volkshuisvestingsfonds",
    waarom: `Gemeente Stadskanaal, Maarsveld en Musselkanaal. ${gemeten("9502 en 9581")}`,
  },
  {
    regeling: OLDAMBT_VHF,
    alleenIn: OLDAMBT_VHF_GEBIED,
    bronTitelBevat: "Volkshuisvestingsfonds",
    waarom: `Gemeente Oldambt, Bad Nieuweschans en Winschoten-Zuid. ${gemeten("9693 en 9673")}`,
  },
  {
    regeling: WESTERWOLDE_WONINGVERBETERING,
    alleenIn: WESTERWOLDE_WONINGVERBETERING_GEBIED,
    bronTitelBevat: "woningverbetering",
    waarom: `Gemeente Westerwolde, Bellingwolde en Vlagtwedde. ${gemeten("9695 en 9541")}`,
  },
  {
    regeling: MOL_DORPEN_AARDGASVRIJ,
    alleenIn: MOL_DORPEN,
    bronTitelBevat: "MOL-dorpen",
    waarom: `Gemeente Westerkwartier, Midwolde, Oostwold en Lettelbert. ${gemeten("9355, 9827 en 9828")}`,
  },
  {
    regeling: GARNWERD_WARMTEPOMP,
    alleenIn: GARNWERD,
    bronTitelBevat: "Garnwerd",
    waarom: `Gemeente Westerkwartier, Garnwerd. ${gemeten("9893")}`,
  },
  {
    regeling: EEMSDELTA_VHF_VVE,
    alleenIn: EEMSDELTA_VHF_VVE_GEBIED,
    bronTitelBevat: "Volkshuisvestingsfonds",
    waarom: `Gemeente Eemsdelta, VvE's in vier wijken en dorpen. ${gemeten("9901 en 9934")}`,
  },
  {
    regeling: GRONINGEN_VHF,
    alleenIn: GRONINGEN_VHF_CLUSTER5,
    bronTitelBevat: "Volkshuisvestingsfonds",
    waarom: `Gemeente Groningen, cluster 5 in Selwerd West en Paddepoel Noord. ${gemeten("9741 en 9742")}`,
  },
];
