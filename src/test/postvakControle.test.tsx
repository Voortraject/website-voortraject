import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { PdokAdres } from "@/lib/pdok";
import type { SubsidieCheckInput } from "@/lib/subsidies";

// De postvakcheck zoals de bezoeker hem merkt: een vraag onder het veld, nooit een blokkade.
// En daarna, op het resultaat: zijn adres teruglezen en verbeteren.

const { FUNCTIE } = vi.hoisted(() => {
  const FUNCTIE = "https://functions.test/subsidiecheck-mail";
  // leadFormulier leest deze variabele bij het laden, dus hij moet er vóór de imports staan.
  vi.stubEnv("VITE_SUBSIDIECHECK_MAIL_URL", FUNCTIE);
  return { FUNCTIE };
});
vi.mock("@/integrations/supabase/external-client", () => ({
  SUPABASE_EXTERNAL_ANON_KEY: "anon",
  supabaseExternal: { from: vi.fn() },
}));
vi.mock("@/lib/gtm", () => ({ pushGtmEvent: vi.fn() }));
vi.mock("@/lib/woninginfo", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/woninginfo")>()),
  haalWoningInfo: () => Promise.resolve({ energielabel: null, gebouw: null }),
}));
vi.mock("@/lib/subsidies", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/subsidies")>()),
  subsidieProvider: { naam: "test", check: vi.fn(async () => []) },
}));

import { bewaarContact, leesContact } from "@/components/subsidiecheck/contactOpslag";
import { DirectContact } from "@/components/subsidiecheck/DirectContact";
import { GemaildNaar } from "@/components/subsidiecheck/GemaildNaar";
import { StapGegevens } from "@/components/subsidiecheck/StapGegevens";
import { _leegDomeinCache } from "@/lib/email";

const input: SubsidieCheckInput = {
  postcode: "9711AA",
  huisnummer: "1",
  bewonertype: "woningeigenaar",
  maatregelen: ["isolatie"],
};
const adres: PdokAdres = {
  straatnaam: "Grote Markt",
  woonplaatsnaam: "Groningen",
  gemeentenaam: "Groningen",
  provincienaam: "Groningen",
};

type Body = Record<string, unknown> & { actie?: string; email?: string };

/** Nep-function: antwoordt per actie. DNS is er niet (fail-open), zoals in alle tests. */
const nepFunctie = (antwoorden: Record<string, (b: Body) => Response | Promise<Response>>) => {
  const bodies: Body[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: RequestInfo | URL, opties?: RequestInit) => {
      if (String(url) !== FUNCTIE) throw new TypeError("Failed to fetch");
      const body = JSON.parse(opties?.body as string) as Body;
      bodies.push(body);
      return antwoorden[body.actie ?? "lead"](body);
    }),
  );
  return { bodies, van: (actie?: string) => bodies.filter((b) => b.actie === actie) };
};
const ok = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status });

