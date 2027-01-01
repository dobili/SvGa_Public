/**
 * Jahreszeiten der Karten (RO53.5, Kartenblick 24.11.2026): Möbel werden beim Laden umgefärbt.
 *
 * Warum: Die gekauften Bilder zeigen Sommer. Karten mit der Eigenschaft `jahreszeit` zeigen Winter:
 * - `winter` (Norden und Berge): Schneekappen auf Bäumen und Büschen, Schnee auf Dächern (winter.ts).
 * - `winter_mild` (Süden): Laubbäume sind kahl gezeichnet (Katalogfeld `kahl`), Büsche und Hecken
 *   gedämpft, Schilf und Strandgras fahl; Nadelbäume und Häuser bleiben.
 * - `herbst` (Epilog in Maple Falls ab `epilogHerbst`, 8.12.2026): grünes Laub der Laubbäume nach
 *   seiner Helligkeit dunkelrot, orange oder gelb, Büsche halb so stark, Schilf und Gras gilben leicht;
 *   Nadelbäume, Häuser und Blumen bleiben, kein Schnee.
 * Den Hintergrund (Gras) färbt die Pipeline (pipeline/abenteuer/winter.py); dort steht dieselbe Regel
 * für die Möbel (faerbe, sorte, fahlfarbe). Änderungen gehören in beide.
 *
 * Rolle im Gesamtbild: Die Szene (szene.ts) ruft `faerbeJahreszeitlich` vor dem Aufstellen der
 * Möbel; die Jahreszeit kommt aus der Karteneigenschaft `jahreszeit` (kartenbau schreibt sie).
 */
import type Phaser from "phaser";
import { kronenmaske } from "./baumkrone";
import type { Teilchenart } from "./teilchen";
import { toeneWasserDaten, wassertonDer } from "./wasserpalette";
import { nadelgruen } from "./nadelgruen";
import {
  type Dachangabe,
  dachschnee,
  faerbeMoebelDaten,
  HECKE_STRECKUNG,
  hls,
  istFlaechenliste,
  laub,
  schneeton,
  winterfarbe,
  winterlaub,
} from "./winter";
import { umrissBewahrt, type Winterangaben } from "./winterumriss";

/** Die Jahreszeiten einer Karte (ohne Eigenschaft: wie die Bilder der Pakete). */
export type Jahreszeit = "winter" | "winter_mild" | "herbst";

/** Wie ein Möbel umgefärbt wird. */
export type Sorte =
  "laubbaum" | "nadelbaum" | "busch" | "pflanze" | "kahl" | "haus" | "schild" | "sonst";

const KANAELE = 4;
const GRUEN = [0.17, 0.45] as const;
const GRUEN_SAETTIGUNG = 0.15;
const FAHL_ANTEIL = 0.7;
const FAHL_STROH = [
  [1.08, 6],
  [1.0, 4],
  [0.72, 0],
] as const;
const HECKE = /hecke|busch/i;
/** Gezeichnete Grashänge (Art „boden“) färben sich wie das Gras um sie (winter.py, HANG). */
const HANG = /boeschung/i;
/** Schilder mit Schrift bleiben ohne Schnee lesbar (winter.py, SCHILD). */
const SCHILD = /absperrbock|haltestelle/i;
const NADEL = /nadel|kiefer|tanne|zeder|fichte|zypresse|pinie|kegelbaum|mammut/i;

/**
 * Winter ohne Schnee: Grün wird fahl (zum Grau mit einem Stich Stroh), alles andere bleibt.
 * Beispiel: Gras (106, 170, 72) → (124, 135, 80).
 */
export function fahlfarbe(r: number, g: number, b: number): readonly [number, number, number] {
  const [h, , s] = hls(r, g, b);
  if (!(h > GRUEN[0] && h < GRUEN[1] && s > GRUEN_SAETTIGUNG)) return [r, g, b];
  const grau = (r + g + b) / 3;
  const misch = (c: number, k: 0 | 1 | 2) => {
    const [f, d] = FAHL_STROH[k];
    return Math.round(c * (1 - FAHL_ANTEIL) + (grau * f + d) * FAHL_ANTEIL);
  };
  return [misch(r, 0), misch(g, 1), misch(b, 2)];
}

