/**
 * Die vorläufige Wertung: wie die Elo-Wertung einer Zeitklasse in ihren ersten zehn Partien
 * entsteht, und wann sie nach einer langen Pause von vorn beginnt.
 *
 * Rolle im Gesamtbild: spiel/wertung.ts rechnet je gewerteter Partie einen Wertungspunkt. Bis
 * 0.3.225 setzte die erste Partie einer Zeitklasse die Wertung auf die Schätzung aus ihren Zügen,
 * danach bewegte sie sich nur in Elo-Schritten (K = 32). Eine glückliche erste Partie blieb so
 * hängen: Befund des Autors 18.12.2026, Blitz mit 2800 nach der ersten Partie, „aus deinen Zügen
 * etwa 1350“, nach drei Partien gegen Bots unter 1000 noch fast 3000, weil Siege gegen viel
 * schwächere Gegner fast nichts bewegen. Seit diesem Tag (Vorschlag, vom Autor angenommen) rechnet
 * sich die Wertung in den ersten zehn Partien nach jeder Partie neu: Schätzung aus den Zügen aller
 * Partien des Anfangs (wie die Spielstärke auf der Seite Spielen), verschoben um die Ergebnisse
 * gegen die Gegner dieser Partien. Ab der elften Partie gilt der gewohnte Elo-Schritt (K = 20).
 * Neuanfang (Wunsch des Autors, 18.12.2026): Liegen mehr als sechs Monate zwischen zwei
 * gewerteten Partien einer Zeitklasse, beginnt der Anfang von vorn. Wer so lange nicht gespielt
 * hat, ist vielleicht schwächer geworden oder hat ohne die App weitergelernt. Das Abenteuer kennt
 * eine sanftere Form davon (abenteuer/regeln/wertung.ts, Aufholmodus nach 30 Tagen).
 * Abhängigkeiten: spiel/elomodell.ts (Schätzung aus Kennzahlen), spiel/wertung.ts (nur Typen).
 */
import {
  kennzahlenMittel,
  schaetzung,
  type Partiekennzahlen,
  type Wertungstempo,
} from "./elomodell";
import type { Punktwert, Wertungspunkt } from "./wertung";

/** K-Faktor für die Ergebnisse im Anfang (die Wertung findet schnell ihren Platz). */
export const K_ANFANG = 32;
/** So viele Partien gelten als Anfang. */
export const ANFANGSPARTIEN = 10;
/** K-Faktor danach (wie beim Weltschachbund für Spieler unter 2400). */
export const K_DANACH = 20;
/** Nach so vielen Tagen ohne gewertete Partie einer Zeitklasse beginnt der Anfang neu (6 Monate). */
export const NEUANFANG_NACH_TAGEN = 183;
/** Elo: 400 Punkte Unterschied bedeuten eine Erwartung von etwa 91 zu 9. */
const ERWARTUNGSTEILER = 400;
const ERWARTUNGSBASIS = 10;
const MS_JE_TAG = 24 * 60 * 60 * 1000;

/**
 * Erwartete Punkte eines Spielers gegen einen Gegner nach der Elo-Formel.
 * Beispiel: 1500 gegen 1500 → 0,5; 1500 gegen 1900 → etwa 0,09.
 */
export function erwartung(eigene: number, gegner: number): number {
  return 1 / (1 + ERWARTUNGSBASIS ** ((gegner - eigene) / ERWARTUNGSTEILER));
}

/** Was von einer Partie für die Wertung zählt (ein Wertungspunkt ohne seine Wertung). */
export interface Wertungspartie {
  readonly partieId: string;
  /** Beginn der Partie als ISO-Zeit. */
  readonly zeit: string;
  readonly gegner: number;
  readonly ergebnis: Punktwert;
}

/** Liegen zwischen den beiden Zeiten mehr als NEUANFANG_NACH_TAGEN? Ohne lesbare Zeit: nein. */
function langePause(vorher: string, nachher: string): boolean {
  const tage = (Date.parse(nachher) - Date.parse(vorher)) / MS_JE_TAG;
  return Number.isFinite(tage) && tage > NEUANFANG_NACH_TAGEN;
}

/**
 * Die Punkte einer Zeitklasse seit dem letzten Neuanfang (ältester zuerst). Mit `bis` zählt auch
 * die Pause bis zu dieser Zeit: Ist sie lang, beginnt mit ihr ein neuer Anfang (leere Liste).
 * Beispiel: Punkte im Januar und Februar, der nächste im Oktober → nur der Oktober-Punkt.
 */
