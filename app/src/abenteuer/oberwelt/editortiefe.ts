/**
 * Die Tiefenregel der App für den Karteneditor (Editor 2.0, Wunsch des Autors, 29.11.2026: „eine
 * Heldenfigur positionieren, damit ich sehe, ob der Held vor oder hinter dem Asset liegt“).
 *
 * Warum eine eigene Eingangsdatei: Der Editor (werkzeuge/karteneditor/) läuft ohne Build über
 * file:// und kann kein TypeScript laden. Statt die Regel in JavaScript nachzubauen (und
 * auseinanderlaufen zu lassen), bündelt app/skripte/editortiefe.mjs genau diese Funktionen der App mit
 * esbuild in werkzeuge/karteneditor/js/apptiefe.js (global `KE_APP`). Der Test
 * editortiefe.test.ts baut das Bündel neu und vergleicht es mit der Datei: Ändert sich die Regel
 * in der App, schlägt er fehl, bis das Bündel neu erzeugt ist (`node skripte/editortiefe.mjs`).
 * Der Test editortiefe.karten.test.ts prüft zusätzlich über alle Karten, dass der Editor aus der
 * Szene dieselben Möbel baut wie die App aus der Tiled-Karte.
 * Seit Stufe 2 des Editors im Dashboard (20.12.2026) auch die Bedingungen und Tagesabläufe für den
 * Regler „Zeit und Stand“ (werkzeuge/karteneditor/js/zeitstand.js): wer wann wo steht.
 */
export { hatKollision } from "./begehbar";
export { KOERPER_HALB, KOERPER_OBEN, KOERPER_UNTEN } from "./heldkoerper";
export { tiefeReicht } from "./koerpertiefe";
export { heldtiefe, stehtDahinter, tiefenmoebel, tiefenquellen } from "./heldtiefe";
export { formAus, geformtAusObjekt, hatForm } from "./moebelform";
export { moebellage } from "./moebellage";
export { mitObjekttiefe, objekttiefeAus } from "./objekttiefe";
export { bildteile, bodenbereiche } from "./teilbereiche";
export { BODENTIEFE, moebeltiefe, sortierlinie, zeichentiefe } from "./zeichentiefe";
export { erfuellt } from "../regeln/bedingung";
export { blockZur, personenDerFiguren } from "../regeln/tagesablauf";
