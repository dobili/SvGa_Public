/**
 * Monatsturnier gegen Bots (Wunsch des Autors, 6.12.2026): Typen, Monat, Auslosung der fünf Bots,
 * Spielplan „jeder gegen jeden“ und die ausgerechneten Partien zwischen den Bots.
 *
 * Rolle im Gesamtbild: Je Kalendermonat ein kleines Rundenturnier aus dem Leser und fünf Bots nahe
 * seiner Wertung in einer Zeitklasse. Der Leser spielt fünf gewertete Partien, je eine gegen jeden
 * Bot, in beliebiger Reihenfolge; die zehn Partien zwischen den Bots rechnet die App aus. Alles hier
 * ist rein und wiederholbar: Dieselben Eingaben (Monat, Wertung, Zeitklasse) ergeben dieselben Bots,
 * dieselben Farben und dieselben Ergebnisse, damit sich die Tabelle beim Neuladen nicht ändert.
 * Tabelle und Feinwertung stehen in turniertabelle.ts, die Wirkung nach dem Partieende und der
 * Monatswechsel in turnierfolge.ts, das Lesen aus Rohdaten in speicher/turnierLesen.ts.
 * Vorbild für die Wahl nahe der eigenen Stärke ist der Rivale (training/rivalen.ts).
 * Abhängigkeiten: training/rivalen.ts (Bots der App), training/zufall.ts, spiel/wertung.ts
 * (Elo-Erwartung, Punktwert), spiel/elomodell.ts (Typ).
 */
import type { Wertungstempo } from "../spiel/elomodell";
import { erwartung, type Punktwert } from "../spiel/wertung";
import { botsDerApp, type Rivalenquelle } from "./rivalen";
import { festerZufall, mische, zahlBis, type Zufall } from "./zufall";

/** Zahl der Bots im Turnier; mit dem Leser sind es sechs Teilnehmer. */
export const TURNIERBOTS = 5;
/** Startnummer des Lesers in der Berger-Tafel (1 bis 6); die Bots haben 1 bis 5. */
export const LESER_STARTNUMMER = 6;
/** Kennung des Lesers in Tabelle und Paarungen (kein Bot heißt so). */
export const LESER = "leser";
/** Ohne gewertete Partie: diese Zahl (Einsteiger der Stufen 1 bis 2, Skala von Lichess). */
export const OHNE_WERTUNG = 600;
/**
 * Abstände der fünf Bots zur eigenen Wertung: zwei schwächere, einer gleich, zwei stärkere.
 * So ist jeder Platz erreichbar, und das Turnier bleibt „nahe der eigenen Wertung“.
 */
export const ZIELABSTAENDE: readonly number[] = [-150, -75, 0, 75, 150];
/** Je Abstand wählt der Monat unter so vielen nächstliegenden Bots (Abwechslung je Monat). */
const KANDIDATEN_JE_ZIEL = 3;
/** Remisanteil bei gleicher Stärke; er sinkt mit dem Abstand (Erwartung weit weg von ½). */
export const REMIS_BEI_GLEICHSTAND = 0.3;

/**
 * Berger-Tafel für sechs Teilnehmer (FIDE-Handbuch C.05, Anhang 1): je Runde drei Paarungen,
 * Weiß zuerst. Die Startnummer 6 (der Leser) wechselt die Farbe von Runde zu Runde.
 */
export const BERGER_SECHS: readonly (readonly (readonly [number, number])[])[] = [
  [
    [1, 6],
    [2, 5],
    [3, 4],
  ],
  [
    [6, 4],
    [5, 3],
    [1, 2],
  ],
  [
    [2, 6],
    [3, 1],
    [4, 5],
  ],
  [
    [6, 5],
    [1, 4],
    [2, 3],
  ],
  [
    [3, 6],
    [4, 2],
    [5, 1],
  ],
];

/** Monat als Schlüssel „JJJJ-MM“ (Ortszeit). Beispiel: 6.12.2026 → „2026-12“. */
export type Monatsschluessel = string;

/** Eine eigene Partie des Turniers: Bot, Punkte des Lesers, die Partie (null: ohne Partie). */
export interface Turnierpartie {
  readonly bot: string;
  readonly punkte: Punktwert;
  readonly partieId: string | null;
  /** Ende der Partie (oder Zeitpunkt des Abbruchs), ISO 8601. */
  readonly datum: string;
}

