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
 * Figuren, die laut Geschichte auf der Straße stehen (Ergänzung des Autors, 21.12.2026: „Ein Grund
 * mehr, diese anzusprechen, wenn sie den Verkehr aufhalten“). Bis zum Gespräch warten die Wagen vor
 * ihnen; danach treten sie sichtbar an den Rand (`#gehe` auf `rand`, Variable `nach`, ab dann hält
 * ihr Tagesablauf sie dort). Der Test verlangt: Am Randfeld stehen sie keinem Wagen im Weg. Nur
 * diese Liste; alle übrigen Figuren stehen nie im Fahrweg. Schlüssel „karte route figur“.
 */
const STORY_STRASSE = new Map<string, { grund: string; nach: string; rand: [number, number] }>(
  [
    "weg-maple-cedar-landstrasse",
    "weg-maple-cedar-landstrasse-flohmarkt-leer",
    "weg-maple-cedar-landstrasse-gatter-offen",
    "weg-maple-cedar-landstrasse-gatter-offen-leer",
  ].map((karte) => [
    `${karte} landstrasseWest figur:gegnerin`,
    {
      grund:
        "Nia „versperrt halb den Weg“ (weg-maple-cedar.ink nia_erstes_treffen, Straßengegnerin); nach dem Gespräch rollt sie an den Rand (nia_an_den_rand)",
      nach: "niaAmRand",
      rand: [82, 17],
    },
  ]),
);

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

type Platz = { name: string; x: number; y: number };
type Objekt = {
  type?: string;
  name?: string;
  x?: number;
  y?: number;
  properties?: { name: string; value: unknown }[];
};
const feldAus = (t: string): [number, number] => t.split(",").map(Number) as [number, number];

/**
 * Standplätze der Karte (Klarstellung des Autors, 21.12.2026: nur wer dauerhaft auf dem Fahrweg
 * steht, hält den Verkehr auf; wer eine Straße kreuzt, darf sie kreuzen, das Auto wartet kurz):
 * Figuren auf ihrem Szenenfeld, Statisten ohne Laufweg (oder von gleich bis) auf ihrem Feld, Halte
 * eines Laufwegs (`halt`, laufweg.ts) und Stationen der Tagesabläufe auf dieser Karte. Laufstrecken
 * und die kurzen Pausen an ihren Enden zählen nicht.
 */
function standplaetze(karte: Tiledkarte, stationen: readonly Platz[]): Platz[] {
  const objekte = karte.layers.flatMap((e) => e.objects ?? []) as Objekt[];
  const aus: Platz[] = [...stationen];
  for (const o of objekte.filter((o) => o.type === "figur" || o.type === "statist")) {
    const e = (n: string) => o.properties?.find((p) => p.name === n)?.value as string | undefined;
    const name = `${o.type}:${o.name}`;
    const von = e("von");
    const laeuft =
      o.type === "statist" && (e("weg") !== undefined || (von !== undefined && von !== e("bis")));
    if (!laeuft) aus.push({ name, x: Math.floor((o.x ?? 0) / K), y: Math.floor((o.y ?? 0) / K) });
    for (const h of (e("halt") ?? "").split(" ").filter(Boolean)) {
      const [x, y] = feldAus(h.split(":")[0] ?? "");
      aus.push({ name: `${name}@halt`, x, y });
    }
  }
  return aus;
}

/** Kartendatei (ohne .json) → Kennung, auch für jede Fassung aus `zustaende` (orte.json). */
function kennungen(): Map<string, string> {
  const orte = JSON.parse(readFileSync(new URL("orte.json", inhalte), "utf8")) as {
    orte: { karten: { kennung: string; datei: string; zustaende?: Record<string, string> }[] }[];
  };
  const datei = (d: string) => d.replace(/^karten\//, "").replace(/\.json$/, "");
  const m = new Map<string, string>();
  for (const k of orte.orte.flatMap((o) => o.karten)) {
    m.set(datei(k.datei), k.kennung);
    for (const d of Object.values(k.zustaende ?? {})) m.set(datei(d), k.kennung);
  }
  return m;
}

/** Stationen der Tagesabläufe je Kartenkennung („ablauf:person“). */
function stationen(): Map<string, Platz[]> {
  const t = JSON.parse(readFileSync(new URL("tagesablaeufe.json", inhalte), "utf8")) as {
    figuren: Record<string, { bloecke?: { karte?: string; feld?: [number, number] }[] }>;
  };
  const m = new Map<string, Platz[]>();
  for (const [person, a] of Object.entries(t.figuren))
    for (const b of a.bloecke ?? []) {
      if (!b.karte || !b.feld) continue;
      const liste = m.get(b.karte) ?? [];
      if (
        !liste.some(
          (p) => p.name === `ablauf:${person}` && p.x === b.feld?.[0] && p.y === b.feld?.[1],
        )
      )
        liste.push({ name: `ablauf:${person}`, x: b.feld[0], y: b.feld[1] });
      m.set(b.karte, liste);
    }
  return m;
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
function imFahrweg(fahrt: Fahrt, leute: readonly Platz[]): string[] {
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
    const kenn = kennungen();
    const plaetze = stationen();
    const weg = new Set<string>();
    const tueren: string[] = [];
    const nachDemGespraech: string[] = [];
    for (const d of readdirSync(new URL("karten/", inhalte)).filter((n) => n.endsWith(".json"))) {
      const tiled = JSON.parse(readFileSync(new URL(`karten/${d}`, inhalte), "utf8")) as Tiledkarte;
      const karte = d.slice(0, -".json".length);
      const gesperrt = sperrkacheln(tiled, moebel, K);
      for (const w of laufwege(tiled, K)) gesperrt.add(`${w.start.x},${w.start.y}`);
      const frei = freiMitMitte(tiled, moebel, K, gesperrt);
      const leute = standplaetze(tiled, plaetze.get(kenn.get(karte) ?? "") ?? []);
      for (const fahrt of fahrten(karte, tiled, mess)) {
        for (const b of imFahrweg(fahrt, leute)) weg.add(b);
        // Nach dem Gespräch (Variable `nach`): dieselbe Figur auf ihrem Randfeld.
        for (const [schluessel, s] of STORY_STRASSE) {
          const [k, route, name] = schluessel.split(" ");
          if (k !== karte || route !== fahrt.route.name) continue;
          const versetzt = [{ name: name ?? "", x: s.rand[0], y: s.rand[1] }];
          nachDemGespraech.push(...imFahrweg(fahrt, versetzt));
        }
        tueren.push(...tuerImFahrzeug(fahrt, frei));
      }
    }
    expect(tueren).toEqual([]);
    // OFFEN ist seit dem 21.12.2026 leer (S2 hat alle Figuren ohne Geschichte vom Fahrweg gerückt).
    expect([...weg].filter((b) => !STORY_STRASSE.has(b)).sort()).toEqual([]);
    // Die Liste schrumpft nur: Wer nicht mehr im Fahrweg steht, kommt heraus.
    expect([...STORY_STRASSE.keys()].filter((b) => !weg.has(b)).sort()).toEqual([]);
    expect(nachDemGespraech).toEqual([]);
  },
  120_000,
);
