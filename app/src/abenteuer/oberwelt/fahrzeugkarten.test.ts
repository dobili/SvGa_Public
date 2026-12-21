/**
 * Dauertest Fahrzeuge auf den echten Karten (Urteil des Verifizierers teil18 B und C, 21.12.2026;
 * Rechnung nach seinen Proben tuer.test.ts und karte.test.ts): mit den echten Bögen aus dem privaten
 * Paket (ABENTEUER_PRIVAT), eingepasst wie im Spiel (passeBoegenAn), Bodengrundriss (misseUmrisse).
 * - B: Kein Fußstreifen einer Kartenfigur oder eines Statisten liegt im überstrichenen Grundriss
 *   einer Route, je Kartenfassung und Bild (sonst hielte jedes Fahrzeug dort für immer an, seit es im
 *   Bild wartet, statt auszublenden). Ausnahme: Wer am eigenen Halt einer Route steht und dort
 *   einsteigt oder wartet, zählt nur am Halt selbst nicht; auf dem Weg dorthin zählt er.
 * - C: Kein Türfeld (drei Personen) liegt mit dem Fußstreifen im Fahrzeug am Halt.
 * Warum mit dem privaten Paket: Die Bögen sind gekaufte Bilder und nie öffentlich. Ohne Paket
 * übersprungen; die Rechnung ohne Bögen prüfen fahrzeugkollision.test.ts und fahrzeugauftrag.test.ts.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { expect, it, vi } from "vitest";

vi.mock("phaser", () => ({ default: {} }));
const PIXEL = new Map<string, Uint8ClampedArray>();
vi.mock("./sitzumriss", async (original) => {
  const m = await original<typeof import("./sitzumriss")>();
  return { ...m, pixelDesRahmens: (r: { key: string }) => PIXEL.get(r.key) ?? null };
});

import { laufwege, sperrkacheln, type Sperrangabe, type Tiledkarte } from "./begehbar";
import { liesFahrbahnen } from "./fahrbahn";
import { tuerfelder } from "./fahrzeugauftrag";
import { SPALTEN, fahrzeuglaenge, type Fahrzeugbild } from "./fahrzeugbogen";
import {
  FIGURENSPIEL_PX,
  eindringtiefe,
  fusskoerper,
  misseUmrisse,
  ueberschneiden,
  type Rechteck,
  type Umrisse,
} from "./fahrzeuggrundriss";
import { passeBoegenAn } from "./fahrzeugpassung";
import { freiMitMitte } from "./mittenkacheln";
import { neuerVerkehr, setzeEin, setzeZumHalt, type Fahrzeug } from "./verkehr";
import { routenMitGegenverkehr } from "./verkehrsbelegung";
import { laenge, streckeZu, type Route } from "./verkehrsroute";
import { wagengrundrisse } from "./wagenlage";

const K = 16;
const MITTE = 0.5;
/** Schrittweite entlang der Route (Felder). */
const SCHRITT = 0.25;
/** So viele Personen steigen höchstens zugleich aus (Mama, Juno, Held). */
const PERSONEN = 3;
const ARTEN = ["bus", "pkw", "zug"] as const;
const privat = process.env.ABENTEUER_PRIVAT ?? "";
const fahrzeugordner = join(privat, "fahrzeuge");
const inhalte = new URL("../../../../inhalte/abenteuer/", import.meta.url);
/**
 * Bekannte Figuren im Fahrweg („karte route figur“, Stand 21.12.2026): Karteninhalte, die S2 oder
 * der Hauptchat ein Feld vom Fahrweg rücken oder mit einer Bedingung versehen (S4 fasst Karten nicht
 * an). Bis dahin hält dort jeder Wagen an. Die Liste schrumpft nur.
 */
