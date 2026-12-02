/**
 * Kollision fein in den Lauftests: Auf welchen Kacheln kann die Mitte des Helden stehen?
 *
 * Rolle im Gesamtbild: Reine Logik für ankunft.ts, uebergangslauf.test.ts, reiseankunft.test.ts und
 * den Spieler-Durchlauf (tests/durchlauf/welt.ts). Die Rechner in ganzen Kacheln (begehbar.ts)
 * zählen eine Kachel mit einer gesperrten Zelle als gesperrt. Der Held stößt nur mit seinem
 * Fußkörper an (12 × 4 Pixel, heldkoerper.ts), genau an den Physik-Rechtecken der Zellen
 * (moebel.ts, szene.ts), und löst einen Übergang aus, sobald seine Mitte auf dem Auslöser steht.
 * Der Autor baut Treppenlöcher mit fein gesetzten Geländerkanten (Karteneditor 1.6, 16.11.2026):
 * Die Auslöser liegen zwischen den Kanten auf Kacheln, die in ganzen Kacheln gesperrt sind.
 * Dieselbe Rechnung macht die Pipeline
 * (pipeline/abenteuer/durchgang.py, betretbare_kacheln; engstelle.py, stellplaetze).
 * Abhängigkeiten: ausloeserebene.ts, begehbar.ts, feinsperren.ts, heldkoerper.ts, koerpertiefe.ts,
 * moebelform.ts, standlage.ts.
 * Beispiel: Wohnzimmer, Treppe zwischen zwei Holmen, je ein Viertel breit: Die Kacheln (1, 4) und
 * (2, 4) sind in ganzen Kacheln gesperrt, die Mitte des Helden passt aber zwischen die Holme.
 */
import {
  begehbar,
  hatKollision,
  pinselkacheln,
  sitzkacheln,
  sperreMoebel,
  sperrendeKacheln,
  sperrkacheln,
  type Sperrangabe,
  type Tiledkarte,
} from "./begehbar";
import { ZELLEN, feinsperrenAus } from "./feinsperren";
import { inDerEnge, KOERPER_ZELLEN, kachelDerLage } from "./heldkoerper";
import { tiefeReichtLage } from "./koerpertiefe";
import { geformtAusObjekt } from "./moebelform";
import { mitDurchgang, type Ausloeser } from "./ausloeserebene";
import { gehtDurch, mitSchritt, standlagenAus, type Begehbar, type Standlagen } from "./standlage";

/** Der Fußkörper des Helden in Zellen (12 × 4 Pixel, heldkoerper.ts). */
const { breite: KB, hoehe: KH } = KOERPER_ZELLEN;

/** Trägt die 16 Zellen einer Kachel ein oder aus. */
function kachelzellen(x: number, y: number): string[] {
  const zellen: string[] = [];
  for (let i = 0; i < ZELLEN * ZELLEN; i++) {
    zellen.push(`${x * ZELLEN + (i % ZELLEN)},${y * ZELLEN + Math.floor(i / ZELLEN)}`);
  }
  return zellen;
}

/**
 * Alle gesperrten Zellen (4 Pixel) einer Karte ohne Figuren: Kachelebenen mit Kollision, Möbel
 * (jede berührte Zelle), gemalte Sperren und Freigaben, feine Sperren (`sperren_fein`). Feine
 * Freigaben hat der Kartenbau schon in Ebenen und Masken geschrieben.
 */
export function sperrzellen(
  karte: Tiledkarte,
  moebel: Readonly<Record<string, Sperrangabe>>,
  kachel: number,
): Set<string> {
  const zellen = new Set<string>();
  const gids = sperrendeKacheln(karte);
  for (const ebene of karte.layers) {
    (ebene.data ?? []).forEach((gid, i) => {
      if (!gids.has(gid)) return;
      for (const z of kachelzellen(i % karte.width, Math.floor(i / karte.width))) zellen.add(z);
    });
    for (const o of ebene.objects ?? []) {
      const roh = o.type === "moebel" && o.name ? moebel[o.name] : undefined;
      if (!roh || !(hatKollision(o.properties) ?? roh.kollision)) continue;
      const ort = { x: o.x ?? 0, y: o.y ?? 0 };
      sperreMoebel(zellen, ort, geformtAusObjekt(roh, o.properties), kachel, kachel / ZELLEN);
    }
  }
  const feld = (k: string) => k.split(",").map(Number) as [number, number];
  for (const k of pinselkacheln(karte, "sperren"))
    for (const z of kachelzellen(...feld(k))) zellen.add(z);
  for (const k of pinselkacheln(karte, "freigeben")) {
    for (const z of kachelzellen(...feld(k))) zellen.delete(z);
  }
  for (const [k, maske] of feinsperrenAus(karte.properties)) {
    const [x, y] = feld(k);
    [...maske].forEach((c, i) => {
      if (c === "#")
        zellen.add(`${x * ZELLEN + (i % ZELLEN)},${y * ZELLEN + Math.floor(i / ZELLEN)}`);
    });
  }
  return zellen;
}

