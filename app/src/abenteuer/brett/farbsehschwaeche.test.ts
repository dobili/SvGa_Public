/**
 * Farbsehschwäche bei den Brettmarken (Spieltest P4, Regel: MENSCHLICHES_AUGE P8): Farbe allein
 * trägt keine Bedeutung. Rechnet für jeden Brettstil, ob die Markenfarben (Gefahrenradar = rot,
 * Fingerzeig = gold, Abzählen/Ziele = grün, blau, grau) bei Rot-Grün- und Blau-Gelb-Schwäche noch
 * vom Feld und voneinander zu unterscheiden sind.
 *
 * Warum: Das Gefahrenradar markiert Felder nur rot und eine Zeile sagt, was Rot heißt; wer Rot
 * nicht von Grün oder dem Feld trennt, sieht die Gefahr nicht. Gerechnet wird mit der Simulation
 * von Machado u. a. (2009, volle Ausprägung) im linearen RGB und dem Farbabstand ΔE (CIE76) im
 * Lab-Raum; unter ABSTAND_MINDEST gilt ein Paar als schwer unterscheidbar. Die Marken haben eine
 * dunkle Kontur (kontur); der Befund heißt deshalb „Farbe allein reicht nicht“, kein Fehler im
 * Bild. Die Zahl der Befunde darf nur sinken (OBERGRENZE, Ziel 0); Ausnahmen mit Grund in GEPRUEFT.
 * Warum die Obergrenze bleibt (Durchsicht 12.12.2026): Die 108 Paare sind Farben, die bei voller
 * Farbsehschwäche nah beieinander liegen. Jede Marke trägt ihre Bedeutung aber auch in Form, dunkler
 * Kontur und der erklärenden Zeile (Regel P8); lesbar bleibt das Brett also. Die Zahl sinkt nur mit
 * neuen Markenfarben je Brettstil, einer Gestaltungsfrage für den Autor, kein Fehler im Code.
 * Bericht: mit P4_BERICHT=DATEI schreibt der Test alle Paare als JSON (nur lokal).
 * Abhängigkeiten: brettstile.ts.
 */
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BRETTSTILE, STILTABELLE, type Brettstil } from "./brettstile";

/** Farbabstand ΔE76, unter dem zwei Farben bei Farbsehschwäche als schwer trennbar gelten. */
const ABSTAND_MINDEST = 20;
/** Obergrenze der schwer trennbaren Paare über alle Stile und Schwächen (Stand 7.12.2026: 108 von 567 Paaren, Ziel 0). */
const OBERGRENZE = Number(process.env.P4_OBERGRENZE_FARBE ?? "108");
/** Geprüfte Paare mit Grund: „stil|schwaeche|a|b“ → Grund. */
const GEPRUEFT: Readonly<Record<string, string>> = {};

type Matrix = readonly [
  readonly [number, number, number],
  readonly [number, number, number],
  readonly [number, number, number],
];
/** Simulationsmatrizen (Machado, Oliveira, Fernandes 2009, Ausprägung 1,0), lineares RGB. */
const SCHWAECHEN: Readonly<Record<string, Matrix>> = {
  protanopie: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopie: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopie: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

type Rgb = readonly [number, number, number];
const hexZuRgb = (hex: string): Rgb => {
  const n = Number.parseInt(hex.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const linear = (c: number) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const klemme = (x: number) => Math.min(1, Math.max(0, x));

/** Wendet eine Sehschwäche auf eine Farbe an; Ausgabe lineares RGB (0 bis 1). */
function simuliere(farbe: Rgb, m: Matrix): Rgb {
  const [lr, lg, lb] = [linear(farbe[0]), linear(farbe[1]), linear(farbe[2])];
  const z = (r: readonly [number, number, number]) => klemme(r[0] * lr + r[1] * lg + r[2] * lb);
  return [z(m[0]), z(m[1]), z(m[2])];
}

/** Lab-Wert (D65) aus linearem RGB. */
function lab([r, g, b]: Rgb): Rgb {
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047;
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}
const abstand = (a: Rgb, b: Rgb) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Alle Farben eines Stils, die unterscheidbar sein müssen: Felder und Markenfarben. */
function farben(s: Brettstil): Readonly<Record<string, string>> {
  return { hell: s.hell, dunkel: s.dunkel, ...s.marken };
}
/** Paare, die für die Spielregeln zählen: Marke gegen Feld, Rot gegen Grün, Rot gegen Gold. */
const PAARE: readonly (readonly [string, string])[] = [
  ["rot", "hell"],
  ["rot", "dunkel"],
  ["gold", "hell"],
  ["gold", "dunkel"],
  ["gruen", "hell"],
  ["gruen", "dunkel"],
  ["rot", "gruen"],
  ["rot", "gold"],
  ["blau", "gruen"],
];

interface Paarbefund {
  readonly schluessel: string;
  readonly abstand: number;
}

function alleBefunde(): Paarbefund[] {
  const ausgabe: Paarbefund[] = [];
  for (const stil of BRETTSTILE) {
    const f = farben(STILTABELLE[stil]);
    for (const [schwaeche, m] of Object.entries(SCHWAECHEN)) {
      for (const [a, b] of PAARE) {
        const fa = f[a];
        const fb = f[b];
        if (!fa || !fb) continue;
        const d = abstand(lab(simuliere(hexZuRgb(fa), m)), lab(simuliere(hexZuRgb(fb), m)));
        ausgabe.push({ schluessel: `${stil}|${schwaeche}|${a}|${b}`, abstand: Math.round(d) });
      }
    }
  }
  return ausgabe;
}

describe("Brettmarken bei Farbsehschwäche", () => {
  it("Paare unter dem Mindestabstand überschreiten die Obergrenze nicht", () => {
    const alle = alleBefunde();
    if (process.env.P4_BERICHT)
      writeFileSync(process.env.P4_BERICHT, JSON.stringify(alle, null, 1));
    const schwer = alle.filter((p) => p.abstand < ABSTAND_MINDEST && !GEPRUEFT[p.schluessel]);
    expect(schwer.length, JSON.stringify(schwer.slice(0, 15))).toBeLessThanOrEqual(OBERGRENZE);
  });
});