const HERBST_GRAS_ANTEIL = 0.3;
const HERBST_ROT = [128, 40, 28] as const;
const HERBST_ORANGE = [206, 98, 34] as const;
const HERBST_GELB = [232, 180, 64] as const;
const HERBST_DUNKEL = 0.2;
const HERBST_SPANNE = 0.35;
const HERBST_RAND = [70, 22, 15] as const;
const HERBST_BUSCH_ANTEIL = 0.5;
/** In der Krone zählt auch Blaugrün (Schattenseite der LimeZu-Bäume) als Laub. */
const HERBST_KRONE_BIS = 0.5;
const RAND_HELLIGKEIT = 0.22;
const HALB = 0.5;

function gruen(r: number, g: number, b: number, bis: number = GRUEN[1]): boolean {
  const [h, , s] = hls(r, g, b);
  return h > GRUEN[0] && h < bis && s > GRUEN_SAETTIGUNG;
}

/**
 * Herbst: Grün gilbt leicht (30 % zum Stroh wie `fahlfarbe`), alles andere bleibt; wie herbstgras in
 * herbst.py. Beispiel: Gras (106, 170, 72) → (114, 155, 75).
 */
export function herbstgras(r: number, g: number, b: number): readonly [number, number, number] {
  if (!gruen(r, g, b)) return [r, g, b];
  const grau = (r + g + b) / 3;
  const misch = (c: number, k: 0 | 1 | 2) => {
    const [f, d] = FAHL_STROH[k];
    return Math.round(c * (1 - HERBST_GRAS_ANTEIL) + (grau * f + d) * HERBST_GRAS_ANTEIL);
  };
  return [misch(r, 0), misch(g, 1), misch(b, 2)];
}

/**
 * Herbstlaub: grünes Laub wird nach seiner Helligkeit dunkelrot, orange oder gelb; der dunkle
 * Kronenrand wird tiefes Rotbraun. Wie herbstlaub in herbst.py. Beispiel: (60, 120, 50) → (187, 84, 33).
 */
export function herbstlaub(
  r: number,
  g: number,
  b: number,
  grenze: number = GRUEN[1],
): readonly [number, number, number] {
  if (!gruen(r, g, b, grenze)) return [r, g, b];
  const hell = hls(r, g, b)[1];
  if (hell < RAND_HELLIGKEIT) return HERBST_RAND;
  const t = Math.min(1, Math.max(0, (hell - HERBST_DUNKEL) / HERBST_SPANNE));
  const [von, bis, anteil] =
    t < HALB ? [HERBST_ROT, HERBST_ORANGE, t * 2] : [HERBST_ORANGE, HERBST_GELB, t * 2 - 1];
  return [0, 1, 2].map((k) => {
    const a = von[k] ?? 0;
    return Math.round(a + ((bis[k] ?? 0) - a) * anteil);
  }) as unknown as readonly [number, number, number];
}

/** Büsche und Hecken im Herbst: halb zum Herbstlaub (wie herbstbusch in herbst.py). */
export function herbstbusch(r: number, g: number, b: number): readonly [number, number, number] {
  const ziel = herbstlaub(r, g, b);
  return [r, g, b].map((c, k) =>
    Math.round(c + ((ziel[k] ?? c) - c) * HERBST_BUSCH_ANTEIL),
  ) as unknown as readonly [number, number, number];
}

/**
 * Laubbaum im Herbst: die Krone wird bunt, der Schatten am Boden gilbt nur wie das Gras; ohne
 * erkennbare Krone wird alles Grün bunt. Wie herbstbaum in herbst.py.
 */
