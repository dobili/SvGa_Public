/**
 * Dauerprüfung „ansprechbar“: Kommt der Held zu Fuß an eine Stelle, von der aus der Aktionsknopf
 * eine Figur oder einen ansprechbaren Statisten trifft?
 *
 * Warum (Befund des Autors, 1.1.2027, Diner in Maple Falls): Die alte Dame in der Sitznische war
 * nicht anzusprechen. Der Held kam nur an die Bank gegenüber, drei Felder entfernt, und die Regel
 * reichte zwei Felder weit. Der Lauftest in ganzen Kacheln (uebergangslauf.test.ts) hielt die Bank
 * neben ihr für begehbar. Hier wird deshalb in Zellen von 4 Pixeln gerechnet (einschluss.ts) und
 * mit der Regel des Spiels gefragt (ausloeserebene.ts, triffAusloeser).
 * Rolle im Gesamtbild: reine Logik ohne Phaser für ansprechbar.karten.test.ts.
 * Abhängigkeiten: ausloeserebene.ts, begehbar.ts, einschluss.ts.
 * Beispiel: Diner, Dame auf (14, 7), Held höchstens bis (11, 7) → Treffer mit Blick nach rechts.
 * Sonderfall: Karte ohne Übergang und ohne „start“ → keine erreichbaren Felder, kein Befund.
 */
import { triffAusloeser, type Ausloeser } from "./ausloeserebene";
import { sperrkacheln, type Sperrangabe, type Tiledkarte } from "./begehbar";
import { baueRaster, erreichbareKacheln, lagenAuf, SCHRITTE } from "./einschluss";

const RICHTUNGEN = ["oben", "unten", "links", "rechts"] as const;

/** Ein Feld in Kachelkoordinaten. */
export interface Feld {
  readonly x: number;
  readonly y: number;
}

/** Was von einer Karte für die Prüfung gebraucht wird: wo der Held hinkommt und was sperrt. */
export interface Gehbereich {
  readonly felder: readonly Feld[];
  /** Wie `sperren.kachel` der Szene: weder Wand noch Möbel (Figuren zählen nicht). */
  readonly frei: (x: number, y: number) => boolean;
  /** Wie `sperren.wand` der Szene: gesperrte Kachelebenen ohne Möbel. */
  readonly wand: (x: number, y: number) => boolean;
}

/**
 * Alle Felder, auf denen der Held von den Ankünften (`starts`) aus stehen kann. Figuren sperren
 * hier nicht, weil sie je nach Geschichte und Uhrzeit weggehen; Statisten sperren.
 */
export function gehbereich(
  karte: Tiledkarte,
  moebel: Readonly<Record<string, Sperrangabe>>,
  starts: readonly Feld[],
  kachel: number,
): Gehbereich {
  const ohneFiguren: Tiledkarte = {
    ...karte,
    layers: karte.layers.map((e) =>
      e.objects ? { ...e, objects: e.objects.filter((o) => o.type !== "figur") } : e,
    ),
  };
  const raster = baueRaster(ohneFiguren, moebel, kachel);
  const um = starts.flatMap((s) => [
    s,
    ...SCHRITTE.map(([dx, dy]) => ({ x: s.x + dx, y: s.y + dy })),
  ]);
  const nummern = erreichbareKacheln(raster, lagenAuf(raster, um), Number.POSITIVE_INFINITY);
  const gesperrt = sperrkacheln(karte, moebel, kachel, false);
  const waende = sperrkacheln(karte, {}, kachel, false);
  return {
    wand: (x, y) => waende.has(`${x},${y}`),
    felder: [...nummern].map((n) => ({ x: n % karte.width, y: Math.floor(n / karte.width) })),
    frei: (x, y) =>
      x >= 0 && y >= 0 && x < karte.width && y < karte.height && !gesperrt.has(`${x},${y}`),
  };
}

/** Trifft der Held das Ziel von irgendeinem Feld aus, das er erreicht? */
export function ansprechbar(bereich: Gehbereich, ziel: Ausloeser): boolean {
  return bereich.felder.some((f) =>
    RICHTUNGEN.some(
      (richtung) =>
        triffAusloeser([ziel], { ...f, richtung }, bereich.frei, bereich.wand).treffer !== null,
    ),
  );
}
