/**
 * Umrechnung der eigenen Wertung auf chess.com und FIDE als Bereich, dazu die Kurvenrechnung, die
 * auch die Eichung nutzt.
 *
 * Rolle im Gesamtbild: Die eigene Wertung je Zeitklasse (spiel/elomodell.ts) ist auf dem Maßstab
 * von Lichess geeicht. Der Autor wollte die Entsprechung auf chess.com und bei der FIDE, und zwar für
 * jede Zeitklasse und als Bereich statt „etwa“ (Wunsch vom 27.10.2026). Gerechnet wird über die
 * gemeinsame Spalte „chess.com Blitz“ des Wertungsvergleichs von chessgoals.com
 * (spiel/umrechnung-daten.ts): eigene Wertung → chess.com Blitz → Zielliste. Klassisch wird auf
 * chess.com mit Schnellschach verglichen, weil chess.com keine klassische Wertung führt. Der Bereich
 * ist der, in dem die Hälfte vergleichbarer Spieler liegt (beide Streuungen zusammengenommen).
 * Unterhalb der Tabellen (chess.com Blitz unter 500, also Lichess Blitz unter etwa 1090) geht die
 * Umrechnung auf chess.com mit gleichem Abstand weiter und gilt als Schätzung mit doppelt breitem
 * Bereich (Befund des Autors 8.12.2026: Er stellte von Lichess auf chess.com um und sah bei allen
 * drei Zeitklassen nur „–“, weil Einsteiger fast immer unter den Tabellen liegen). Auf FIDE gibt es
 * darunter keine Zahl; die Oberfläche nennt dann „unter …“ (FIDE erst ab etwa chess.com Blitz 1100).
 * Abhängigkeiten: spiel/umrechnung-daten.ts, spiel/elomodell-daten.ts (Zeitklasse).
 */
import type { Wertungstempo } from "./elomodell-daten";
import {
  CHESSCOM_BLITZ_ZU,
  HALBE_BREITE,
  LICHESS_ZU_CHESSCOM_BLITZ,
  type Zielspalte,
} from "./umrechnung-daten";

/** Eine Kurve als Stützstellen [x, y], aufsteigend in x. */
export type Kurve = readonly (readonly [number, number])[];

/** Die beiden Listen, auf die umgerechnet werden kann. */
export type Zielliste = "chesscom" | "fide";

/** Die Liste der kurzen Sätze „entspricht etwa“ (Auswertung): je Zeitklasse die naheliegende. */
export const ZIELLISTE: Readonly<Record<Wertungstempo, Zielliste>> = {
  blitz: "chesscom",
  rapid: "chesscom",
  classical: "fide",
};

/** Gerundet wird auf zehn Punkte; feiner ist die Umrechnung nicht. */
const RUNDUNG = 10;
/** Die Grenzen des Vergleichsbereichs auf fünf Punkte gerundet. */
const GRENZRUNDUNG = 5;
/** Kleinste Wertung bei chess.com (darunter vergibt chess.com keine Zahl). */
export const CHESSCOM_MINDESTWERT = 100;
/** Unterhalb der Tabellen ist der Bereich so viel breiter: Es gibt dort keine Vergleichsdaten. */
const SCHAETZBREITE_FAKTOR = 2;

/** Die umgerechnete Zahl: Mitte und Bereich, in dem die Hälfte vergleichbarer Spieler liegt. */
export interface Umrechnung {
  readonly mitte: number;
  readonly von: number;
  readonly bis: number;
  /** Die Wertung, mit der verglichen wird: chess.com Blitz, chess.com Schnellschach oder FIDE. */
  readonly ziel: "chesscomBlitz" | Zielspalte;
  /** true unterhalb der Tabellen: mit gleichem Abstand fortgesetzt, nur eine Schätzung. */
  readonly geschaetzt: boolean;
}