function herbstbaum(d: Uint8ClampedArray, breite: number, hoehe: number, fein: number): void {
  const maske = kronenmaske(d, breite, hoehe, fein);
  for (let i = 0; i < d.length; i += KANAELE) {
    if ((d[i + 3] ?? 0) === 0) continue;
    const [r, g, b] = [d[i] ?? 0, d[i + 1] ?? 0, d[i + 2] ?? 0];
    const krone = !maske || maske[i / KANAELE];
    [d[i], d[i + 1], d[i + 2]] = krone
      ? herbstlaub(r, g, b, HERBST_KRONE_BIS)
      : herbstgras(r, g, b);
  }
}

/**
 * Die Sorte nach Katalogart und Name. Beispiel: („pw7Tanne“, baum) → nadelbaum;
 * („wc9BoeschungNord“, boden) → pflanze (der Grashang wird fahl wie das Gras um ihn).
 */
export function sorte(name: string, art: string | undefined): Sorte {
  if (art === "baum") return NADEL.test(name) ? "nadelbaum" : "laubbaum";
  if (art === "busch" || art === "hecke" || HECKE.test(name)) return "busch";
  if (art === "pflanze" || HANG.test(name)) return "pflanze";
  if (SCHILD.test(name)) return "schild";
  return art === "gebaeude" || art === "haus" ? "haus" : "sonst";
}

/** Jedes deckende Pixel durch `neu` ersetzen (r, g, b → r, g, b). */
function jedesPixel(
  d: Uint8ClampedArray,
  neu: (r: number, g: number, b: number) => readonly [number, number, number] | null,
): void {
  for (let i = 0; i < d.length; i += KANAELE) {
    if ((d[i + 3] ?? 0) === 0) continue;
    const f = neu(d[i] ?? 0, d[i + 1] ?? 0, d[i + 2] ?? 0);
    if (f) [d[i], d[i + 1], d[i + 2]] = f;
  }
}

/** Farbton bis zum blaugrünen Schatten im Rasenfleck kahler Bäume; Rinde liegt außerhalb. */
const RASENFLECK = [0.17, 0.55] as const;
const RASENFLECK_SAETTIGUNG = 0.15;
/** Helligkeit, unter der ein Pixel zwischen Fleck und Luft zum Umriss zählt (63, 63, 75). */
const FLECKRAND_DUNKEL = 0.35;

/**
 * Ein kahl gezeichneter Laubbaum im Schnee: Der Rasenfleck am Stamm wird Schnee, das Holz winterlich.
 * Warum (23.12.2026, Riverton): Der grüne Fleck unter dem Stamm blieb im Schnee als Wintergrün stehen.
 * Auch sein dunkler Umriss wird Schnee, sonst bliebe ein Ring. Wie `kahlschnee` in pipeline/abenteuer/schneeflaechen.py.
 * Beispiel: Fleck (56, 140, 80) → Schnee; Rinde (130, 105, 90) bleibt braungrau.
 */
function kahlschnee(d: Uint8ClampedArray, breite: number, hoehe: number): void {
  const deckt = (n: number) => (d[n * KANAELE + 3] ?? 0) > 0;
  const farbe = (n: number) =>
    [d[n * KANAELE] ?? 0, d[n * KANAELE + 1] ?? 0, d[n * KANAELE + 2] ?? 0] as const;
  const anzahl = breite * hoehe;
  const fleck = Array.from({ length: anzahl }, (_, n) => {
    const [h, , s] = hls(...farbe(n));
    return deckt(n) && h > RASENFLECK[0] && h < RASENFLECK[1] && s > RASENFLECK_SAETTIGUNG;
  });
  /** Dunkler Umriss des Flecks: grenzt an den Fleck und an Luft. */
  const fleckrand = (n: number): boolean => {
    if (hls(...farbe(n))[1] >= FLECKRAND_DUNKEL) return false;
    const [x, y] = [n % breite, Math.floor(n / breite)];
    let [amFleck, anLuft] = [false, false];
    for (let v = Math.max(0, y - 1); v < Math.min(hoehe, y + 2); v++) {
      for (let u = Math.max(0, x - 1); u < Math.min(breite, x + 2); u++) {
        amFleck ||= fleck[v * breite + u] === true;
        anLuft ||= !deckt(v * breite + u);
      }
    }
    return amFleck && anLuft;
  };
  const schnee = fleck.map((f, n) => f || (deckt(n) && fleckrand(n)));
  for (let n = 0; n < anzahl; n++) {
    if (!deckt(n)) continue;
    const rgb = farbe(n);
    d.set(schnee[n] ? schneeton(...rgb) : winterfarbe(...rgb, false), n * KANAELE);
  }
}

