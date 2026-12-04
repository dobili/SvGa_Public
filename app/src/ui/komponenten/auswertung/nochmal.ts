/**
 * „Nochmal versuchen“ an den Schlüsselzügen der Auswertung (Empfehlung Q5-1a, vom Autor zum Bauen
 * freigegeben; Vorbild „Retry“ bei chess.com): die Regeln ohne Oberfläche und ohne Engine.
 *
 * Rolle im Gesamtbild: Auf einer Fehler-, Patzer- oder Verpasst-Karte der Zeitleiste
 * (Zeitleiste.tsx) öffnet ein Knopf ein Brett mit der Stellung vor dem Fehler
 * (Nochmalversuch.tsx); der Leser zieht selbst. Diese Datei sagt, wo es den Knopf gibt, wann ein
 * Zug als gefunden gilt, welcher Hinweis nach dem ersten Fehlversuch kommt und welche Pfeile das
 * Brett zeigt. Die gespielte Partie bleibt unverändert: Nichts hier schreibt in den Speicher.
 * Regel: Kapitel 12, Denkroutine („erst selbst denken und dann vergleichen“); der Hinweis kommt
 * aus der Finde-Kategorie des besseren Zuges (spiel/buchbezug.ts, F1 bis F10), ohne den Zug zu
 * verraten, sonst aus Schritt 2 der Denkroutine (Kandidaten: Schachs, Schläge, Drohungen).
 * Abhängigkeiten: spiel/besprechbar.ts, spiel/zuege.ts, spiel/partie.ts, spiel/buchbezug.ts,
 * training/rateurteil.ts (Schwelle „gleichwertig“), momente.ts, schach/weiterspielen.ts.
 */
import type { Markierung } from "../../../analyse/werkzeug";
import type { Textschluessel } from "../../../i18n/sprache";
import { zugFelder } from "../../../schach/weiterspielen";
import { besprechbarePartie } from "../../../spiel/besprechbar";
import { BUCHBEZUG, type Findekennung } from "../../../spiel/buchbezug";
import { stellungen } from "../../../spiel/partie";
import { sanZuUci, uciZuSan } from "../../../spiel/zuege";
import type { Partieeintrag } from "../../../speicher/partieeintrag";
import type { Rateurteil } from "../../../training/rateurteil";
import { FEHLERKLASSEN, type Moment, type Momentart } from "./momente";

/** Nach so vielen Fehlversuchen zeigt das Brett die Lösung (erst Hinweis, dann Lösung). */
export const FEHLVERSUCHE_BIS_LOESUNG = 2;

/** Momentarten mit eigenem Zug des Lesers: Fehler, Patzer, Verpasst und die erste Abweichung. */
const MIT_VERSUCH: ReadonlySet<Momentart> = new Set<Momentart>(["fehler", "abweichung"]);

/** Was ein Versuch braucht: die Stellung vor dem Fehler, den besten und den gespielten Zug. */
export interface Nochmalaufgabe {
  /** Index des Halbzuges mit dem Fehler. */
  readonly index: number;
  /** Stellung vor dem Fehler. */
  readonly fen: string;
  /** Bester Zug der Auswertung in UCI und Kurznotation (englisch, wie in den Daten). */
  readonly bester: string;
  readonly besterSan: string;
  /** Der Fehlerzug der Partie in Kurznotation (englisch). */
  readonly gespielt: string;
}

/**
 * Die Aufgabe zu einem Moment, oder null, wenn es dort keinen Knopf gibt.
 *
 * Warum: Nur eigene Fehler lohnen den zweiten Versuch; Züge der Engine nicht, und Partien mit
 * eigenen Regeln (Schach960, Abenteuervarianten) bespricht die App nicht (spiel/besprechbar.ts).
 * Eingaben: Eintrag der Partie mit den Werten der Auswertung, Moment der Zeitleiste.
 * Beispiel: Opernpartie gegen Derya, 12. O-O-O?? (bester Zug b5d7) → Stellung vor 12. O-O-O,
 * bester Zug „Bxd7+“, gespielt „O-O-O“.
 * Sonderfälle: Ist der beste Zug der gespielte (der Wert fiel trotzdem), fehlt er oder ist er
 * nicht lesbar, gibt es keinen Versuch.
 */
export function nochmalaufgabe(eintrag: Partieeintrag, moment: Moment): Nochmalaufgabe | null {
  const partie = eintrag.partie;
  if (!besprechbarePartie(partie.einstellung) || !MIT_VERSUCH.has(moment.art)) return null;
  if (!moment.klasse || !FEHLERKLASSEN.has(moment.klasse)) return null;
  const zug = partie.zuege[moment.index];
  const fen = stellungen(partie)[moment.index];
  const bester = eintrag.beste[moment.index] ?? "";
  if (!zug || zug.von !== "leser" || !fen || !bester) return null;
  const besterSan = uciZuSan(fen, bester);
  if (!besterSan || sanZuUci(fen, zug.san) === bester) return null;
  return { index: moment.index, fen, bester, besterSan, gespielt: zug.san };
}

