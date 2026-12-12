/**
 * Stehende Fahrzeugbilder während einer Story-Fahrt ausblenden (Vorschlag von S1, 12.12.2026).
 *
 * Die Karten zeigen am Halt oft ein gemaltes Fahrzeug (iw12BusRechts in Ironwood, pd18Wuestenzug in
 * Port Delacroix). Es bleibt stehen, weil Kameraschwenks, Übergänge und Ansehen-Texte es meinen.
 * Fährt aber das echte Story-Fahrzeug vor (verkehrsschicht.ts, `#fahrzeug:ROUTE>ankunft`), stünden
 * zwei Busse übereinander. Regel: Ein Möbel mit Katalogart „fahrzeug“ oder Bus, Lkw, Auto, Wagen
 * oder Zug im Namen, dessen Bild bis 3 Felder an den `halt` einer Story-Route heranreicht, ist
 * unsichtbar, solange ein Fahrzeug dieser Route auf der Karte ist; danach ist es wieder da.
 * Rolle im Gesamtbild: Regel und Blende für verkehrsschicht.ts. Abhängigkeiten: Phaser,
 * moebel.ts (Typ), vordergrund.ts (gemerkte Möbelbilder), verkehrsroute.ts (Typ).
 */
import type Phaser from "phaser";
import type { Moebel } from "./moebel";
import type { Fahrzeug } from "./verkehr";
import type { Route } from "./verkehrsroute";
import { moebelbild, moebelschluessel } from "./vordergrund";

/** So viele Felder darf das Bild vom Halt entfernt sein. */
const UMKREIS_FELDER = 3;
/** Namen gemalter Fahrzeuge (Katalog ohne Art „fahrzeug“): Bus, Schulbus, Lkw, Auto, Wagen, Zug. */
const FAHRZEUGNAME = /bus|lkw|auto|wagen|zug/i;
/** Was nur nach Fahrzeug heißt: Haltestelle, Schild, Fahrplan, Garage, Gleis (bleiben stehen). */
const KEIN_FAHRZEUG = /haltestelle|schild|fahrplan|garage|gleis|bahnsteig/i;

/** Datenschlüssel am Bild: von dieser Regel verborgen. */
const VERBORGEN = "standbildVerborgen";

/** Ein stehendes Fahrzeugbild am Halt einer Story-Route. */
export interface Standbild {
  readonly route: string;
  readonly schluessel: string;
}

/** Ist das Möbel ein gemaltes Fahrzeug? */
function istFahrzeug(m: Moebel): boolean {
  if (KEIN_FAHRZEUG.test(m.name)) return false;
  return m.angabe.art === "fahrzeug" || FAHRZEUGNAME.test(m.name);
}

/** Abstand in Feldern vom Halt zum Bildrechteck (0, wenn der Halt im Bild liegt). */
function abstand(m: Moebel, halt: { x: number; y: number }, kachel: number): number {
  const px = (halt.x + 1 / 2) * kachel;
  const py = (halt.y + 1 / 2) * kachel;
  const dx = Math.max(m.x - px, 0, px - (m.x + m.angabe.breite));
  const dy = Math.max(m.y - py, 0, py - (m.y + m.angabe.hoehe));
  return Math.max(dx, dy) / kachel;
}

/**
 * Die stehenden Fahrzeugbilder an den Halten der Story-Routen. Eingaben: Möbel der Karte, Routen,
 * Kachelgröße. Ausgabe: je Treffer Route und Möbelschlüssel. Beispiel: Ironwood, Route fernbus mit
 * Halt (13,29) → iw12BusRechts. Sonderfall: Routen ohne Halt oder ohne `story` bleiben außen vor.
 */
export function standbilder(
  moebel: readonly Moebel[],
  routen: readonly Route[],
  kachel: number,
): Standbild[] {
  return routen.flatMap((r) => {
    const halt = r.halt;
    if (!r.story || !halt) return [];
    return moebel
      .filter((m) => istFahrzeug(m) && abstand(m, halt, kachel) <= UMKREIS_FELDER)
      .map((m) => ({ route: r.name, schluessel: moebelschluessel(m.name, m.x, m.y) }));
  });
}

/** Blendet jedes Standbild aus, solange ein Fahrzeug seiner Route fährt oder steht. */
export function blendeStandbilder(
  szene: Phaser.Scene,
  liste: readonly Standbild[],
  fahrzeuge: readonly Fahrzeug[],
): void {
  for (const s of liste) {
    const bild = moebelbild(szene, s.schluessel)?.bild;
    if (!bild?.active) continue;
    const faehrt = fahrzeuge.some((f) => f.route.name === s.route);
    // Nur zeigen, was diese Regel selbst verborgen hat (andere Blenden bleiben unberührt).
    if (faehrt && bild.visible) bild.setVisible(false).setData(VERBORGEN, true);
    else if (!faehrt && bild.getData(VERBORGEN) === true)
      bild.setVisible(true).setData(VERBORGEN, false);
  }
}