/**
 * Die Kacheln („x,y“), auf denen der Held stehen kann: Sein Fußkörper von 3 × 1 Zellen passt frei
 * hinein, mit Körpertiefe (koerpertiefe.ts), und dessen Mitte liegt auf der Kachel
 * (heldkoerper.ts, kachelDerLage).
 */
export function mittenkacheln(
  karte: Tiledkarte,
  moebel: Readonly<Record<string, Sperrangabe>>,
  kachel: number,
): Set<string> {
  const zu = sperrzellen(karte, moebel, kachel);
  const breite = karte.width * ZELLEN;
  const hoehe = karte.height * ZELLEN;
  const zelleFrei = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < breite && y < hoehe && !zu.has(`${x},${y}`);
  const ergebnis = new Set<string>();
  for (let y = 0; y + KH <= hoehe; y++) {
    for (let x = 0; x + KB <= breite; x++) {
      let frei = true;
      for (let i = 0; i < KB * KH && frei; i++) {
        frei = !zu.has(`${x + (i % KB)},${y + Math.floor(i / KB)}`);
      }
      if (!frei || !tiefeReichtLage(zelleFrei, x, y)) continue;
      const k = kachelDerLage(x, y, ZELLEN);
      ergebnis.add(`${k.x},${k.y}`);
    }
  }
  return ergebnis;
}

/**
 * Die Standlagen einer Tiled-Karte für die Lauftests (standlage.ts): Kachel frei in ganzen Kacheln
 * oder eine Kachel, auf der der Fußkörper des Helden steht und auf der keine Figur steht; Schritte
 * zwischen Nachbarkacheln in Zellen. `gesperrt`: die gesperrten Kacheln des Lauftests (mit Figuren
 * und Statisten). Gerechnet wird nur, wo gefragt wird (große Außenkarten, Leistung).
 * Beispiel: Steg mit Geländern in den Zellreihen 1 und 7 → beide Deckkacheln sind Standkacheln.
 */
export function standlagenKarte(
  karte: Tiledkarte,
  moebel: Readonly<Record<string, Sperrangabe>>,
  kachel: number,
  gesperrt: ReadonlySet<string>,
): Standlagen {
  // Erst bei der ersten Frage nach einer nicht ganz freien Kachel gerechnet (Ankunft im Spiel).
  let zu: Set<string> | null = null;
  let ohneFiguren: Set<string> | null = null;
  const breite = karte.width * ZELLEN;
  const hoehe = karte.height * ZELLEN;
  const zellfrei = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < breite &&
    y < hoehe &&
    !(zu ??= sperrzellen(karte, moebel, kachel)).has(`${x},${y}`);
  const innen = (x: number, y: number) => x >= 0 && y >= 0 && x < karte.width && y < karte.height;
  const ganz = (x: number, y: number) => innen(x, y) && !gesperrt.has(`${x},${y}`);
  const lagen = standlagenAus(zellfrei, kachel, ganz);
  const steht = (x: number, y: number) => {
    if (!innen(x, y)) return false;
    const k = `${x},${y}`;
    if (!gesperrt.has(k)) return true;
    ohneFiguren ??= sperrkacheln(karte, moebel, kachel, false);
    return ohneFiguren.has(k) && lagen.kachel(x, y);
  };
  return {
    kachel: steht,
    schritt: (von, nach) => steht(nach.x, nach.y) && lagen.schritt(von, nach),
    punkt: lagen.punkt,
  };
}

/**
 * Die Auslöser einer Tiled-Karte mit den Richtungen ihres Durchgangs wie in der Szene
 * (sperrkarte.ts, durchgaenge): Wand ist, was ohne Figuren in ganzen Kacheln gesperrt ist, außer
 * dem Deck eines Stegs zwischen Geländern (standlage.ts, gehtDurch). Für Lauftest und
 * Spieler-Durchlauf (uebergangslauf.test.ts, tests/durchlauf/welt.ts).
 */
