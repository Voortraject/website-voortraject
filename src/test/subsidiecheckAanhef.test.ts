import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { isBruikbareVoornaam, mailAanhef } from "../../supabase/functions/subsidiecheck-mail/aanhef";

// De overzichtsmail begint met de voornaam en nooit met voorletters (besluit eigenaar
// 07-12-2026). Dezelfde gevallen staan in de CRM-repo in src/test/aanspreekNaam.test.ts.

describe("de aanhef van de overzichtsmail", () => {
  it.each(["H", "HJ", "H J", "H j p", "HJP", "H.", "H.J.", "H.J.P.", "JFK", "hj", "GJ", "JE", "Jp", "J-P", "Th."])(
    "voorletters: %s wordt Hallo",
    (voornaam) => {
      expect(isBruikbareVoornaam(voornaam)).toBe(false);
      expect(mailAanhef({ voornaam })).toBe("Hallo");
    },
  );

  it.each(["Herman", "Jan", "Tim", "JAN", "Jo", "JO", "Ed", "Bo", "Eva", "Roy", "Jan Willem", "Jan-Willem", "D'Arcy", "Émile", "Bü"])(
    "een echte voornaam: Hallo %s",
    (voornaam) => {
      expect(mailAanhef({ voornaam })).toBe(`Hallo ${voornaam}`);
    },
  );

  it("zet een hoofdletter en haalt spaties weg", () => {
    expect(mailAanhef({ voornaam: " jan " })).toBe("Hallo Jan");
    expect(mailAanhef({ voornaam: "Jan  Willem" })).toBe("Hallo Jan Willem");
  });

  it("zonder voornaam: Hallo, en nooit heer/mevrouw", () => {
    for (const voornaam of [null, undefined, "", "  "]) expect(mailAanhef({ voornaam })).toBe("Hallo");
  });

  it("oude bundel met een naamveld: de naam, tenzij die met voorletters begint", () => {
    expect(mailAanhef({ naam: "Jan de Vries" })).toBe("Hallo Jan de Vries");
    expect(mailAanhef({ naam: "HJ de Vries" })).toBe("Hallo");
  });

  it("de function gebruikt deze aanhef", () => {
    const code = readFileSync("supabase/functions/subsidiecheck-mail/index.ts", "utf8");
    expect(code).toContain("const aanhef = mailAanhef(");
    expect(code).not.toContain("heer/mevrouw");
  });
});