/** Das Turnier eines Monats. */
export interface Monatsturnier {
  readonly monat: Monatsschluessel;
  readonly tempo: Wertungstempo;
  /** Wertung des Lesers bei der Anmeldung (ganze Zahl). */
  readonly wertung: number;
  /** Die fünf Bots in der Reihenfolge ihrer Startnummern 1 bis 5. */
  readonly bots: readonly string[];
  /** Zahl je Bot bei der Anmeldung (gleiche Reihenfolge), Grundlage der Botpartien. */
  readonly staerken: readonly number[];
  /** Die gespielten eigenen Partien, älteste zuerst. */
  readonly partien: readonly Turnierpartie[];
  /** Die gerade begonnene eigene Partie; null, wenn keine läuft. */
  readonly laeuft: { readonly bot: string; readonly partieId: string } | null;
  /** Zeitpunkt der Anmeldung, ISO 8601. */
  readonly angemeldet: string;
}

/** Ehrung eines beendeten Turniers in der Turnierhistorie. */
export interface Turnierehrung {
  readonly monat: Monatsschluessel;
  readonly tempo: Wertungstempo;
  readonly platz: number;
  readonly punkte: number;
  readonly partien: number;
}

/** Der Turnierstand in den Nutzerdaten (Feld `turnier`). */
export interface Turnierstand {
  readonly aktuell: Monatsturnier | null;
  /** Beendete Turniere, älteste zuerst. */
  readonly historie: readonly Turnierehrung[];
}

/** Vorgabe ohne Turnier. */
export const LEERER_TURNIERSTAND: Turnierstand = { aktuell: null, historie: [] };

/** Der Monatsschlüssel eines Datums. Beispiel: 6.12.2026 → „2026-12“. */
export function monatsschluessel(datum: Date): Monatsschluessel {
  return `${datum.getFullYear()}-${String(datum.getMonth() + 1).padStart(2, "0")}`;
}

/** Die Monatsnummer 1 bis 12 eines Schlüssels. Beispiel: „2026-12“ → 12. */
export function monatsnummer(monat: Monatsschluessel): number {
  return Number(monat.slice(monat.indexOf("-") + 1));
}

/** FNV-1a: Grundzahl und Faktor (32 Bit, bekannte Konstanten). */
const FNV_GRUND = 0x811c9dc5;
const FNV_FAKTOR = 0x01000193;

/** Eine Saat aus einem Text (FNV-1a), für wiederholbaren Zufall. Beispiel: „2026-12“ → feste Zahl. */
export function saatAus(text: string): number {
  let wert = FNV_GRUND;
  for (let i = 0; i < text.length; i += 1) {
    wert = Math.imul(wert ^ text.charCodeAt(i), FNV_FAKTOR) >>> 0;
  }
  return wert;
}

/** Ein Bot mit seiner Zahl in der Zeitklasse. */
interface Bewerber {
  readonly kennung: string;
  readonly zahl: number;
}

/** Alle Bots der Stufen (ohne Spaß-Bots) mit gemessener Zahl in der Zeitklasse. */
function bewerber(quelle: Rivalenquelle, tempo: Wertungstempo): Bewerber[] {
  return quelle.stufen.flat().flatMap((g) => {
    const zahl = quelle.staerke(g.kennung, tempo);
    return zahl === null ? [] : [{ kennung: g.kennung, zahl }];
  });
}

/** Je Zielabstand einer der nächstliegenden freien Bots, gewählt mit dem Zufall des Monats. */
function waehleJeZiel(alle: readonly Bewerber[], wertung: number, zufall: Zufall): Bewerber[] {
  const gewaehlt: Bewerber[] = [];
  for (const abstand of ZIELABSTAENDE) {
    const ziel = wertung + abstand;
    const frei = alle
      .filter((b) => !gewaehlt.includes(b))
      .sort((a, b) => Math.abs(a.zahl - ziel) - Math.abs(b.zahl - ziel) || a.kennung.localeCompare(b.kennung));
    const kandidaten = frei.slice(0, KANDIDATEN_JE_ZIEL);
    const wahl = kandidaten[zahlBis(kandidaten.length, zufall)];
    if (wahl) gewaehlt.push(wahl);
  }
  return gewaehlt;
}

/**
 * Lost die fünf Bots eines Turniers aus (rein, wiederholbar).
 *
 * Warum: Die Bots legt der Monat fest, damit Neuladen oder ein zweites Gerät dasselbe Feld zeigt;
 * die Wertung bei der Anmeldung setzt die Mitte. Eingaben: Monat, Wertung, Zeitklasse, Quelle der
 * Bots. Ausgabe: Kennungen und Zahlen in der Reihenfolge der Startnummern 1 bis 5, oder null,
 * wenn es weniger als fünf Bots mit Zahl gibt.
 * Beispiel: „2026-12“, Wertung 1200, Schnellschach → fünf Bots um 1050, 1125, 1200, 1275, 1350.
 */
