import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// De postvakcheck leeft in de edge function (Deno), maar is puur en dus hier testbaar.
import {
  controleerPostvak,
  maakIpRem,
  MAX_NIEUW_PER_DAG,
  vertaalVerifalia,
  type PostvakClient,
} from "../../supabase/functions/subsidiecheck-mail/postvak";

const inlog = { gebruiker: "g", wachtwoord: "w" };

/** Nep-database: wat er in de cache staat en hoeveel er vandaag al gecontroleerd is. */
const nepDb = ({ bekend = null as string | null, vandaag = 0, leesFout = null as unknown } = {}) => {
  const upsert = vi.fn(async () => ({ error: null }));
  const eq = vi.fn(() => ({
    maybeSingle: async () => ({ data: bekend ? { resultaat: bekend } : null, error: leesFout }),
  }));
  const client = {
    from: () => ({ select: () => ({ eq, gte: async () => ({ count: vandaag, error: null }) }), upsert }),
  } as unknown as PostvakClient;
  return { client, upsert, eq };
};

const verifalia = (classification: string, status = "", http = 200) =>
  vi.fn(async () => new Response(JSON.stringify({ entries: { data: [{ classification, status }] } }), { status: http }));

const vraag = (client: PostvakClient, doeFetch: unknown, i: { gebruiker?: string; wachtwoord?: string } = inlog) =>
  controleerPostvak("Jan@Gmail.com ", { supabase: client, inlog: i, doeFetch: doeFetch as typeof fetch });

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("bestaat het postvak?", () => {
  it("zegt nee bij Undeliverable en bewaart dat, met het adres in kleine letters", async () => {
    const db = nepDb();
    expect(await vraag(db.client, verifalia("Undeliverable"))).toBe("bestaat_niet");
    expect(db.eq).toHaveBeenCalledWith("email", "jan@gmail.com");
    expect(db.upsert).toHaveBeenCalledWith(
      { email: "jan@gmail.com", resultaat: "ongeldig", reden: "postvak_bestaat_niet" },
      { onConflict: "email" },
    );
  });

  it("verraadt niet dat een adres wél bestaat", async () => {
    const db = nepDb();
    expect(await vraag(db.client, verifalia("Deliverable"))).toBe("onbekend");
    expect(db.upsert).toHaveBeenCalledWith(
      { email: "jan@gmail.com", resultaat: "geldig", reden: null },
      { onConflict: "email" },
    );
  });

  it("gebruikt de cache en betaalt dan niet opnieuw", async () => {
    const f = verifalia("Deliverable");
    expect(await vraag(nepDb({ bekend: "ongeldig" }).client, f)).toBe("bestaat_niet");
    expect(await vraag(nepDb({ bekend: "geldig" }).client, f)).toBe("onbekend");
    expect(f).not.toHaveBeenCalled();
  });

  it.each([
    ["geen credits", verifalia("", "", 402)],
    ["nog niet klaar", verifalia("Undeliverable", "", 202)],
    ["onbekend oordeel", verifalia("Unknown")],
    ["geen netwerk", vi.fn(async () => Promise.reject(new TypeError("stuk")))],
  ])("laat de bezoeker door en bewaart niets: %s", async (_, f) => {
    const db = nepDb();
    expect(await vraag(db.client, f)).toBe("onbekend");
    // Anders zou een fout vóór de aanroep hier ook groen geven.
    expect(f).toHaveBeenCalledTimes(1);
    expect(db.upsert).not.toHaveBeenCalled();
  });

  it("stopt bij de daglimiet, zonder inlog en bij een databasefout", async () => {
    const f = verifalia("Undeliverable");
    expect(await vraag(nepDb({ vandaag: MAX_NIEUW_PER_DAG }).client, f)).toBe("onbekend");
    expect(await vraag(nepDb().client, f, {})).toBe("onbekend");
    expect(await vraag(nepDb({ leesFout: { message: "stuk" } }).client, f)).toBe("onbekend");
    expect(f).not.toHaveBeenCalled();
  });

  it("schrijft alleen redenen die de CHECK op email_checks kent", () => {
    const rij = (classification: string, status = "") =>
      vertaalVerifalia({ entries: { data: [{ classification, status }] } });
    expect(rij("Risky", "ServerIsCatchAll")?.reden).toBe("catch_all");
    expect(rij("Risky", "DomainIsWellKnownDisposable")?.reden).toBe("wegwerpadres");
    expect(vertaalVerifalia({})).toBeNull();
    expect(vertaalVerifalia(null)).toBeNull();
  });
});

describe("de rem per bezoeker", () => {
  it("telt per IP en begint na het venster opnieuw", () => {
    let nu = 0;
    const mag = maakIpRem(2, 1000, () => nu);
    expect([mag("a"), mag("a"), mag("a"), mag("b")]).toEqual([true, true, false, true]);
    nu = 1000;
    expect(mag("a")).toBe(true);
  });
});
