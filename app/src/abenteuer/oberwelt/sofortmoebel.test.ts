/** Prüft sofortmoebel.ts: Nur das markierte Ding wird versteckt und erscheint mit seinem Tag. */
import type Phaser from "phaser";
import { describe, expect, it } from "vitest";
import { versteckeSofortmoebel, zeigeSofortmoebel } from "./sofortmoebel";

function bild() {
  const daten = new Map<string, unknown>();
  const b = {
    sichtbar: true,
    setVisible(an: boolean) {
      b.sichtbar = an;
      return b;
    },
    setData(k: string, v: unknown) {
      daten.set(k, v);
      return b;
    },
    getData: (k: string) => daten.get(k),
  };
  return b;
}
const alsBild = (b: ReturnType<typeof bild>) => b as unknown as Phaser.GameObjects.Image;

describe("sofortmoebel", () => {
  it("versteckt Kiste und Blatt und zeigt je Tag nur eins", () => {
    const [kiste, blatt, kasse] = [bild(), bild(), bild()];
    versteckeSofortmoebel({ name: "ds28Kellerkiste", verborgen: true }, alsBild(kiste));
    versteckeSofortmoebel({ name: "ds28BlattSiegel", verborgen: true }, alsBild(blatt));
    versteckeSofortmoebel({ name: "cc4Kasse" }, alsBild(kasse));
    expect([kiste, blatt, kasse].map((b) => b.sichtbar)).toEqual([false, false, true]);
    const szene = { children: { list: [kiste, blatt, kasse] } } as unknown as Phaser.Scene;
    zeigeSofortmoebel(szene, undefined);
    zeigeSofortmoebel(szene, "ds28Kellerkiste");
    expect([kiste, blatt, kasse].map((b) => b.sichtbar)).toEqual([true, false, true]);
  });

  it("zeigt mit Komma getrennt mehrere Dinge zugleich (altes Brett und Decke)", () => {
    const [brett, decke] = [bild(), bild()];
    versteckeSofortmoebel({ name: "mf43AltesBrett", verborgen: true }, alsBild(brett));
    versteckeSofortmoebel({ name: "mf43DeckeBeiseite", verborgen: true }, alsBild(decke));
    const szene = { children: { list: [brett, decke] } } as unknown as Phaser.Scene;
    zeigeSofortmoebel(szene, "mf43AltesBrett,mf43DeckeBeiseite");
    expect([brett, decke].map((b) => b.sichtbar)).toEqual([true, true]);
  });
});