/** Wert der Kurve an einer Stelle, linear dazwischen, außerhalb der Randwert. */
export function kurvenwert(kurve: Kurve, x: number): number {
  const erste = kurve[0];
  const letzte = kurve.at(-1);
  if (!erste || !letzte) return Number.NaN;
  if (x <= erste[0]) return erste[1];
  if (x >= letzte[0]) return letzte[1];
  for (let i = 1; i < kurve.length; i += 1) {
    const [x0, y0] = kurve[i - 1] ?? erste;
    const [x1, y1] = kurve[i] ?? letzte;
    if (x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return letzte[1];
}

/** Wert der Kurve nur innerhalb ihrer Stützstellen, sonst null. */
function innerhalb(kurve: Kurve, x: number): number | null {
  const erste = kurve[0];
  const letzte = kurve.at(-1);
  if (!erste || !letzte || x < erste[0] || x > letzte[0]) return null;
  return kurvenwert(kurve, x);
}

/**
 * Wert der Kurve innerhalb ihrer Stützstellen, außerhalb fortgesetzt (dann `fortgesetzt`).
 * Unterhalb mit gleichem Abstand zur ersten Stützstelle (Steigung 1): Die Kurven sind unten
 * steiler als 1, deren Steigung weiterzuführen ergäbe schon wenig unter der Tabelle Zahlen unter
 * null. Oberhalb mit der Steigung des letzten Abschnitts: Dort flachen die Kurven ab, und das soll
 * so bleiben (chess.com Schnellschach wächst oben viel langsamer als chess.com Blitz).
 * Beispiel: Lichess Blitz 990 → chess.com Blitz 400 (erste Stützstelle 1090 → 500), fortgesetzt;
 * Lichess Blitz 2800 → etwa 3080 (letzte Stützstellen 2675 → 2900, 2745 → 3000).
 */
function mitFortsetzung(kurve: Kurve, x: number): { wert: number; fortgesetzt: boolean } | null {
  const erste = kurve[0];
  const letzte = kurve.at(-1);
  const vorletzte = kurve.at(-2);
  if (!erste || !letzte) return null;
  if (x < erste[0]) return { wert: erste[1] - (erste[0] - x), fortgesetzt: true };
  if (x > letzte[0] && vorletzte) {
    const steigung = (letzte[1] - vorletzte[1]) / (letzte[0] - vorletzte[0]);
    return { wert: letzte[1] + (x - letzte[0]) * steigung, fortgesetzt: true };
  }
  const wert = innerhalb(kurve, x);
  return wert === null ? null : { wert, fortgesetzt: false };
}

/** Mit welcher Wertung verglichen wird: chess.com nach Zeitklasse (Klassisch mit Schnellschach). */
function zielVon(tempo: Wertungstempo, liste: Zielliste): Umrechnung["ziel"] {
  if (liste === "fide") return "fide";
  return tempo === "blitz" ? "chesscomBlitz" : "chesscomRapid";
}

const gerundet = (x: number, auf: number) => Math.round(x / auf) * auf;

/**
 * Die eigene Wertung auf der Zielliste: Mitte und Bereich; null außerhalb der Tabellen.
 *
 * Warum der Bereich: Eine einzelne Zahl täuscht Genauigkeit vor. Die Streuung der eigenen Spalte
 * und der Zielspalte (je gegen chess.com Blitz gemessen) werden quadratisch zusammengenommen.
 * Beispiel: Schnellschach 1680 auf chess.com → Mitte etwa 1340, Bereich etwa 1190 bis 1490;
 * Blitz 1500 auf chess.com → etwa 1110, Bereich 1040 bis 1180; Klassisch 1500 auf FIDE → null.
 * Sonderfall: unter und über den Tabellen auf chess.com geschätzt (mitFortsetzung, Bereich
 * doppelt so breit, nie unter CHESSCOM_MINDESTWERT); auf FIDE dort null (grenzeDerListe).
 */
export function umgerechnet(
  tempo: Wertungstempo,
  wertung: number,
  liste: Zielliste,
): Umrechnung | null {
  const blitz = mitFortsetzung(LICHESS_ZU_CHESSCOM_BLITZ[tempo], wertung);
  if (blitz === null) return null;
  const ziel = zielVon(tempo, liste);
  const wert = zielwert(ziel, blitz);
  if (wert === null) return null;
  const grundbreite = Math.hypot(
    HALBE_BREITE[tempo],
    ziel === "chesscomBlitz" ? 0 : HALBE_BREITE[ziel],
  );
  const breite = wert.fortgesetzt ? grundbreite * SCHAETZBREITE_FAKTOR : grundbreite;
  const boden = ziel === "fide" ? Number.NEGATIVE_INFINITY : CHESSCOM_MINDESTWERT;
  const auf = (x: number) => Math.max(boden, gerundet(x, RUNDUNG));
  return {
    mitte: auf(wert.wert),
    von: auf(wert.wert - breite),
    bis: auf(wert.wert + breite),
    ziel,
    geschaetzt: wert.fortgesetzt,
  };
}

/** Von chess.com Blitz auf die Zielwertung; FIDE nur innerhalb der Tabelle. */
function zielwert(
  ziel: Umrechnung["ziel"],
  blitz: { wert: number; fortgesetzt: boolean },
): { wert: number; fortgesetzt: boolean } | null {
  if (ziel === "chesscomBlitz") return blitz;
  if (ziel === "fide") {
    if (blitz.fortgesetzt) return null;
    const wert = innerhalb(CHESSCOM_BLITZ_ZU.fide, blitz.wert);
    return wert === null ? null : { wert, fortgesetzt: false };
  }
  const weiter = mitFortsetzung(CHESSCOM_BLITZ_ZU[ziel], blitz.wert);
  return weiter && { wert: weiter.wert, fortgesetzt: weiter.fortgesetzt || blitz.fortgesetzt };
}

/** Wo die eigene Wertung zur Tabelle der Liste liegt, wenn es keine Zahl gibt. */
export interface Listengrenze {
  readonly richtung: "unter" | "ueber";
  /** Die kleinste oder größte Zahl der Liste, die die Umrechnung kennt. */
  readonly grenze: number;
}

/**
 * Liegt die eigene Wertung unter oder über der Tabelle der Zielliste: Richtung und Grenze; sonst
 * null. Nur FIDE (chess.com wird außerhalb geschätzt). Warum: „–“ las der Autor als „keine
 * Wertung“ (8.12.2026); „unter 1660“ oder „über 2480“ sagt, was die Umrechnung weiß.
 * Beispiel: Klassisch 1500 auf FIDE → unter 1660; Blitz 2800 auf FIDE → über 2480.
 */
export function grenzeDerListe(
  tempo: Wertungstempo,
  wertung: number,
  liste: Zielliste,
): Listengrenze | null {
  if (liste !== "fide") return null;
  const bereich = vergleichsbereich(tempo, liste);
  const kurve = CHESSCOM_BLITZ_ZU.fide;
  const erste = kurve[0];
  const letzte = kurve.at(-1);
  if (!bereich || !erste || !letzte) return null;
  if (wertung < bereich.von) return { richtung: "unter", grenze: gerundet(erste[1], RUNDUNG) };
  if (wertung > bereich.bis) {
    return { richtung: "ueber", grenze: Math.floor(letzte[1] / RUNDUNG) * RUNDUNG };
  }
  return null;
}

/**
 * „Entspricht etwa“ auf der naheliegenden Liste der Zeitklasse (ZIELLISTE), auf 10 gerundet; null
 * außerhalb. Beispiel: Schnellschach 1680 → chess.com Schnellschach etwa 1340; Klassisch 2120 →
 * FIDE etwa 1965; Klassisch 1500 → null.
 */
export function entsprichtEtwa(tempo: Wertungstempo, wertung: number): number | null {
  return umgerechnet(tempo, wertung, ZIELLISTE[tempo])?.mitte ?? null;
}

/** Kleinste und größte eigene Wertung, die auf der Kurve einen Wert in [unten, oben] hat. */
function urbild(kurve: Kurve, unten: number, oben: number): { von: number; bis: number } | null {
  const umgekehrt: Kurve = kurve.map(([x, y]) => [y, x] as const);
  const erste = kurve[0];
  const letzte = kurve.at(-1);
  if (!erste || !letzte) return null;
  const von = Math.max(unten, erste[1]);
  const bis = Math.min(oben, letzte[1]);
  if (von > bis) return null;
  return { von: kurvenwert(umgekehrt, von), bis: kurvenwert(umgekehrt, bis) };
}

/**
 * Von welcher bis zu welcher eigenen Wertung (Lichess-Maßstab) die Umrechnung reicht.
 * Warum: Außerhalb gibt es keine Entsprechung; die Oberfläche nennt dann die Grenze.
 * Beispiel: Klassisch auf FIDE → von 1730 bis 2350; Blitz auf chess.com → 1090 bis 2745.
 * Sonderfall: ohne Überschneidung der Tabellen null.
 */
export function vergleichsbereich(
  tempo: Wertungstempo,
  liste: Zielliste = ZIELLISTE[tempo],
): { von: number; bis: number } | null {
  const ziel = zielVon(tempo, liste);
  const zielkurve = ziel === "chesscomBlitz" ? null : CHESSCOM_BLITZ_ZU[ziel];
  const unten = zielkurve?.[0]?.[0] ?? Number.NEGATIVE_INFINITY;
  const oben = zielkurve?.at(-1)?.[0] ?? Number.POSITIVE_INFINITY;
  const bereich = urbild(LICHESS_ZU_CHESSCOM_BLITZ[tempo], unten, oben);
  if (!bereich) return null;
  return {
    von: Math.ceil(bereich.von / GRENZRUNDUNG) * GRENZRUNDUNG,
    bis: Math.floor(bereich.bis / GRENZRUNDUNG) * GRENZRUNDUNG,
  };
}
