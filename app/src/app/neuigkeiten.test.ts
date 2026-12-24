/**
 * Tests zu „Was ist neu“: die Texte selbst (kurz, zweisprachig, geordnet) und wann sie erscheinen.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { liesMerker } from "./merker";
import {
  faelligeNeuigkeit,
  hatInhalt,
  merkeNeuesGeraet,
  MERKER_NEUIGKEITEN,
  NEUIGKEITEN,
  saetzeFuer,
  schonBenutzt,
  type Neuigkeitenversion,
} from "./neuigkeiten";
import { APP_VERSION } from "./version";
import { vergleicheVersionen } from "./versionsvergleich";

/** So viele Sätze je Sprache höchstens (Wunsch des Autors, 23.12.2026). */
const HOECHSTENS = 8;
const LEER = { de: [], en: [] };
const SATZ = { de: ["Neu."], en: ["New."] };

function eintrag(version: string, app = SATZ, spiel = SATZ): Neuigkeitenversion {
  return { version, datum: "2026-12-23", app, spiel };
}

/** Zählt Satzenden, damit kein Listeneintrag mehrere Sätze versteckt. */
function satzzahl(saetze: readonly string[]): number {
  return saetze.join(" ").match(/[.!?](?=\s|$)/g)?.length ?? 0;
}

/** Ersatz für den Gerätespeicher in der Node-Umgebung der Tests. */
function ersatzspeicher(): Pick<Storage, "getItem" | "setItem"> {
  const werte = new Map<string, string>();
  return {
    getItem: (schluessel) => werte.get(schluessel) ?? null,
    setItem: (schluessel, wert) => void werte.set(schluessel, wert),
  };
}

beforeEach(() => vi.stubGlobal("window", { localStorage: ersatzspeicher() }));
afterEach(() => vi.unstubAllGlobals());

describe("Texte in neuigkeiten.json", () => {
  const { entwurf, versionen } = NEUIGKEITEN;
  const alle = [...(entwurf ? [entwurf] : []), ...versionen];

  it("haben je Sprache einen bis acht Sätze, in beiden Sprachen gleich viele je Teil", () => {
    for (const { app, spiel } of alle) {
      for (const saetze of [
        [...app.de, ...spiel.de],
        [...app.en, ...spiel.en],
      ]) {
        expect(saetze.length).toBeGreaterThan(0);
        expect(satzzahl(saetze)).toBe(saetze.length);
        expect(saetze.length).toBeLessThanOrEqual(HOECHSTENS);
      }
      expect(app.de.length).toBe(app.en.length);
      expect(spiel.de.length).toBe(spiel.en.length);
    }
  });

  it("stehen mit fallender Version und nie vor der Version dieser App", () => {
    versionen.forEach((e, i) => {
      const davor = versionen[i - 1]?.version;
      if (davor) expect(vergleicheVersionen(davor, e.version)).toBeGreaterThan(0);
      expect(vergleicheVersionen(e.version, APP_VERSION)).toBeLessThanOrEqual(0);
    });
  });

  it("sagen nirgends, dass es App oder Spiel kostenlos auf der Webseite gibt", () => {
    expect(JSON.stringify(alle)).not.toMatch(/kostenlos|gratis|free\b/i);
  });
});

describe("wann das Fenster erscheint", () => {
  const liste = [eintrag("0.4.21"), eintrag("0.4.8")];

  it("nach einem Update einmal und nur mit dem neuesten Text", () => {
    expect(faelligeNeuigkeit("0.4.2", liste, "0.4.21", "voll")?.version).toBe("0.4.21");
    expect(faelligeNeuigkeit("0.4.21", liste, "0.4.21", "voll")).toBeNull();
  });

  it("ohne Merker gilt es als Update; der Merker eines späteren Beta-Stands genügt", () => {
    expect(faelligeNeuigkeit(null, liste, "0.4.21", "voll")?.version).toBe("0.4.21");
    expect(faelligeNeuigkeit("0.4.22", liste, "0.4.23", "voll")).toBeNull();
  });

  it("je Fassung nur, wenn für sie etwas dasteht", () => {
    const nurApp = eintrag("0.4.21", SATZ, LEER);
    expect(faelligeNeuigkeit(null, [nurApp], "0.4.21", "spiel")).toBeNull();
    expect(faelligeNeuigkeit(null, [nurApp], "0.4.21", "buch")?.version).toBe("0.4.21");
    expect(hatInhalt(eintrag("0.4.21", LEER, SATZ), "buch")).toBe(false);
    expect(saetzeFuer(eintrag("0.4.21"), "en", "voll")).toEqual({ app: ["New."], spiel: ["New."] });
  });

  it("ein neues Gerät merkt sich den jetzigen Stand, ein benutztes nicht", () => {
    merkeNeuesGeraet(true);
    expect(liesMerker(MERKER_NEUIGKEITEN)).toBeNull();
    merkeNeuesGeraet(false);
    expect(liesMerker(MERKER_NEUIGKEITEN)).toBe(APP_VERSION);
  });

  it("erkennt ein benutztes Gerät an Startwahl oder älteren Daten", () => {
    const start = Date.parse("2026-12-23T10:00:00Z");
    expect(schonBenutzt({ angelegt: "2026-12-23T10:00:01Z" }, false, start)).toBe(false);
    expect(schonBenutzt({ angelegt: "2026-12-23T10:00:01Z" }, true, start)).toBe(true);
    expect(schonBenutzt({ angelegt: "2026-12-20T10:00:00Z" }, false, start)).toBe(true);
  });

  it("vergleicht Versionen als Zahlen", () => {
    expect(vergleicheVersionen("0.4.10", "0.4.9")).toBeGreaterThan(0);
    expect(vergleicheVersionen("0.4.9", "0.4.9")).toBe(0);
  });
});