/** Urteil über einen Zug: gefunden, falsch, oder „pruefen“ (die Engine muss rechnen). */
export type Versuchsurteil = "gefunden" | "falsch" | "pruefen";

/**
 * Urteil ohne Engine: der beste Zug ist gefunden, der Fehlerzug der Partie falsch; sonst rechnet
 * die Engine. Beispiel: 12. O-O-O?? → „Bxd7+“ gefunden, „O-O-O“ falsch, „Qb4“ prüfen.
 */
export function soforturteil(aufgabe: Nochmalaufgabe, eigen: string): Versuchsurteil {
  const uci = sanZuUci(aufgabe.fen, eigen);
  if (uci === aufgabe.bester) return "gefunden";
  if (eigen === aufgabe.gespielt) return "falsch";
  return "pruefen";
}

/**
 * Urteil aus dem Vergleich der Engine (eigener gegen besten Zug, training/rateurteil.ts): höchstens
 * so viel schwächer wie „gleichwertig“ erlaubt (0,3 Bauern, GLEICHWERTIG_BIS) zählt als gefunden,
 * wie bei „Zug erraten“ und den Studien. Ohne Urteil (Zug nicht lesbar) null.
 */
export function urteilAusVergleich(urteil: Rateurteil | null): "gefunden" | "falsch" | null {
  if (!urteil) return null;
  return urteil.art === "schwaecher" ? "falsch" : "gefunden";
}

/** Stand eines Versuchs. */
export interface Nochmalstand {
  readonly art: "offen" | "rechnet" | "gefunden" | "loesung";
  readonly fehlversuche: number;
  /** Der letzte eigene Zug (Kurznotation, englisch), null vor dem ersten. */
  readonly letzter: string | null;
  /** Ließ sich der letzte Zug nicht prüfen (Engine)? Dann darf man ihn noch einmal ziehen. */
  readonly unpruefbar: boolean;
}

export const ANFANG: Nochmalstand = {
  art: "offen",
  fehlversuche: 0,
  letzter: null,
  unpruefbar: false,
};

/**
 * Der Stand nach dem Urteil über einen Zug: gefunden, sonst ein Fehlversuch mehr; ab dem zweiten
 * die Lösung. Beispiel: Fehlversuch 1 → „offen“ mit Hinweis; Fehlversuch 2 → „loesung“.
 */
export function nachUrteil(
  stand: Nochmalstand,
  eigen: string,
  urteil: "gefunden" | "falsch" | null,
): Nochmalstand {
  if (urteil === null) return { ...stand, art: "offen", letzter: eigen, unpruefbar: true };
  if (urteil === "gefunden")
    return { ...stand, art: "gefunden", letzter: eigen, unpruefbar: false };
  const fehlversuche = stand.fehlversuche + 1;
  const art = fehlversuche >= FEHLVERSUCHE_BIS_LOESUNG ? "loesung" : "offen";
  return { art, fehlversuche, letzter: eigen, unpruefbar: false };
}

/** Ein Pfeil zu einem Zug in Kurznotation, leer, wenn er nicht lesbar ist. */
function pfeil(fen: string, san: string, farbe: "gold" | "rot"): Markierung[] {
  const felder = zugFelder(fen, san);
  return felder ? [{ typ: "pfeil", farbe, ...felder }] : [];
}

/**
 * Pfeile in der Stellung vor dem Fehler: rot der letzte falsche Zug, gold der gefundene Zug oder
 * nach dem zweiten Fehlversuch die Lösung (Farben wie im Buch, Konzept 10.3).
 */
export function nochmalpfeile(aufgabe: Nochmalaufgabe, stand: Nochmalstand): Markierung[] {
  const letzter = stand.letzter;
  if (!letzter || stand.art === "rechnet") return [];
  if (stand.art === "gefunden") return pfeil(aufgabe.fen, letzter, "gold");
  const rot = stand.unpruefbar ? [] : pfeil(aufgabe.fen, letzter, "rot");
  return stand.art === "loesung" ? [...rot, ...pfeil(aufgabe.fen, aufgabe.besterSan, "gold")] : rot;
}

/** Ein Hinweis aus der Denkroutine: Satz und Fundstelle. */
export interface Nochmalhinweis {
  readonly text: Textschluessel;
  readonly quelle: Textschluessel;
}

/**
 * Der Hinweis nach dem ersten Fehlversuch, passend zur Finde-Kategorie des besseren Zuges.
 * Warum: Der Hinweis soll die Frage des Buches stellen, die zum Zug führt, ohne ihn zu nennen.
 * Beispiel: F4 → „Zähle Angreifer und Verteidiger …“ (Kapitel 1, Angreifer und Verteidiger
 * zählen); ohne Kategorie → Denkroutine Schritt 2 (Kapitel 12, Denkroutine).
 */
export function nochmalhinweis(kennung: Findekennung | null): Nochmalhinweis {
  if (!kennung) return { text: "nochmal.hinweis.allgemein", quelle: "nochmal.hinweis.quelle" };
  return { text: `nochmal.hinweis.${kennung}`, quelle: BUCHBEZUG[kennung].quelle };
}
