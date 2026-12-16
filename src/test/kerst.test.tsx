import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { KerstbomenKop, KerstboomHero, Kerstboompjes, Kerstmuts, kerstSmal, Kerstslinger } from "@/components/Kerst";
import { isKerst } from "@/config/kerst";

// De aankleding moet na de feestdagen vanzelf weg zijn, zonder deploy, en mag
// voor een schermlezer nooit bestaan.

const Alles = () => (
  <>
    <Kerstmuts />
    <Kerstmuts maat="logo" />
    <Kerstslinger />
    <KerstboomHero />
    <Kerstboompjes />
    <KerstbomenKop />
  </>
);

describe("kerstaankleding", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("loopt tot en met 31 december, Nederlandse tijd", () => {
    expect(isKerst(new Date("2026-12-31T23:59:00+01:00"))).toBe(true);
    expect(isKerst(new Date("2027-01-01T00:00:00+01:00"))).toBe(false);
  });

  it("is in december versiering: elk onderdeel op aria-hidden", () => {
    vi.setSystemTime(new Date("2026-12-20T12:00:00+01:00"));
    const { container } = render(<Alles />);
    expect(container.children).toHaveLength(6);
    for (const el of container.children) expect(el.getAttribute("aria-hidden")).toBe("true");
  });

  it("laat vanaf 1 januari niets achter", () => {
    vi.setSystemTime(new Date("2027-01-01T12:00:00+01:00"));
    const { container } = render(<Alles />);
    expect(container).toBeEmptyDOMElement();
    expect(kerstSmal()).toBe("");
  });
});
