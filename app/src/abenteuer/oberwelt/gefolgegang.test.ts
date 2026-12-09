/**
 * Tests zu gefolgegang.ts: Begleiter zeigen Rennbilder, wenn sie im Mittel mit Renntempo folgen
 * (Befund des Autors, 9.12.2026, Juno auf dem Weg nach Ironwood).
 */
import { describe, expect, it } from "vitest";
import { naechstesGangbild, STEHT, type Gangbild } from "./gefolgegang";

const BILD_MS = 16;

/** Spielt eine Folge von Tempi je Bild durch. */
function spiele(tempi: readonly number[], start: Gangbild = STEHT): Gangbild {
  return tempi.reduce((z, t) => naechstesGangbild(z, t, BILD_MS), start);
}

describe("Gangbild der Begleiter", () => {
  it("folgt der Held rennend, rennt der Begleiter auch im Bild", () => {
    expect(spiele(Array<number>(60).fill(101)).rennt).toBe(true);
  });

  it("holt er beim Gehen ruckweise auf (schnell, dann still), bleibt es beim Gehen", () => {
    const ruckweise = Array.from({ length: 120 }, (_, i) => (i % 2 === 0 ? 112 : 0));
    expect(spiele(ruckweise).rennt).toBe(false);
  });

  it("auch bei längeren Schüben (ein Feld schnell, ein Feld still) bleibt es beim Gehen", () => {
    let zustand = STEHT;
    let jemalsRennbild = false;
    for (let i = 0; i < 180; i++) {
      zustand = naechstesGangbild(zustand, i % 18 < 9 ? 112 : 0, BILD_MS);
      jemalsRennbild ||= zustand.rennt;
    }
    expect(jemalsRennbild).toBe(false);
  });

  it("bleibt der Held stehen, geht das Bild zurück zum Gehen", () => {
    const rennend = spiele(Array<number>(60).fill(101));
    expect(spiele(Array<number>(60).fill(0), rennend).rennt).toBe(false);
  });

  it("flackert an der Grenze nicht (Hysterese)", () => {
    const rennend = spiele(Array<number>(60).fill(101));
    expect(spiele(Array<number>(60).fill(74), rennend).rennt).toBe(true);
    expect(spiele(Array<number>(60).fill(74)).rennt).toBe(false);
  });

  it("ändert bei Bilddauer 0 nichts", () => {
    expect(naechstesGangbild(STEHT, 200, 0)).toBe(STEHT);
  });
});
