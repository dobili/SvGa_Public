/**
 * Dauertest Flugbild über alle Karten (Befund des Autors 25.12.2026, Pelikane am Kai von Port
 * Delacroix: „manchmal wird nur das stehende Bild verschoben“).
 *
 * Der Held geht oder fährt aus allen vier Richtungen auf jeden Vogel jeder Karte zu und über ihn
 * hinweg, mit den Nachbarn, Möbeln, Figuren und Sperren der Karte. In jedem Bild, in dem ein Vogel
 * seinen Platz wechselt, zeigt die App eine Bewegung (belebungsschicht.ts, zeige: Standbild, sobald
 * `steht` wahr ist), und auf der Flucht ist er in der Luft. Ausgenommen ist nur das Bild, in dem er
 * landet. Ursache damals: Ein Vogel, der am Boden gewartet hatte, behielt `wartet` im Flug.
 * Gerechnet mit festem Zufall; Schritte wie bei 30 Bildern je Sekunde.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fliegtAuf } from "./auffliegen";
import { begehbar, sperrkacheln, type Sperrangabe, type Tiledkarte } from "./begehbar";
import { liesBelebung, type Belebung, type Feld } from "./belebung";
import { neueBewegung, schritt, steht, type Bewegung, type Umgebung } from "./belebungsbewegung";
import { geformtAusObjekt } from "./moebelform";
import { scharplaetze } from "./scharwahl";
import type { Richtung } from "./szene";
import { scharGroesse } from "./tiere";
import { festeFelder, Tierweg } from "./tierweg";

const KACHEL = 16;
const DT = 1 / 30;
/** Dauer eines Laufs: Anlauf, vorbei am Vogel und sein Flug. */
const LAUF_S = 5;
/** Der Held beginnt so viele Kacheln vor dem Vogel und geht ebenso weit über ihn hinaus. */
const ANLAUF = 5;
/** Tiere weiter weg als so viele Kacheln rechnet der Lauf nicht mit. */
const UMKREIS = 12;
/** Kacheln je Sekunde: zu Fuß und auf dem großen Rad. */
const TEMPI = [3.5, 9.8];
const RICHTUNGEN: readonly (readonly [Richtung, number, number])[] = [
  ["rechts", 1, 0],
  ["links", -1, 0],
  ["unten", 0, 1],
  ["oben", 0, -1],
];
const FRIST_MS = 120_000;
const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);

type Katalogangabe = Sperrangabe & { readonly art?: string };
const katalog: Record<string, Katalogangabe> = {};
for (const datei of readdirSync(new URL("moebel/", INHALTE))) {
  if (!datei.endsWith(".json")) continue;
  const inhalt = readFileSync(new URL(`moebel/${datei}`, INHALTE), "utf8");
  Object.assign(katalog, (JSON.parse(inhalt) as { moebel: Record<string, Katalogangabe> }).moebel);
}

/** Sitz- und Liegestellen und Figuren einer Karte (wie szene.ts für tierweg.ts). */
function feste(karte: Tiledkarte): Set<string> {
  const objekte = karte.layers.flatMap((e) => e.objects ?? []);
  const moebel = objekte.flatMap((o) => {
    const roh = o.type === "moebel" && o.name ? katalog[o.name] : undefined;
    return roh ? [{ x: o.x ?? 0, y: o.y ?? 0, angabe: geformtAusObjekt(roh, o.properties) }] : [];
  });
  const figuren = objekte
    .filter((o) => o.type === "figur")
    .map((o) => ({
      typ: "figur",
      x: Math.floor((o.x ?? 0) / KACHEL),
      y: Math.floor((o.y ?? 0) / KACHEL),
    }));
  return festeFelder(moebel, figuren, KACHEL);
}

/** Eine Karte, wie die Läufe sie brauchen. */
interface Welt {
  readonly frei: (x: number, y: number) => boolean;
  readonly feste: ReadonlySet<string>;
  readonly plaetze: readonly Belebung[];
}

