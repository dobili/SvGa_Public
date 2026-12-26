/**
 * Tests zu den leuchtenden Fenstern (fensterwache.ts) mit den echten Tagesabläufen und Figuren von
 * Maple Falls: wer wann wach ist, und dass die Angaben in fensterglas.json zu den Szenen passen.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  festAuf,
  festgehaltene,
  fortgeschickte,
  personenDerFiguren,
  type Ortsfigur,
  type Tagesablaeufe,
} from "../regeln/tagesablauf";
import { nachtsheim } from "../regeln/nachtsheim";
import glasdaten from "./fensterglas.json" with { type: "json" };
import { hausBrennt, istWach } from "./fensterwache";
import wohnhauslicht from "./wohnhauslicht.json" with { type: "json" };

const INHALTE = "../inhalte/abenteuer";
const lies = <T>(pfad: string): T => JSON.parse(readFileSync(`${INHALTE}/${pfad}`, "utf8")) as T;
const ablaeufe = lies<Tagesablaeufe>("tagesablaeufe.json");
interface Karteneintrag {
  kennung: string;
  datei: string;
  innen?: boolean;
  zustaende?: Record<string, string>;
}
interface Ort {
  kennung: string;
  figuren: Ortsfigur[];
  karten: Karteneintrag[];
}
const orte = lies<{ orte: Ort[] }>("orte.json").orte;
/** Der Ort eines Raums: „riverton.pegelhaus“ → Riverton. */
function ortVon(raum: string): Ort {
  const ort = orte.find((o) => o.karten.some((k) => k.kennung === raum));
  if (!ort) throw new Error(`Raum ${raum} fehlt in orte.json`);
  return ort;
}
const { mf4Diner: DINER, mf4VillaWhitlock: HAUS, mf4Schule: SCHULE } = glasdaten.aussen;

/** Mamas Festhalten in Akt 1 ist vorbei, Hector kennt den Helden, der Club auch (Alltag). */
const ALLTAG = {
  ersteNachtGesehen: true,
  treppeAbendGesehen: true,
  ersteLektionBesprochen: true,
  ersterAbendGesehen: true,
  ankunftGesehen: true,
  brettBeruehrt: true,
  dinerAbendErlebt: true,
  dinerAbendGesehen: true,
  samGetroffen: true,
  clubBeigetreten: true,
  victorGesehen: true,
};

function wach(
  raum: { raum: string; personen: string[] },
  stunde: number,
  variablen: Readonly<Record<string, unknown>> = ALLTAG,
): boolean {
  const ort = ortVon(raum.raum);
  const { figuren } = ort;
  const zuordnung = personenDerFiguren(figuren, ablaeufe);
  const fest = festgehaltene(figuren, zuordnung, new Set(), variablen, ablaeufe);
  const { hier, anderswo } = festAuf(ablaeufe, raum.raum, variablen);
  const heim = nachtsheim(ort, zuordnung, new Set(), variablen, ablaeufe, stunde);
  for (const p of heim.frei) fest.delete(p);
  for (const p of hier) fest.add(p);
  for (const p of anderswo) fest.delete(p);
  const fort = fortgeschickte(figuren, zuordnung, variablen);
  const lage = { zuordnung, fest, anderswo, fehlt: heim.fehlt, fort };
  return istWach(raum, { ...lage, figuren, ablaeufe, variablen, stunde });
}

