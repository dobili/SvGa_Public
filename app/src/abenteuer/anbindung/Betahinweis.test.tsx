/**
 * Tests von Betahinweis.tsx (Wunsch des Autors, 18.12.2026, B26): fällig einmal je Version, im
 * automatischen Test nur mit Testschalter; „Problem melden“ steht im Hauptmenü. Server-Renderer.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { betahinweisFaellig, TESTSCHALTER_BETAHINWEIS } from "./betahinweisregel";
import { Hauptmenue, type Hauptmenuewege } from "./Hauptmenue";

afterEach(() => vi.unstubAllGlobals());

describe("Beta-Hinweis", () => {
  it("fällig, solange diese Version nicht bestätigt ist", () => {
    expect(betahinweisFaellig("0.3.225", null)).toBe(true);
    expect(betahinweisFaellig("0.3.225", "0.3.224")).toBe(true);
    expect(betahinweisFaellig("0.3.225", "0.3.225")).toBe(false);
  });

  it("im automatischen Test nur mit Testschalter", () => {
    vi.stubGlobal("navigator", { webdriver: true });
    vi.stubGlobal("window", {});
    expect(betahinweisFaellig("1", null)).toBe(false);
    vi.stubGlobal("window", { [TESTSCHALTER_BETAHINWEIS]: true });
    expect(betahinweisFaellig("1", null)).toBe(true);
  });

  it("„Problem melden“ im Hauptmenü nur mit seinem Weg", () => {
    const nichts = () => undefined;
    const wege: Hauptmenuewege = {
      ...{ beiFortsetzen: nichts, beiNeu: nichts, beiLoeschen: nichts, beiEinstellungen: nichts },
      ...{ beiSicherung: nichts, beiSicherungLoeschen: nichts },
    };
    const ohne = renderToStaticMarkup(
      <Hauptmenue plaetze={[]} sicherungen={[]} bilder={false} wege={wege} />,
    );
    const mit = renderToStaticMarkup(
      <Hauptmenue
        plaetze={[]}
        sicherungen={[]}
        bilder={false}
        wege={{ ...wege, beiMelden: nichts }}
      />,
    );
    expect(ohne).not.toContain("abenteuer-hauptmenue-melden");
    expect(mit).toContain("abenteuer-hauptmenue-melden");
  });
});