export function losBots(
  monat: Monatsschluessel,
  wertung: number,
  tempo: Wertungstempo,
  quelle: Rivalenquelle = botsDerApp(),
): { readonly bots: string[]; readonly staerken: number[] } | null {
  const zufall = festerZufall(saatAus(`${monat}:${tempo}:${Math.round(wertung)}`));
  const gewaehlt = waehleJeZiel(bewerber(quelle, tempo), wertung, zufall);
  if (gewaehlt.length < TURNIERBOTS) return null;
  const reihe = mische(gewaehlt, zufall);
  return { bots: reihe.map((b) => b.kennung), staerken: reihe.map((b) => Math.round(b.zahl)) };
}

/**
 * Ein neues Turnier (rein). Beispiel: neuesTurnier(jetzt, "rapid", 1200) → Turnier „2026-12“
 * mit fünf Bots, ohne Partien. Sonderfall: keine fünf Bots → null.
 */
export function neuesTurnier(
  jetzt: Date,
  tempo: Wertungstempo,
  wertung: number,
  quelle: Rivalenquelle = botsDerApp(),
): Monatsturnier | null {
  const monat = monatsschluessel(jetzt);
  const los = losBots(monat, wertung, tempo, quelle);
  if (!los) return null;
  return {
    monat,
    tempo,
    wertung: Math.round(wertung),
    ...los,
    partien: [],
    laeuft: null,
    angemeldet: jetzt.toISOString(),
  };
}

/** Die Startnummer eines Teilnehmers (Bot oder LESER); 0, wenn er nicht mitspielt. */
export function startnummer(turnier: Monatsturnier, teilnehmer: string): number {
  if (teilnehmer === LESER) return LESER_STARTNUMMER;
  return turnier.bots.indexOf(teilnehmer) + 1;
}

/** Der Teilnehmer zu einer Startnummer. Beispiel: 6 → LESER, 1 → erster Bot. */
export function teilnehmerZu(turnier: Monatsturnier, nummer: number): string {
  return nummer === LESER_STARTNUMMER ? LESER : (turnier.bots[nummer - 1] ?? "");
}

/**
 * Die Farbe des Lesers gegen einen Bot nach der Berger-Tafel. Beispiel: gegen Startnummer 1
 * (Runde 1: 1–6) → Schwarz; gegen Startnummer 4 (Runde 2: 6–4) → Weiß.
 */
export function farbeGegen(turnier: Monatsturnier, bot: string): "white" | "black" {
  const nummer = startnummer(turnier, bot);
  const paar = BERGER_SECHS.flat().find(
    ([w, s]) => (w === LESER_STARTNUMMER && s === nummer) || (s === LESER_STARTNUMMER && w === nummer),
  );
  return paar?.[0] === LESER_STARTNUMMER ? "white" : "black";
}

/**
 * Das ausgerechnete Ergebnis einer Partie zwischen zwei Bots aus Sicht von Weiß (rein).
 *
 * Warum: Die Bots spielen nicht wirklich gegeneinander (zu teuer auf dem Handy); das Ergebnis folgt
 * der Elo-Erwartung mit Remis, wiederholbar aus Monat und Paarung. Der Remisanteil ist bei gleicher
 * Stärke REMIS_BEI_GLEICHSTAND und sinkt, je klarer der Favorit ist.
 * Beispiel: „2026-12“, 1200 gegen 1200 → Sieg, Remis oder Niederlage je etwa ein Drittel; jeder
 * Aufruf mit denselben Eingaben gibt dasselbe.
 */
export function botergebnis(
  monat: Monatsschluessel,
  weiss: { readonly kennung: string; readonly zahl: number },
  schwarz: { readonly kennung: string; readonly zahl: number },
): Punktwert {
  const e = erwartung(weiss.zahl, schwarz.zahl);
  const remis = REMIS_BEI_GLEICHSTAND * (1 - Math.abs(2 * e - 1));
  const sieg = e - remis / 2;
  const wurf = festerZufall(saatAus(`${monat}:${weiss.kennung}:${schwarz.kennung}`))();
  if (wurf < sieg) return 1;
  return wurf < sieg + remis ? 0.5 : 0;
}

/** Ist das Turnier abgeschlossen? Der Monat ist vorbei oder alle fünf eigenen Partien sind gespielt. */
export function istAbgeschlossen(turnier: Monatsturnier, jetzt: Date): boolean {
  return turnier.monat !== monatsschluessel(jetzt) || turnier.partien.length >= TURNIERBOTS;
}

/** Die Bots ohne gespielte eigene Partie, in der Reihenfolge der Runden der Berger-Tafel. */
export function offeneGegner(turnier: Monatsturnier): string[] {
  const gespielt = new Set(turnier.partien.map((p) => p.bot));
  return BERGER_SECHS.flatMap((runde) =>
    runde.flatMap(([w, s]) => {
      if (w !== LESER_STARTNUMMER && s !== LESER_STARTNUMMER) return [];
      const bot = teilnehmerZu(turnier, w === LESER_STARTNUMMER ? s : w);
      return gespielt.has(bot) ? [] : [bot];
    }),
  );
}
