/**
 * Körpertiefe: Der flache Fußkörper braucht um sich herum so viel freien Boden wie der alte Körper.
 *
 * Warum: Seit dem 30.11.2026 stößt der Held nur mit einem Fußstreifen von 12 × 4 Pixeln an
 * (heldkoerper.ts), damit er von unten dicht an eine Bank herankommt (Befund des Autors). Allein
 * passte der Streifen aber durch Ritzen, die der alte Körper (12 × 12) nie fand: in der Bergstation
 * von Summit City durch die 4 Pixel hohe Zeile zwischen Seilrad und Gondel, an der Raststätte
 * zwischen Hausecke und Zaunpfosten schräg hinter den Zaun (Prüfung über alle Szenen).
 * Regel: Eine Lage des Fußstreifens gilt nur, wenn in seinen Spalten ein freies Rechteck von
 * 12 × 12 Pixeln (KOERPERTIEFE) liegt, das den Streifen enthält; der Streifen darf darin oben, unten
 * oder dazwischen liegen. Also: Von der nächsten Sperre über dem Streifen bis zur nächsten darunter
 * sind mindestens 12 Pixel frei. Damit bleibt jeder Durchgang so breit und tief wie bisher; neu ist
 * nur, dass der Fuß bis an eine Sperre heranrückt, über oder unter der eine Körpertiefe Boden liegt.
 * Rolle: reine Logik. heldlauf.ts hält den Helden an, bevor er eine Lage ohne Körpertiefe betritt
 * (die Physik kennt nur den Streifen); mittenkacheln.ts und einschluss.ts rechnen in Zellen damit.
 * Gleiche Regel in der Pipeline: pipeline/abenteuer/engstelle.py (stellplaetze mit Tiefe).
 * Abhängigkeiten: heldkoerper.ts.
 * Beispiel: Sperre bis y 208 über dem Streifen, frei bis 240 darunter → Spanne 32, gilt.
 */
import { KOERPER_HALB, KOERPER_OBEN, KOERPER_UNTEN } from "./heldkoerper";

/** Freier Boden in Pixeln, den der Körper senkrecht braucht (die Höhe des alten Körpers). */
export const KOERPERTIEFE = 12;
/** Dieselbe Tiefe in Zellen von 4 Pixeln. */
export const KOERPERTIEFE_ZELLEN = 3;
/** Kantenlänge einer Zelle in Pixeln (feinsperren.ts). */
const ZELLE = 4;

/**
 * Reicht die Körpertiefe an dieser Stelle?
 * Eingaben: Abfrage „Zelle frei?“ (4 Pixel, außerhalb der Karte gesperrt), Punkt des Helden in
 * Pixeln (Mitte der Fußkachel im Ruhestand, heldkoerper.ts). Ausgabe: true, wenn zwischen der
 * nächsten Sperre über dem Fußstreifen und der nächsten darunter (in allen Zellspalten, die der
 * Streifen berührt) mindestens KOERPERTIEFE Pixel frei sind.
 * Sonderfall: Liegt im Streifen selbst eine Sperre, entscheidet die Physik (true).
 */
export function tiefeReicht(
  frei: (zx: number, zy: number) => boolean,
  x: number,
  y: number,
): boolean {
  const links = Math.floor((x - KOERPER_HALB) / ZELLE);
  const rechts = Math.ceil((x + KOERPER_HALB) / ZELLE) - 1;
  const zu = (zy: number) => {
    for (let zx = links; zx <= rechts; zx++) if (!frei(zx, zy)) return true;
    return false;
  };
  const oben = y + KOERPER_OBEN;
  const unten = y + KOERPER_UNTEN;
  const ersteReihe = Math.floor(oben / ZELLE);
  const letzteReihe = Math.ceil(unten / ZELLE) - 1;
  for (let r = ersteReihe; r <= letzteReihe; r++) if (zu(r)) return true;
  let decke = -Infinity;
  for (let r = ersteReihe - 1; (r + 1) * ZELLE > unten - KOERPERTIEFE; r--) {
    if (zu(r)) {
      decke = (r + 1) * ZELLE;
      break;
    }
  }
  let boden = Infinity;
  for (let r = letzteReihe + 1; r * ZELLE < oben + KOERPERTIEFE; r++) {
    if (zu(r)) {
      boden = r * ZELLE;
      break;
    }
  }
  return boden - decke >= KOERPERTIEFE;
}

/**
 * Dieselbe Regel für eine Lage in Zellen (linke obere Zelle des Streifens, Lauftests, Einschluss).
 * Beispiel: Streifen auf Zeile 56 zwischen Sperren in 55 und 57 → false.
 */
export function tiefeReichtLage(
  frei: (zx: number, zy: number) => boolean,
  zx: number,
  zy: number,
): boolean {
  return tiefeReicht(frei, zx * ZELLE + KOERPER_HALB, zy * ZELLE - KOERPER_OBEN);
}
