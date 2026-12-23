/**
 * Dauertest: Ein Fahrzeug, auf das ein Gespräch wartet, steht nach höchstens EINFAHRT_HOECHSTENS_S
 * Sekunden am Halt (Befund aus dem Akt-4-Probelauf, 23.12.2026: „Weiter“ war beim Überlandbus in
 * Ghost Town 12 Sekunden gesperrt).
 *
 * Fährt jede Story-Ankunft der Dialoge (`#fahrzeug:ROUTE>ankunft`) auf jeder Karte des Orts mit
 * dieser Route wie im Spiel (verkehr.ts, setzeZumHalt und schrittVerkehr) auf freier Bahn. Den Weg
 * danach, vom Halt zum Helden oder auf `>zu:x,y`, zählt pipeline/abenteuer/gehdauer.py; es rechnet
 * für die Einfahrt mit derselben Grenze (EINFAHRT_MS), beides zusammen bleibt unter 8 Sekunden.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Tiledkarte } from "./begehbar";
import { fahrzeugauftrag } from "./fahrzeugauftrag";
import { neuerVerkehr, schrittVerkehr, setzeZumHalt } from "./verkehr";
import { liesRouten, streckeZu, type Route } from "./verkehrsroute";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const EINFAHRT_HOECHSTENS_S = 5;
/** Längen der Bilder in Feldern (Paket, spiel/fahrzeuge: Länge durch Dichte und 16, aufgerundet). */
const LAENGE: Readonly<Record<string, number>> = { auto: 3, bus: 4, fernbus: 4, zug: 27 };
const DT = 1 / 30;
const SICHT = { links: -10, oben: -10, rechts: 200, unten: 200 };

/** Alle Ankünfte der deutschen Dialoge: Ink-Datei („ghost-town-aussen“) und Route. */
function ankuenfte(): { datei: string; route: string }[] {
  const ordner = new URL("dialoge/de/", INHALTE);
  return readdirSync(ordner)
    .filter((d) => d.endsWith(".ink"))
    .flatMap((d) => {
      const text = readFileSync(new URL(d, ordner), "utf8");
      return [...text.matchAll(/#fahrzeug:([^\s#]+)/g)].flatMap(([, wert]) => {
        const auftrag = fahrzeugauftrag(wert);
        return auftrag?.art === "ankunft"
          ? [{ datei: d.slice(0, -".ink".length), route: auftrag.route }]
          : [];
      });
    });
}

/** Die Route in jeder Fassung der Karte zum Dialog. */
function routen(datei: string, name: string): { karte: string; route: Route }[] {
  const ordner = new URL("karten/", INHALTE);
  return readdirSync(ordner)
    .filter((d) => d === `${datei}.json` || d.startsWith(`${datei}-`))
    .flatMap((d) => {
      const karte = JSON.parse(readFileSync(new URL(d, ordner), "utf8")) as Tiledkarte;
      return liesRouten(karte)
        .filter((r) => r.name === name)
        .map((route) => ({ karte: d, route }));
    });
}

/** Sekunden vom Einsetzen bis zum Stand am Halt, auf freier Bahn. */
function einfahrt(route: Route): number {
  const v = neuerVerkehr(
    [route],
    () => 0,
    (_, r) => LAENGE[r.art] ?? 0,
  );
  const halt = streckeZu(route, route.halt ?? { x: 0, y: 0 });
  const f = setzeZumHalt(v, route, halt);
  let t = 0;
  for (; f && !(f.tempo === 0 && f.strecke >= halt) && t < 60; t += DT)
    schrittVerkehr(v, DT, SICHT, () => false);
  return t;
}

describe("Story-Ankunft in den Dialogen", () => {
  it("jedes Fahrzeug hält nach wenigen Sekunden", () => {
    const befunde: string[] = [];
    const liste = ankuenfte();
    expect(liste.length).toBeGreaterThan(0);
    for (const { datei, route: name } of liste) {
      const da = routen(datei, name);
      expect(da.length, `${datei}: Route ${name}`).toBeGreaterThan(0);
      for (const { karte, route } of da) {
        const s = einfahrt(route);
        if (s > EINFAHRT_HOECHSTENS_S) befunde.push(`${karte}: ${name} ${s.toFixed(1)} s`);
      }
    }
    expect([...new Set(befunde)]).toEqual([]);
  });
});