let nu = 1_700_000_000_000;
beforeEach(() => {
  vi.spyOn(Date, "now").mockImplementation(() => nu);
  vi.spyOn(console, "error").mockImplementation(() => {});
  _leegDomeinCache();
  sessionStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const vul = (veld: HTMLElement, waarde: string) => fireEvent.change(veld, { target: { value: waarde } });

const opPoort = async (email: string) => {
  const onOntgrendeld = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <StapGegevens input={input} adres={adres} onOntgrendeld={onOntgrendeld} />
    </QueryClientProvider>,
  );
  const veld = await screen.findByPlaceholderText(/Je e-mailadres/, {}, { timeout: 5_000 });
  vul(screen.getByPlaceholderText(/Je voornaam/), "Jan");
  vul(screen.getByPlaceholderText(/Je achternaam/), "de Vries");
  vul(veld, email);
  vul(screen.getByPlaceholderText(/Je telefoonnummer/), "0612345678");
  nu += 5_000;
  return { veld, onOntgrendeld, verstuur: () => fireEvent.click(screen.getByRole("button", { name: /^Bekijk mijn/ })) };
};

const lead = () => ok({ ok: true, mailed: true, leadId: "lead-1", wijzigbewijs: "bewijs-1" });

describe("postvakcheck in de poort", () => {
  it("vraagt bij het verlaten van het veld of het klopt; de tweede klik gaat door", async () => {
    const functie = nepFunctie({ mailcheck: () => ok({ postvak: "bestaat_niet" }), lead });
    const { veld, onOntgrendeld, verstuur } = await opPoort("jn.devries@gmail.com");
    fireEvent.blur(veld);
    await screen.findByText("Dit mailadres lijkt niet te bestaan. Klopt het?");

    verstuur();
    await screen.findByText(/Klopt het\? Verstuur dan nog een keer\./);
    expect(functie.van(undefined)).toHaveLength(0);

    verstuur();
    await waitFor(() => expect(onOntgrendeld).toHaveBeenCalled(), { timeout: 5_000 });
    // Eén vraag per adres, hoe vaak er ook geklikt wordt: elke vraag kan een credit kosten.
    expect(functie.van("mailcheck")).toHaveLength(1);
    expect(leesContact()).toMatchObject({ leadId: "lead-1", wijzigbewijs: "bewijs-1" });
  });

  it("de vraag verdwijnt zodra de bezoeker het adres aanpast, en het nieuwe adres gaat mee", async () => {
    const functie = nepFunctie({
      mailcheck: (b) => ok({ postvak: b.email === "jan@gmail.com" ? "onbekend" : "bestaat_niet" }),
      lead,
    });
    const { veld, onOntgrendeld, verstuur } = await opPoort("jn@gmail.com");
    fireEvent.blur(veld);
    await screen.findByText(/lijkt niet te bestaan/);
    vul(veld, "jan@gmail.com");
    expect(screen.queryByText(/lijkt niet te bestaan/)).not.toBeInTheDocument();
    verstuur();
    await waitFor(() => expect(onOntgrendeld).toHaveBeenCalled(), { timeout: 5_000 });
    expect(functie.van(undefined)[0].email).toBe("jan@gmail.com");
  });

  it.each([
    ["de function kent de actie nog niet", () => ok({ error: "Vul een geldige naam in." }, 400)],
    ["de function is stuk", () => Promise.reject(new TypeError("stuk"))],
    ["het antwoord blijft uit", () => new Promise<Response>(() => {})],
  ])("gaat in één klik door als %s", async (_, mailcheck) => {
    nepFunctie({ mailcheck, lead });
    const { onOntgrendeld, verstuur } = await opPoort("jan@gmail.com");
    verstuur();
    await waitFor(() => expect(onOntgrendeld).toHaveBeenCalled(), { timeout: 5_000 });
  }, 10_000);

  it("stelt bij een vertypt domein alleen de vraag over het domein", async () => {
    const functie = nepFunctie({ mailcheck: () => ok({ postvak: "bestaat_niet" }), lead });
    const { veld } = await opPoort("jan@gmial.com");
    fireEvent.blur(veld);
    await screen.findByText(/Bedoelde je/);
    expect(functie.van("mailcheck")).toHaveLength(0);
  });
});

describe("het adres verbeteren op het resultaat", () => {
  const contact = { voornaam: "Jan", achternaam: "de Vries", email: "jn@gmail.com", telefoon: "0612345678" };
  const toon = () => render(<GemaildNaar adres="jn@gmail.com" input={input} overzichtUrl="https://voortraject.nl/subsidiecheck" />);

  it("stuurt het overzicht opnieuw en onthoudt het nieuwe adres bij dezelfde lead", async () => {
    bewaarContact({ ...contact, leadId: "lead-1", wijzigbewijs: "bewijs-1" });
    const functie = nepFunctie({
      mailcheck: () => ok({ postvak: "onbekend" }),
      adres_wijzigen: () => ok({ ok: true, mailed: true, wijzigbewijs: "bewijs-2" }),
    });
    toon();
    fireEvent.click(screen.getByRole("button", { name: "Pas het aan" }));
    vul(screen.getByLabelText("Je juiste e-mailadres"), "jan@gmail.com");
    fireEvent.click(screen.getByRole("button", { name: "Stuur opnieuw" }));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("gemaild naar jan@gmail.com"));
    expect(functie.van("adres_wijzigen")[0]).toMatchObject({
      leadId: "lead-1",
      wijzigbewijs: "bewijs-1",
      email: "jn@gmail.com",
      nieuwEmail: "jan@gmail.com",
    });
    // Een oudere function leest een verzoek met naamvelden als een nieuwe lead.
    expect(functie.van("adres_wijzigen")[0]).not.toHaveProperty("achternaam");
    expect(leesContact()).toMatchObject({ email: "jan@gmail.com", leadId: "lead-1", wijzigbewijs: "bewijs-2" });
  });

  it("belooft geen mail als die niet uitging", async () => {
    bewaarContact({ ...contact, leadId: "lead-1", wijzigbewijs: "bewijs-1" });
    nepFunctie({ mailcheck: () => ok({ postvak: "onbekend" }), adres_wijzigen: () => ok({ ok: true, mailed: false }) });
    toon();
    fireEvent.click(screen.getByRole("button", { name: "Pas het aan" }));
    vul(screen.getByLabelText("Je juiste e-mailadres"), "jan@gmail.com");
    fireEvent.click(screen.getByRole("button", { name: "Stuur opnieuw" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("aangepast naar jan@gmail.com"));
    expect(screen.getByRole("status")).not.toHaveTextContent("gemaild");
  });

  it("toont de melding van de function en houdt het oude adres bij een fout", async () => {
    bewaarContact({ ...contact, leadId: "lead-1", wijzigbewijs: "bewijs-1" });
    nepFunctie({
      mailcheck: () => ok({ postvak: "onbekend" }),
      adres_wijzigen: () => ok({ error: "Je e-mailadres kan hier niet meer worden aangepast." }, 400),
    });
    toon();
    fireEvent.click(screen.getByRole("button", { name: "Pas het aan" }));
    vul(screen.getByLabelText("Je juiste e-mailadres"), "jan@gmail.com");
    fireEvent.click(screen.getByRole("button", { name: "Stuur opnieuw" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("niet meer worden aangepast");
    expect(leesContact()?.email).toBe("jn@gmail.com");
  });

  it("heeft geen knop zonder bewijs (oudere function, of een adres dat al een overzicht had)", () => {
    bewaarContact({ ...contact, leadId: "lead-1" });
    toon();
    expect(screen.queryByRole("button", { name: "Pas het aan" })).not.toBeInTheDocument();
  });

  it("een vraag daarna gaat met het nieuwe adres, dus geen dubbele lead", async () => {
    bewaarContact({ ...contact, leadId: "lead-1", wijzigbewijs: "bewijs-1" });
    const functie = nepFunctie({ bericht: () => ok({ ok: true }) });
    render(<DirectContact input={input} adres={adres} />);
    bewaarContact({ ...contact, email: "jan@gmail.com", leadId: "lead-1", wijzigbewijs: "bewijs-2" });
    vul(screen.getByLabelText("Je vraag"), "Wat kan ik combineren?");
    nu += 5_000;
    fireEvent.click(screen.getByRole("button", { name: /Verstuur mijn vraag/ }));
    await screen.findByText("Je vraag is bij ons binnen");
    expect(functie.van("bericht")[0]).toMatchObject({ email: "jan@gmail.com", leadId: "lead-1" });
  });
});
