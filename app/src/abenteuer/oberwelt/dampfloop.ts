/**
 * Dampf-Loop über Geysiren (Befund 13 des Autors, 13.12.2026: „Geysire animieren, ein Dampf-Loop“).
 *
 * Die Dampfsäule ist ein eigenes Möbel in mehreren Phasen (Katalogfeld `dampf`: Phase k von n,
 * Bilder geysir_dampf_1 bis _3 aus werkzeuge/geysir_dampf_1312.py im privaten Repository). Alle
 * Phasen stehen am selben Feld übereinander; jede wird reihum sichtbar und blendet in die nächste
 * über (Dreiecksverlauf, die Gewichte zweier Nachbarn ergeben zusammen 1). So steigt und wabert der
 * Dampf, ohne dass die Möbelbögen Einzelbilder einer Animation kennen müssen.
 * Warum keine Teilchen (teilchen.ts): die gelten für die ganze Karte und kennen keinen Ort.
 *
 * Rolle im Gesamtbild: moebel.ts (stelleMoebelAuf) ruft starteDampfloop für jedes Möbel mit
 * `dampf`; die Deckkraft folgt der Szenenzeit im update-Ereignis.
 * Abhängigkeiten: Phaser (nur Typen).
 */
import type Phaser from "phaser";

/** Katalogfeld `dampf`: Phase dieses Bildes (0 bis phasen − 1) und Dauer eines Umlaufs. */
export interface Dampfangabe {
  readonly phase: number;
  readonly phasen: number;
  /** Dauer eines ganzen Umlaufs aller Phasen in Millisekunden; sonst UMLAUF_MS. */
  readonly umlauf_ms?: number;
}

/** Ein Umlauf dauert 2,4 Sekunden: langsam genug für Dampf, schnell genug, dass man ihn sieht. */
export const UMLAUF_MS = 2400;

/**
 * Deckkraft einer Phase zur Zeit t (0 bis 1): ein Dreieck, das bei seiner Phase 1 ist und eine
 * Phasenlänge davor und danach 0. Beispiel: drei Phasen, Umlauf 2400 ms, t = 400 ms → Phase 0
 * hat 0,5, Phase 1 hat 0,5, Phase 2 hat 0.
 * Sonderfälle: phasen unter 2 → immer 1 (nichts zum Überblenden); negative Zeit wird umgerechnet.
 */
export function dampfdeckkraft(zeit_ms: number, angabe: Dampfangabe): number {
  if (angabe.phasen < 2) return 1;
  const umlauf = angabe.umlauf_ms ?? UMLAUF_MS;
  const stelle =
    ((((zeit_ms / umlauf) * angabe.phasen - angabe.phase) % angabe.phasen) + angabe.phasen) %
    angabe.phasen;
  const abstand = Math.min(stelle, angabe.phasen - stelle);
  return Math.max(0, 1 - abstand);
}

/**
 * Lässt das Bild einer Dampfphase in der Szene ein- und ausblenden, bis es zerstört wird.
 * Eingaben: Szene, Bild des Möbels, Angabe aus dem Katalog, Grunddeckkraft (Eintrag `deckkraft`).
 */
export function starteDampfloop(
  szene: Phaser.Scene,
  bild: Phaser.GameObjects.Image,
  angabe: Dampfangabe,
  grund = 1,
): void {
  const setze = (zeit: number): void => {
    bild.setAlpha(grund * dampfdeckkraft(zeit, angabe));
  };
  setze(szene.time.now);
  szene.events.on("update", setze);
  bild.once("destroy", () => szene.events.off("update", setze));
}
