import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

// Dertien gemeentelijke subsidies die Milieu Centraal op 2026-12-07 niet leverde.
// Deze tests houden vast waar, voor wie en tot wanneer elke kaart verschijnt. Zie
// src/lib/subsidies/aanvullingenGemeenten.ts.

import { SubsidieCard } from "@/components/subsidiecheck/SubsidieCard";
import {
  AANVULLINGEN_GEMEENTEN,
  GRONINGEN_VHF_CLUSTER5,
  HET_HOGELAND,
  HOGELAND_ISOLATIE,
  HOOGEZAND_VHF,
  HOOGEZAND_VHF_GEBIED,
  MIDDEN_GRONINGEN,
  STADSKANAAL_VHF,
  WESTERWOLDE_WONINGVERBETERING,
} from "@/lib/subsidies/aanvullingenGemeenten";
import { LOKALE_AANVULLINGEN, pasLokaleAanvullingenToe } from "@/lib/subsidies/lokaleAanvullingen";
import { topBedragen, type Bewonertype, type Maatregel, type SubsidieRegeling } from "@/lib/subsidies/types";

const NU = new Date("2026-12-07T12:00:00Z");
const KAARTEN = AANVULLINGEN_GEMEENTEN.map((a) => a.regeling);
const NIEUW = new Set(KAARTEN.map((r) => r.id));

type Vraag = { bewonertype?: Bewonertype; maatregelen?: Maatregel[]; nu?: Date; bron?: SubsidieRegeling[] };
const lijst = (postcode: string, { bewonertype = "woningeigenaar", maatregelen = [], nu = NU, bron = [] }: Vraag = {}) =>
  pasLokaleAanvullingenToe(bron, { postcode, bewonertype, maatregelen }, LOKALE_AANVULLINGEN, nu);
/** Alleen de kaarten uit aanvullingenGemeenten.ts, op id. */
const erbij = (postcode: string, vraag: Vraag = {}) =>
  lijst(postcode, vraag)
    .map((r) => r.id)
    .filter((id) => NIEUW.has(id));

const HOGELAND = "het-hogeland-aanvullende-isolatiesubsidie";
const MG_ISOLATIE = "midden-groningen-lokale-aanpak-isolatie";
const MG_INSTALLATIES = "midden-groningen-duurzame-energie-installaties";
const HOOGEZAND = "midden-groningen-volkshuisvestingsfonds-hoogezand";
const PEKELA = "pekela-warmtesubsidie-pekela-geeft-gas";
const SK_ONDERHOUD = "stadskanaal-achterstallig-onderhoud-bij-isolatie";
const SK_VHF = "stadskanaal-volkshuisvestingsfonds-woningverbetering";
const OLDAMBT_VHF = "oldambt-volkshuisvestingsfonds-woningverbetering";
const WESTERWOLDE = "westerwolde-woningverbetering";
const MOL = "westerkwartier-aardgasvrij-mol-dorpen";
const GARNWERD = "westerkwartier-warmtepomp-garnwerd";
const VVE = "eemsdelta-volkshuisvestingsfonds-vve";
const GRONINGEN = "groningen-volkshuisvestingsfonds-selwerd-paddepoel";

describe("waar ze verschijnen (woningeigenaar, alle maatregelen)", () => {
  it.each([
    ["9977TC", "Kloosterburen", [HOGELAND]],
    ["9951AA", "Winsum", [HOGELAND]],
    ["9601HA", "Hoogezand, adres op de lijst", [MG_ISOLATIE, MG_INSTALLATIES, HOOGEZAND]],
    ["9603AG", "Hoogezand, niet op de lijst", [MG_ISOLATIE, MG_INSTALLATIES]],
    ["9629PB", "Steendam: de aardgasvrije dorpen levert Milieu Centraal zelf", [MG_ISOLATIE, MG_INSTALLATIES]],
    ["9665SK", "Oude Pekela", [PEKELA]],
    ["9501AA", "Stadskanaal", [SK_ONDERHOUD]],
    ["9502AM", "Stadskanaal Maarsveld", [SK_ONDERHOUD, SK_VHF]],
    ["9581TJ", "Musselkanaal", [SK_ONDERHOUD, SK_VHF]],
    ["9693EB", "Bad Nieuweschans", [OLDAMBT_VHF]],
    ["9673BL", "Winschoten-Zuid", [OLDAMBT_VHF]],
    ["9671CD", "Winschoten, buiten het gebied", []],
    ["9695EN", "Bellingwolde", [WESTERWOLDE]],
    ["9541VH", "Vlagtwedde", [WESTERWOLDE]],
    ["9561AA", "Ter Apel: regeling nog niet ingegaan", []],
    ["9355TL", "Midwolde", [MOL]],
    ["9827PE", "Lettelbert", [MOL]],
    ["9828PJ", "Oostwold", [MOL]],
    ["9893TA", "Garnwerd", [GARNWERD]],
    ["9741LK", "Maluslaan, Selwerd West", [GRONINGEN]],
    ["9742KH", "Venuslaan, Paddepoel Noord", [GRONINGEN]],
    ["9741AA", "Selwerd, buiten het cluster", []],
    ["9712AA", "Groningen centrum", []],
    ["9641AA", "Veendam", []],
    ["9461AA", "Gieten (Aa en Hunze)", []],
    ["9301AA", "Roden (Noordenveld)", []],
    ["9471AA", "Zuidlaren (Tynaarlo)", []],
  ])("%s %s", (postcode, _plaats, verwacht) => {
    expect(erbij(postcode)).toEqual(verwacht);
  });

  it("Oldambt Verwarmt en het fonds voor koopwoningen blijven ernaast staan", () => {
    expect(lijst("9693EB").map((r) => r.id)).toHaveLength(3);
    expect(lijst("9901HT").map((r) => r.id)).toEqual(["eemsdelta-volkshuisvestingsfonds-koopwoningen"]);
  });
});

