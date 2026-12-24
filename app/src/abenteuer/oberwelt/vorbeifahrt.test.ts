/** Tests zu vorbeifahrt.ts: Einsatz vor dem Helden, Klang passend zur Fahrt, „fort“ erst außer Sicht. */
import { afterEach, describe, expect, it, vi } from "vitest";
import { tonregie } from "../ton/tonregie";
import { neuerVerkehr, schrittVerkehr, type Sicht } from "./verkehr";
import type { Route } from "./verkehrsroute";
import {
  fahreVorbei,
  istDa,
  istFort,
  Vorbeigeraeusch,
  vorbeiklang,
  VORLAUF_S,
} from "./vorbeifahrt";

const LANG = 40;
const HELD = { x: 60, y: 9 };
const SICHT: Sicht = { links: 56, oben: 0, rechts: 64, unten: 18 };
const DT = 0.05;

function route(name: string, story: boolean): Route {
  return {
    name,
    art: "zug",
    punkte: [
      { x: -36, y: 8 },
      { x: 153, y: 8 },
    ],
    radien: [0, 0],
    dichte: "land",
    takt: [1000, 1000],
    hoechstens: 2,
    tempo: 9,
    bilder: [],
    halt: null,
    wenn: null,
    gegen: 0,
    klang: "gueterzug",
    story,
  };
}

const verkehr = () =>
  neuerVerkehr(
    [route("gueterzug", true), route("takt", false)],
    () => 0.5,
    () => LANG,
  );
const front = (f: { strecke: number; laenge: number }) => f.strecke + f.laenge / 2 - 36;

afterEach(() => vi.restoreAllMocks());

describe("Vorbeifahrt", () => {
  it("die Front ist nach dem Vorlauf beim Helden, danach ist der Zug fort", () => {
    const v = verkehr();
    const f = fahreVorbei(v, "gueterzug", HELD);
    if (!f) throw new Error("kein Zug");
    expect(front(f)).toBeCloseTo(HELD.x - 9 * VORLAUF_S, 0);
    let zeit = 0;
    for (; front(f) < HELD.x; zeit += DT) schrittVerkehr(v, DT, SICHT, () => false);
    expect(zeit).toBeCloseTo(VORLAUF_S, 0);
    expect(istFort(v, "gueterzug", SICHT)).toBe(false);
    for (; !istFort(v, "gueterzug", SICHT) && zeit < 30; zeit += DT)
      schrittVerkehr(v, DT, SICHT, () => false);
    expect(zeit).toBeLessThan(13);
  });

  it("kommt schon ein Zug im Takt, ist er der Zug der Geschichte", () => {
    const v = verkehr();
    v.bisNaechstes.set("takt", 0);
    schrittVerkehr(v, DT, SICHT, () => false);
    expect(fahreVorbei(v, "gueterzug", HELD)?.route.name).toBe("takt");
    expect(v.fahrzeuge).toHaveLength(1);
  });

  it("im Takt kommt nur ein Zug, solange der Held im Bereich der Route steht (nurBei)", () => {
    const zug = { ...route("takt", false), nurBei: [0, 90] as const };
    const v = neuerVerkehr(
      [zug],
      () => 0,
      () => LANG,
    );
    const ostwaerts = { ...SICHT, links: 116, rechts: 124 };
    schrittVerkehr(v, DT, ostwaerts, () => false);
    expect(v.fahrzeuge).toHaveLength(0);
    schrittVerkehr(v, DT, SICHT, () => false);
    expect(v.fahrzeuge).toHaveLength(1);
    // Der Held läuft hinaus: Im Bild fährt der Zug weiter, außer Sicht verschwindet er.
    const [f] = v.fahrzeuge;
    if (!f) throw new Error("kein Zug");
    f.strecke = 130;
    const daneben = { ...SICHT, links: 90, rechts: 98 };
    schrittVerkehr(v, DT, daneben, () => false);
    expect(v.fahrzeuge).toHaveLength(1);
    schrittVerkehr(v, DT, { ...daneben, links: 120, rechts: 128 }, () => false);
    expect(v.fahrzeuge).toHaveLength(1);
    schrittVerkehr(v, DT, { ...daneben, links: 136, rechts: 144 }, () => false);
    expect(v.fahrzeuge).toHaveLength(0);
  });

  it("ist da, sobald die Front beim Helden ist, auch wenn der Zug schon durch ist", () => {
    const v = verkehr();
    expect(istDa(v, "gueterzug", HELD)).toBe(true);
    const f = fahreVorbei(v, "gueterzug", HELD);
    if (!f) throw new Error("kein Zug");
    expect(istDa(v, "gueterzug", HELD)).toBe(false);
    f.strecke += f.route.tempo * VORLAUF_S;
    expect(istDa(v, "gueterzug", HELD)).toBe(true);
    f.strecke += f.laenge * 2;
    expect(istDa(v, "gueterzug", HELD)).toBe(true);
  });

  it("unbekannte Route: nichts", () => {
    expect(fahreVorbei(verkehr(), "fehlt", HELD)).toBeNull();
    expect(istFort(verkehr(), "fehlt", SICHT)).toBe(true);
  });
});

describe("Klang der Vorbeifahrt", () => {
  it("setzt passend ein, einmal je Zug, leiser weit weg vom Gleis", () => {
    const klang = vi.spyOn(tonregie, "klangEinmal").mockImplementation(() => undefined);
    const v = verkehr();
    const f = fahreVorbei(v, "gueterzug", HELD);
    if (!f) throw new Error("kein Zug");
    const geraeusch = new Vorbeigeraeusch();
    geraeusch.melde(v.fahrzeuge, HELD);
    geraeusch.melde(v.fahrzeuge, HELD);
    expect(klang).toHaveBeenCalledTimes(1);
    const [name, wie] = klang.mock.calls[0] ?? [];
    expect(name).toBe("gueterzug");
    expect(wie?.versatz).toBeCloseTo(5, 0);
    expect(wie?.pegel).toBe(1);
    expect(vorbeiklang(f, { x: 60, y: 28 })).toMatchObject({ pegel: expect.closeTo(0.25, 1) });
    expect(vorbeiklang({ ...f, strecke: 0 }, HELD)).not.toBe("vorbei");
    expect(vorbeiklang({ ...f, strecke: 150 }, HELD)).toBe("vorbei");
    expect(vorbeiklang({ ...f, strecke: -60 }, HELD)).toBeNull();
  });

  it("ein Zug, der vor jemandem steht, klingt nicht", () => {
    const klang = vi.spyOn(tonregie, "klangEinmal").mockImplementation(() => undefined);
    const v = verkehr();
    const f = fahreVorbei(v, "gueterzug", HELD);
    if (!f) throw new Error("kein Zug");
    f.tempo = 0;
    new Vorbeigeraeusch().melde(v.fahrzeuge, HELD);
    expect(klang).not.toHaveBeenCalled();
  });
});
