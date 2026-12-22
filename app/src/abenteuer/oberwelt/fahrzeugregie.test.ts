/**
 * Tests für die Abfahrt in fahrzeugregie.ts (Vorgabe S2, 22.12.2026; Befund des Autors: „Ihr steigt
 * ein“ ohne Bus, danach 20 Sekunden kein „Weiter“): Nach dem Einsteigen steht das Fahrzeug noch,
 * solange die Zeile steht; es fährt erst mit der nächsten Zeile oder dem Dialogende ab
 * (loeseAbfahrt, useBuehne.ts). Fehlt es, steht es gleich am Halt. Wege, Versetzen und Blenden sind
 * hier Attrappen; was im Spiel geschieht, misst tests/durchlauf/abfahrtprobe.spec.ts.
 */
import { describe, expect, it, vi } from "vitest";

// Sprite: eine Klasse, zu der nichts gehört (figurZu findet nur den Helden direkt).
vi.mock("phaser", () => ({ default: { GameObjects: { Sprite: Map } } }));
vi.mock("./fuehrungsschicht", () => ({ fuehre: vi.fn(() => Promise.resolve()) }));
vi.mock("./stellschicht", () => ({ stelle: vi.fn() }));
vi.mock("./figurblende", () => ({ blendeFigur: vi.fn() }));
vi.mock("./zugtuer", () => ({ zugschritt: vi.fn(() => Promise.resolve()) }));

import { fahrzeugfahrt, loeseAbfahrt, type Fahrzeugbuehne } from "./fahrzeugregie";
import type { Fuehrungszugang } from "./fuehrungsschicht";
import type { Fahrzeug } from "./verkehr";
import type { Route } from "./verkehrsroute";

const KACHEL = 16;
const HALT = 10;

const route: Route = {
  name: "bus",
  art: "bus",
  punkte: [
    { x: 0, y: 25 },
    { x: 40, y: 25 },
  ],
  radien: [0, 0],
  dichte: "stadt",
  takt: [60, 120],
  hoechstens: 1,
  tempo: 4,
  bilder: [],
  halt: { x: HALT, y: 25 },
  wenn: null,
  gegen: 0,
  story: true,
};

/** Ein Bus am Halt. */
const amHalt = (): Fahrzeug => ({
  id: 1,
  route,
  bild: "bus_1",
  laenge: 4,
  strecke: HALT,
  tempo: 0,
  haltBei: HALT,
});

/** Bühne mit einem Verkehr, der Ankunft und Abfahrt mitschreibt. */
function buehneMit(fahrzeuge: Fahrzeug[]) {
  const abfahrt = vi.fn((r: string) => fahrzeuge.find((f) => f.route.name === r) ?? null);
  const ankunft = vi.fn(() => {
    const f = amHalt();
    fahrzeuge.push(f);
    return f;
  });
  const buehne: Fahrzeugbuehne = {
    verkehr: { bereit: true, ankunft, abfahrt, fahrzeuge: () => fahrzeuge },
    events: { on: vi.fn(), off: vi.fn() } as unknown as Fahrzeugbuehne["events"],
  };
  return { buehne, abfahrt, ankunft };
}

/** Zugang mit einem Helden neben dem Halt; die Kamera sieht alles. */
function zugang() {
  const daten = new Map<string, unknown>();
  const held = {
    x: (HALT + 2) * KACHEL,
    y: 24 * KACHEL,
    alpha: 1,
    setAlpha(a: number) {
      held.alpha = a;
      return held;
    },
    setData(k: string, v: unknown) {
      daten.set(k, v);
      return held;
    },
    getData: (k: string) => daten.get(k),
  };
  const z = {
    held,
    kachel: KACHEL,
    frei: () => true,
    szene: {
      tweens: { add: (t: { onComplete: () => void }) => t.onComplete() },
      cameras: { main: { worldView: { contains: () => true, width: 400, height: 800 } } },
      children: { getByName: () => null, list: [] },
    },
  };
  return { z: z as unknown as Fuehrungszugang, held };
}

