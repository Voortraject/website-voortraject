import { afterEach, describe, expect, it, vi } from "vitest";

import {
  maakWijzigbewijs,
  overzichtSleutel,
  wijzigbewijsKlopt,
  wijzigLeadAdres,
  type WijzigClient,
} from "../../supabase/functions/subsidiecheck-mail/adresWijzigen";
import { verstuurMail } from "../../supabase/functions/subsidiecheck-mail/resend";

const LEAD = "6f9619ff-8b86-4011-b42d-00c04fc964ff";
const ANDER = "7f9619ff-8b86-4011-b42d-00c04fc964ff";

afterEach(() => vi.unstubAllGlobals());

describe("het wijzigbewijs", () => {
  it("klopt alleen bij deze lead, dit adres en dit geheim", async () => {
    const bewijs = await maakWijzigbewijs("geheim", LEAD, "Jan@gmail.com");
    expect(await wijzigbewijsKlopt("geheim", LEAD, "jan@gmail.com", bewijs)).toBe(true);
    expect(await wijzigbewijsKlopt("geheim", ANDER, "jan@gmail.com", bewijs)).toBe(false);
    expect(await wijzigbewijsKlopt("geheim", LEAD, "piet@gmail.com", bewijs)).toBe(false);
    expect(await wijzigbewijsKlopt("anders", LEAD, "jan@gmail.com", bewijs)).toBe(false);
  });

  it("weigert een ontbrekend of verzonnen bewijs", async () => {
    for (const bewijs of [undefined, null, "", "abc", 1, "0".repeat(64), {}]) {
      expect(await wijzigbewijsKlopt("geheim", LEAD, "jan@gmail.com", bewijs)).toBe(false);
    }
  });
});

describe("het adres op de lead wijzigen", () => {
  const nepDb = (rijen: Record<string, unknown>[]) => {
    const stappen: unknown[][] = [];
    const keten: Record<string, unknown> = {
      then: (klaar: (v: unknown) => unknown) => Promise.resolve({ data: rijen, error: null }).then(klaar),
    };
    for (const naam of ["eq", "is", "gte", "select"]) {
      keten[naam] = (...args: unknown[]) => {
        stappen.push([naam, ...args]);
        return keten;
      };
    }
    const update = vi.fn(() => keten);
    return { client: { from: () => ({ update }) } as unknown as WijzigClient, stappen, update };
  };
  const args = { leadId: LEAD, tenantId: "t", oud: "jn@gmail.com", nieuw: "jan@gmail.com", nu: Date.UTC(2026, 11, 17) };

  it("raakt alleen de eigen, open subsidietool-lead van vandaag, en alleen het adres", async () => {
    const db = nepDb([{ voornaam: "Jan", bouwjaar: 1930 }]);
    expect(await wijzigLeadAdres(db.client, args)).toEqual({ voornaam: "Jan", bouwjaar: 1930 });
    expect(db.update).toHaveBeenCalledWith({ email: "jan@gmail.com" });
    expect(db.stappen).toEqual([
      ["eq", "id", LEAD],
      ["eq", "tenant_id", "t"],
      ["eq", "formulier", "subsidietool"],
      ["eq", "email", "jn@gmail.com"],
      ["is", "gearchiveerd_op", null],
      ["gte", "aangemaakt_op", "2026-12-16T00:00:00.000Z"],
      ["select", "voornaam, bouwjaar"],
    ]);
  });

  it("geeft null als er geen lead bij past", async () => {
    expect(await wijzigLeadAdres(nepDb([]).client, args)).toBeNull();
  });
});

describe("hooguit één overzicht per adres per dag, ook na wijzigen", () => {
  it("geeft hetzelfde adres dezelfde sleutel, zonder het adres erin", async () => {
    const sleutel = await overzichtSleutel("Jan@Gmail.com ");
    expect(sleutel).toBe(await overzichtSleutel("jan@gmail.com"));
    expect(sleutel).not.toBe(await overzichtSleutel("piet@gmail.com"));
    expect(sleutel).toMatch(/^subsidieoverzicht\/[0-9a-f]{64}$/);
  });

  it("gaat als Idempotency-Key naar Resend, en een 409 telt als niet gemaild", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 409 }));
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const mail = { apiKey: "k", from: "a", to: "b", replyTo: "c", subject: "s", html: "h" };
    expect(await verstuurMail({ ...mail, eenmaligSleutel: "x" })).toBe(false);
    const [, opties] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(opties.headers).toMatchObject({ "Idempotency-Key": "x" });
  });
});
