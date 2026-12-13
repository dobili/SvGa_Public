/**
 * Reine Regeln der Türen, die sich öffnen (tuerschicht.ts): Katalogfelder, Bilder von zu bis offen,
 * Bereich um die Tür und die Stufe der Bewegung. Ohne Phaser zur Laufzeit, damit moebel.ts und die
 * Tests sie ohne Spielumgebung nutzen.
 * Katalogformat und Warum: Dateikopf von tuerschicht.ts (Wunsch des Autors 13.12.2026).
 * Abhängigkeiten: keine (Phaser nur als Typ).
 */
import type Phaser from "phaser";

/** So lange steht jedes Bild der Bewegung (ms); eine Schiebetür mit 2 Zwischenbildern braucht 0,24 s. */
export const TUERSCHRITT_MS = 80;
/** So weit um die Tür herum öffnet sie (in Kacheln): davor, dahinter und seitlich. */
export const TUERNAEHE_KACHELN = 1;

/** Ein Punkt in Kartenpixeln (Fußpunkt einer Figur). */
export interface Punkt {
  readonly x: number;
  readonly y: number;
}

/** Die Bilder einer Tür von zu bis offen (Rahmennamen auf dem Bogen der Tür) und ihre Rahmen. */
export interface Tuerbilder {
  readonly folge: readonly string[];
  /** Lage der übrigen Bilder auf dem Bogen (x, y, Breite, Höhe in Bildpunkten), je Name. */
  readonly rahmen: Readonly<Record<string, readonly [number, number, number, number]>>;
}

/** Katalogfelder einer Tür, die sich öffnet (Dateikopf). */
export interface Tuerangabe {
  readonly tuer_bewegung?: "schiebetuer" | "schwingtuer";
  readonly tuer_offen?: string;
  readonly tuer_zwischen?: readonly string[];
}

/** Lage eines Bildes auf einem Bogen (wie moebel.ts, lageFuer). */
type Lage = {
  readonly bogen?: string;
  readonly rahmen?: readonly [number, number, number, number];
};

/**
 * Die Bilder einer Tür aus dem Katalog: zu (ihr eigener Rahmen), Zwischenbilder, offen. Nur Bilder
 * auf demselben Bogen wie die Tür zählen (der Paketbau legt sie dorthin). Ausgabe: undefined, wenn
 * die Tür sich nicht öffnet oder ein Bild fehlt.
 * Beispiel: rv8GlastuerNord mit tuer_offen rv8GlastuerNordOffen auf summit-city-1 → folge
 * [rv8GlastuerNord, rv8GlastuerNordOffen], rahmen { rv8GlastuerNordOffen: [x, y, 32, 32] }.
 */
export function tuerbilderAus(
  name: string,
  tuer: Tuerangabe,
  lage: (bild: string) => Lage | undefined,
): Tuerbilder | undefined {
  if (!tuer.tuer_bewegung || !tuer.tuer_offen) return undefined;
  const eigene = lage(name);
  const namen = [
    ...(tuer.tuer_bewegung === "schiebetuer" ? (tuer.tuer_zwischen ?? []) : []),
    tuer.tuer_offen,
  ];
  const rahmen: Record<string, readonly [number, number, number, number]> = {};
  for (const bild of namen) {
    const l = lage(bild);
    if (!eigene?.bogen || !l?.rahmen || l.bogen !== eigene.bogen) return undefined;
    rahmen[bild] = l.rahmen;
  }
  return { folge: [name, ...namen], rahmen };
}

/** Schneidet die Bilder einer Tür als Rahmen aus ihrem Bogen (moebel.ts, richteMoebelrahmenEin). */
export function richteTuerrahmenEin(textur: Phaser.Textures.Texture, tuer: Tuerbilder | undefined) {
  for (const [name, r] of Object.entries(tuer?.rahmen ?? {}))
    if (!textur.has(name)) textur.add(name, 0, ...r);
}

/**
 * Steht ein Punkt im Bereich der Tür (ihr Rechteck, um `naehe` Kacheln vergrößert)?
 * Beispiel: Glastür 32 × 32 auf (128, 128), Kachel 16 → Bereich 112 bis 176 in x und y; der Held mit
 * den Füßen auf (140, 175) öffnet sie, auf (140, 180) nicht.
 */
export function imTuerbereich(
  tuer: { readonly x: number; readonly y: number; readonly breite: number; readonly hoehe: number },
  punkt: Punkt,
  kachel: number,
  naehe = TUERNAEHE_KACHELN,
): boolean {
  const rand = naehe * kachel;
  return (
    punkt.x >= tuer.x - rand &&
    punkt.x <= tuer.x + tuer.breite + rand &&
    punkt.y >= tuer.y - rand &&
    punkt.y <= tuer.y + tuer.hoehe + rand
  );
}

/**
 * Nächste Stufe der Tür (0 = zu, `letzte` = offen): je abgelaufenem Schritt eine Stufe zum Ziel.
 * Ausgabe: neue Stufe und übrige Zeit. Beispiel: Stufe 0, Ziel offen (3), 170 ms bei 80 ms je
 * Schritt → Stufe 2, Rest 10 ms; steht niemand mehr da, läuft sie ebenso zurück.
 */
export function naechsteStufe(
  stufe: number,
  offen: boolean,
  letzte: number,
  zeit: number,
): { readonly stufe: number; readonly rest: number } {
  const ziel = offen ? letzte : 0;
  let neu = stufe;
  let rest = zeit;
  while (neu !== ziel && rest >= TUERSCHRITT_MS) {
    neu += ziel > neu ? 1 : -1;
    rest -= TUERSCHRITT_MS;
  }
  return { stufe: neu, rest: neu === ziel ? 0 : rest };
}