const OFFEN = new Set<string>([
  "cedar-creek-aussen bus statist:bibliothekarin",
  "cedar-creek-aussen bus statist:mutterMitKinderwagen",
  "cedar-creek-aussen bus statist:radfahrer",
  "cedar-creek-aussen-samstag bus statist:bibliothekarin",
  "cedar-creek-aussen-samstag bus statist:mutterMitKinderwagen",
  "cedar-creek-aussen-samstag bus statist:radfahrer",
  "crossroads-aussen fernbusFahrt figur:tamsin",
  "crossroads-aussen fernbusFahrt statist:anhalterin",
  "crossroads-aussen-gatter-offen fernbusFahrt figur:tamsin",
  "crossroads-aussen-gatter-offen fernbusFahrt statist:anhalterin",
  "desert-springs-aussen vonDerTankstelle statist:hilfssheriff",
  "desert-springs-aussen-meisterschaft vonDerTankstelle statist:hilfssheriff",
  "maple-falls-aussen schwarzerWagen figur:mutterAussen",
  "maple-falls-aussen schwarzerWagen statist:brieftraegerin",
  "maple-falls-aussen wendeschleife figur:mutterAussen",
  "maple-falls-aussen wendeschleife statist:brieftraegerin",
  "port-delacroix-aussen zumHafen statist:kehrerin",
  "port-delacroix-aussen-musikhaus-neu zumHafen statist:kehrerin",
  "weg-desert-summit-bergstrasse serpentine:gegen statist:radfahrerin",
  "weg-ironwood-silicon-glasbruecke autobahnSuedBusse figur:kiki",
  "weg-maple-cedar-flussweg flussstrasseOst statist:picknickVater",
  "weg-maple-cedar-flussweg flussstrasseOst statist:vogelbeobachterin",
  "weg-maple-cedar-flussweg flussstrasseWest statist:picknickVater",
  "weg-maple-cedar-landstrasse landstrasseOst figur:ada",
  "weg-maple-cedar-landstrasse landstrasseOst statist:bauer",
  "weg-maple-cedar-landstrasse landstrasseOst statist:radfahrer",
  "weg-maple-cedar-landstrasse landstrasseWest figur:gegnerin",
  "weg-maple-cedar-landstrasse landstrasseWest figur:pratt",
  "weg-maple-cedar-landstrasse landstrasseWest figur:wanderer",
  "weg-maple-cedar-landstrasse landstrasseWest statist:bauer",
  "weg-maple-cedar-landstrasse landstrasseWest statist:radfahrer",
  "weg-maple-cedar-landstrasse-flohmarkt-leer landstrasseOst figur:ada",
  "weg-maple-cedar-landstrasse-flohmarkt-leer landstrasseOst statist:bauer",
  "weg-maple-cedar-landstrasse-flohmarkt-leer landstrasseOst statist:radfahrer",
  "weg-maple-cedar-landstrasse-flohmarkt-leer landstrasseOst statist:wanderin",
  "weg-maple-cedar-landstrasse-flohmarkt-leer landstrasseWest figur:gegnerin",
  "weg-maple-cedar-landstrasse-flohmarkt-leer landstrasseWest figur:pratt",
  "weg-maple-cedar-landstrasse-flohmarkt-leer landstrasseWest figur:wanderer",
  "weg-maple-cedar-landstrasse-flohmarkt-leer landstrasseWest statist:bauer",
  "weg-maple-cedar-landstrasse-flohmarkt-leer landstrasseWest statist:radfahrer",
  "weg-maple-cedar-landstrasse-gatter-offen landstrasseOst figur:ada",
  "weg-maple-cedar-landstrasse-gatter-offen landstrasseOst statist:bauer",
  "weg-maple-cedar-landstrasse-gatter-offen landstrasseOst statist:radfahrer",
  "weg-maple-cedar-landstrasse-gatter-offen landstrasseWest figur:gegnerin",
  "weg-maple-cedar-landstrasse-gatter-offen landstrasseWest figur:pratt",
  "weg-maple-cedar-landstrasse-gatter-offen landstrasseWest figur:wanderer",
  "weg-maple-cedar-landstrasse-gatter-offen landstrasseWest statist:bauer",
  "weg-maple-cedar-landstrasse-gatter-offen landstrasseWest statist:radfahrer",
  "weg-maple-cedar-landstrasse-gatter-offen-leer landstrasseOst figur:ada",
  "weg-maple-cedar-landstrasse-gatter-offen-leer landstrasseOst statist:bauer",
  "weg-maple-cedar-landstrasse-gatter-offen-leer landstrasseOst statist:radfahrer",
  "weg-maple-cedar-landstrasse-gatter-offen-leer landstrasseOst statist:wanderin",
  "weg-maple-cedar-landstrasse-gatter-offen-leer landstrasseWest figur:gegnerin",
  "weg-maple-cedar-landstrasse-gatter-offen-leer landstrasseWest figur:pratt",
  "weg-maple-cedar-landstrasse-gatter-offen-leer landstrasseWest figur:wanderer",
  "weg-maple-cedar-landstrasse-gatter-offen-leer landstrasseWest statist:bauer",
  "weg-maple-cedar-landstrasse-gatter-offen-leer landstrasseWest statist:radfahrer",
]);

