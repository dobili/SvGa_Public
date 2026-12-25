/**
 * Tests für zustandshoehe.ts (Befund B14 des Autors, 18.12.2026): Sitz- und Bodenbilder mit eigenem
 * Faktor, Füße bleiben auf dem Punkt, zweimal Setzen und Aufstehen sind harmlos. Seit 25.12.2026
 * (Befund des Autors: Kopf der Sitzenden zu klein) kürzt sitzrumpf.py den Rumpf im Bild.
 */
import type Phaser from "phaser";
import { describe, expect, it } from "vitest";
import figurhoehen from "./figurhoehen.json";
import {
  merkeZustandsfaktoren,
  skaliereFuerZustand,
  vergissZustandsfaktor,
  zustandsfaktor,
  zustandsfaktorenNachName,
} from "./zustandshoehe";

/** Ein Sprite, das nur kann, was skaliereFuerZustand braucht. */
function sprite(schluessel: string): Phaser.GameObjects.Sprite {
  const daten = new Map<string, unknown>();
  const s = {
    texture: { key: schluessel },
    frame: { width: 32, height: 32 },
    scaleX: 2 / 3,
    scaleY: 2 / 3,
    originX: 0.5,
    originY: 0.5625,
    setScale(x: number, y: number) {
      s.scaleX = x;
      s.scaleY = y;
      return s;
    },
    setOrigin(x: number, y: number) {
      s.originX = x;
      s.originY = y;
      return s;
    },
    getData: (k: string) => daten.get(k),
    setData(k: string, v: unknown) {
      daten.set(k, v);
      return s;
    },
  };
  return s as unknown as Phaser.GameObjects.Sprite;
}

/** Abstand der Füße (Zeile 30) vom Ursprung in Kartenpixeln. */
function fussabstand(s: Phaser.GameObjects.Sprite): number {
  return (30 - s.originY * s.frame.height) * s.scaleY;
}

describe("Höhenfaktor der Sitz- und Bodenbilder", () => {
  it("Kapitän, Juno und Lily sitzen ohne Faktor: Der Kopf bleibt so groß wie im Stand", () => {
    for (const name of ["kapitaen", "juno", "lily"]) {
      expect(zustandsfaktorenNachName(name)).toBeUndefined();
    }
  });

  it("die wenigen Faktoren von Hand bleiben nahe an der Standgröße", () => {
    for (const faktoren of Object.values(figurhoehen.zustaende)) {
      for (const f of Object.values(faktoren)) {
        expect(f).toBeGreaterThan(0.85);
        expect(f).toBeLessThan(1.2);
      }
    }
  });

  it("skaliert um die Füße, nimmt den Faktor beim Aufstehen zurück und setzt nie doppelt", () => {
    merkeZustandsfaktoren("probe", { sitzboden: 0.75 });
    expect(zustandsfaktor("probe", "sitzboden")).toBe(0.75);
    expect(zustandsfaktor("probe", "sitzstuhl")).toBe(1);
    const s = sprite("probe");
    const fuss = fussabstand(s);
    skaliereFuerZustand(s, "sitzboden");
    expect(s.scaleY).toBeCloseTo(0.5);
    expect(fussabstand(s)).toBeCloseTo(fuss);
    skaliereFuerZustand(s, "sitzboden");
    expect(s.scaleY).toBeCloseTo(0.5);
    skaliereFuerZustand(s, null);
    expect(s.scaleY).toBeCloseTo(2 / 3);
    expect(fussabstand(s)).toBeCloseTo(fuss);
  });

  it("vergisst den Faktor, wenn der Maßstab neu gesetzt wurde", () => {
    merkeZustandsfaktoren("probe2", { sitzstuhl: 0.9 });
    const s = sprite("probe2");
    skaliereFuerZustand(s, "sitzstuhl");
    s.setScale(2 / 3, 2 / 3); // fussUrsprungY
    vergissZustandsfaktor(s);
    skaliereFuerZustand(s, "sitzstuhl");
    expect(s.scaleY).toBeCloseTo(0.6);
  });
});
