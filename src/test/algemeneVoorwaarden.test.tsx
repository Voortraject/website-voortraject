import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import AlgemeneVoorwaarden from "@/pages/AlgemeneVoorwaarden";
import { Footer } from "@/components/Footer";

// De offerte verwijst naar voortraject.nl/algemene-voorwaarden: de pagina moet
// op dat pad bestaan, vindbaar zijn in de footer en in de sitemap staan.

const lees = (pad: string) => readFileSync(resolve(process.cwd(), pad), "utf-8");

const toon = (inhoud: JSX.Element) =>
  render(
    <HelmetProvider>
      <MemoryRouter>{inhoud}</MemoryRouter>
    </HelmetProvider>,
  );

describe("/algemene-voorwaarden", () => {
  it("toont de titel, de ingangsdatum en alle elf artikelen", () => {
    toon(<AlgemeneVoorwaarden />);
    expect(screen.getByRole("heading", { level: 1, name: "Algemene voorwaarden Voortraject" })).toBeInTheDocument();
    expect(screen.getByText("Geldig vanaf 1 december 2026")).toBeInTheDocument();
    const artikelen = screen.getAllByRole("heading", { level: 2 });
    expect(artikelen).toHaveLength(11);
    expect(artikelen[0]).toHaveTextContent("1. Wie zijn wij en wanneer gelden deze voorwaarden");
    expect(artikelen[10]).toHaveTextContent("11. Slotbepalingen");
  });

  it("nummert de onderdelen per artikel (7.6 is het laatste van artikel 7)", () => {
    toon(<AlgemeneVoorwaarden />);
    expect(screen.getByText("7.6")).toBeInTheDocument();
    expect(screen.queryByText("7.7")).not.toBeInTheDocument();
  });

  it("linkt naar het mailadres en de privacyverklaring", () => {
    toon(<AlgemeneVoorwaarden />);
    for (const link of screen.getAllByRole("link", { name: "info@voortraject.nl" })) {
      expect(link).toHaveAttribute("href", "mailto:info@voortraject.nl");
    }
    expect(screen.getByRole("link", { name: "privacyverklaring" })).toHaveAttribute("href", "/privacy");
  });

  it("staat in de footer, de routes en de sitemap", () => {
    toon(<Footer />);
    expect(screen.getByRole("link", { name: "Algemene voorwaarden" })).toHaveAttribute("href", "/algemene-voorwaarden");
    expect(lees("src/App.tsx")).toContain('path="/algemene-voorwaarden"');
    expect(lees("scripts/generate-sitemap.ts")).toContain('path: "/algemene-voorwaarden"');
  });
});
