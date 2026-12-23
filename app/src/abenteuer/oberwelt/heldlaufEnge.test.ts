/**
 * Tests: Der Held kommt nicht in Spalte mit weniger als 12 Pixeln freiem Boden (heldlauf.ts,
 * koerpertiefe.ts). Befund von S3, 23.12.2026: Er stand im Angelladen hinter dem Kühlschrank (8
 * Pixel) und lief im Plattenladen hinter den Regalen durch (4 Pixel). Nachgestellt wird der Weg der
 * App: Die Physik bewegt den Fußstreifen in festen Schritten von 1/60 Sekunde mit dem Tempo des
 * vorigen Bildes, danach setzt bewegeHeld das Tempo für das nächste. Auf einem langsamen Gerät sind
 * die Bilder verschieden lang, der wirkliche Schritt ist dann größer als der vorausberechnete.
 */
import type Phaser from "phaser";
import { describe, expect, it } from "vitest";
import type { Achtrichtung } from "./achtrichtung";
import { KOERPER_MITTE, KOERPER_OBEN } from "./heldkoerper";
import { bewegeHeld } from "./heldlauf";
import { tiefeReicht } from "./koerpertiefe";
import { koerperFrei } from "./laufhilfe";

const KACHEL = 16;
const TEMPO = 112;
/** Physikschritt der Arcade-Physik in Millisekunden. */
const PHYSIK_MS = 1000 / 60;
/** Unterteilung eines Physikschritts, damit der Fuß genau an der Sperre stehen bleibt. */
const TEILE = 20;

type Frei = (zx: number, zy: number) => boolean;

/** Ein Held mit Tempo; `physik` bewegt ihn wie die Arcade-Physik gegen die gesperrten Zellen. */
function laeufer(x: number, y: number, frei: Frei) {
  const held = { x, y } as { x: number; y: number; body?: unknown; setPosition?: unknown };
  const velocity = { x: 0, y: 0 };
  held.body = {
    velocity,
    get center() {
      return { x: held.x, y: held.y + KOERPER_MITTE };
    },
    setVelocity: (vx: number, vy: number) => Object.assign(velocity, { x: vx, y: vy }),
  };
  held.setPosition = (nx: number, ny: number) => Object.assign(held, { x: nx, y: ny });
  let rest = 0;
  const physik = (ms: number) => {
    rest += ms;
    for (; rest >= PHYSIK_MS; rest -= PHYSIK_MS)
      for (let t = 0; t < TEILE; t++)
        for (const achse of ["x", "y"] as const) {
          const alt = held[achse];
          held[achse] += (velocity[achse] * PHYSIK_MS) / 1000 / TEILE;
          if (!koerperFrei({ x: held.x, y: held.y + KOERPER_MITTE }, frei)) held[achse] = alt;
        }
  };
  return { held: held as unknown as Phaser.Physics.Arcade.Sprite, physik };
}

/** Wand bis y 48, davor bei x 16 bis 48 ein Möbel, dessen Sperre `spalt` Pixel tiefer beginnt. */
function raum(spalt: number): Frei {
  return (zx, zy) =>
    zx >= 0 && zx < 40 && zy >= 12 && zy < 40 && !(zx >= 4 && zx < 12 && zy * 4 >= 48 + spalt);
}

/** Läuft die Richtungen je 60 Bilder ab; Ausgabe: die engste Lage, in der er stand (true: alle gut). */
function bleibtDraussen(frei: Frei, bilder: readonly number[], weg: readonly Achtrichtung[]) {
  const { held, physik } = laeufer(88, 80, frei);
  let gut = true;
  for (const richtung of weg)
    for (let b = 0; b < 60; b++) {
      const ms = bilder[b % bilder.length] ?? PHYSIK_MS;
      physik(ms);
      bewegeHeld(held, richtung, TEMPO, ms, KACHEL, frei);
      gut &&= tiefeReicht(frei, held.x, held.y);
    }
  return gut;
}

describe("Spalt unter Körpertiefe", () => {
  // Über 200 ms rechnet Phaser mit einem gewöhnlichen Bild (TimeStep, kleinste Bildrate 5).
  const takte = { schnell: [PHYSIK_MS], ungleich: [16, 70, 20, 130], langsam: [200, 40] };
  for (const [name, bilder] of Object.entries(takte))
    for (const spalt of [4, 8])
      it(`${spalt} Pixel hinter dem Möbel, Bilder ${name}: Er bleibt draußen`, () => {
        for (const weg of [["oben", "links"], ["linksOben"], ["links", "oben", "links"]] as const)
          expect(bleibtDraussen(raum(spalt), bilder, weg), weg.join(" ")).toBe(true);
      });

  it("Alter Spielstand mitten im Spalt: Er kommt nach beiden Seiten hinaus und nicht zurück", () => {
    for (const spalt of [4, 8])
      for (const bilder of Object.values(takte))
        for (const [hinaus, zurueck] of [
          ["links", "rechts"],
          ["rechts", "links"],
        ] as const) {
          const frei = raum(spalt);
          // Fußstreifen dicht unter der Wand, mitten hinter dem Möbel.
          const { held, physik } = laeufer(32, 48 - KOERPER_OBEN, frei);
          expect(tiefeReicht(frei, held.x, held.y)).toBe(false);
          const laufe = (richtung: Achtrichtung) => {
            for (let b = 0; b < 60; b++) {
              const ms = bilder[b % bilder.length] ?? PHYSIK_MS;
              physik(ms);
              bewegeHeld(held, richtung, TEMPO, ms, KACHEL, frei);
            }
          };
          laufe(hinaus);
          expect(tiefeReicht(frei, held.x, held.y), `${spalt} ${hinaus}`).toBe(true);
          laufe(zurueck);
          expect(tiefeReicht(frei, held.x, held.y), `${spalt} ${zurueck}`).toBe(true);
          // Und er steckt nicht: Nach unten geht es weiter.
          const y = held.y;
          laufe("unten");
          expect(held.y).toBeGreaterThan(y + KACHEL);
        }
  });

  it("12 Pixel genügen: Er kommt hinter das Möbel", () => {
    const frei = raum(12);
    const { held, physik } = laeufer(88, 80, frei);
    for (const richtung of ["oben", "links"] as const)
      for (let b = 0; b < 60; b++) {
        physik(PHYSIK_MS);
        bewegeHeld(held, richtung, TEMPO, PHYSIK_MS, KACHEL, frei);
      }
    expect(held.x).toBeLessThan(40);
  });
});
