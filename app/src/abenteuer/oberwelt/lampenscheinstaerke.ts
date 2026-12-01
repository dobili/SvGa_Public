/**
 * Stärke des Lampenscheins (lampenschein.ts) aus dem Licht der Karte: mittags nichts, ab dem
 * späten Nachmittag langsam mehr, nachts voll; Innenräume auf eigener, kürzerer Skala, weil die
 * Uhr sie nur wenig dunkelt (tageslicht.ts). Reine Logik ohne Phaser, damit sie ohne Browser
 * getestet werden kann (lampenscheinstaerke.test.ts).
 * Abhängigkeiten: tageslicht.ts (lichtstaerke), toenung.ts (Typ).
 */
import { lichtstaerke } from "./tageslicht";
import type { Licht } from "./toenung";

/** Ab dieser Lichtstärke beginnt der Schein draußen (17 Uhr: etwa 0,19, noch keiner). */
const DRAUSSEN_BEGINN = 0.2;
/** Ab dieser Lichtstärke ist der Schein draußen voll (Nachtschleier: etwa 0,5). */
const DRAUSSEN_VOLL = 0.45;
/** Innen dunkelt die Uhr höchstens um etwa ein Sechstel (innennacht: etwa 0,165). */
const INNEN_BEGINN = 0.05;
const INNEN_VOLL = 0.15;
/**
 * Der Abendschleier einer Erzählung (Tönung „abend“ ohne Malnehmen, toenung.ts) ist hell; die
 * Lampen brennen trotzdem. Die Uhr nennt ihr Abendlicht auch „abend“, rechnet aber nach Stärke.
 */
const ERZAEHLTER_ABEND = 0.7;
/** Tönungen der Innenräume (tageslicht.ts). */
const INNEN_TOENUNGEN = new Set(["innenabend", "innennacht"]);

/** Wert zwischen 0 und 1 auf der Strecke von `beginn` bis `voll`. Beispiel: (0,3; 0,2; 0,4) → 0,5. */
function anteil(wert: number, beginn: number, voll: number): number {
  return Math.min(1, Math.max(0, (wert - beginn) / (voll - beginn)));
}

/**
 * Wie stark die Lampen gerade scheinen (0: aus, 1: voll), aus dem Licht der Karte.
 * Beispiel: kein Schleier → 0; 19 Uhr draußen → etwa 0,6; „nacht“ → 1; „innennacht“ → 1;
 * „nebel“ → 0 (heller Schleier, kein Abend).
 * Sonderfälle: „dunkel“ → 0 (die Lichtkarte zeigt die Lampen schon); „abend“ einer Erzählung → 0,7.
 */
export function lampenscheinStaerke(licht: Licht): number {
  if (licht.toenung === "dunkel" || !licht.schleier) return 0;
  const erzaehlt = licht.schleier.mischung === undefined;
  if (erzaehlt && licht.toenung === "abend") return ERZAEHLTER_ABEND;
  const staerke = lichtstaerke(licht.schleier);
  if (licht.toenung && INNEN_TOENUNGEN.has(licht.toenung)) {
    return anteil(staerke, INNEN_BEGINN, INNEN_VOLL);
  }
  return anteil(staerke, DRAUSSEN_BEGINN, DRAUSSEN_VOLL);
}
