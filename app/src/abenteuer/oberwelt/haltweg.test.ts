/**
 * Tests zum Halteweg (haltweg.ts): Wer auf der Fahrbahn auf ein Story-Fahrzeug wartet, tritt zur
 * Seite, damit es seinen echten Halt erreicht (Verifizierer 22.12.2026, Fernbus Ironwood).
 * Straße wie in Ironwood: Gehweg Reihe 28, Fahrbahn 29 bis 31, Gehweg 32; Bus nach links auf 29,
 * Halt Spalte 13. Wege sind Attrappen, die die Person gleich ans Ziel setzen.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const attrappe = vi.hoisted(() => {
  class Sprite {
    name = "";
    x = 0;
    y = 0;
    visible = true;
    alpha = 1;
    body: unknown = null;
  }
  class Body {
    constructor(
      readonly x: number,
      readonly y: number,
      readonly width: number,
      readonly height: number,
    ) {}
  }
  return { Sprite, Body };
});
vi.mock("phaser", () => ({
  default: {
    GameObjects: { Sprite: attrappe.Sprite },
    Physics: { Arcade: { Body: attrappe.Body } },
  },
}));
vi.mock("./fuehrungsschicht", () => ({ fuehre: vi.fn() }));

import type { Fahrbahn } from "./fahrbahn";
import { fuehre, type Fuehrungszugang } from "./fuehrungsschicht";
import { haltewegVon, lassVorbei, raeumeHalteweg, seitenfeld, tretenZurSeite } from "./haltweg";
import { stehtAmHalt } from "./haltwarten";
import type { Fahrzeug } from "./verkehr";
import type { Route } from "./verkehrsroute";

const K = 16;
const HALT = 71;
const STRASSE: Fahrbahn = { a: "w", von: 0, bis: 84, oben: 29 * K, unten: 32 * K, linie: 488 };
const route = {
  name: "fernbus",
  art: "fernbus",
  punkte: [
    { x: 84, y: 29 },
    { x: -4, y: 29 },
  ],
  radien: [0, 0],
} as unknown as Route;
const bus = (strecke: number): Fahrzeug => ({
  id: 1,
  route,
  bild: "fernbus",
  laenge: 6,
  strecke,
  tempo: 0,
  haltBei: HALT,
});
/** Grundriss des Busses: 6 Felder lang, ragt oben 4 Pixel über den Bordstein. */
const grundriss = (strecke: number) => [
  { x: (84 - strecke - 2.5) * K, y: 29 * K - 4, breite: 6 * K, hoehe: 24 },
];
const halteweg = (f: Fahrzeug) => haltewegVon(f, grundriss, [STRASSE], K);
const frei = (x: number, y: number) => x >= 10 && x < 84 && y >= 26 && y <= 34;

function person(name: string, x: number, y: number, koerper?: [number, number, number, number]) {
  const s = new attrappe.Sprite();
  Object.assign(s, { name, x: (x + 0.5) * K, y: (y + 0.5) * K });
  if (koerper) {
    const [dx, dy, b, h] = koerper;
    s.body = new attrappe.Body(s.x + dx, s.y + dy, b, h);
  }
  return s;
}

/** Lässt die Räumung laufen; Ausgabe: Felder aller Personen danach. */
async function raeume(
  leute: InstanceType<typeof attrappe.Sprite>[],
  f: Fahrzeug,
  gesperrt: readonly { x: number; y: number }[] = [],
) {
  const held = leute[0];
  const z = { held, kachel: K, frei, szene: { children: { list: leute } } };
  vi.mocked(fuehre).mockImplementation((_z, a) => {
    const wer = leute.find((s) => s.name === a.wer || s.name === `gefolge:${a.wer}`);
    const ziel = "feld" in a.ziel ? a.ziel.feld : { x: 0, y: 0 };
    // Wie die Wegsuche: Auf ein besetztes Feld (auch das des Geists) geht niemand.
    const steht = (s: { x: number; y: number }) =>
      Math.floor(s.x / K) === ziel.x && Math.floor(s.y / K) === ziel.y;
    if (leute.some(steht) || gesperrt.some((g) => g.x === ziel.x && g.y === ziel.y))
      return Promise.resolve();
    if (wer) Object.assign(wer, { x: (ziel.x + 0.5) * K, y: (ziel.y + 0.5) * K, body: null });
    return Promise.resolve();
  });
  const bilder = new Set<() => void>();
  const events = {
    on: (_e: string, fn: () => void) => bilder.add(fn),
    off: (_e: string, fn: () => void) => bilder.delete(fn),
  } as never;
  const beende = raeumeHalteweg(z as unknown as Fuehrungszugang, {
    events,
    fahrzeug: f,
    halteweg: () => halteweg(f),
    mitfahrende: ["juno"],
  });
  for (let i = 0; i < 6; i++) {
    vi.advanceTimersByTime(250);
    [...bilder].forEach((b) => b());
    await Promise.resolve();
    await Promise.resolve();
  }
  await beende();
  expect(bilder.size).toBe(0);
  return leute.map((s) => ({ name: s.name, x: Math.floor(s.x / K), y: Math.floor(s.y / K) }));
}