describe("voor wie en waarvoor", () => {
  it("het fonds voor VvE's alleen bij een VvE", () => {
    for (const pc of ["9901HT", "9933AA", "9934GD", "9936AA"]) {
      expect(erbij(pc, { bewonertype: "vve" }), pc).toEqual([VVE]);
      expect(erbij(pc), pc).toEqual([]);
    }
    expect(erbij("9902AA", { bewonertype: "vve" })).toEqual([]);
  });

  it("een huurder krijgt er geen", () => {
    for (const a of AANVULLINGEN_GEMEENTEN) {
      const pc = a.alleenIn.postcodes[0].replace(" ", "").padEnd(6, "A");
      expect(erbij(pc, { bewonertype: "huurder" }), a.regeling.id).toEqual([]);
    }
  });

  it("een verhuurder alleen waar de regeling particuliere verhuur noemt", () => {
    expect(KAARTEN.filter((r) => r.doelgroepen.includes("verhuurder")).map((r) => r.id)).toEqual([MOL, GARNWERD]);
  });

  it("de gekozen maatregel telt", () => {
    expect(erbij("9665SK", { maatregelen: ["isolatie"] })).toEqual([]);
    expect(erbij("9665SK", { maatregelen: ["warmtepomp"] })).toEqual([PEKELA]);
    expect(erbij("9601HA", { maatregelen: ["zonnepanelen"] })).toEqual([MG_INSTALLATIES]);
    expect(erbij("9601HA", { maatregelen: ["isolatie"] })).toEqual([MG_ISOLATIE, HOOGEZAND]);
    expect(erbij("9977TC", { maatregelen: ["warmtepomp"] })).toEqual([]);
  });
});

describe("tot wanneer", () => {
  // Laatste moment waarop de kaart er nog is, in Nederlandse tijd.
  it.each([
    [HOGELAND, "9977TC", "2026-12-31T23:59:59+01:00"],
    [MG_ISOLATIE, "9603AG", "2028-10-31T23:59:59+01:00"],
    [MG_INSTALLATIES, "9603AG", "2029-10-31T23:59:59+01:00"],
    [HOOGEZAND, "9601HA", "2030-12-31T23:59:59+01:00"],
    [PEKELA, "9665SK", "2035-12-31T23:59:59+01:00"],
    [SK_ONDERHOUD, "9501AA", "2034-12-31T23:59:59+01:00"],
    [SK_VHF, "9502AM", "2033-12-31T23:59:59+01:00"],
    [OLDAMBT_VHF, "9693EB", "2029-12-31T23:59:59+01:00"],
    [WESTERWOLDE, "9695EN", "2029-07-16T23:59:59+02:00"],
    [MOL, "9355TL", "2029-12-31T23:59:59+01:00"],
    [GARNWERD, "9893TA", "2027-10-31T23:59:59+01:00"],
    [GRONINGEN, "9741LK", "2029-01-01T23:59:59+01:00"],
  ])("%s", (id, postcode, laatste) => {
    const nu = new Date(laatste);
    expect(erbij(postcode, { nu })).toContain(id);
    expect(erbij(postcode, { nu: new Date(nu.getTime() + 1000) })).not.toContain(id);
  });

  it("alleen het fonds voor VvE's heeft geen einddatum (de regeling noemt er geen)", () => {
    expect(KAARTEN.filter((r) => !r.looptAfOp).map((r) => r.id)).toEqual([VVE]);
  });
});

