/**
 * Test zu stellschicht.ts: Der Auslöser einer versetzten Figur rückt mit (Befund des Autors,
 * 19.12.2026, Clubraum Maple Falls: Juno stand nach der Partie gegen Sam beim Coach, ansprechen
 * ging aber nur auf ihrem Platz der Szene, einem leeren Feld).
 */
import { describe, expect, it, vi } from "vitest";
import type { Ausloeser } from "./ausloeserebene";
import type { Fuehrungszugang } from "./fuehrungsschicht";

const KACHEL = 16;

// Phaser nur als Typ: kein Körper ist ein Arcade-Körper (instanceof liefert falsch).
vi.mock("phaser", () => ({ default: { Physics: { Arcade: { Body: Object } } } }));
vi.mock("./fuehrungsschicht", () => ({
  figurNamens: (z: { figuren: Map<string, unknown> }, name: string) => z.figuren.get(name),
}));
// Ein freies Feld bleibt, wie es ist; der Standpunkt liegt in der Mitte der Kachel.
vi.mock("./feldfrei", () => ({ stellfeld: (...a: unknown[]) => (a[4] as { feld: unknown }).feld }));
vi.mock("./standlage", () => ({
  punktAuf: (_frei: unknown, f: { x: number; y: number }, k: number) => ({
    x: (f.x + 0.5) * k,
    y: (f.y + 0.5) * k,
  }),
  stelleAuf: () => undefined,
}));
vi.mock("./figurkoerper", () => ({ pruefeRuecken: () => undefined }));
vi.mock("./stehtiefe", () => ({ tiefeIn: () => 0 }));
vi.mock("./vordergrund", () => ({ nimmDeckeWeg: () => undefined }));
const { stelle } = await import("./stellschicht");

function figur() {
  const sprite = {
    x: 0,
    y: 0,
    body: null,
    setPosition(x: number, y: number) {
      sprite.x = x;
      sprite.y = y;
      return sprite;
    },
    setDepth: () => sprite,
  };
  return sprite;
}

function zugang(juno: ReturnType<typeof figur>) {
  const ausloeser: Ausloeser[] = [{ name: "junoClub", typ: "figur", x: 22, y: 8 } as Ausloeser];
  const z = {
    figuren: new Map([["junoClub", juno]]),
    held: figur(),
    ausloeser,
    kachel: KACHEL,
    frei: () => true,
    szene: {},
  } as unknown as Fuehrungszugang;
  return { z, ausloeser };
}

describe("stelle", () => {
  it("rückt den Auslöser einer Figur auf ihr neues Feld", () => {
    const juno = figur();
    const { z, ausloeser } = zugang(juno);
    stelle(z, { wer: "junoClub", feld: { x: 15, y: 5 }, liegt: false });
    expect(ausloeser[0]).toMatchObject({ x: 15, y: 5 });
  });
});
