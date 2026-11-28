/**
 * Gleichheit App und Pipeline (KARTENREGELN 10.95, Phase 2B/2C): Die Z-Prüfung der Pipeline
 * (pipeline/abenteuer/heldtiefe.py, konturkollision_tiefe.py) rechnet die Bildteile
 * (teilbereiche.ts) und die Tiefe des Helden (heldtiefe.ts) nach. Beide Seiten rechnen denselben
 * festen Satz in heldtiefe.faelle.json: Veranda vor der Wand und hinter dem Geländer (Villa,
 * Musikhaus), Tribüne mit Reihen, Vordach über Zapfsäulen, Wasserturm, Tankstelle des Katalogs,
 * ein Bodenbereich. Die Erwartung schreibt pytest (pipeline/tests/test_abenteuer_heldtiefe.py,
 * HELDTIEFE_FAELLE_SCHREIBEN=1); stimmt die App nicht überein, rechnet eine Seite anders.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { heldtiefe, tiefenmoebelAus } from "./heldtiefe";
import type { Moebel, Moebelangabe } from "./moebel";
import { bildteile } from "./teilbereiche";

const KACHEL = 16;
/** Bild des Helden um den Fußpunkt (wie heldtiefe.karten.test.ts und heldtiefe.py). */
const BILD_HALB = 10;
const BILD_OBEN = 28;
const BILD_UNTEN = 10;
/** Nachkommastellen, auf die pytest die Tiefe rundet. */
const STELLEN = 6;

interface Punkt {
  readonly x: number;
  readonly y: number;
  readonly was: string;
  readonly tiefe: number;
  readonly widerspruch: boolean;
}

interface Fall {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly angabe: Omit<Moebelangabe, "quelle">;
  readonly teile: readonly { rechteck: number[]; tiefe: number }[];
  readonly punkte: readonly Punkt[];
}

const DATEI = new URL("./heldtiefe.faelle.json", import.meta.url);
const { faelle } = JSON.parse(readFileSync(DATEI, "utf8")) as { faelle: Fall[] };

function moebel(f: Fall): Moebel {
  const angabe = { quelle: `${f.name}.png`, ...f.angabe } as Moebelangabe;
  return { name: f.name, x: f.x, y: f.y, angabe, adresse: "", schluessel: f.name };
}

describe("Bildteile und Tiefe des Helden wie in der Pipeline (heldtiefe.faelle.json)", () => {
  for (const f of faelle) {
    it(f.name, () => {
      const m = moebel(f);
      const teile = bildteile(m, KACHEL).map((t) => ({
        rechteck: [
          t.ausschnitt.x,
          t.ausschnitt.y,
          t.ausschnitt.x + t.ausschnitt.breite,
          t.ausschnitt.y + t.ausschnitt.hoehe,
        ],
        tiefe: t.tiefe,
      }));
      expect(teile).toEqual(f.teile);
      const tm = tiefenmoebelAus([m], KACHEL);
      for (const p of f.punkte) {
        const bild = {
          x: p.x - BILD_HALB,
          y: p.y - BILD_OBEN,
          breite: 2 * BILD_HALB,
          hoehe: BILD_OBEN + BILD_UNTEN,
        };
        const ergebnis = heldtiefe(p.x, p.y, bild, tm, KACHEL);
        expect(ergebnis.widerspruch, `${f.name}: ${p.was}`).toBe(p.widerspruch);
        expect(ergebnis.tiefe, `${f.name}: ${p.was}`).toBeCloseTo(p.tiefe, STELLEN);
      }
    });
  }
});