describe("Abfahrt im Gespräch", () => {
  it("das Fahrzeug steht nach dem Einsteigen, bis die nächste Zeile kommt", async () => {
    const { buehne, abfahrt } = buehneMit([amHalt()]);
    const { z, held } = zugang();
    await fahrzeugfahrt(buehne, z, { route: "bus", art: "abfahrt", personen: ["held"] });
    expect(held.alpha).toBe(0); // eingestiegen
    expect(abfahrt).not.toHaveBeenCalled(); // steht noch, solange die Zeile steht
    loeseAbfahrt(); // nächste Zeile oder Dialogende
    expect(abfahrt).toHaveBeenCalledTimes(1);
    expect(abfahrt).toHaveBeenCalledWith("bus");
    loeseAbfahrt(); // ein zweites Mal geschieht nichts
    expect(abfahrt).toHaveBeenCalledTimes(1);
  });

  it("der Dialog wartet nicht auf die Abfahrt (die Fahrt ist erledigt, bevor das Fahrzeug fährt)", async () => {
    const { buehne, abfahrt } = buehneMit([amHalt()]);
    const fahrt = fahrzeugfahrt(buehne, zugang().z, {
      route: "bus",
      art: "abfahrt",
      personen: ["held"],
    });
    await expect(fahrt).resolves.toBeUndefined();
    expect(abfahrt).not.toHaveBeenCalled();
    loeseAbfahrt();
  });

  it("fehlt das Fahrzeug, steht es gleich am Halt, dann wird eingestiegen", async () => {
    const { buehne, ankunft, abfahrt } = buehneMit([]);
    const { z, held } = zugang();
    await fahrzeugfahrt(buehne, z, { route: "bus", art: "abfahrt", personen: ["held"] });
    expect(ankunft).toHaveBeenCalledWith("bus", true);
    expect(held.alpha).toBe(0);
    loeseAbfahrt();
    expect(abfahrt).toHaveBeenCalledWith("bus");
  });

  it("fährt das Fahrzeug noch ein, wird erst eingestiegen, wenn es steht (Crossroads, teil22)", async () => {
    const einfahrend: Fahrzeug = { ...amHalt(), strecke: HALT - 3, tempo: 4 };
    const { buehne, abfahrt } = buehneMit([einfahrend]);
    const pruefer: (() => void)[] = [];
    const events = {
      on: (_e: string, fn: () => void) => pruefer.push(fn),
      off: (_e: string, fn: () => void) => pruefer.splice(pruefer.indexOf(fn), 1),
    };
    const mitBild = { ...buehne, events: events as unknown as Fahrzeugbuehne["events"] };
    const { z, held } = zugang();
    const fahrt = fahrzeugfahrt(mitBild, z, { route: "bus", art: "abfahrt", personen: ["held"] });
    await Promise.resolve();
    pruefer.forEach((p) => p()); // ein Bild: fährt noch
    expect(held.alpha).toBe(1); // noch nicht eingestiegen
    Object.assign(einfahrend, { strecke: HALT, tempo: 0 });
    [...pruefer].forEach((p) => p()); // steht
    await fahrt;
    expect(held.alpha).toBe(0);
    expect(abfahrt).not.toHaveBeenCalled();
    loeseAbfahrt();
  });

  it("steht es vor jemandem, der nicht weicht, wird dort eingestiegen, egal wie weit vor dem Halt", async () => {
    vi.useFakeTimers();
    try {
      const bus = { ...amHalt(), strecke: HALT - 8.5 }; // Fernbus Ironwood
      const { buehne } = buehneMit([bus]);
      const bilder = new Set<() => void>();
      const events = {
        on: (_e: string, fn: () => void) => bilder.add(fn),
        off: (_e: string, fn: () => void) => bilder.delete(fn),
      };
      const mitBild: Fahrzeugbuehne = {
        verkehr: buehne.verkehr && { ...buehne.verkehr, stehtVorJemandem: () => true },
        events: events as unknown as Fahrzeugbuehne["events"],
      };
      const { z, held } = zugang();
      const fahrt = fahrzeugfahrt(mitBild, z, { route: "bus", art: "abfahrt", personen: ["held"] });
      await Promise.resolve();
      expect(held.alpha).toBe(1);
      [...bilder].forEach((b) => b());
      vi.advanceTimersByTime(3000);
      [...bilder].forEach((b) => b());
      // Der Held steht hier mehr als 6 Felder von der Tür; das Umstellen blendet (Attrappe sofort).
      await fahrt;
      expect(held.alpha).toBe(0);
      expect(bus.haltBei).toBe(HALT - 8.5); // bleibt dort stehen, rollt nicht zum Halt nach
      loeseAbfahrt();
    } finally {
      vi.useRealTimers();
    }
  });
});
