/**
 * Selbsteinschätzung beim ersten Gespräch mit Ambrose (Regelwerk R2a; Wunsch des Autors,
 * 7.12.2026, kindgerecht und belastbarer seit 8.12.2026): zwei Fragen und eine Probe am Brett auf
 * dem Dachboden (maple-falls-dachboden.ink, Knoten ambrose_fragt) geben zusammen 0 bis 8 Punkte;
 * die Summe legt die Startstärke der Abenteuerwertung A fest, bevor die erste Partie gegen Ambrose
 * beginnt.
 *
 * Punkte: Frage 1 „Was heißt ‚en passant‘?“ 0 oder 1 (falsch wie „Weiß ich nicht“). Frage 2 „Gegen wen spielst du?“
 * 0 (kaum), 1 (Freunde, Familie, Computer, Schach-AG), 2 (online mit Wertung), 3 (Verein, DWZ,
 * Turniere). Probe am Brett (Aufgabenrunden mapleFalls.ambroseMatt und
 * mapleFalls.ambroseGrundreihe, runden.json): keine gelöst 0, die erste 2, beide 4.
 * Rolle im Gesamtbild: Reine Funktionen. Ink ruft `schaetzeStaerke(punkte)` (dialog/geschichte.ts),
 * die Oberwelt wendet `mitSelbsteinschaetzung` sofort auf den Spielstand an
 * (oberwelt/dialogwirkungen.ts), damit `beginnePartie` schon mit der neuen Stärke rechnet. Die
 * Eingangsphase (R3, zehn Partien mit K = 32) und der Aufholmodus (R2b, regeln/wertung.ts)
 * korrigieren eine falsche Einschätzung danach.
 * Beispiel: en passant ja (1), Verein (3), beide Aufgaben gelöst (4) → 8 Punkte → A = 1500.
 * Starke Leser (25.12.2026, R2a): Wer online mit Wertung oder im Verein spielt und beide Aufgaben
 * löst, bekommt eine dritte, schwere Aufgabe und nennt seine ungefähre Wertung; Ink übergibt dann
 * statt der Punkte eine der Zahlen 9 bis 13 (WERTUNGSANGABE). Alle anderen merken nichts davon.
 * Einsteiger (16.12.2026): Wer sagt, er kenne die Regeln nicht (oder nur ein bisschen), startet mit
 * 400 (oder 500; auch, wer „Ja“ sagt und Ambroses Prüffrage nach dem Bauern verfehlt, 26.12.2026) über `schaetzeEinsteiger(stufe)`; Ink ruft das statt `schaetzeStaerke`.
 * Sonderfälle: Eine App-Wertung geht immer vor (sie ist gemessen, die Antworten nur gesagt); nach
 * der ersten für A gezählten Partie ändert die Einschätzung nichts mehr. Eine später erstmals
 * gelesene App-Wertung überschreibt die Einschätzung (wertung.ts, mitAppWertung).
 */
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { A_START, EINGANG_PARTIEN } from "./spielstand";

/** Punkte je Teil: en passant (0 oder 1), Gegner (0 bis 3), Probe am Brett (0, 2 oder 4). */
export const PUNKTE_EN_PASSANT = 1;
export const PUNKTE_GEGNER_HOECHSTENS = 3;
export const PUNKTE_JE_AUFGABE = 2;
/** Zahl der Aufgaben in Ambroses Probe (Matt in einem Zug, dann Matt in zwei Zügen). */
export const PROBE_AUFGABEN = 2;

/** Höchste Punktzahl: 1 + 3 + 2 · 2 = 8. */
export const SELBSTEINSCHAETZUNG_HOECHSTENS =
  PUNKTE_EN_PASSANT + PUNKTE_GEGNER_HOECHSTENS + PUNKTE_JE_AUFGABE * PROBE_AUFGABEN;

/** Ohne gelöste Aufgabe höchstens diese Startstärke (Wunsch des Autors, 8.12.2026). */
export const OHNE_AUFGABE_HOECHSTENS = 1000;

/** Die Aufgabenrunden der Probe (runden.json, `einmal`); sie schalten nichts frei. */
export const PROBERUNDEN: readonly string[] = [
  "mapleFalls.ambroseMatt",
  "mapleFalls.ambroseGrundreihe",
  "mapleFalls.ambroseSchwer",
];

/**
 * Startstärke je Punktzahl (Index = Punkte, 0 bis 8). Begründung nach den Spielertypen des
 * Autors (8.12.2026), Antworten als en passant/Gegner/Probe:
 * - Kind, 8 bis 10, spielt mit dem Opa (0/1/0 = 1 Punkt) → 600, der bisherige Start.
 * - Kind, 8 bis 10, Schach-AG (0 oder 1/1/2 = 3 bis 4) → 800 bis 900, „um 800“.
 * - Kind, 10 bis 14, spielt online (1/2/2 = 5) → 1000.
 * - Jugendlicher oder Erwachsener im Verein (1/3/4 = 8) → 1500: die Mitte von 1400 bis 1500
 *   (Jugend) und 1500 bis 1600 (Erwachsene); die Antworten unterscheiden beide nicht, die
 *   Eingangsphase holt die 100 Elo in wenigen Partien.
 * - Ohne gelöste Aufgabe sind höchstens 1 + 3 = 4 Punkte möglich → 900, also unter der Grenze
 *   von 1000 (OHNE_AUFGABE_HOECHSTENS); wer nur sagt, er spiele im Verein, startet nicht hoch.
 * Dazwischen je Punkt 100, oben 200, weil erst die zweite Aufgabe (Matt in zwei, Lichess etwa
 * 1100) Vereinsspieler von Freizeitspielern trennt.
 */