describe("istWach", () => {
  it("im Alltag: Diner die ganze Nacht, Mama ist ab 23 Uhr fort, die Schule ist abends leer", () => {
    expect([17, 20, 23, 3].map((h) => wach(DINER, h))).toEqual([true, true, true, true]);
    expect([17, 20, 22, 23, 3].map((h) => wach(HAUS, h))).toEqual([true, true, true, false, false]);
    expect([17, 20, 23, 3].map((h) => wach(SCHULE, h))).toEqual([true, false, false, false]);
  });

  it("die Geschichte geht vor: Am ersten Abend ist Mama auch um 3 Uhr wach", () => {
    expect(wach(HAUS, 3, { ...ALLTAG, ersteNachtGesehen: false })).toBe(true);
  });

  it("erster Clubtag: Im Clubraum brennt Licht, bis die Hales da waren", () => {
    expect(wach(SCHULE, 20, { ...ALLTAG, victorGesehen: false })).toBe(true);
  });

  it("Mama im Diner lässt das Haus dunkel", () => {
    const abend = { ...ALLTAG, dinerLos: true, dinerAbendErlebt: false };
    expect(wach(HAUS, 20, abend)).toBe(false);
    expect(wach(DINER, 20, abend)).toBe(true);
  });

  it("Cedar Creek: Bibliothek bis 21 Uhr, der Waschsalon schließt um 16 Uhr", () => {
    const { mf2Bibliothek, cc5Seiteneingang, mf2Waschsalon } = glasdaten.aussen;
    expect([17, 20, 21, 23, 3].map((h) => wach(mf2Bibliothek, h, {}))).toEqual([
      true,
      true,
      false,
      false,
      false,
    ]);
    expect(cc5Seiteneingang.raum).toBe(mf2Bibliothek.raum);
    expect([15, 17, 20, 23].map((h) => wach(mf2Waschsalon, h, {}))).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });

  it("Riverton: Bahnhof die ganze Nacht, Schuppen und Wohnwagen nur mit der Geschichte", () => {
    const h = glasdaten.aussen;
    const alltag = { harlanGetroffen: true };
    expect([17, 20, 23, 3].map((x) => wach(h.rv8Bahnhof, x, alltag))).not.toContain(false);
    expect([20, 22].map((x) => wach(h.sa8LadenC, x, alltag))).toEqual([true, false]);
    expect(wach(h.rv14Pegelhaus, 20, alltag)).toBe(true);
    expect(wach(h.rv14Fahrradschuppen, 20, alltag)).toBe(false);
    expect(wach(h.rv14Fahrradschuppen, 20, { ...alltag, schuppenOffen: true })).toBe(true);
    expect(wach(h.rv5Wohnwagen, 20, alltag)).toBe(false);
    expect(wach(h.rv5Wohnwagen, 20, { ...alltag, rivertonMontagGesehen: true })).toBe(true);
  });
});

describe("Kinder nachts zu Hause (regeln/nachtsheim.ts)", () => {
  const RAUM = { raum: "mapleFalls.stube", personen: ["kind"] };
  const kind = { kennung: "mapleFalls.kind", sprite: "figuren/kind.png", wenn: "da" };
  const leer = new Set<string>();
  const grund = {
    zuordnung: new Map([["kind", "kind"]]),
    figuren: [kind],
    variablen: { da: true },
    stunde: 22,
    anderswo: leer,
    fort: leer,
  };
  const mit = (bloecke: Tagesablaeufe["figuren"][string]["bloecke"]) => ({
    figuren: { kind: { ort: "mapleFalls", bloecke } },
  });

  it("nur „zuhause“ ohne Karte oder ohne Feld macht kein Licht, auf der Karte schon", () => {
    const lage = { ...grund, fest: leer, fehlt: leer };
    const zuhause = { art: "zuhause", von: 21, bis: 7 };
    expect(istWach(RAUM, { ...lage, ablaeufe: mit([zuhause]) })).toBe(false);
    const ohneFeld = { ...zuhause, karte: RAUM.raum };
    expect(istWach(RAUM, { ...lage, ablaeufe: mit([ohneFeld]) })).toBe(false);
    expect(istWach(RAUM, { ...lage, ablaeufe: mit([{ ...ohneFeld, feld: [3, 3] }]) })).toBe(true);
  });

  it("wer auf der Karte fehlt, macht kein Licht, auch wenn die Geschichte ihn sonst festhielte", () => {
    const lage = { ...grund, fest: new Set(["kind"]), ablaeufe: mit([]) };
    expect(istWach(RAUM, { ...lage, fehlt: leer })).toBe(true);
    expect(istWach(RAUM, { ...lage, fehlt: new Set(["kind"]) })).toBe(false);
  });
});