describe("Halteweg eines Story-Fahrzeugs", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("die Gruppe steht irgendwo auf der Fahrbahn: danach ist die Spur frei, alle auf eigenen Feldern", async () => {
    for (const x of [12, 16, 21, 24, 30]) {
      for (const strecke of [40, 62.5]) {
        const f = bus(strecke);
        if (84 - strecke - 4 <= x) continue; // hinter der Front
        const danach = await raeume(
          [person("held", x, 29), person("gefolge:juno", x + 1, 29), person("gefolge:mama", x, 30)],
          f,
        );
        const weg = halteweg(f);
        for (const p of danach) {
          expect(weg.spur(p), `${p.name} auf ${p.x},${p.y}`).toBe(false);
          expect(weg.strasse(p) && p.name !== "gefolge:mama").toBe(false);
        }
        expect(new Set(danach.map((p) => `${p.x},${p.y}`)).size).toBe(3);
      }
    }
  });

  it("direkt vor dem Bus und auf dem Fahrrad (breiterer Körper): der Held kommt frei", async () => {
    const f = bus(58);
    const held = person("held", 21, 29, [-10, -2, 20, 10]);
    const [danach] = await raeume([held], f);
    expect(danach && halteweg(f).spur(danach)).toBe(false);
    expect(danach && [27, 32].includes(danach.y)).toBe(true); // Reihe 28 ragt der Bus hinein
  });

  it("Ambrose schwebt auf dem nächsten Feld, ein Tier sitzt daneben: der Held weicht woanders hin", async () => {
    const f = bus(40);
    const danach = await raeume([person("held", 17, 29), person("begleiter:ambrose", 17, 28)], f, [
      { x: 17, y: 27 },
      { x: 16, y: 27 },
    ]);
    expect(danach[0] && halteweg(f).spur(danach[0])).toBe(false);
    expect(danach[1]).toMatchObject({ x: 17, y: 28 }); // der Geist macht keinen Platz
  });

  it("meldet sich ein Weg nie, geht das Gespräch nach der Frist trotzdem weiter", async () => {
    const f = bus(40);
    const held = person("held", 17, 29);
    const z = { held, kachel: K, frei, szene: { children: { list: [held] } } };
    vi.mocked(fuehre).mockReturnValue(new Promise(() => undefined));
    let bild: () => unknown = () => undefined;
    const events = { on: (_e: string, fn: () => void) => (bild = fn), off: vi.fn() } as never;
    const beende = raeumeHalteweg(z as unknown as Fuehrungszugang, {
      events,
      fahrzeug: f,
      halteweg: () => halteweg(f),
      mitfahrende: [],
    });
    for (let i = 0; i < 3; i++) {
      vi.advanceTimersByTime(250);
      bild();
    }
    expect(fuehre).toHaveBeenCalled();
    let fertig = false;
    const ende = beende().then(() => (fertig = true));
    await vi.advanceTimersByTimeAsync(5000);
    await ende;
    expect(fertig).toBe(true);
  });

  it("wer am Gehweg wartet (Edna), bleibt; eine Figur in der Spur geht zur Seite", async () => {
    const danach = await raeume(
      [person("held", 20, 26), person("edna", 13, 28), person("mamaBus", 19, 29)],
      bus(40),
    );
    expect(danach[0]).toMatchObject({ x: 20, y: 26 });
    expect(danach[1]).toMatchObject({ x: 13, y: 28 });
    expect(danach[2]?.y).not.toBe(29);
  });

  it("nach dem Aussteigen gehen alle vom Bus und von der Fahrbahn auf den Gehweg (Raststätte)", async () => {
    const leute = [person("held", 13, 31), person("gefolge:juno", 14, 30), person("edna", 20, 30)];
    vi.mocked(fuehre).mockClear();
    vi.mocked(fuehre).mockResolvedValue(undefined);
    const z = { held: leute[0], kachel: K, frei, szene: { children: { list: leute } } };
    const weg = halteweg(bus(HALT));
    await tretenZurSeite(z as unknown as Fuehrungszugang, weg, ["held", "juno"]);
    const ziele = vi.mocked(fuehre).mock.calls.map(([, a]) => [a.wer, a.ziel] as const);
    expect(ziele.map(([wer]) => wer)).toEqual(["held", "juno"]); // Edna geht das nichts an
    for (const [, ziel] of ziele) expect("feld" in ziel && !weg.strasse(ziel.feld)).toBe(true);
    // Wer schon auf dem Gehweg steht, bleibt.
    vi.mocked(fuehre).mockClear();
    const oben = { ...z, held: person("held", 13, 27), szene: { children: { list: [] } } };
    await tretenZurSeite(oben as unknown as Fuehrungszugang, weg, ["held"]);
    expect(fuehre).not.toHaveBeenCalled();
  });

  it("abgebrochen: Mama geht aus der Spur, der Bus fährt vorbei, danach folgt sie wieder", async () => {
    // Fernbus Crossroads, 23.12.2026: Mama stand nach dem Abbrechen vor dem Bus, er wartete ewig.
    const f = { ...bus(54), haltBei: null } as Fahrzeug;
    const mama = person("gefolge:mama", 20, 29);
    const gehalten = vi.fn();
    Object.assign(mama, { setData: (_n: string, wert: unknown) => gehalten(wert) });
    const held = person("held", 20, 28);
    const z = { held, kachel: K, frei, szene: { children: { list: [held, mama] } } };
    vi.mocked(fuehre).mockClear();
    vi.mocked(fuehre).mockImplementation((_z, a) => {
      const ziel = "feld" in a.ziel ? a.ziel.feld : { x: 0, y: 0 };
      if (a.wer === "mama") Object.assign(mama, { x: (ziel.x + 0.5) * K, y: (ziel.y + 0.5) * K });
      return Promise.resolve();
    });
    const bilder = new Set<() => void>();
    const events = {
      on: (_e: string, fn: () => void) => bilder.add(fn),
      off: (_e: string, fn: () => void) => bilder.delete(fn),
    } as never;
    const weg = () => halteweg(f);
    const raeumung = { events, fahrzeug: f, halteweg: weg, mitfahrende: [] };
    lassVorbei(z as unknown as Fuehrungszugang, raeumung, () => f.strecke < 88);
    for (let i = 0; i < 200 && bilder.size > 0; i++) {
      await vi.advanceTimersByTimeAsync(100);
      const feld = { x: Math.floor(mama.x / K), y: Math.floor(mama.y / K) };
      if (!weg().spur(feld)) f.strecke += 0.4; // wie im Verkehr: Er wartet, solange sie im Weg steht
      [...bilder].forEach((b) => b());
    }
    await vi.advanceTimersByTimeAsync(5000);
    expect(f.strecke).toBeGreaterThan(70); // an beiden vorbei
    expect(bilder.size).toBe(0);
    expect(gehalten).toHaveBeenLastCalledWith(false);
    expect(vi.mocked(fuehre).mock.calls.every(([, a]) => a.wer === "mama")).toBe(true);
  });

  it("lieber der Gehweg als die andere Spur, ohne Gehweg die andere Spur, sonst nichts", () => {
    const imWeg = (f: { y: number }) => f.y === 29;
    const strasse = (f: { y: number }) => f.y >= 29 && f.y <= 31;
    expect(seitenfeld({ x: 20, y: 29 }, frei, imWeg, strasse)).toEqual({ x: 20, y: 28 });
    const nurStrasse = (x: number, y: number) => frei(x, y) && strasse({ y });
    expect(seitenfeld({ x: 20, y: 29 }, nurStrasse, imWeg, strasse)).toEqual({ x: 20, y: 30 });
    const nurSpur = (x: number, y: number) => frei(x, y) && y === 29;
    expect(seitenfeld({ x: 20, y: 29 }, nurSpur, imWeg, strasse)).toBeNull();
  });
});

describe("Wann ein Fahrzeug da ist", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("vor jemandem: nach einer Weile, egal wie weit davor; vor einem anderen Wagen: nie", () => {
    const f = bus(HALT - 30);
    const steht = stehtAmHalt(f, { stehtVorJemandem: () => true });
    expect(steht()).toBe(false);
    vi.advanceTimersByTime(1000);
    expect(steht()).toBe(false); // so lange darf jemand noch zur Seite treten
    vi.advanceTimersByTime(2000);
    expect(steht()).toBe(true);
    expect(f.haltBei).toBe(HALT - 30);
    const g = bus(HALT - 5);
    const wartet = stehtAmHalt(g, { stehtVorJemandem: () => false });
    wartet();
    vi.advanceTimersByTime(10_000);
    expect(wartet()).toBe(false);
    expect(g.haltBei).toBe(HALT);
  });
});
