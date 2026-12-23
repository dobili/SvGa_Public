/** Tests zu feuerloop.ts: Bildfolge, Lichtschein, Funken und wann ein Feuer ruhig bleibt. */
import { afterEach, describe, expect, it, vi } from "vitest";

const adresse = vi.hoisted(() => vi.fn(async (): Promise<string | null> => "blob:feuer"));
vi.mock("../paket/paketlader", () => ({ paketdateiAlsAdresseOderNull: adresse }));

import { BILD_MS, feuerbild, funke, glutstaerke, starteFeuerloop } from "./feuerloop";
import type { Moebel } from "./moebel";

afterEach(() => {
  vi.unstubAllGlobals();
  adresse.mockClear();
});

/** Szene mit Uhr, Lader und Kamera; `texturen` merkt, was die Bilder des Möbels zeigen. */
function szeneMit(sicht = { x: 0, y: 0, right: 200, bottom: 200 }) {
  const hoerer = new Set<(zeit: number) => void>();
  const geladen = new Set<string>();
  let fertig: () => void = () => undefined;
  const punkte: { alpha: number }[] = [];
  const szene = {
    sys: { isActive: () => true },
    cameras: { main: { worldView: sicht } },
    events: {
      on: (_: string, h: (zeit: number) => void) => hoerer.add(h),
      off: (_: string, h: (zeit: number) => void) => hoerer.delete(h),
    },
    textures: { exists: (s: string) => geladen.has(s), get: () => ({ frameTotal: 7 }) },
    load: {
      spritesheet: (s: string) => geladen.add(s),
      once: (_: string, h: () => void) => (fertig = h),
      start: () => fertig(),
    },
    add: {
      rectangle: () => {
        const p = {
          alpha: 0,
          setOrigin: () => p,
          setDepth: () => p,
          setPosition: () => p,
          setAlpha: (a: number) => {
            p.alpha = a;
            return p;
          },
          destroy: () => undefined,
        };
        punkte.push(p);
        return p;
      },
    },
  };
  const texturen: string[] = [];
  let ende: () => void = () => undefined;
  const bild = {
    active: true,
    depth: 40,
    setTexture: (s: string, n: number) => texturen.push(`${s} ${n}`),
    once: (_: string, h: () => void) => (ende = h),
  };
  const moebel = (name: string) =>
    ({ name, x: 0, y: 0, angabe: { quelle: "", breite: 48, hoehe: 48 } }) as unknown as Moebel;
  const starte = async (name: string) => {
    starteFeuerloop(szene as never, moebel(name), [bild as never]);
    await Promise.resolve();
    await new Promise((f) => setTimeout(f, 0));
  };
  return { starte, texturen, punkte, hoerer, ende: () => ende() };
}

describe("Feuer als Bildfolge", () => {
  it("tauscht reihum die Bilder und endet mit dem Möbel", async () => {
    const s = szeneMit();
    await s.starte("pw7Feuerstelle");
    for (const h of s.hoerer) for (let i = 0; i < 7; i++) h(i * BILD_MS);
    expect(s.texturen).toEqual([0, 1, 2, 3, 4, 5, 0].map((n) => `feuer:pw7Feuerstelle ${n}`));
    expect(s.punkte).toHaveLength(3);
    s.ende();
    expect(s.hoerer.size).toBe(0);
  });

  it("ruht außerhalb des Bildes, ohne Streifen, bei weniger Bewegung und bei anderen Möbeln", async () => {
    const fern = szeneMit({ x: 500, y: 500, right: 700, bottom: 700 });
    await fern.starte("pw7Feuerstelle");
    for (const h of fern.hoerer) h(0);
    expect(fern.texturen).toEqual([]);

    adresse.mockResolvedValueOnce(null);
    const ohne = szeneMit();
    await ohne.starte("pw7Feuerstelle");
    expect(ohne.hoerer.size).toBe(0);

    const tisch = szeneMit();
    await tisch.starte("tisch");
    expect(tisch.hoerer.size).toBe(0);

    vi.stubGlobal("window", { matchMedia: () => ({ matches: true }) });
    const ruhig = szeneMit();
    await ruhig.starte("pw7Feuerstelle");
    expect(ruhig.hoerer.size).toBe(0);
  });
});

describe("Rechnung", () => {
  it("Bildnummer läuft im Kreis", () => {
    expect([0, 300, 840].map((t) => feuerbild(t, 6))).toEqual([0, 2, 0]);
    expect(feuerbild(500, 0)).toBe(0);
  });

  it("der Schein schwankt nur wenig und blinkt nicht", () => {
    let vorher = glutstaerke(0);
    for (let t = 0; t < 20_000; t += 16) {
      const jetzt = glutstaerke(t);
      expect(jetzt).toBeGreaterThanOrEqual(0.86 - 1e-9);
      expect(jetzt).toBeLessThanOrEqual(1);
      expect(Math.abs(jetzt - vorher)).toBeLessThan(0.01);
      vorher = jetzt;
    }
  });

  it("Funken steigen auf, verblassen und sind höchstens drei", () => {
    const zugleich = (t: number) => [0, 1, 2].filter((i) => funke(t, i)).length;
    for (let t = 0; t < 5000; t += 50) expect(zugleich(t)).toBeLessThanOrEqual(3);
    const [a, b] = [funke(100, 0), funke(900, 0)];
    expect(b?.y ?? 0).toBeLessThan(a?.y ?? 0);
    expect(b?.deckkraft ?? 1).toBeLessThan(a?.deckkraft ?? 0);
  });
});
