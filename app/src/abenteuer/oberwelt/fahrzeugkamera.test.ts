/**
 * Tests: Die Kamera begleitet das Fahrzeug, auf das ein Gespräch wartet (Wunsch des Autors,
 * 23.12.2026, fahrzeugkamera.ts). Gerechnet mit der echten Kameraführung und der echten Fahrlogik
 * auf einer nachgebauten Kamera im Hochformat, das Dialogfenster unten.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("phaser", () => ({
  default: { GameObjects: { Sprite: Object }, Math: { Clamp: Math.min } },
}));

import type { Fuehrungszugang } from "./fuehrungsschicht";
import { aufDerKarte, fahrzeugkamera, imFreienBild, kamerapunkt } from "./fahrzeugkamera";
import { Kamerafuehrung, kamerafuehrungVon } from "./kamerafuehrung";
import { fahreAb, neuerVerkehr, schrittVerkehr, setzeZumHalt } from "./verkehr";
import type { Route } from "./verkehrsroute";

const K = 16;
const ZOOM = 3;
const BREITE = 390;
const HOEHE = 844;
const HELD = { x: 30 * K, y: 24 * K };
const DT = 1 / 60;

const route = (laenge: number, halt: number): Route => ({
  name: "bus",
  art: "bus",
  punkte: [
    { x: -4, y: 22 },
    { x: laenge, y: 22 },
  ],
  radien: [0, 0],
  dichte: "stadt",
  takt: [60, 120],
  hoechstens: 1,
  tempo: 4,
  bilder: [],
  halt: { x: halt, y: 22 },
  wenn: null,
  gegen: 0,
  story: true,
});

const bilder: (() => void)[] = [];
beforeEach(() => {
  bilder.length = 0;
  vi.stubGlobal("requestAnimationFrame", (tu: () => void) => bilder.push(tu));
});
/** Lässt die wartenden Bilder laufen (nachDemFenster). */
const bildweise = () => {
  for (let i = 0; i < 4; i++) bilder.splice(0).forEach((tu) => tu());
};

/** Szene mit Kamera, die wie Phaser auf „Held − Folgeversatz“ zielt und an der Karte anhält. */
function szene(kartenbreite = 80, figur?: { x: number; y: number }) {
  const karte = { x: 0, y: 0, width: kartenbreite * K, height: 40 * K };
  const held = { ...HELD };
  const klemme = (w: number, sicht: number, weite: number) =>
    Math.min(Math.max(w, 0), Math.max(0, weite - sicht));
  const kamera = {
    scene: {} as object,
    width: BREITE,
    height: HOEHE,
    zoomX: ZOOM,
    originX: 0.5,
    originY: 0.5,
    scrollX: 0,
    scrollY: 0,
    followOffset: { x: 0, y: 0 },
    setFollowOffset(x: number, y: number) {
      kamera.followOffset = { x, y };
    },
    getBounds: () => karte,
    get worldView() {
      const [width, height] = [BREITE / ZOOM, HOEHE / ZOOM];
      const x = klemme(held.x - kamera.followOffset.x - width / 2, width, karte.width);
      const y = klemme(held.y - kamera.followOffset.y - height / 2, height, karte.height);
      return { x, y, width, height };
    },
  };
  const fuehrung = new Kamerafuehrung(kamera as never, K, () => []);
  Object.assign(fuehrung, { raender: { links: 0, rechts: 0, oben: 0, unten: 0 } });
  const z = {
    held,
    kachel: K,
    ausloeser: [],
    moebel: [],
    szene: Object.assign(kamera.scene, {
      cameras: { main: kamera },
      children: { getByName: (n: string) => (n === "mama" && figur ? figur : null) },
    }),
  } as unknown as Fuehrungszugang;
  const schritt = () => fuehrung.schritt(DT * 1000, null, held);
  schritt(); // die Führung kennt den Helden erst nach dem ersten Bild
  return { z, kamera, schritt };
}
/** Dialogfenster unten, ab y 520 (Bildschirmpixel). */
const DIALOG = () => ({ links: 8, oben: 520 });
const VERDECKT = { links: 0, rechts: 0, oben: 0, unten: (HOEHE - 520) / ZOOM };

/** Ein Fahrzeug auf dem Weg zum Halt; `bis` rückt Verkehr und Kamera Bild für Bild weiter. */
function fahrt(s: ReturnType<typeof szene>, r: Route, laenge = 4) {
  const v = neuerVerkehr(
    [r],
    () => 0,
    () => laenge,
  );
  const f = setzeZumHalt(v, r, (r.halt?.x ?? 0) + 4);
  if (!f) throw new Error("kein Fahrzeug");
  const sicht = { links: -10, oben: 0, rechts: 200, unten: 40 };
  const wege: number[] = [];
  const bis = (fertig: () => boolean, hoechstens = 900) => {
    for (let i = 0; i < hoechstens && !fertig(); i++) {
      const vorher = s.kamera.worldView;
      schrittVerkehr(v, DT, sicht, () => false);
      s.schritt();
      const n = s.kamera.worldView;
      wege.push(Math.hypot(n.x - vorher.x, n.y - vorher.y));
    }
  };
  return { f, v, bis, wege };
}

describe("kamerapunkt", () => {
  it("folgt der Front und bleibt am Halt, während der Zug einfährt", () => {
    const zug = { route: route(80, 32), laenge: 26, haltBei: 36, strecke: 9 } as never;
    expect(kamerapunkt(zug, K).x).toBe((22 - 4 + 0.5) * K);
    expect(kamerapunkt({ ...(zug as object), strecke: 30 } as never, K).x).toBe(32.5 * K);
  });

  it("bleibt auf der Karte", () => {
    const karte = { x: 0, y: 0, width: 960, height: 640 };
    expect(aufDerKarte({ x: -40, y: 300 }, karte)).toEqual({ x: 0, y: 300 });
    expect(aufDerKarte({ x: 100, y: 700 }, karte)).toEqual({ x: 100, y: 640 });
  });
});

