/**
 * Tests von „Daten und Rechtliches“ (DatenUndRechtliches.tsx, 3.12.2026): Der Eintrag erscheint nur
 * im Spiel allein (Fassung „spiel“), im Hauptmenü und im Spielmenü nur mit seinem Weg, und das
 * Fenster führt zu Deine Daten, Über die App, Lizenzen, Impressum und Datenschutz. Server-Renderer.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { NavigationsKontext, type Navigation } from "../../app/navigationsKontext";
import { neuerStapel } from "../../app/stapel";
import { DatenUndRechtliches } from "./DatenUndRechtliches";
import { mitRechtlichem, rechtlichesBeiRueckkehr } from "./rechtlichesweg";
import { Hauptmenue, type Hauptmenuewege } from "./Hauptmenue";

const EINTRAG = "abenteuer-hauptmenue-rechtliches";

/** Wege des Hauptmenüs ohne Wirkung, wahlweise mit „Daten und Rechtliches“. */
function wege(beiRechtliches?: () => void): Hauptmenuewege {
  const nichts = () => undefined;
  return {
    beiFortsetzen: nichts,
    beiNeu: nichts,
    beiLoeschen: nichts,
    beiEinstellungen: nichts,
    beiSicherung: nichts,
    beiSicherungLoeschen: nichts,
    beiRechtliches,
  };
}

/** Das Hauptmenü ohne Spielstände als HTML. */
function hauptmenue(beiRechtliches?: () => void): string {
  return renderToStaticMarkup(
    <Hauptmenue plaetze={[]} sicherungen={[]} bilder={false} wege={wege(beiRechtliches)} />,
  );
}

describe("mitRechtlichem", () => {
  it("nur im Spiel allein", () => {
    expect(mitRechtlichem("spiel")).toBe(true);
    expect(mitRechtlichem("voll")).toBe(false);
    expect(mitRechtlichem("buch")).toBe(false);
  });
});

describe("Hauptmenü", () => {
  it("zeigt „Daten und Rechtliches“ mit seinem Weg", () => {
    const html = hauptmenue(() => undefined);
    expect(html).toContain(EINTRAG);
    expect(html).toContain("Daten und Rechtliches");
  });

  it("zeigt den Eintrag ohne Weg nicht (Fassung „voll“)", () => {
    expect(hauptmenue()).not.toContain(EINTRAG);
  });
});

describe("Fenster „Daten und Rechtliches“", () => {
  it("führt zu den Bildschirmen der Buch-App und den Seiten der Herkunft", () => {
    const navigation: Navigation = {
      stapel: neuerStapel("spielen"),
      ansicht: { bildschirm: "spielen" },
      navigiere: vi.fn(),
      ersetze: vi.fn(),
      zurueck: vi.fn(),
      wechsleBereich: vi.fn(),
    };
    const html = renderToStaticMarkup(
      <NavigationsKontext.Provider value={navigation}>
        <DatenUndRechtliches beiSchliessen={() => undefined} />
      </NavigationsKontext.Provider>,
    );
    for (const text of ["Deine Daten", "Über die App und Fehler melden", "Lizenzen"]) {
      expect(html).toContain(text);
    }
    expect(html).toContain('href="/impressum/"');
    expect(html).toContain('href="/datenschutz/"');
    expect(html).toContain('target="_blank"');
    // Ohne Weg in einen Bildschirm ist nichts für die Rückkehr gemerkt.
    expect(rechtlichesBeiRueckkehr()).toBe(false);
  });
});
