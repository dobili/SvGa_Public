/**
 * Tests der Freischaltungen auf dem Lernpfad (Wunsch des Autors, 18.12.2026): Schlüssel aus dem
 * Stand, Vergleich mit dem Gesehenen, der alte Zustand für die Bühne, Ziele auf dem Weg und der
 * Merker (erster Start meldet nichts).
 */
import { Star } from "lucide-react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Erfolgsstueck } from "../erfolge/erfolgsstuecke";
import {
  freischaltungen,
  liesGesehen,
  merkeGesehen,
  MERKER_FREIGESCHALTET,
  neueFreischaltungen,
  zielDerFreischaltung,
  zurueckhalten,
} from "./freischaltung";
import type { Etappe, Station } from "./lernpfad";

/** Eine Station mit den Angaben, die hier zählen. */
function station(kapitel: number, fertig: boolean, testBestanden = false): Station {
  return {
    kapitel,
    teil: "einstieg",
    teile: [],
    anteil: { erreicht: fertig ? 4 : 1, gesamt: 4 },
    fertig,
    testBestanden,
  } as unknown as Station;
}

/** Ein Stück der Nebenaufgaben. */
function stueck(kennung: string, verdient: boolean): Erfolgsstueck {
  return {
    art: "abzeichen",
    kennung,
    name: kennung,
    bedingung: "",
    symbol: Star,
    anteil: null,
    verdient,
    ring: null,
  };
}

const ETAPPEN = [
  {
    teil: "einstieg",
    stationen: [station(0, true, true), station(1, false)],
    ordenVerdient: true,
  },
] as unknown as Etappe[];
const AUFGABEN = new Map([[1, [stueck("erstesMatt", true), stueck("ersterSieg", false)]]]);

describe("Freischaltungen auf dem Lernpfad", () => {
  // Die Tests laufen ohne Browser: ein kleiner Gerätespeicher für die Merker.
  beforeEach(() => {
    const ablage = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => ablage.get(k) ?? null,
        setItem: (k: string, v: string) => void ablage.set(k, v),
      },
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sammeln fertige Stationen, Kapiteltests, Orden und verdiente Stücke", () => {
    expect(freischaltungen(ETAPPEN, AUFGABEN)).toEqual([
      "station:0",
      "test:0",
      "orden:einstieg",
      "stueck:1:abzeichen:erstesMatt",
    ]);
  });

  it("melden nur, was noch nicht gesehen ist", () => {
    const jetzt = freischaltungen(ETAPPEN, AUFGABEN);
    expect(neueFreischaltungen(jetzt, new Set(["station:0", "test:0"]))).toEqual([
      "orden:einstieg",
      "stueck:1:abzeichen:erstesMatt",
    ]);
  });

  it("halten das Neue im alten Zustand zurück und lassen den Rest stehen", () => {
    const neu = new Set(["station:0", "orden:einstieg", "stueck:1:abzeichen:erstesMatt"]);
    const alt = zurueckhalten(ETAPPEN, AUFGABEN, neu);
    const erste = alt.etappen[0];
    expect(erste?.ordenVerdient).toBe(false);
    expect(erste?.stationen[0]?.fertig).toBe(false);
    expect(erste?.stationen[0]?.testBestanden).toBe(true);
    expect(alt.nebenaufgaben.get(1)?.map((s) => s.verdient)).toEqual([false, false]);
    expect(freischaltungen(alt.etappen, alt.nebenaufgaben)).toEqual(["test:0"]);
  });

  it("finden das Element auf dem Weg", () => {
    expect(zielDerFreischaltung("station:3")).toBe("lernpfad-station-3");
    expect(zielDerFreischaltung("test:3")).toBe("lernpfad-station-3");
    expect(zielDerFreischaltung("orden:endspiel")).toBe("lernpfad-orden-endspiel");
    expect(zielDerFreischaltung("stueck:1:abzeichen:erstesMatt")).toBe("nebenaufgaben-1");
  });

  it("kennen ohne Merker nichts (erster Start) und merken den Stand", () => {
    expect(liesGesehen()).toBeNull();
    merkeGesehen(["station:0"]);
    expect(liesGesehen()).toEqual(new Set(["station:0"]));
    window.localStorage.setItem(`svga.${MERKER_FREIGESCHALTET}`, "kaputt");
    const warnung = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(liesGesehen()).toBeNull();
    expect(warnung).toHaveBeenCalled();
  });

  it("schreiben ohne Freischaltung nichts und zeigen dann die erste (neuer Leser)", async () => {
    vi.resetModules();
    const frisch = await import("./freischaltung");
    expect(frisch.gesehenFuer([])).toEqual(new Set());
    expect(window.localStorage.getItem(`svga.${MERKER_FREIGESCHALTET}`)).toBeNull();
    expect(frisch.gesehenFuer(["stueck:0:abzeichen:ersteUebung"])).toEqual(new Set());
  });

  it("merken bei Lesern mit Stand still, was schon frei ist", async () => {
    vi.resetModules();
    const frisch = await import("./freischaltung");
    expect(frisch.gesehenFuer(["station:0"])).toEqual(new Set(["station:0"]));
    expect(frisch.liesGesehen()).toEqual(new Set(["station:0"]));
  });
});