describe("nooit dubbel", () => {
  it.each(AANVULLINGEN_GEMEENTEN.map((a) => [a.regeling.id, a] as const))("%s", (id, a) => {
    const postcode = a.alleenIn.postcodes[0].replace(" ", "").padEnd(6, "A");
    const bewonertype = a.regeling.doelgroepen[0];
    const vanMc = { ...a.regeling, id: "mc", titel: `Subsidie ${a.bronTitelBevat.toUpperCase()}` };
    expect(erbij(postcode, { bewonertype })).toContain(id);
    expect(erbij(postcode, { bewonertype, bron: [vanMc] })).not.toContain(id);
  });

  it("andere regelingen van dezelfde gemeente houden onze kaart niet tegen (titels van 2026-12-07)", () => {
    const mc = (titel: string) => ({ ...HOGELAND_ISOLATIE, id: titel, titel });
    expect(erbij("9977TC", { bron: [mc("Gratis energieadvies Het Hogeland")] })).toEqual([HOGELAND]);
    expect(erbij("9502AM", { bron: [mc("Isolatiesubsidie Stadskanaal")] })).toEqual([SK_ONDERHOUD, SK_VHF]);
    expect(erbij("9695EN", { bron: [mc("Subsidie woningisolatie Westerwolde")] })).toEqual([WESTERWOLDE]);
  });
});

describe("de teksten", () => {
  it.each(KAARTEN.map((r) => [r.id, r] as const))("%s", (_id, r) => {
    expect(r.niveau).toBe("gemeente");
    expect(r.type).toBe("subsidie");
    expect(r.bronUrl).toMatch(/^https:\/\//);
    // Zonder voorwaarde zou het bedrag het grote getal bovenaan kunnen worden.
    expect(r.alleenAls).toBeTruthy();
    // De mail kapt alleenAls af op 300 tekens.
    expect(r.alleenAls!.length).toBeLessThanOrEqual(300);
    for (const veld of ["omschrijving", "bedragToelichting", "alleenAls", "voorWie", "belangrijksteVoorwaarde"] as const) {
      expect(r[veld], veld).toBeTruthy();
      expect(r[veld], veld).not.toMatch(/[—–]/);
      expect(r[veld], veld).not.toMatch(/\b(u|uw)\b/i);
    }
  });

  it("geen van de bedragen wordt het grote getal bovenaan", () => {
    expect(topBedragen(KAARTEN).subsidie).toBeUndefined();
  });

  it("Het Hogeland: bedrag, voorwaarden, einddatum en uitzondering op de kaart", () => {
    render(<SubsidieCard regeling={HOGELAND_ISOLATIE} />);
    expect(screen.getByText("Aanvullende isolatiesubsidie Het Hogeland")).toBeInTheDocument();
    expect(screen.getByText("tot € 2.700")).toBeInTheDocument();
    expect(screen.getByText(/^Alleen als je er zelf woont, je woning vóór 1994 is gebouwd/)).toBeInTheDocument();
    expect(HOGELAND_ISOLATIE.belangrijksteVoorwaarde).toMatch(/uiterlijk 31 december 2026 zijn uitgevoerd/);
  });

  it("onderhoud dat geen isolatie vergoedt, zegt dat in de omschrijving", () => {
    expect(STADSKANAAL_VHF.omschrijving).toMatch(/Niet voor isolatie/);
    expect(WESTERWOLDE_WONINGVERBETERING.omschrijving).toMatch(/Niet voor verduurzaming, zoals isolatie/);
  });

  it("VvE's Eemsdelta: geen labeleis (besluit Voortraject 2026-12-07)", () => {
    expect(JSON.stringify(KAARTEN.find((r) => r.id === VVE))).not.toMatch(/label/i);
  });

  it("Hoogezand toont alleen het bedrag uit het fonds, niet dat van ISDE en Nij Begun", () => {
    expect(HOOGEZAND_VHF.bedragIndicatie).toBe("tot € 7.500");
    expect(JSON.stringify(HOOGEZAND_VHF)).not.toMatch(/20\.000|40\.000/);
  });
});

describe("de postcodelijsten", () => {
  it("geen dubbele, en elk in de vorm 9999 of 9999 AA", () => {
    for (const a of AANVULLINGEN_GEMEENTEN) {
      const p = a.alleenIn.postcodes;
      expect(new Set(p).size, a.regeling.id).toBe(p.length);
      expect(p.every((x) => /^9\d{3}( [A-Z]{2})?$/.test(x)), a.regeling.id).toBe(true);
    }
  });

  it("aantallen volgens PDOK en de adreslijsten", () => {
    expect(HET_HOGELAND.postcodes).toHaveLength(45);
    expect(MIDDEN_GRONINGEN.postcodes).toHaveLength(29);
    expect(HOOGEZAND_VHF_GEBIED.postcodes).toHaveLength(97);
    expect(GRONINGEN_VHF_CLUSTER5.postcodes).toHaveLength(30);
  });
});