/** Bögen aus dem Paket, ihre Pixel je Spalte in PIXEL (Schlüssel „b:teil|spalte“). */
async function ladeBoegen(): Promise<Record<string, Fahrzeugbild>> {
  const boegen: Record<string, Fahrzeugbild> = {};
  for (const art of ARTEN) {
    const ordner = join(fahrzeugordner, art);
    if (!existsSync(ordner)) continue;
    for (const datei of readdirSync(ordner).filter((d) => d.endsWith(".json"))) {
      const teil = datei.slice(0, -".json".length);
      const bild = join(ordner, `${teil}.png`);
      if (!existsSync(bild)) continue;
      const angabe = JSON.parse(
        readFileSync(join(ordner, datei), "utf8"),
      ) as Fahrzeugbild["angabe"];
      boegen[teil] = { adresse: "", angabe };
      const { data, info } = await sharp(bild)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      const z = angabe.zelle;
      SPALTEN.forEach((_, i) => {
        const a = new Uint8ClampedArray(z * z * 4);
        for (let y = 0; y < z; y++)
          for (let x = 0; x < z * 4; x++)
            a[y * z * 4 + x] = data[(y * info.width + i * z) * 4 + x] ?? 0;
        PIXEL.set(`b:${teil}|${i}`, a);
      });
    }
  }
  return boegen;
}

/** Szene mit nur dem, was misseUmrisse und passeBoegenAn brauchen. */
function attrappe(boegen: Record<string, Fahrzeugbild>): never {
  const zelle = (k: string) => boegen[k.slice(2)]?.angabe.zelle;
  const textures = {
    exists: (k: string) => PIXEL.has(`${k}|0`),
    getFrame: (k: string, i: number) => ({
      key: `${k}|${i}`,
      cutWidth: zelle(k),
      cutHeight: zelle(k),
    }),
  };
  return { textures } as never;
}

/** Figuren und Statisten der Karte mit ihrem Feld (Objekte 16 × 16 ohne gid). */
function figuren(karte: Tiledkarte): { name: string; x: number; y: number }[] {
  const objekte = karte.layers.flatMap((e) => e.objects ?? []) as {
    type?: string;
    name?: string;
    x?: number;
    y?: number;
  }[];
  return objekte
    .filter((o) => o.type === "figur" || o.type === "statist")
    .map((o) => ({
      name: `${o.type}:${o.name}`,
      x: Math.floor((o.x ?? 0) / K),
      y: Math.floor((o.y ?? 0) / K),
    }));
}

const fuss = (x: number, y: number) => fusskoerper({ x: (x + MITTE) * K, y: (y + MITTE) * K });
const trifft = (gr: readonly Rechteck[], r: Rechteck) => gr.some((g) => ueberschneiden(g, r));
/** Ragt ein Grundriss tiefer als der Spielraum am Bordstein in die Figur (fahrzeugkoerper.ts)? */
const haelt = (gr: readonly Rechteck[], r: Rechteck) =>
  gr.some((g) => eindringtiefe(g, r) > FIGURENSPIEL_PX);

/** Was je Route und Bild für eine Karte gebraucht wird. */
interface Fahrt {
  readonly karte: string;
  readonly route: Route;
  readonly f: Fahrzeug;
  readonly halt: number | null;
  readonly grundrisse: (s: number) => readonly Rechteck[];
}

/**
 * Figuren im überstrichenen Grundriss („karte route figur“). Wer im Grundriss am eigenen Halt steht,
 * zählt bis zum Halt nicht (ohneGaesteAmHalt, wie im Spiel).
 */
function imFahrweg(fahrt: Fahrt, leute: ReturnType<typeof figuren>): string[] {
  const { karte, route, f, halt, grundrisse } = fahrt;
  const gaeste = halt === null ? [] : leute.filter((p) => haelt(grundrisse(halt), fuss(p.x, p.y)));
  const aus = new Set<string>();
  for (let s = f.strecke; s <= laenge(route); s += SCHRITT) {
    const gr = grundrisse(s);
    for (const p of leute) {
      if (halt !== null && s <= halt && gaeste.includes(p)) continue;
      if (haelt(gr, fuss(p.x, p.y))) aus.add(`${karte} ${route.name} ${p.name}`);
    }
  }
  return [...aus];
}

