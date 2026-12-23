/**
 * Tests der Musikblende (ton/musikblende.ts, Wunsch des Autors 10.12.2026): erst bis null aus,
 * dann ein; bei schnellen Wechseln nie zwei Stücke zugleich laut. Der Tonspieler läuft dafür auf
 * einem nachgebauten Tonerzeuger, der die geplanten Rampen jedes Reglers mitschreibt.
 */
import { describe, expect, it } from "vitest";
import {
  MUSIK_AUS_S,
  MUSIK_EIN_S,
  MUSIK_STILL,
  Musikblende,
  pegelZur,
  RUECKKEHR_AUS_S,
  RUECKKEHR_EIN_S,
  type Kurvenpunkt,
} from "./musikblende";
import { Tonspieler } from "./tonspieler";
import type { Laden } from "./tonvorrat";

/** Pegel eines Reglers zur Zeit t; vor seinem ersten Eintrag gab es ihn noch nicht (still). */
function pegel(r: { kurve: readonly Kurvenpunkt[] }, t: number): number {
  const erster = r.kurve[0];
  return !erster || t < erster.zeit ? 0 : pegelZur(r.kurve, t);
}

/** Ab diesem Pegel gilt ein Stück als hörbar laut (etwa −20 dB). */
const LAUT = 0.1;
const SCHRITT_S = 0.02;

describe("Musikblende", () => {
  it("blendet das alte Stück aus und das neue erst danach ein", () => {
    const blende = new Musikblende();
    expect(blende.ausblenden(10, 1)).toBeCloseTo(MUSIK_AUS_S);
    const ein = blende.einblenden(10);
    expect(ein.ab).toBeCloseTo(10 + MUSIK_AUS_S);
    expect(ein.voll).toBeCloseTo(10 + MUSIK_AUS_S + MUSIK_EIN_S);
  });

  it("ein noch stilles Stück ist sofort still, ein halbes halb so schnell", () => {
    const blende = new Musikblende();
    expect(blende.ausblenden(3, MUSIK_STILL)).toBe(0);
    expect(blende.ausblenden(3, 0.5)).toBeCloseTo(MUSIK_AUS_S / 2);
    expect(new Musikblende().einblenden(4).ab).toBe(4);
  });

  it("rechnet die Lautstärkekurve wie Web Audio", () => {
    const kurve: Kurvenpunkt[] = [
      { zeit: 0, wert: MUSIK_STILL, rampe: false },
      { zeit: MUSIK_EIN_S, wert: 1, rampe: true },
    ];
    expect(pegelZur(kurve, 0)).toBeCloseTo(MUSIK_STILL);
    expect(pegelZur(kurve, MUSIK_EIN_S / 2)).toBeCloseTo(Math.sqrt(MUSIK_STILL));
    expect(pegelZur(kurve, MUSIK_EIN_S)).toBe(1);
    expect(pegelZur(kurve, MUSIK_EIN_S + 1)).toBe(1);
  });
});

/** Ein Regler, der seine Rampen mitschreibt; `value` ist der Pegel zur Zeit des Tonerzeugers. */
class Regler {
  readonly kurve: Kurvenpunkt[] = [];
  readonly gain;
  constructor(uhr: { currentTime: number }) {
    const kurve = this.kurve;
    this.gain = {
      setValueAtTime: (wert: number, zeit: number) => kurve.push({ zeit, wert, rampe: false }),
      exponentialRampToValueAtTime: (wert: number, zeit: number) =>
        kurve.push({ zeit, wert, rampe: true }),
      setTargetAtTime: () => undefined,
      cancelScheduledValues: (ab: number) => {
        const bleiben = kurve.filter((p) => p.zeit < ab);
        kurve.splice(0, kurve.length, ...bleiben);
      },
      // Wie AudioParam.value im Browser: der Pegel jetzt; Setzen gilt ab jetzt.
      get value(): number {
        return pegelZur(kurve, uhr.currentTime);
      },
      set value(wert: number) {
        kurve.push({ zeit: uhr.currentTime, wert, rampe: false });
      },
    };
  }
  connect(): void {}
}

/** Nachbau des Tonerzeugers mit Uhr; jede Pufferquelle merkt sich ihren Regler. */
function nachbau() {
  const uhr = { currentTime: 0 };
  const regler: Regler[] = [];
  const ctx = {
    get currentTime() {
      return uhr.currentTime;
    },
    destination: {},
    createGain: () => {
      const r = new Regler(uhr);
      regler.push(r);
      return r;
    },
    createWaveShaper: () => ({ connect: () => undefined, curve: null, oversample: "" }),
    createBufferSource: () => ({
      buffer: null,
      loop: false,
      connect: () => undefined,
      start: () => undefined,
      stop: () => undefined,
    }),
    decodeAudioData: async () => ({ duration: 1 }),
  };
  return { ctx: ctx as unknown as AudioContext, uhr, regler };
}

