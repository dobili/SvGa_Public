/**
 * Dauertest: In keinem Innenraum zeigt nachts ein Fenster hellen Tag (Befund 22.12.2026: um 23 Uhr
 * stand blauer Himmel im Dachbodenfenster der Whitlocks). Jedes Fenster und jede Glastür der
 * Innenräume in allen Fassungen hat Glasflächen in fensterglas.json (`innen`), die glasschicht.ts
 * nachts dunkel färbt, oder steht mit Grund in OHNE_NACHTGLAS.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import glasdaten from "./fensterglas.json" with { type: "json" };
import { mitFeld } from "./hausraum";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
/** Fenster und Glastüren ohne Nachtscheibe, mit Grund. */
const OHNE_NACHTGLAS: Readonly<Record<string, string>> = {
  es9FensterNacht: "zeigt immer Nacht (eigenes Bild)",
  gt21FensterVernagelt: "vernagelt, kein Himmel zu sehen",
  mf12Durchreiche: "Durchreiche zur Küche, kein Fenster nach draußen",
  n9Kuppelspalt: "zeigt immer den Sternenhimmel",
  sc16GipfelWolken: "liegt unter der Scheibe des Wolkenmeers; eine eigene dunkelte doppelt",
  "siliconBay.serverraum:sb8GlastuerSued": "führt in den hellen Flur, nicht ins Freie",
};

interface Karteneintrag {
  readonly kennung: string;
  readonly datei: string;
  readonly innen?: boolean;
  readonly zustaende?: Readonly<Record<string, string>>;
}
interface Objekt {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly type?: string;
}

const lies = <T>(pfad: string): T => JSON.parse(readFileSync(new URL(pfad, INHALTE), "utf8")) as T;

/** Himmel im Freien auf einer Innenkarte: Wolken und Gipfel an der Bergstation (23.12.2026). */
const FREIER_HIMMEL = /Wolkenmeer|GipfelWolken/;

/** Zeigt dieses Möbel nach draußen: Art „fenster“, eine Tür mit Glas im Namen oder freier Himmel? */
function istGlas(name: string, art: string | undefined): boolean {
  if (FREIER_HIMMEL.test(name)) return true;
  return art === "fenster" || (art === "tuer" && /glas/i.test(name));
}

describe("Innenräume bei Nacht", () => {
  it("jedes Fenster und jede Glastür hat eine Nachtscheibe oder einen Grund", () => {
    const katalog: Record<string, { art?: string }> = {};
    for (const datei of readdirSync(new URL("moebel/", INHALTE)).filter((d) => d.endsWith(".json")))
      Object.assign(katalog, lies<{ moebel: typeof katalog }>(`moebel/${datei}`).moebel);
    const { orte } = lies<{ orte: { karten: Karteneintrag[] }[] }>("orte.json");
    const innen = Object.keys(glasdaten.innen);
    const offen = new Set<string>();
    let gesehen = 0;
    for (const karte of orte.flatMap((o) => o.karten).filter((k) => k.innen === true))
      for (const datei of [karte.datei, ...Object.values(karte.zustaende ?? {})]) {
        const { layers } = lies<{ layers: { objects?: Objekt[] }[] }>(datei);
        for (const o of layers.flatMap((e) => e.objects ?? [])) {
          if (!istGlas(o.name, katalog[o.name]?.art)) continue;
          gesehen++;
          const grund = OHNE_NACHTGLAS[o.name] ?? OHNE_NACHTGLAS[`${karte.kennung}:${o.name}`];
          if (!innen.includes(o.name) && !innen.includes(mitFeld(o)) && !grund)
            offen.add(`${karte.kennung}: ${mitFeld(o)}`);
        }
      }
    expect(gesehen).toBeGreaterThan(50);
    expect([...offen].sort()).toEqual([]);
  });
});