/**
 * Ein Möbelbild (RGBA, an Ort und Stelle) für die Jahreszeit nach seiner Sorte; wie `faerbe` in
 * winter.py. Beispiel: Schilf im Winter ohne Schnee → fahl. `fein`: Bild in feiner Auflösung
 * (Katalogfeld `quelle_fein`); Kappen und Umrisse wirken im Spiel gleich dick wie bei 1.
 */
export function faerbeDaten(
  sorte_: Sorte,
  zeit: Jahreszeit,
  d: Uint8ClampedArray,
  breite: number,
  hoehe: number,
  zusatz: Winterangaben = {},
): void {
  const { dach, umriss = false, fein = 1 } = zusatz;
  if (zeit === "winter") {
    if (sorte_ === "schild") return;
    // Schneeflächen gelten auch für Stege und Brücken: Die Bohlen trugen oben eine Kappe wie ein Baum
    // (Kanalweg, 2.1.2027); eine leere Liste heißt kein Schnee.
    if (sorte_ === "haus" || (sorte_ === "sonst" && istFlaechenliste(dach))) {
      const alt = umriss ? Uint8ClampedArray.from(d) : null;
      dachschnee(d, breite, hoehe, dach, fein);
      if (alt) umrissBewahrt(d, alt, { breite, hoehe, dach, fein });
    } else if (sorte_ === "kahl") {
      kahlschnee(d, breite, hoehe);
    } else {
      const lang = Math.max(hoehe, breite) >= HECKE_STRECKUNG * Math.min(hoehe, breite);
      if (sorte_ === "nadelbaum") nadelgruen(d);
      faerbeMoebelDaten(d, breite, hoehe, sorte_ === "busch" && lang, fein, sorte_ !== "sonst");
    }
    return;
  }
  if (zeit === "herbst") {
    if (sorte_ === "laubbaum") herbstbaum(d, breite, hoehe, fein);
    else if (sorte_ === "busch") jedesPixel(d, herbstbusch);
    else if (sorte_ === "pflanze" || sorte_ === "kahl") jedesPixel(d, herbstgras);
    return;
  }
  // Das Laub fällt nicht durch Rechnen: Hier stehen gezeichnete kahle Bäume (Katalogfeld `kahl`).
  if (sorte_ === "laubbaum" || sorte_ === "pflanze" || sorte_ === "kahl") {
    jedesPixel(d, fahlfarbe);
  } else if (sorte_ === "busch") {
    jedesPixel(d, (r, g, b) => (laub(r, g, b).laub ? winterlaub(r, g, b) : null));
  }
}

/** Die Jahreszeit einer Tiled-Karte (Eigenschaft `jahreszeit`) oder null. */
export function jahreszeitDer(karte: object): Jahreszeit | null {
  const eigenschaften = (karte as { properties?: readonly { name?: string; value?: unknown }[] })
    .properties;
  const wert = (eigenschaften ?? []).find((e) => e.name === "jahreszeit")?.value;
  return wert === "winter" || wert === "winter_mild" || wert === "herbst" ? wert : null;
}

/** Karteneigenschaft einer offenen Halle im Schnee (kartenjahreszeit.ts, jahreszeitlich). */
export const HALLENSCHNEE = "hallenschnee";

/** Steht die Karte als offene Halle im Schnee (Pavillon von Riverton)? */
function halleImSchnee(karte: object): boolean {
  const { properties } = karte as { properties?: readonly { name?: string; value?: unknown }[] };
  return (properties ?? []).some((e) => e.name === HALLENSCHNEE && e.value === true);
}

