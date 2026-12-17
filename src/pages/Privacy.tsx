import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Seo } from "@/components/Seo";

// Maakt van `[tekst](https://…)` in een sectietekst een echte link. De teksten
// blijven zo gewone strings (met `pre-line` voor de alinea's), en een verwijzing
// zoals naar de Turnstile Privacy Addendum is toch aan te klikken.
const LINK_RE = /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g;

function metLinks(tekst: string) {
  const delen = [];
  let vanaf = 0;
  for (const m of tekst.matchAll(LINK_RE)) {
    delen.push(tekst.slice(vanaf, m.index));
    delen.push(
      <a
        key={m.index}
        href={m[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary underline underline-offset-2 hover:text-accent-hover"
      >
        {m[1]}
      </a>,
    );
    vanaf = (m.index ?? 0) + m[0].length;
  }
  delen.push(tekst.slice(vanaf));
  return delen;
}

const sections = [
  {
    title: "1. Wie zijn wij?",
    content: `Voortraject VOF (hierna: "Voortraject", "wij" of "ons"), gevestigd aan de Viaductstraat 3-15, 9725 BG te Groningen en ingeschreven bij de Kamer van Koophandel onder nummer 42066892, is verwerkingsverantwoordelijke in de zin van artikel 4, onderdeel 7, van de Algemene verordening gegevensbescherming (AVG).

Voortraject begeleidt woningeigenaren (bewoners) en ondersteunt uitvoerende verduurzamingsbedrijven (uitvoerders) in het voortraject van isolatie- en verduurzamingsprojecten, voornamelijk in Groningen en Noord-Drenthe en mede in het kader van de subsidieregelingen onder Nij Begun. Onze dienstverlening omvat onder meer advisering, woningopname (schouw), het opstellen van offertes, het koppelen van bewoners aan uitvoerders en het samen met bewoners indienen van subsidieaanvragen.

In deze privacyverklaring leggen wij uit welke persoonsgegevens wij verwerken, met welk doel, op welke grondslag en welke rechten u daarbij heeft.

Heeft u vragen of wilt u een verzoek indienen? Neem contact met ons op via info@voortraject.nl.`,
  },
  {
    title: "2. Op wie is deze verklaring van toepassing?",
    content: `Deze privacyverklaring geldt voor de verwerking van persoonsgegevens van:

• bewoners en (potentiële) opdrachtgevers;
• contactpersonen van uitvoerders en samenwerkingspartners;
• bezoekers van onze website;
• overige personen met wie wij contact hebben in het kader van onze dienstverlening.`,
  },
  {
    title: "3. Welke persoonsgegevens verwerken wij?",
    content: `Afhankelijk van uw relatie tot Voortraject verwerken wij onder meer:

• Identificatie- en contactgegevens: naam, adres, postcode, woonplaats, telefoonnummer en e-mailadres;
• Gegevens over de woning: adres, bouwjaar, energielabel en andere energiegegevens, gewenste en uitgevoerde isolatie- en verduurzamingsmaatregelen, en foto's die tijdens de woningopname (schouw) worden gemaakt;
• Subsidie- en dossiergegevens: gegevens over uw aanvraag, het advies, de offerte en de voortgang van uw traject;
• Financiële gegevens: bankrekeningnummer (IBAN) en administratieve gegevens die nodig zijn voor de afhandeling van de dienstverlening;
• Burgerservicenummer (BSN): uitsluitend tijdelijk en alleen wanneer dit voor de subsidieaanvraag nodig is: bij een inkomensafhankelijke subsidie van het SNN (op de inkomensverklaring) en bij een ISDE-aanvraag bij de RVO (zie paragraaf 5);
• Gegevens voor een ISDE-aanvraag bij de RVO: naast uw BSN ook uw bankrekeningnummer (IBAN) en uw geboortedatum, uitsluitend tijdelijk (zie paragraaf 5);
• Gegevens van een digitale ondertekening: tekent u het machtigingsformulier voor een ISDE-aanvraag op uw persoonlijke pagina op mijn.voortraject.nl, dan leggen wij uw handtekening (of de naam die u typt), het tijdstip, uw IP-adres en de gegevens van uw browser vast, als bewijs van de machtiging;
• Zakelijke gegevens van uitvoerders: bedrijfsnaam, contactpersoon, zakelijke contactgegevens en KvK-gegevens;
• Gespreksopnames: opnames van telefoongesprekken die u met ons voert en de uitwerking (transcriptie) en samenvatting daarvan (zie paragraaf 6);
• Technische gegevens: IP-adres, apparaatgegevens en gegevens over uw gebruik van onze website.`,
  },
  {
    title: "4. Waar komen uw gegevens vandaan?",
    content: `Wij verkrijgen persoonsgegevens:

• van u zelf, wanneer u contact met ons opneemt of gebruikmaakt van onze dienstverlening;
• van uitvoerders en samenwerkingspartners, in het kader van een gezamenlijk traject;
• uit openbare bronnen en registers, waaronder de Basisregistratie Adressen en Gebouwen (BAG), het Kadaster en de kaart- en luchtfotodienst PDOK, het Handelsregister van de Kamer van Koophandel en de energielabeldatabase EP-online. Wanneer u in onze subsidiecheck uw postcode en huisnummer invult, tonen wij op basis daarvan een luchtfoto van uw woning (PDOK) en het eventueel geregistreerde energielabel (EP-online).

Wanneer wij gegevens van uitvoerders of hun contactpersonen uit openbare bronnen verkrijgen, informeren wij de betrokkene daarover overeenkomstig artikel 14 AVG.`,
  },
  {
    title: "5. Verwerking van het burgerservicenummer (BSN) en de gegevens voor een ISDE-aanvraag",
    content: `Voor bepaalde inkomensafhankelijke subsidies moet bij de aanvraag een inkomensverklaring van de Belastingdienst worden meegestuurd. Op deze inkomensverklaring staat het burgerservicenummer (BSN) van de aanvrager vermeld. In die gevallen verwerken wij dus tijdelijk een BSN.

Wij verwerken het BSN uitsluitend om de subsidieaanvraag, op basis van de door u verstrekte machtiging, samen met u of namens u bij het Samenwerkingsverband Noord-Nederland (SNN) in te dienen. Wij gebruiken het BSN voor geen enkel ander doel.

Vraagt u via ons de ISDE-subsidie aan bij de Rijksdienst voor Ondernemend Nederland (RVO), dan vraagt de RVO bij de aanvraag uw burgerservicenummer, uw bankrekeningnummer (IBAN), waarop de RVO de subsidie uitbetaalt, en uw geboortedatum. Die vult u zelf in op uw persoonlijke pagina op mijn.voortraject.nl. Wij gebruiken deze gegevens uitsluitend om uw ISDE-aanvraag bij de RVO in te dienen, bewaren ze versleuteld en verwijderen ze automatisch zodra de aanvraag is ingediend, en in elk geval uiterlijk 90 dagen nadat u ze heeft ingevuld. Wie van ons deze gegevens inziet, leggen wij vast.

Wij bewaren het BSN niet langer dan nodig. Het document met daarop uw BSN verwijderen wij automatisch binnen een week nadat wij het besluit van het SNN over de subsidieaanvraag hebben ontvangen. Tot dat besluit kan het SNN nog vragen stellen over de aanvraag; daarom moet het document tot dat moment beschikbaar blijven. Wijst het SNN de aanvraag af, dan bewaren wij het document totdat een eventueel bezwaar tegen dat besluit is afgerond, maar nooit langer dan zes maanden na het besluit. Daarna kunnen wij in uw dossier nog wel vastleggen of u op basis van de inkomenstoets in aanmerking komt voor een bepaalde (hogere) subsidie, maar uitsluitend de uitkomst, dus zonder uw BSN en zonder de onderliggende inkomensverklaring.`,
  },
  {
    title: "6. Opnemen van telefoongesprekken",
    content: `Wij nemen de telefoongesprekken op die u met ons voert. Aan het begin van het gesprek hoort u daarvan een melding.

Wij nemen gesprekken op om de kwaliteit van onze dienstverlening te bewaken en onze medewerkers op te leiden, om vast te leggen wat er met u is afgesproken over uw traject, en om een klacht of een verschil van inzicht over een gesprek te kunnen nagaan. Grondslag: gerechtvaardigd belang (artikel 6, eerste lid, onderdeel f, AVG).

Van een opname laten wij met software een uitwerking (transcriptie) en een samenvatting maken, zodat de gemaakte afspraken in uw dossier terechtkomen. Er worden hierbij geen geautomatiseerde besluiten over u genomen (zie paragraaf 12).

Alleen medewerkers voor wie dat voor hun werk noodzakelijk is, kunnen een opname terugluisteren of teruglezen. Wij bewaren de opname zolang uw dossier loopt en verwijderen deze daarna (zie paragraaf 10).

Wilt u niet dat uw gesprek wordt opgenomen, dan kunt u daartegen bezwaar maken (zie paragraaf 16). Laat dit bij voorkeur aan het begin van het gesprek weten. U kunt uw vraag ook per e-mail aan ons stellen via info@voortraject.nl.`,
  },
  {
    title: "7. Voor welke doeleinden en op welke grondslag verwerken wij uw gegevens?",
    content: `Wij verwerken uw persoonsgegevens voor de volgende doeleinden, telkens op basis van een van de grondslagen uit artikel 6 AVG:

• Het uitvoeren van onze overeenkomst met u of met een uitvoerder, waaronder advisering, woningopname, het opstellen van offertes en het begeleiden van uw traject. Grondslag: uitvoering van de overeenkomst of precontractuele maatregelen.
• Het samen met u indienen van subsidieaanvragen bij het SNN of de RVO. Grondslag: uitvoering van de overeenkomst. U verstrekt ons hiervoor een machtiging. Die machtiging geeft ons de bevoegdheid om de aanvraag samen met u of namens u in te dienen; zij betreft uw vertegenwoordiging en is geen afzonderlijke grondslag voor gegevensverwerking.
• Het koppelen van bewoners aan een geschikte uitvoerder en het delen van de daarvoor benodigde gegevens. Grondslag: uitvoering van de overeenkomst.
• De administratieve en financiële afhandeling van onze dienstverlening. Grondslag: uitvoering van de overeenkomst en wettelijke verplichting.
• Het voldoen aan wettelijke verplichtingen, waaronder de fiscale bewaarplicht. Grondslag: wettelijke verplichting.
• Het onderhouden van contact en het verbeteren van onze dienstverlening. Grondslag: gerechtvaardigd belang.
• Het vragen en delen van een beoordeling van de uitvoerder, om de kwaliteit te bewaken. Grondslag: gerechtvaardigd belang.
• Het opnemen van telefoongesprekken voor kwaliteitsbewaking en opleiding, het vastleggen van gemaakte afspraken en de afhandeling van klachten. Grondslag: gerechtvaardigd belang (zie paragraaf 6).
• Het benaderen van uitvoerders en relaties met informatie over onze dienstverlening. Grondslag: gerechtvaardigd belang; waar wettelijk vereist vragen wij uw toestemming.
• Het beheren en beveiligen van onze website. Grondslag: gerechtvaardigd belang.
• Het meten welke advertenties tot een aanvraag leiden (Meta-pixel, zie paragraaf 8). Grondslag: toestemming.
• Het meten waar bezoekers vastlopen in de aanmeldroute op mijn.voortraject.nl, om die te verbeteren (Microsoft Clarity, zie paragraaf 8). Grondslag: toestemming (artikel 6, eerste lid, onderdeel a, AVG).`,
  },
  {
    title: "8. Met wie delen wij uw gegevens?",
    content: `Uitvoerders en samenwerkingspartners. Om uw verduurzamingstraject uit te voeren, delen wij de daarvoor noodzakelijke gegevens met de door u gekozen of aan u gekoppelde uitvoerder.

Samenwerkingsverband Noord-Nederland (SNN). Voor het indienen van een subsidieaanvraag verstrekken wij de daarvoor benodigde gegevens aan het SNN. Bij een inkomensafhankelijke subsidie hoort daar de inkomensverklaring met uw BSN bij; wij dienen deze namens of samen met u in en verwijderen het document binnen een week nadat wij het besluit van het SNN over de subsidieaanvraag hebben ontvangen (zie paragraaf 5).

Rijksdienst voor Ondernemend Nederland (RVO). Voor het indienen van een ISDE-aanvraag verstrekken wij de daarvoor benodigde gegevens aan de RVO, waaronder uw BSN, uw bankrekeningnummer (IBAN) en uw geboortedatum (zie paragraaf 5).

Verwerkers. Voor onze dienstverlening maken wij gebruik van ICT-leveranciers die in onze opdracht persoonsgegevens verwerken, waaronder leveranciers van onze database, hosting, e-mail, automatisering, telefonie, boekhouding, digitaal ondertekenen, websiteanalyse, AI-ondersteuning en cookiebeheer. Met deze partijen sluiten wij verwerkersovereenkomsten conform artikel 28 AVG.

WhatsApp. Wij kunnen u via WhatsApp berichten sturen over uw aanvraag, uw offertes en uw tevredenheid, bijvoorbeeld met een link waarmee u uw offerte kunt bekijken. Daarvoor delen wij uw naam en telefoonnummer met WhatsApp Ireland Ltd. (onderdeel van Meta), die deze gegevens als verwerker in onze opdracht verwerkt. Wilt u geen WhatsApp-berichten meer van ons ontvangen? Stuur dan STOP als antwoord op een van onze berichten.

Beoordeling van de uitvoerder. Na de uitvoering vragen wij u via WhatsApp om een beoordeling van de uitvoerder. Die beoordeling, dus uw cijfer, uw antwoorden en uw naam, delen wij met die uitvoerder, om de kwaliteit van het werk te bewaken.

Om onze formulieren te beschermen tegen spam en bots gebruiken wij Cloudflare Turnstile. In de [Turnstile Privacy Addendum](https://www.cloudflare.com/turnstile-privacy-policy/) leest u hoe Cloudflare daarbij met uw gegevens omgaat.

Om typefouten in uw e-mailadres te voorkomen, controleren onze formulieren of er op het domein van uw e-mailadres mail kan aankomen; daarvoor gaat alleen het deel na de @ (bijvoorbeeld "gmail.com"), niet uw volledige e-mailadres, naar de DNS-dienst van Cloudflare.

Vraagt u in de subsidiecheck een overzicht aan, dan controleren wij ook of uw e-mailadres bestaat. Dat gebeurt al tijdens het invullen, zodat u een typefout meteen kunt verbeteren. Daarvoor gaat uw volledige e-mailadres naar Verifalia (Cobisi Research, Italië). Wij bewaren de uitkomst, zodat hetzelfde adres niet steeds opnieuw wordt gecontroleerd.

Microsoft Clarity. Op mijn.voortraject.nl, waar u zich aanmeldt voor onze subsidiedienst en uw persoonlijke pagina vindt, gebruiken wij Microsoft Clarity van Microsoft Corporation, die de gegevens als verwerker in onze opdracht verwerkt. Zo zien wij waar bezoekers in de aanmeldroute vastlopen en kunnen wij die verbeteren. Clarity maakt heatmaps en opnames van een bezoek (muisbewegingen, klikken en scrollen) en geeft door welke stap van de aanmelding u bereikt. Clarity laadt pas nadat u in de balk onderaan de pagina op "Akkoord" heeft geklikt; zonder uw toestemming wordt Clarity niet geladen. Alles wat u invult en de inhoud van uw persoonlijke pagina worden afgeschermd en niet naar Microsoft gestuurd. Alleen de vaste teksten van de aanmeldroute, zoals de vragen en de knoppen, zijn zichtbaar. Uw persoonlijke inloglinks geven wij niet door. Microsoft kan de gegevens in de Verenigde Staten verwerken en is gecertificeerd onder het EU-VS Data Privacy Framework (zie paragraaf 9). Hoe lang Clarity de gegevens bewaart, leest u in paragraaf 10. U kunt uw toestemming altijd intrekken: klik onderaan de pagina op "Cookies" en kies "Liever niet". Clarity stopt dan en laadt bij een volgend bezoek niet meer. Uw keuze wordt in uw browser bewaard; op een ander apparaat of in een andere browser vragen wij het opnieuw.

Meta-pixel. Om te meten welke advertenties op Facebook en Instagram tot een aanvraag leiden, gebruiken wij de Meta-pixel van Meta Platforms Ireland Ltd. De pixel laadt alleen na toestemming via het cookievenster. Meta ontvangt dan welke pagina's bezocht worden, of er een aanvraag is gedaan en technische gegevens zoals het IP-adres. Naam, e-mailadres, telefoonnummer en adres sturen wij niet naar Meta. Voor het verzamelen en doorgeven van deze gegevens zijn wij samen met Meta verantwoordelijk (artikel 26 AVG); wat Meta er daarna mee doet, valt onder het privacybeleid van Meta. Zie ook de cookieverklaring.

Wij verstrekken uw persoonsgegevens niet aan derden voor hun eigen commerciële doeleinden, behalve via de Meta-pixel hierboven, en alleen na toestemming.`,
  },
  {
    title: "9. Doorgifte buiten de Europese Economische Ruimte (EER)",
    content: `Wij verwerken uw gegevens bij voorkeur binnen de EER. Onze database en een deel van onze systemen zijn in de EER ondergebracht.

Voor websiteanalyse, e-mail, AI-ondersteuning en de beveiliging van onze formulieren maken wij gebruik van diensten van Amerikaanse partijen (waaronder Google, Microsoft, Cloudflare en Anthropic). Hierbij kunnen persoonsgegevens naar de Verenigde Staten worden doorgegeven. Dat geldt ook voor de gegevens die Meta via de Meta-pixel ontvangt. Deze doorgifte vindt plaats op basis van het EU-VS Data Privacy Framework en/of de standaardcontractbepalingen van de Europese Commissie, met inachtneming van hoofdstuk V AVG en passende waarborgen.`,
  },
  {
    title: "10. Hoe lang bewaren wij uw gegevens?",
    content: `Wij bewaren uw persoonsgegevens niet langer dan noodzakelijk. Wij hanteren de volgende bewaartermijnen:

• Projectdossiers (waaronder contact-, woning- en dossiergegevens): tot 10 jaar na afronding van het traject, mede met het oog op mogelijke aansprakelijkheid en de daarvoor geldende verjaringstermijnen. Voor subsidiestukken geldt een eigen, kortere termijn (zie hieronder). Beeldmateriaal van de woningopname bewaren wij niet langer dan nodig voor de uitvoering en eventuele garantie- of aansprakelijkheidsvragen;
• Subsidiestukken (zoals het machtigingsformulier, offertes, facturen en betaalbewijzen): 5 jaar na het einde van de subsidie, omdat het SNN of de RVO tot die tijd om de stukken kan vragen;
• Een digitaal ondertekend machtigingsformulier en de gegevens van die ondertekening (handtekening, tijdstip, IP-adres en browser): even lang als de subsidiestukken, omdat de RVO om de machtiging kan vragen;
• Administratieve en financiële gegevens: 7 jaar, op grond van de fiscale bewaarplicht;
• Inkomensverklaring met BSN: wij verwijderen het document met het BSN automatisch binnen een week nadat wij het besluit van het SNN over de subsidieaanvraag hebben ontvangen. Bij een afwijzing bewaren wij het document totdat een eventueel bezwaar is afgerond, maar nooit langer dan zes maanden na het besluit (zie paragraaf 5);
• BSN, bankrekeningnummer (IBAN) en geboortedatum voor een ISDE-aanvraag: tot de aanvraag bij de RVO is ingediend, en nooit langer dan 90 dagen na ontvangst (zie paragraaf 5);
• Gespreksopnames van telefoongesprekken: zolang uw dossier loopt; daarna verwijderen wij de opname en de uitwerking daarvan. Afspraken die voor uw traject van belang zijn, leggen wij als aantekening in uw dossier vast; die aantekening valt onder de bewaartermijn voor projectdossiers;
• Gegevens van Microsoft Clarity: opnames van een bezoek 30 dagen; heatmaps, klikgegevens en opnames die wij markeren om later terug te kijken 9 maanden. Daarna verwijdert Microsoft deze gegevens;
• Websitegegevens: maximaal 2 jaar.`,
  },
  {
    title: "11. Beveiliging",
    content: `Wij nemen passende technische en organisatorische maatregelen om uw persoonsgegevens te beschermen tegen verlies of onrechtmatige verwerking. Denk aan toegangsbeperking tot onze systemen, versleuteling van gegevens, dataminimalisatie en het onderbrengen van onze database binnen de EER. Documenten met een BSN verwerken wij alleen tijdelijk en met extra terughoudendheid, en wij verwijderen deze automatisch binnen een week nadat wij het besluit van het SNN over de subsidieaanvraag hebben ontvangen, of bij een afwijzing uiterlijk zes maanden na het besluit. Het BSN, het bankrekeningnummer en de geboortedatum voor een ISDE-aanvraag bewaren wij versleuteld en verwijderen wij zodra de aanvraag is ingediend, uiterlijk na 90 dagen (zie paragraaf 5).`,
  },
  {
    title: "12. Geautomatiseerde besluitvorming",
    content: `Wij nemen geen besluiten met rechtsgevolgen of vergelijkbare ingrijpende gevolgen voor u op basis van uitsluitend geautomatiseerde verwerking, zoals bedoeld in artikel 22 AVG.

Wij maken bij onze werkzaamheden wel gebruik van software, waaronder AI-ondersteuning, voor het opstellen van conceptberichten, voor het uitwerken en samenvatten van telefoongesprekken (zie paragraaf 6) en voor interne signalering over de voortgang van dossiers. Hierbij worden geen geautomatiseerde besluiten over personen genomen; beslissingen worden altijd door een medewerker genomen.`,
  },
  {
    title: "13. Cookies",
    content: `Onze website maakt gebruik van cookies. Meer informatie hierover vindt u in onze afzonderlijke cookieverklaring.`,
  },
  {
    title: "14. Functionaris voor gegevensbescherming",
    content: `Wij hebben geen functionaris voor gegevensbescherming aangesteld, omdat wij daartoe op grond van artikel 37 AVG niet verplicht zijn.`,
  },
  {
    title: "15. Bent u verplicht uw gegevens te verstrekken?",
    content: `U bent niet verplicht ons uw persoonsgegevens te verstrekken. Houd er wel rekening mee dat wij zonder bepaalde gegevens onze overeenkomst niet kunnen aangaan of onze dienstverlening niet (volledig) kunnen uitvoeren, bijvoorbeeld wanneer wij een subsidieaanvraag samen met u willen indienen.`,
  },
  {
    title: "16. Uw rechten",
    content: `U heeft het recht op inzage in uw persoonsgegevens en op rectificatie, verwijdering, beperking van de verwerking, overdraagbaarheid van uw gegevens en het recht van bezwaar tegen de verwerking.

Tegen verwerking van uw gegevens voor direct marketing kunt u te allen tijde bezwaar maken. Wij staken die verwerking dan zonder dat u daarvoor een reden hoeft op te geven.

Verwerken wij gegevens op basis van uw toestemming, dan kunt u die toestemming op elk moment intrekken. Dit laat de rechtmatigheid van de verwerking vóór de intrekking onverlet.

U kunt uw verzoek richten aan info@voortraject.nl. Daarnaast heeft u het recht een klacht in te dienen bij de Autoriteit Persoonsgegevens.`,
  },
  {
    title: "17. Wijzigingen",
    content: `Wij kunnen deze privacyverklaring wijzigen. De meest actuele versie publiceren wij op onze website.`,
  },
];

const Privacy = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Seo
        title="Privacyverklaring | Voortraject"
        description="Lees hier de privacyverklaring van Voortraject. Wij leggen uit welke persoonsgegevens wij verwerken, met welk doel en welke rechten u heeft."
        path="/privacy"
      />
      <Header />
      <main className="flex-1">
        <section className="py-12 md:py-20">
          <div className="container-content max-w-3xl mx-auto">
            <h1 className="hs-h2 text-[24px] md:text-[40px]">
              Privacyverklaring Voortraject
            </h1>
            <p className="hs-tekst mt-2 mb-8 text-[15px] italic md:mb-10">
              Versie 10 december 2026
            </p>

            {sections.map((section) => (
              <div key={section.title} className="mb-8 md:mb-10">
                <h2 className="hs-h3 mb-3">
                  {section.title}
                </h2>
                <div className="hs-tekst text-[15px] leading-[1.7] md:text-[16px] whitespace-pre-line">
                  {metLinks(section.content)}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Privacy;