/** Türfelder am Halt, die mit dem Fußstreifen im Fahrzeug lägen (leer, wenn alles stimmt). */
function tuerImFahrzeug(fahrt: Fahrt, frei: (x: number, y: number) => boolean): string[] {
  const { karte, route, f, halt, grundrisse } = fahrt;
  if (halt === null) return [];
  const gr = grundrisse(halt);
  const drin = (x: number, y: number) => trifft(gr, fuss(x, y));
  const tuer = tuerfelder({ ...f, strecke: halt }, PERSONEN, frei, undefined, drin);
  return tuer
    .filter((t) => drin(t.x, t.y))
    .map((t) => `${karte} ${route.name} ${f.bild} ${t.x},${t.y}`);
}

/** Alle Fahrten einer Karte: je Route mit Gegenspur und je Bild ein Fahrzeug. */
function fahrten(karte: string, tiled: Tiledkarte, mess: Messung): Fahrt[] {
  const routen = routenMitGegenverkehr(tiled);
  const fahrbahnen = liesFahrbahnen(tiled);
  const je = passeBoegenAn(mess.szene, mess.boegen, routen, fahrbahnen, K, schluessel);
  return routen.flatMap((r) => {
    const rb = je.get(r.name) ?? mess.boegen;
    return r.bilder.flatMap((bild) => {
      const v = neuerVerkehr(
        [{ ...r, bilder: [bild] }],
        () => 0,
        (b) => fahrzeuglaenge(b, rb, K) ?? 2,
      );
      const route = v.routen[0] as Route;
      const halt = route.halt ? streckeZu(route, route.halt) : null;
      // Story-Routen setzen kurz vor dem Halt ein (außer Sicht), die übrigen am Anfang.
      const f = route.story ? setzeZumHalt(v, route, halt) : setzeEin(v, route, () => false);
      if (!f) return [];
      const grundrisse = (s: number) => wagengrundrisse(f, s, rb, mess.umrisse, fahrbahnen, K);
      return [{ karte, route, f, halt, grundrisse }];
    });
  });
}

/** Gemessene Bögen mit Szene und Bodenumrissen. */
interface Messung {
  readonly boegen: Record<string, Fahrzeugbild>;
  readonly szene: never;
  readonly umrisse: Map<string, Umrisse>;
}

const schluessel = (t: string) => `b:${t}`;

/** Möbel aller Orte nach Name (Sperren der Karte). */
function alleMoebel(): Record<string, Sperrangabe> {
  const moebel: Record<string, Sperrangabe> = {};
  for (const d of readdirSync(new URL("moebel/", inhalte)).filter((n) => n.endsWith(".json")))
    Object.assign(moebel, JSON.parse(readFileSync(new URL(`moebel/${d}`, inhalte), "utf8")).moebel);
  return moebel;
}

it.skipIf(!privat || !existsSync(fahrzeugordner))(
  "kein Fahrzeug fährt durch eine Figur, kein Türfeld liegt im Fahrzeug (alle Karten, echte Bögen)",
  async () => {
    const boegen = await ladeBoegen();
    const szene = attrappe(boegen);
    const mess: Messung = { boegen, szene, umrisse: misseUmrisse(szene, boegen, schluessel) };
    const moebel = alleMoebel();
    const weg = new Set<string>();
    const tueren: string[] = [];
    for (const d of readdirSync(new URL("karten/", inhalte)).filter((n) => n.endsWith(".json"))) {
      const tiled = JSON.parse(readFileSync(new URL(`karten/${d}`, inhalte), "utf8")) as Tiledkarte;
      const karte = d.slice(0, -".json".length);
      const gesperrt = sperrkacheln(tiled, moebel, K);
      for (const w of laufwege(tiled, K)) gesperrt.add(`${w.start.x},${w.start.y}`);
      const frei = freiMitMitte(tiled, moebel, K, gesperrt);
      const leute = figuren(tiled);
      for (const fahrt of fahrten(karte, tiled, mess)) {
        for (const b of imFahrweg(fahrt, leute)) weg.add(b);
        tueren.push(...tuerImFahrzeug(fahrt, frei));
      }
    }
    expect(tueren).toEqual([]);
    expect([...weg].filter((b) => !OFFEN.has(b)).sort()).toEqual([]);
    // Die Liste schrumpft nur: Behobenes kommt heraus.
    expect([...OFFEN].filter((b) => !weg.has(b)).sort()).toEqual([]);
  },
  120_000,
);