/**
 * Rasen im Bild eines Geländers oder Durchgangs verschneien, sonst nichts: In den Ecken des Pavillons
 * gehört das grüne Dreieck draußen zum Bild des schrägen Geländers. Wie `moebel_in_halle` in
 * pipeline/abenteuer/offenehalle.py (S3, 22.12.2026).
 * Beispiel: Gras (106, 170, 72) → Schnee; Metall und Holz des Geländers bleiben.
 */
export function verschneieRasen(d: Uint8ClampedArray): void {
  jedesPixel(d, (r, g, b) => (laub(r, g, b).laub ? winterfarbe(r, g, b, false) : null));
}

/** Ein Möbel auf einer Textur: Rahmen (x, y, Breite, Höhe; null = ganzes Bild) und Sorte. */
export interface Texturteil {
  readonly rahmen: readonly [number, number, number, number] | null;
  readonly sorte: Sorte;
  /** Katalogfeld `dach` in Zeilen der Textur (winter.ts, dachschnee); fehlt meist. */
  readonly dach?: Dachangabe;
  /** Katalogfeld `dach_umriss`: dunkler Rand der Form bleibt im Schnee (winterumriss.ts). */
  readonly umriss?: boolean;
  /** Geländer oder Durchgang: In einer offenen Halle verschneit nur der Rasen im Bild. */
  readonly rand?: boolean;
  /** Feine Auflösung des Bildes (Katalogfeld `fein`, feinbild.ts); fehlt bei 1. */
  readonly fein?: number;
}

/** Die Teilchen der Karte: Schnee im Winter mit Schnee, sonst die eigenen (T8) oder keine. */
export function mitSchnee(
  zeit: Jahreszeit | null | undefined,
  teilchen: Teilchenart | null | undefined,
): Teilchenart | null {
  return zeit === "winter" ? "schnee" : (teilchen ?? null);
}

/**
 * Ersetzt geladene Texturen durch umgefärbte Leinwände (gleicher Schlüssel). Jedes Möbel auf einem
 * Bogen wird für sich gefärbt (eigene Schneekappe), danach sein Paketwasser im Wasserton
 * der Karte (Eigenschaft `wasserton` der Tiled-Karte `karte`, wasserpalette.ts; wie der
 * Hintergrund: erst Jahreszeit, dann Wasserton). Die Rahmen der Textur gehen dabei verloren; die
 * Szene legt sie danach neu an (moebel.ts, richteMoebelrahmenEin).
 */
export function faerbeJahreszeitlich(
  szene: Phaser.Scene,
  teile: ReadonlyMap<string, readonly Texturteil[]>,
  zeit: Jahreszeit | null,
  karte: object = {},
): void {
  const wasserton = wassertonDer(karte);
  const halle = halleImSchnee(karte);
  if (!zeit && !wasserton && !halle) return; // ohne Jahreszeit und Wasserton bleiben die Bilder, wie sie sind
  for (const [s, liste] of teile) {
    if (!szene.textures.exists(s)) continue;
    const quelle = szene.textures.get(s).getSourceImage() as CanvasImageSource & {
      width: number;
      height: number;
    };
    const leinwand = document.createElement("canvas");
    leinwand.width = quelle.width;
    leinwand.height = quelle.height;
    const malen = leinwand.getContext("2d");
    if (!malen) continue;
    malen.drawImage(quelle, 0, 0);
    for (const teil of liste) {
      const [x, y, breite, hoehe] = teil.rahmen ?? [0, 0, leinwand.width, leinwand.height];
      const bild = malen.getImageData(x, y, breite, hoehe);
      if (zeit) faerbeDaten(teil.sorte, zeit, bild.data, breite, hoehe, teil);
      else if (halle && teil.rand) verschneieRasen(bild.data);
      toeneWasserDaten(bild.data, wasserton, zeit === "winter");
      malen.putImageData(bild, x, y);
    }
    szene.textures.remove(s);
    szene.textures.addCanvas(s, leinwand);
  }
}