export function abschnittSeitPause(
  kette: readonly Wertungspunkt[],
  bis?: string,
): readonly Wertungspunkt[] {
  const letzter = kette.at(-1);
  if (bis !== undefined && letzter && langePause(letzter.zeit, bis)) return [];
  let start = 0;
  for (let i = 1; i < kette.length; i++) {
    const a = kette[i - 1];
    const b = kette[i];
    if (a && b && langePause(a.zeit, b.zeit)) start = i;
  }
  return kette.slice(start);
}

/**
 * Die Punkte einer Zeitklasse, zerlegt in Abschnitte zwischen langen Pausen (ältester zuerst).
 * Beispiel: Januar, Februar, Oktober → [[Januar, Februar], [Oktober]].
 */
export function abschnitte(kette: readonly Wertungspunkt[]): Wertungspunkt[][] {
  const ergebnis: Wertungspunkt[][] = [];
  for (const punkt of kette) {
    const offen = ergebnis.at(-1);
    const letzter = offen?.at(-1);
    if (offen && letzter && !langePause(letzter.zeit, punkt.zeit)) offen.push(punkt);
    else ergebnis.push([punkt]);
  }
  return ergebnis;
}

/** Vorläufig heißt eine Wertung in den ersten Partien seit dem Neuanfang, wie das „?“ bei Lichess. */
export function istVorlaeufig(kette: readonly Wertungspunkt[]): boolean {
  return abschnittSeitPause(kette).length < ANFANGSPARTIEN;
}

/** Kennzahlen der Züge des Lesers in einer Partie, null ohne Schätzung (zu wenige Züge). */
export type Kennzahlenquelle = (partieId: string) => Partiekennzahlen | null;

/**
 * Die vorläufige Wertung nach den Partien des Anfangs: Schätzung aus den Kennzahlen aller dieser
 * Partien (gemittelt wie auf der Seite Spielen), dazu K_ANFANG mal Summe aus Ergebnis minus
 * Erwartung gegen den Gegner. Null, wenn keine Partie eine Schätzung hat.
 * Beispiel: Züge im Mittel etwa 1350, drei Siege gegen 800er (Erwartung je 0,96) → 1350 + 32 ·
 * 0,12 ≈ 1354; eine glückliche erste Partie mit 2800 geht im Mittel unter.
 */
export function vorlaeufigeWertung(
  partien: readonly Wertungspartie[],
  kennzahlenVon: Kennzahlenquelle,
  tempo: Wertungstempo,
): number | null {
  const kennzahlen = partien
    .map((p) => kennzahlenVon(p.partieId))
    .filter((k): k is Partiekennzahlen => k !== null);
  if (kennzahlen.length === 0) return null;
  const basis = schaetzung(tempo, kennzahlenMittel(kennzahlen), kennzahlen.length).mitte;
  const abweichung = partien.reduce((s, p) => s + p.ergebnis - erwartung(basis, p.gegner), 0);
  return basis + K_ANFANG * abweichung;
}

/**
 * Die Wertung nach einer weiteren Partie einer Zeitklasse. Im Anfang (weniger als zehn Punkte seit
 * dem Neuanfang) die vorläufige Wertung über alle Partien des Anfangs, danach ein Elo-Schritt mit
 * K_DANACH von der letzten Wertung aus.
 * Eingaben: bisherige Punkte der Zeitklasse (ältester zuerst), die neue Partie, Kennzahlenquelle.
 * Ausgabe: ungerundete Wertung; null nur ganz am Anfang, wenn diese Partie keine Schätzung hat.
 * Sonderfall: Im Anfang ohne eine Partie mit Schätzung, aber mit einem Punkt davor, ein
 * Elo-Schritt mit K_ANFANG (so zählt eine früh entschiedene Partie weiter, seit 0.2.105).
 * Beispiel: zehn Punkte, Wertung 1400, Sieg gegen 1600 → 1400 + 20 · (1 − 0,24) ≈ 1415.
 */
export function naechsteWertung(
  kette: readonly Wertungspunkt[],
  neu: Wertungspartie,
  kennzahlenVon: Kennzahlenquelle,
  tempo: Wertungstempo,
): number | null {
  const abschnitt = abschnittSeitPause(kette, neu.zeit);
  const letzte = abschnitt.at(-1);
  if (abschnitt.length >= ANFANGSPARTIEN && letzte) {
    return letzte.wertung + K_DANACH * (neu.ergebnis - erwartung(letzte.wertung, neu.gegner));
  }
  const vorlaeufig = vorlaeufigeWertung([...abschnitt, neu], kennzahlenVon, tempo);
  // Ohne Züge (Partien gelöscht, alle zu früh entschieden): Elo-Schritt des Anfangs wie bis 0.3.225.
  if (vorlaeufig === null && letzte) {
    return letzte.wertung + K_ANFANG * (neu.ergebnis - erwartung(letzte.wertung, neu.gegner));
  }
  return vorlaeufig;
}