/** Fester Zufall je Lauf (Park-Miller). */
function zufallAb(saat: number): () => number {
  let wert = saat;
  return () => {
    wert = (wert * 16807 + 11) % 2147483647;
    return wert / 2147483647;
  };
}

/** Was in einem Bild falsch aussah, oder null. */
function befund(v: Belebung, b: Bewegung, vorher: Feld): string | null {
  if (!fliegtAuf(v) || (b.x === vorher.x && b.y === vorher.y)) return null;
  // Das Bild der Landung: am Ziel, ohne neues Ziel, gerade noch bewegt.
  if (b.ziel !== null && steht(b)) return "Standbild gleitet";
  return b.flieht && b.fliegt !== true && v.verhalten !== "fliegen" ? "läuft weg" : null;
}

/** Ein Lauf des Helden auf den Vogel `ort` zu; die Befunde aller Vögel in der Nähe. */
function lauf(w: Welt, ort: Feld, r: (typeof RICHTUNGEN)[number], tempo: number, saat: number) {
  const nah = w.plaetze.filter((v) => Math.hypot(v.feld.x - ort.x, v.feld.y - ort.y) < UMKREIS);
  const da = nah.map((v) => ({ v, b: neueBewegung(v.feld, v.blick) }));
  const weg = new Tierweg<{ v: Belebung; b: Bewegung }>(() => da);
  weg.setzeFeste(w.feste);
  const zufall = zufallAb(saat);
  const befunde = new Set<string>();
  for (let t = 0; t < LAUF_S; t += DT) {
    const weite = Math.min(t * tempo, 2 * ANLAUF) - ANLAUF;
    const held = { x: ort.x + r[1] * weite, y: ort.y + r[2] * weite };
    const belegt = weg.belegt(held);
    const u: Umgebung = {
      held,
      frei: (x, y) => w.frei(x, y) && !belegt(x, y),
      belegt,
      zufall,
      heldGeht: weite < ANLAUF,
      heldBlick: r[0],
    };
    for (const d of da) {
      const vorher = { x: d.b.x, y: d.b.y };
      schritt(d.b, d.v, DT, weg.umgebungFuer(d, u));
      const b = befund(d.v, d.b, vorher);
      if (b) befunde.add(`${d.v.name} (${d.v.feld.x}, ${d.v.feld.y}): ${b}`);
    }
    weg.nachBild(u, DT);
  }
  return befunde;
}

describe("Flugbild über alle Karten", () => {
  it(
    "kein Vogel gleitet im Standbild oder läuft weg, aus keiner Richtung",
    () => {
      const befunde = new Set<string>();
      let voegel = 0;
      for (const datei of readdirSync(new URL("karten/", INHALTE))) {
        if (!datei.endsWith(".json")) continue;
        const karte = JSON.parse(
          readFileSync(new URL(`karten/${datei}`, INHALTE), "utf8"),
        ) as Tiledkarte;
        const alle = liesBelebung(karte);
        if (!alle.some(fliegtAuf)) continue;
        const frei = begehbar(karte, sperrkacheln(karte, katalog, KACHEL));
        const plaetze = alle.flatMap((v) =>
          v.typ === "tier" ? scharplaetze(v, scharGroesse(v.name), 1, frei) : [v],
        );
        const w: Welt = { frei, feste: feste(karte), plaetze };
        for (const v of plaetze.filter(fliegtAuf)) {
          voegel += 1;
          RICHTUNGEN.forEach((r, i) => {
            const tempo = TEMPI[(voegel + i) % TEMPI.length] ?? 0;
            for (const b of lauf(w, v.feld, r, tempo, voegel * RICHTUNGEN.length + i + 1))
              befunde.add(`${datei}: ${b}`);
          });
        }
      }
      expect(voegel).toBeGreaterThan(300);
      expect([...befunde]).toEqual([]);
    },
    FRIST_MS,
  );
});