export function mitDurchgaengen(
  karte: Tiledkarte,
  moebel: Readonly<Record<string, Sperrangabe>>,
  kachel: number,
  roh: readonly Ausloeser[],
  uebergaenge: readonly string[],
): Ausloeser[] {
  const ohneFiguren = sperrkacheln(karte, moebel, kachel, false);
  const stand = standlagenKarte(karte, moebel, kachel, ohneFiguren);
  const durch = (a: Ausloeser, d: { readonly x: number; readonly y: number }) =>
    gehtDurch(stand, a, d);
  return mitDurchgang(roh, begehbar(karte, ohneFiguren), uebergaenge, durch);
}

/**
 * Abfrage „ist diese Kachel frei?“ mit Kollision fein (standlagenKarte), mit der Schrittabfrage
 * (Wegsuchen der Lauftests nehmen sie mit, uebergangslauf.ts).
 * Beispiel: Treppe zwischen zwei Holmen, je ein Viertel breit → die Kacheln der Treppe sind frei.
 */
export function freiMitMitte(
  karte: Tiledkarte,
  moebel: Readonly<Record<string, Sperrangabe>>,
  kachel: number,
  gesperrt: ReadonlySet<string>,
): Begehbar {
  const lagen = standlagenKarte(karte, moebel, kachel, gesperrt);
  return mitSchritt(lagen.kachel, lagen.schritt);
}

/** Die vier Zellen der untersten Zellreihe einer Kachel: dort liegt der Fußstreifen einer Figur. */
function fussreihe(x: number, y: number): string[] {
  return [0, 1, 2, 3].map((i) => `${x * ZELLEN + i},${y * ZELLEN + ZELLEN - 1}`);
}

/** Kacheln der Figuren und Statisten mit der Eigenschaft `sitzt` (wie sitzkacheln in begehbar.ts). */
function sitzendeKacheln(karte: Tiledkarte, kachel: number): Set<string> {
  const ergebnis = new Set<string>();
  for (const o of karte.layers.flatMap((e) => e.objects ?? [])) {
    const sitzt = o.properties?.some((e) => e.name === "sitzt" && typeof e.value === "string");
    if (!sitzt || !(o.type === "figur" || o.type === "statist")) continue;
    ergebnis.add(`${Math.floor((o.x ?? 0) / kachel)},${Math.floor((o.y ?? 0) / kachel)}`);
  }
  return ergebnis;
}

/**
 * Die Zellen (4 Pixel), die Figuren und feste Statisten sperren: Stehende nur ihren Fußstreifen
 * (heldkoerper.ts, FUSSFLAECHE: 12 × 4 Pixel in der untersten Zellreihe ihrer Kachel, hier die ganze
 * Reihe, 2 Pixel strenger je Seite), in einer Enge (heldkoerper.ts, inDerEnge) ihre ganze Kachel, Sitzende ihre Kachel und die darüber
 * (sitzkacheln; ihr Bild rückt aufs Möbel, sitzplatz.ts, sitzsperre).
 * Warum (Befund des Autors, 30.11.2026 abends, Gehweg in Maple Falls): Seitdem sperren Figuren in
 * der Szene nur ihren Fußstreifen; der Held geht dicht hinter ihnen vorbei, aber nicht zwischen
 * einer Figur und dem Tresen hinter ihr hindurch. Einschluss und Lauftests in Zellen rechnen
 * gleich. Dieselbe Regel in der Pipeline: figurensperre.py (fusszellen).
 * Beispiel: Figur auf (3, 13), darüber frei → Zellen (12..15, 55); Hector in der Enge → 16 Zellen.
 */
export function figurenzellen(
  karte: Tiledkarte,
  moebel: Readonly<Record<string, Sperrangabe>>,
  kachel: number,
): Set<string> {
  const ohne = sperrkacheln(karte, moebel, kachel, false);
  const grund = sperrzellen(karte, moebel, kachel);
  const frei = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < karte.width &&
    y < karte.height &&
    !kachelzellen(x, y).some((z) => grund.has(z));
  const ganz = new Set([...sitzkacheln(karte, moebel, kachel), ...sitzendeKacheln(karte, kachel)]);
  const zellen = new Set<string>();
  for (const k of sperrkacheln(karte, moebel, kachel)) {
    if (ohne.has(k)) continue;
    const [x, y] = k.split(",").map(Number) as [number, number];
    const voll = ganz.has(k) || inDerEnge(frei, x, y);
    for (const z of voll ? kachelzellen(x, y) : fussreihe(x, y)) zellen.add(z);
  }
  return zellen;
}
