/**
 * Tests zur Aufstellung vor dem Einsteigen (einsteigen.ts): Held und Mitfahrende stehen einander
 * nicht im Weg (Weiterprobe 22.12.2026, Fernbus Ironwood: Held lief um den ganzen Bus).
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: { GameObjects: { Sprite: Map } } }));
vi.mock("./stellschicht", () => ({ stelle: vi.fn() }));
vi.mock("./fuehrungsschicht", () => ({ fuehre: vi.fn() }));

import { aufstellung, type Einsteigende } from "./einsteigen";
import { wegZu } from "./gefuehrterweg";

/** Ironwood: Gehweg Reihen 27 und 28, der Bus deckt Reihe 29 bis 30 von Spalte 10 bis 16. */
const frei = (x: number, y: number) =>
  x >= 2 && x <= 40 && y >= 27 && y <= 32 && !(y >= 29 && y <= 30 && x >= 10 && x <= 16);

/** Weglänge einer Person, wenn die anderen auf ihren Startfeldern und Türen stehen. */
function wege(leute: readonly Einsteigende[], felder: readonly { x: number; y: number }[]) {
  return leute.map((l, i) => {
    const voll = new Set(
      leute
        .flatMap((a, j) => (j === i ? [] : [a.tuer, felder[j] ?? a.tuer]))
        .map((f) => `${f.x},${f.y}`),
    );
    const offen = (x: number, y: number) => frei(x, y) && !voll.has(`${x},${y}`);
    return wegZu(felder[i] ?? l.tuer, [l.tuer], offen)?.length ?? Infinity;
  });
}

describe("Aufstellung vor dem Einsteigen", () => {
  const tueren = [
    { x: 14, y: 28 },
    { x: 13, y: 28 },
    { x: 15, y: 28 },
  ];
  const leute = (orte: readonly [number, number][], imBild = false): Einsteigende[] =>
    orte.map(([x, y], i) => ({ hier: { x, y }, tuer: tueren[i] ?? { x, y }, imBild }));

  it("alle weit weg, auf derselben Seite: jeder kommt ohne Umweg an seine Tür", () => {
    for (const x of [6, 22, 30]) {
      for (const zahl of [2, 3]) {
        const alle: [number, number][] = [
          [x, 27],
          [x + 1, 28],
          [x + 2, 28],
        ];
        const gruppe = leute(alle.slice(0, zahl));
        const felder = aufstellung(gruppe, frei);
        expect(new Set(felder.map((f) => `${f.x},${f.y}`)).size).toBe(zahl);
        for (const lang of wege(gruppe, felder)) expect(lang).toBeLessThanOrEqual(6);
      }
    }
  });

  it("wer nah und im Bild steht, geht von dort; steht ein anderer dazwischen, wird umgestellt", () => {
    expect(aufstellung(leute([[16, 28]], true), frei)).toEqual([{ x: 16, y: 28 }]);
    const nurGehweg = (x: number, y: number) => frei(x, y) && y === 28;
    const eng = leute(
      [
        [18, 28],
        [17, 28],
      ],
      true,
    );
    const felder = aufstellung(eng, nurGehweg);
    // Auf einem Gehweg von einer Reihe kommt der Held nicht an Juno vorbei: Eine Person steht dann
    // auf ihrer eigenen Seite oder gleich an der Tür, nicht hinter der anderen.
    expect(new Set(felder.map((f) => `${f.x},${f.y}`)).size).toBe(2);
  });
});
