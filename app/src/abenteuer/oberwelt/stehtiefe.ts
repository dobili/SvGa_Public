/**
 * Zeichentiefe Stehender nach der Regel des Helden (heldtiefe.ts): Figuren der Karte
 * (figurenaufstellung.ts) und Statisten (belebungsschicht.ts). Ohne Phaser, damit sie testbar ist.
 *
 * Warum (Befund des Autors, 2.12.2026, Foto Spielplatz Maple Falls): Statisten hatten als Tiefe
 * nur ihren Punkt (Mitte der Fußkachel). Ein Kind neben oder vor einer Parkbank, deren
 * Sortierlinie tiefer liegt als sein Punkt, wurde von der Bank verdeckt, obwohl seine Füße vor ihr
 * standen. Seit 1.12.2026 gilt für Figuren die Regel des Helden; Statisten folgen ihr jetzt auch.
 * Leistung: Die Regel läuft nur, wenn der Statist an einer neuen Stelle steht (Merker am Sprite);
 * Stehende kosten so nach dem ersten Bild nichts, Gehende einmal je Bild.
 * Sonderfälle: Tiere, Sitzende (feste Tiefe aus sitzplatz.ts), Liegende und Flieger behalten ihre
 * Regel (belebungsschicht.ts); ohne Möbel mit Sperre bleibt der Punkt.
 * Abhängigkeiten: heldtiefe.ts, figurtiefe.ts (GEHOBEN).
 */
import type Phaser from "phaser";
import { GEHOBEN } from "./figurtiefe";
import { heldtiefe, type Tiefenmoebel } from "./heldtiefe";

/**
 * Zeichentiefe einer Stehenden nach der Regel des Helden (heldtiefe.ts): ihr Punkt, außer ein
 * Möbel mit Sperre, neben oder vor dem sie steht, schneidet ihr Bild; dann knapp darüber.
 * Warum (Befund des Autors, 1.12.2026: Figuren „landen von ihrem Z-Level hinter Assets statt vor
 * ihnen“): Bisher galt nur der Punkt. Marcus stand morgens in der Halle der Arena neben einem Stuhl,
 * dessen Unterkante tiefer reicht als seine Füße; der Stuhl lag über seinem Bein (Tiefe 210 gegen
 * 200). Der Held hat dieselbe Regel seit dem 25.11.2026; geprüft in
 * pipeline/abenteuer/stationslage.py für jede Station der Tagesabläufe.
 * Gehoben trägt sie GEHOBEN (figurtiefe.ts): Für den Helden zählt dann ihr Punkt.
 * Beispiel: Marcus auf (6, 12), Punkt 200, Stuhl 210 daneben → 210,01.
 */
export function stehtiefe(
  figur: Phaser.GameObjects.Sprite,
  tiefen: readonly Tiefenmoebel[],
  kachel: number,
): number {
  if (tiefen.length === 0) return figur.y;
  const r = figur.getBounds();
  const bild = { x: r.x, y: r.y, breite: r.width, hoehe: r.height };
  const tiefe = heldtiefe(figur.x, figur.y, bild, tiefen, kachel).tiefe;
  // Für den Helden zählt dann ihr Punkt, nicht die Tiefe (figurtiefe.ts, GEHOBEN).
  figur.setData(GEHOBEN, tiefe > figur.y); // Statisten gehen weiter: auch zurücksetzen
  return tiefe;
}

/** Datenschlüssel am Sprite: Stelle („x,y“) und Tiefe der letzten Rechnung. */
const STELLE = "statistentiefeStelle";
const TIEFE = "statistentiefeWert";

/** Was die Regel von einem Darsteller der Belebung braucht. */
export interface Tiefendarsteller {
  readonly sprite: Phaser.GameObjects.Sprite;
  /** Gesetzt bei Tieren (tiere.ts): Sie behalten ihren Punkt. */
  readonly tier?: object;
  readonly v: { readonly haltung?: string | null };
}

/**
 * Die Zeichentiefe eines Statisten ohne feste Tiefe. Eingaben: Darsteller, Möbel der Karte mit
 * Sperre (heldtiefe.ts, tiefenmoebelAus), Kachelgröße. Ausgabe: sein Punkt (y), außer ein Möbel
 * neben oder vor ihm schneidet sein Bild; dann knapp darüber (und GEHOBEN am Sprite, figurtiefe.ts).
 * Beispiel aus dem Spiel: Kind auf (888, 536) neben der Parkbank mit Tiefe 539,5 → 539,51.
 */
export function statistentiefe(
  d: Tiefendarsteller,
  tiefen: readonly Tiefenmoebel[],
  kachel: number,
): number {
  const sprite = d.sprite;
  if (d.tier || d.v.haltung === "liegt") return sprite.y;
  const stelle = `${sprite.x},${sprite.y}`;
  const gemerkt: unknown = sprite.getData(TIEFE);
  if (sprite.getData(STELLE) === stelle && typeof gemerkt === "number") return gemerkt;
  const tiefe = stehtiefe(sprite, tiefen, kachel);
  sprite.setData(STELLE, stelle);
  sprite.setData(TIEFE, tiefe);
  return tiefe;
}
