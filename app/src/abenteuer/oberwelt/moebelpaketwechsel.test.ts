/**
 * Test: Nach einem Paket-Update im laufenden Spiel liest ladeMoebel die Rahmen der Bögen neu
 * (moebel.ts, Befund des Autors 8.12.2026).
 *
 * Warum: Die Beta lud nach einer Partie 0.3.169 nach. Die Bögen kamen danach aus dem neuen Paket,
 * die Rahmen aber noch aus dem alten moebel.json. In Riverton (Bogen neu gepackt) zeigte das Spiel
 * falsche Ausschnitte (Glasflächen und Masten über dem Park und in den Häusern), bis zum Neustart.
 * Abhängigkeiten: moebel.ts; der Paketlader ist nachgestellt.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const paket = vi.hoisted(() => ({
  beobachter: new Set<() => void>(),
  rahmen: [0, 0, 16, 64] as readonly number[],
  gelesen: 0,
}));

vi.mock("../paket/paketlader", () => ({
  beiPaketAenderung: (b: () => void) => {
    paket.beobachter.add(b);
    return () => paket.beobachter.delete(b);
  },
  liesPaketJson: () => {
    paket.gelesen += 1;
    return Promise.resolve({
      moebel: {
        laterne: { breite: 16, hoehe: 64, bogen: "riverton", rahmen: [...paket.rahmen] },
      },
    });
  },
  paketdateiAlsAdresse: (pfad: string) => Promise.resolve(`blob:${pfad}`),
}));

const { ladeMoebel } = await import("./moebel");

/** Eine Karte mit einer Laterne (Tiled-Objekt vom Typ „moebel“). */
const KARTE = {
  layers: [
    { objects: [{ name: "laterne", type: "moebel", x: 64, y: 128, width: 16, height: 64 }] },
  ],
};

describe("Möbel nach einem Paket-Update (Riverton, 8.12.2026)", () => {
  beforeEach(() => {
    paket.rahmen = [0, 0, 16, 64];
  });

  it("liest moebel.json je Paketstand nur einmal", async () => {
    const vorher = paket.gelesen;
    await ladeMoebel(KARTE);
    await ladeMoebel(KARTE);
    expect(paket.gelesen - vorher).toBeLessThanOrEqual(1);
  });

  it("nimmt nach dem Update die neuen Rahmen, passend zum neuen Bogen", async () => {
    const [alt] = await ladeMoebel(KARTE);
    expect(alt?.rahmen).toEqual([0, 0, 16, 64]);
    paket.rahmen = [48, 0, 16, 64];
    for (const b of paket.beobachter) b();
    const [neu] = await ladeMoebel(KARTE);
    expect(neu?.rahmen).toEqual([48, 0, 16, 64]);
  });
});