const DATEIEN = ["musik/a.m4a", "musik/b.m4a", "musik/c.m4a"];
const lade: Laden = async (pfad) => (DATEIEN.includes(pfad) ? new ArrayBuffer(1) : null);

describe("Tonspieler mit Musikblende", () => {
  it("schneller Wechsel A → B → C mitten in der Blende: nie zwei Stücke zugleich laut", async () => {
    const { ctx, uhr, regler } = nachbau();
    const spieler = new Tonspieler(ctx, lade);
    const vorher = regler.length;
    await spieler.spieleSchleife("musik", "a");
    const a = regler[vorher];
    uhr.currentTime = 5;
    await spieler.spieleSchleife("musik", "b");
    const b = regler[vorher + 1];
    uhr.currentTime = 5.6; // B wartet noch auf die Stille von A
    await spieler.spieleSchleife("musik", "c");
    const c = regler[vorher + 2];
    if (!a || !b || !c) throw new Error("Regler fehlen");
    for (let t = 5; t <= 10; t += SCHRITT_S) {
      const laut = [a, b, c].filter((r) => pegel(r, t) > LAUT).length;
      expect(laut, `bei ${t.toFixed(2)} s`).toBeLessThanOrEqual(1);
    }
    // A ist nach 1,2 s still, C danach voll; B wurde nie laut.
    expect(pegelZur(a.kurve, 5 + MUSIK_AUS_S)).toBeLessThanOrEqual(MUSIK_STILL);
    expect(pegelZur(c.kurve, 5 + MUSIK_AUS_S + MUSIK_EIN_S)).toBeCloseTo(1);
    for (let t = 5; t <= 10; t += SCHRITT_S) expect(pegel(b, t)).toBeLessThan(LAUT);
  });

  it("Rückkehr aus der Partie: kürzer aus und ein, auch hier nie zwei Stücke zugleich laut", async () => {
    const { ctx, uhr, regler } = nachbau();
    const spieler = new Tonspieler(ctx, lade);
    const vorher = regler.length;
    await spieler.spieleSchleife("musik", "a");
    uhr.currentTime = 5;
    await spieler.spieleSchleife("musik", "b", undefined, true);
    const [a, b] = regler.slice(vorher);
    if (!a || !b) throw new Error("Regler fehlen");
    expect(pegelZur(a.kurve, 5 + RUECKKEHR_AUS_S)).toBeLessThanOrEqual(MUSIK_STILL);
    expect(pegel(b, 5 + RUECKKEHR_AUS_S)).toBeLessThanOrEqual(MUSIK_STILL);
    expect(pegelZur(b.kurve, 5 + RUECKKEHR_AUS_S + RUECKKEHR_EIN_S)).toBeCloseTo(1);
  });

  it("Rückkehr: Das Kampfthema klingt, bis die Kartenmusik geladen ist; Stille geht vor", async () => {
    const { ctx, uhr, regler } = nachbau();
    let fertig: () => void = () => undefined;
    const wartet = new Promise<void>((f) => (fertig = f));
    const langsam: Laden = async (pfad) => {
      if (pfad === "musik/b.m4a") await wartet;
      return lade(pfad);
    };
    const spieler = new Tonspieler(ctx, langsam);
    const vorher = regler.length;
    await spieler.spieleSchleife("musik", "a");
    uhr.currentTime = 5;
    const wechsel = spieler.spieleSchleife("musik", "b", undefined, true);
    await spieler.spieleSchleife("musik", "b"); // die Welt betritt ihre Karte
    uhr.currentTime = 7;
    const a = regler[vorher];
    if (!a) throw new Error("Regler fehlt");
    expect(a.gain.value).toBeCloseTo(1);
    fertig();
    await wechsel;
    expect(pegel(a, 7 + RUECKKEHR_AUS_S)).toBeLessThanOrEqual(MUSIK_STILL);
    expect(regler.length).toBe(vorher + 2);
    // Verlässt der Spieler das Spiel, während die Kartenmusik lädt, bleibt es still.
    const spaet = spieler.spieleSchleife("musik", "c", undefined, true);
    spieler.stoppeAlles();
    await spaet;
    expect(regler.length).toBe(vorher + 2);
  });
});