/** Ironwood nach den Gesprächen, die Ruth und Mr. Teague an ihrem Platz festhalten. */
const IRONWOOD_ALLTAG = {
  ...ALLTAG,
  glasfunkeGefunden: true,
  medailleGesehen: true,
  partieformular2001Gesehen: true,
  fotoGefunden: true,
  turnierheftBekommen: true,
  mamaFotoGesehen: true,
};

describe("Wohnhäuser ohne Innenraum (wohnhauslicht.json)", () => {
  const minute = (uhr: string) => Number(uhr.slice(0, 2)) * 60 + Number(uhr.slice(3));

  /** Jedes Möbel der Außenkarten des Orts: [Name, „Name@x,y“], linke obere Kachel im Spiel. */
  const haeuserIn = (kennung: string): string[][] => {
    const ort = orte.find((o) => o.kennung === kennung);
    if (!ort) throw new Error(`Ort ${kennung} fehlt in orte.json`);
    const szenen = ort.karten
      .filter((k) => !k.innen)
      .map((k) =>
        lies<{
          objekte: { moebel?: string; feld?: [number, number]; versatz?: [number, number] }[];
        }>(k.datei.replace("karten/", "szenen/")),
      );
    const objekte = szenen.flatMap((s) => s.objekte);
    return objekte.map(({ moebel = "", feld = [0, 0], versatz = [0, 0] }) => {
      const [x, y] = [0, 1].map((i) => Math.floor((feld[i] ?? 0) + (versatz[i] ?? 0) / 16));
      return [moebel, `${moebel}@${x},${y}`];
    });
  };

  it("brennt vom Morgen bis zum Abend, auch am dritten Spieltag, nachts nicht", () => {
    const zeit = { an: "06:15", aus: "22:30" };
    const am = (uhr: string) => hausBrennt(zeit, 2 * 24 * 60 + minute(uhr));
    expect(["06:00", "06:15", "19:00", "22:15", "22:30", "03:00"].map(am)).toEqual([
      false,
      true,
      true,
      true,
      false,
      false,
    ]);
  });

  it("geht zwischen 21:30 und 23 Uhr aus und ab 6 Uhr an, je Ort zu verschiedenen Zeiten", () => {
    for (const haeuser of Object.values(wohnhauslicht.zeiten)) {
      const zeiten = Object.values(haeuser);
      for (const z of zeiten) {
        expect(minute(z.aus)).toBeGreaterThanOrEqual(minute("21:30"));
        expect(minute(z.aus)).toBeLessThanOrEqual(minute("23:00"));
        expect(minute(z.an)).toBeGreaterThanOrEqual(minute("06:00"));
        expect(minute(z.an)).toBeLessThanOrEqual(minute("07:00"));
      }
      expect(new Set(zeiten.map((z) => z.aus)).size).toBe(zeiten.length);
    }
  });

  it("gleiche Bilder: Ein Schlüssel ohne Feld meint nie zwei Häuser, keins hat zwei Angaben", () => {
    for (const ort of Object.keys(wohnhauslicht.zeiten)) {
      const namen = haeuserIn(ort).map(([name]) => name ?? "");
      const bewohnt: Record<string, object> = wohnhauslicht.bewohnt;
      const schluessel = [
        ...Object.keys((wohnhauslicht.zeiten as Record<string, object>)[ort] ?? {}),
        ...Object.keys(bewohnt[ort] ?? {}),
        ...Object.keys((wohnhauslicht.offen as Record<string, object>)[ort] ?? {}),
      ];
      expect(new Set(schluessel).size).toBe(schluessel.length);
      for (const s of schluessel.filter((k) => !k.includes("@"))) {
        expect(
          schluessel.some((k) => k.startsWith(`${s}@`)),
          `${ort}: ${s}`,
        ).toBe(false);
        expect(
          namen.filter((n) => n === s),
          `${ort}: ${s}`,
        ).toHaveLength(1);
      }
    }
  });

  it("Häuser mit Innenraum stehen auf dem genannten Feld und haben Glasflächen", () => {
    for (const [ort, haeuser] of Object.entries(wohnhauslicht.bewohnt)) {
      const da = haeuserIn(ort).flat();
      for (const [name, { raum }] of Object.entries(haeuser)) {
        expect(da, `${ort}: ${name}`).toContain(name);
        expect(Object.keys(glasdaten.wohnhaeuser)).toContain(name.split("@")[0]);
        expect(ortVon(raum).kennung).toBe(ort);
      }
    }
  });

  it("Ironwood: Kantine die ganze Nacht, Museum und Frau Demirs Wohnung nach ihrer Uhr", () => {
    const { ironwood, lockport } = wohnhauslicht.bewohnt;
    const um = (r: { raum: string; personen: string[] }) =>
      [0, 3, 12, 22].map((stunde) => wach(r, stunde, IRONWOOD_ALLTAG));
    expect(um(ironwood["iw18KantineBreit@56,0"])).toEqual([true, true, true, true]);
    expect(um(ironwood["iw18BahnhofMuseum@10,38"])).toEqual([false, false, true, true]);
    expect(um(ironwood["iw5StadthausGrau@21,35"])).toEqual([false, false, false, true]);
    expect(um(ironwood["iw5ReihenhausHoch@40,0"])).toEqual([false, false, true, true]);
    expect(um(lockport["mf4Bauernhaus@4,0"])).toEqual([false, false, false, true]);
  });

  it("jedes Haus steht im Ort und hat Glasflächen; leere Häuser haben keine Zeiten", () => {
    const inSzene = (ort: string) => new Set(haeuserIn(ort).flat());
    for (const [ort, haeuser] of Object.entries(wohnhauslicht.zeiten)) {
      const da = inSzene(ort);
      for (const name of Object.keys(haeuser)) {
        expect(da.has(name), `${ort}: ${name}`).toBe(true);
        const glas = [...Object.keys(glasdaten.wohnhaeuser), ...Object.keys(glasdaten.aussen)];
        expect(glas).toContain(name.split("@")[0]);
      }
    }
    for (const [ort, haeuser] of Object.entries(wohnhauslicht.offen))
      for (const [name, grund] of Object.entries(haeuser)) {
        expect(inSzene(ort).has(name), `${ort}: ${name}`).toBe(true);
        expect(Object.keys(glasdaten.wohnhaeuser)).toContain(name.split("@")[0]);
        expect(grund.length, `${ort}: ${name}`).toBeGreaterThan(10);
      }
    for (const [ort, haeuser] of Object.entries(wohnhauslicht.dunkel))
      for (const name of Object.keys(haeuser)) {
        expect(inSzene(ort).has(name), `${ort}: ${name}`).toBe(true);
        expect(Object.keys(glasdaten.wohnhaeuser)).not.toContain(name);
      }
  });
});

describe("fensterglas.json", () => {
  it("die Personen stehen in einer Fassung ihres Raums und haben einen Tagesablauf", () => {
    const bewohnt = Object.values(wohnhauslicht.bewohnt).flatMap((h) =>
      Object.values<{ raum: string; personen: string[] }>(h),
    );
    for (const { raum, personen } of [...Object.values(glasdaten.aussen), ...bewohnt]) {
      const ort = ortVon(raum);
      const karte = ort.karten.find((k) => k.kennung === raum);
      const dateien = karte ? [karte.datei, ...Object.values(karte.zustaende ?? {})] : [];
      const namen = dateien.flatMap((d) =>
        lies<{ figuren?: { name: string }[] }>(d.replace("karten/", "szenen/")).figuren?.map(
          (f) => f.name,
        ),
      );
      expect(namen, raum).toEqual(expect.arrayContaining(personen));
      const zuordnung = personenDerFiguren(ort.figuren, ablaeufe);
      for (const p of personen) expect(zuordnung.has(p), `${raum}: ${p}`).toBe(true);
    }
  });
});