export const STAERKE_JE_PUNKTE: readonly number[] = [
  A_START,
  A_START,
  700,
  800,
  900,
  1000,
  1100,
  1300,
  1500,
];

/**
 * Startstärke nach der genannten Wertung (Index minus 9 = Zahl aus Ink), für Leser mit Wertung oder
 * Verein, die beide Aufgaben der Probe lösten (Vorschlag des App-Chats, 25.12.2026): 9 „unter 1400“
 * (nur bei 8 Punkten, darunter gelten die Punkte: beide Aufgaben löst oft auch ein 900er, Fund N82),
 * 10 „1400 bis 1700“, 11 mehr genannt, aber die dritte Aufgabe verfehlt, 12 „1700 bis 2000“ und
 * 13 „über 2000“, beide nur mit gelöster dritter Aufgabe. Wer es nicht weiß, behält seine Punkte.
 * Grund: Ein Spieler mit 2200 begann bei 1500 und hatte viele zu leichte Gegner; die Nennung allein
 * reicht nicht über 1600 hinaus. Zu hoch genannt, holt R2c es in wenigen Partien zurück.
 */
export const WERTUNGSANGABE: readonly number[] = [1400, 1550, 1600, 1800, 2000];

/**
 * Die Startstärke zu einer Punktzahl der Selbsteinschätzung.
 *
 * Eingaben: Punkte (Ink-Zahl; Kommazahlen werden abgerundet, Werte außerhalb 0 bis 13 begrenzt).
 * Ausgabe: Wertung A für den Start.
 * Beispiel: 5 → 1000; 0 → 600; 8 → 1500; 12 (1700 bis 2000 genannt, dritte Aufgabe gelöst) → 1800.
 */
export function staerkeNachSelbsteinschaetzung(punkte: number): number {
  const ganz = Number.isFinite(punkte) ? Math.floor(punkte) : 0;
  const tabelle = [...STAERKE_JE_PUNKTE, ...WERTUNGSANGABE];
  return tabelle[Math.min(tabelle.length - 1, Math.max(0, ganz))] ?? A_START;
}

/**
 * Setzt A und E nach der Selbsteinschätzung, solange beide noch nichts Besseres wissen.
 *
 * Warum: Wer gut spielt, soll gleich in der ersten Partie einen passenden Gegner haben, statt sich
 * zehn Partien lang hochzuspielen (Wunsch des Autors, 7.12.2026).
 * Eingaben: Spielstand, Punkte aus Ink.
 * Ausgabe: neuer Stand, oder derselbe, wenn schon eine App-Wertung übernommen ist
 * (`appWertungZuletzt` gesetzt) oder schon eine Partie für A zählte (`wertungPartien` > 0).
 * Beispiel: neuer Stand ohne App-Wertung, 5 Punkte → wertung 1000, eingangswertung 1000.
 */
export function mitSelbsteinschaetzung(stand: Abenteuerstand, punkte: number): Abenteuerstand {
  return mitStartstaerke(stand, staerkeNachSelbsteinschaetzung(punkte));
}

/**
 * Startstärke für Leser, die die Regeln gerade erst lernen (Wunsch des Autors, 16.12.2026: „ein
 * neues unteres Limit …, wenn jemand wirklich sagt, er kennt die Regeln gar nicht“). Index = Stufe
 * aus Ink (`schaetzeEinsteiger`): 0 kennt die Regeln nicht, 1 ein bisschen.
 * Warum 400 als Untergrenze: Darunter unterscheidet das Wahlmodell der Engine nichts mehr
 * (engine/wahlmodell.ts, Eichbereich ab 400), und die Gegnerleiter hat ihre unterste Stufe bei
 * etwa 330 (gegnerstaerke.ts, ELO_MIN 300): Gegner mit Abschlag (Bullies) liegen dann schon an der
 * Untergrenze. Ein Ziel 400 fällt in Stufe 1, 600 in Stufe 2: spürbar schwächer als der alte Start.
 */
export const EINSTEIGER_STAERKE: readonly number[] = [400, 500];

/** Die Startstärke zu einer Einsteigerstufe. Beispiel: 0 → 400, 1 → 500; Unsinn → 400. */
export function staerkeFuerEinsteiger(stufe: number): number {
  const ganz = Number.isFinite(stufe) ? Math.floor(stufe) : 0;
  const begrenzt = Math.min(EINSTEIGER_STAERKE.length - 1, Math.max(0, ganz));
  return EINSTEIGER_STAERKE[begrenzt] ?? A_START;
}

/** Setzt A und E für Einsteiger wie mitSelbsteinschaetzung (dieselben Sonderfälle). */
export function mitEinsteiger(stand: Abenteuerstand, stufe: number): Abenteuerstand {
  return mitStartstaerke(stand, staerkeFuerEinsteiger(stufe));
}

/** A und E auf eine Startstärke, solange weder App-Wertung noch gezählte Partie etwas wissen. */
function mitStartstaerke(stand: Abenteuerstand, wertung: number): Abenteuerstand {
  if (stand.appWertungZuletzt !== null || stand.wertungPartien > 0) return stand;
  if (wertung === stand.wertung) return stand;
  const eingangLaeuft = stand.eingangPartien < EINGANG_PARTIEN;
  return {
    ...stand,
    wertung,
    eingangswertung: eingangLaeuft ? wertung : stand.eingangswertung,
  };
}