describe("fahrzeugkamera", () => {
  it("bringt den Bus ins freie Bild, lange bevor er hält, und kehrt zum Helden zurück", () => {
    const s = szene();
    const { f, bis, wege } = fahrt(s, route(80, 32));
    const kamera = fahrzeugkamera(s.z, DIALOG, false);
    kamera.begleite(f);
    bildweise();
    const frei = () => imFreienBild(kamerapunkt(f, K), s.kamera.worldView, VERDECKT);
    let bilderBis = 0;
    bis(() => (bilderBis++, frei()));
    expect(bilderBis * DT).toBeLessThan(1.6);
    bis(() => f.tempo === 0);
    expect(frei()).toBe(true); // über dem Dialogfenster, nicht dahinter
    kamera.gibFrei();
    bis(() => !(kamerafuehrungVon(s.z.szene)?.schwenkt ?? false));
    expect(s.kamera.followOffset).toEqual({ x: 0, y: 0 });
    // Kein Sprung: höchstens gut eine halbe Kachel je Bild.
    expect(Math.max(...wege)).toBeLessThan(10);
  });

  it("stehen Front und Halt schon im freien Bild, bewegt sie nichts", () => {
    const s = szene();
    const { f, bis, wege } = fahrt(s, route(80, 30));
    bis(() => f.strecke + 2 > 32); // Front zwei Felder vor dem Halt
    wege.length = 0;
    // Ohne Dialogfenster: Reihe 22 liegt knapp über dem Helden, mitten im Bild.
    const kamera = fahrzeugkamera(s.z, () => null, false);
    kamera.begleite(f);
    bildweise();
    bis(() => f.tempo === 0);
    kamera.gibFrei();
    expect(Math.max(...wege)).toBe(0);
  });

  it("wartet das Fahrzeug unterwegs, steht auch die Kamera; danach geht es ohne Ruck weiter", () => {
    const s = szene();
    const { f, bis, wege } = fahrt(s, route(80, 60));
    const kamera = fahrzeugkamera(s.z, DIALOG, false);
    kamera.begleite(f);
    bildweise();
    bis(() => f.strecke > 58);
    const { strecke } = f;
    wege.length = 0;
    for (let i = 0; i < 60; i++) {
      f.strecke = strecke;
      s.schritt();
    }
    bis(() => f.tempo === 0);
    expect(Math.max(...wege)).toBeLessThan(8);
  });

  it("abgebrochen oder beendet gibt sie die Kamera frei", () => {
    const s = szene();
    const { f, bis } = fahrt(s, route(80, 60));
    const kamera = fahrzeugkamera(s.z, DIALOG, false);
    kamera.begleite(f);
    bildweise();
    bis(() => f.strecke > 58);
    fahreAb(f);
    kamera.gibFrei();
    bis(() => !(kamerafuehrungVon(s.z.szene)?.schwenkt ?? false));
    expect(s.kamera.followOffset).toEqual({ x: 0, y: 0 });
    kamera.beende();
    kamera.begleite(f);
    bildweise();
    expect(kamerafuehrungVon(s.z.szene)?.schwenkt).toBe(false);
  });

  it("ein `#schwenk` woandershin behält die Kamera; einer zum Halt endet am Ziel des Schwenks", () => {
    for (const [feld, uebernimmt] of [
      [10, false],
      [63, true],
    ] as const) {
      const s = szene();
      const { f, bis } = fahrt(s, route(80, 60));
      const ziel = { x: feld * K, y: 23 * K };
      const fuehrung = kamerafuehrungVon(s.z.szene);
      fuehrung?.schwenke(ziel, VERDECKT, false);
      const kamera = fahrzeugkamera(s.z, DIALOG, false, { schwenk: ziel });
      kamera.begleite(f);
      bildweise();
      expect(fuehrung?.ziel === ziel).toBe(!uebernimmt);
      bis(() => f.tempo === 0);
      kamera.gibFrei();
      expect(fuehrung?.ziel).toBe(ziel);
    }
  });

  it("höflich: läuft schon ein Schwenk der neuen Karte, bleibt er", () => {
    const s = szene();
    const { f } = fahrt(s, route(80, 60));
    const ziel = { x: 10 * K, y: 10 * K };
    const fuehrung = kamerafuehrungVon(s.z.szene);
    fuehrung?.schwenke(ziel, VERDECKT, false);
    const kamera = fahrzeugkamera(s.z, DIALOG, false, { hoeflich: true });
    kamera.begleite(f);
    bildweise();
    expect(fuehrung?.ziel).toBe(ziel);
    kamera.gibFrei();
    expect(fuehrung?.ziel).toBe(ziel);
  });

  it("reduzierte Bewegung: ein Sprung zum Halt, keine Fahrt", () => {
    const s = szene();
    const { f, bis, wege } = fahrt(s, route(80, 60));
    const kamera = fahrzeugkamera(s.z, DIALOG, true);
    kamera.begleite(f);
    bildweise();
    bis(() => f.tempo === 0);
    expect(Math.max(...wege)).toBe(0); // der Sprung kam vor dem ersten Bild
    expect(imFreienBild(kamerapunkt(f, K), s.kamera.worldView, VERDECKT)).toBe(true);
  });
});
