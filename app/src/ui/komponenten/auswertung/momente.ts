/**
 * Momente der Partie für die Zeitleiste der Auswertung (Entwurf F2, Wahl des Autors 31.10.2026).
 *
 * Rolle im Gesamtbild: Statt eigener Listen („Erste klare Abweichung“, „Fehler und Patzer“,
 * „Absichtliche Fehler der Engine“) stehen die wichtigen Züge als markierte Momente in einer
 * Zeitleiste (Zeitleiste.tsx). Diese Datei rechnet nur, welche Momente es gibt; Texte und Bretter
 * stehen in momentdarstellung.ts. Wunsch des Autors: weitere Momente sollen dazukommen, ohne
 * umzubauen. Deshalb sammelt jede Momentart ihre Momente selbst; eine neue Art ist ein Eintrag in
 * MOMENTQUELLEN und einer in MOMENTDARSTELLUNG.
 * Seit 8.12.2026 die Karte „Entschieden“: der Zug, nach dem nichts mehr in die Spielstärke zählt.
 * Regeln: Die erste klare Abweichung ist der erste Zug des Lesers mit „?“ oder „??“
 * (spiel/auswertung.ts, ersteAbweichung; Konzept 8.3); Fehler sind die Klassen „Fehler“,
 * „Verpasst“ und „Patzer“ (wie bisher in der Liste „Fehler und Patzer“, R55).
 * Abhängigkeiten: spiel/auswertung.ts, spiel/partie.ts (nur Typen und Stellungen), spiel/phasen.ts,
 * spiel/besprechbar.ts.
 */
import type { Color } from "chessops/types";
import {
  enginefehler,
  ersteAbweichung,
  type Zugklasse,
  type Zugurteil,
} from "../../../spiel/auswertung";
import { besprechbarePartie } from "../../../spiel/besprechbar";
import { entscheidungszug } from "../../../spiel/entscheidung";
import { stellungen, type Partie } from "../../../spiel/partie";
import { phasenwechsel, type Phase } from "../../../spiel/phasen";
import { gewinnwahrscheinlichkeit } from "../../../spiel/zuggenauigkeit";

/** Die Arten der Momente; die Reihenfolge entscheidet bei gleichem Zug, was zuerst steht. */
export type Momentart =
  | "mittelspiel"
  | "endspiel"
  | "theorie"
  | "abweichung"
  | "fehler"
  | "engine"
  | "entschieden"
  | "ende";

/** Ein Moment: ein Zug der Partie, der in der Zeitleiste eine eigene Karte bekommt. */
export interface Moment {
  readonly art: Momentart;
  /** Index des Halbzuges in der Partie (0 = erster Zug). */
  readonly index: number;
  /** Klasse des Zuges für die Marke (Fehler, Abweichung), sonst null. */
  readonly klasse: Zugklasse | null;
  /** Eine Zahl zum Moment, etwa die Zahl der Theoriezüge; sonst 0. */
  readonly zahl: number;
}

/** Was die Quellen brauchen: Partie, Urteile beider Seiten, gewählte Seite. */
export interface Momentkontext {
  readonly partie: Partie;
  readonly urteile: readonly Zugurteil[];
  readonly seite: Color;
  /**
   * Phase je Stellung (spiel/phasen.ts) für die Karten „Mittelspiel“ und „Endspiel“ (Q15-1);
   * fehlt sie, gibt es diese Karten nicht.
   */
  readonly phasen?: readonly Phase[];
  /**
   * Bewertung je Stellung aus Sicht von Weiß für die Karte „Entschieden“ (8.12.2026); fehlt sie,
   * gibt es diese Karte nicht.
   */
  readonly werte?: readonly number[];
}

/** Eine Momentart mit ihrer Rechnung. */
export interface Momentquelle {
  readonly art: Momentart;
  readonly sammle: (k: Momentkontext) => readonly Moment[];
}

/** Klassen, die als Fehler-Moment erscheinen (wie die frühere Liste „Fehler und Patzer“). */
export const FEHLERKLASSEN: ReadonlySet<Zugklasse> = new Set<Zugklasse>([
  "fehler",
  "verpasst",
  "patzer",
]);

/** Die Seite, die den Halbzug an dieser Stelle gemacht hat. */
export function seiteAn(partie: Partie, index: number): Color {
  return stellungen(partie)[index]?.split(" ")[1] === "b" ? "black" : "white";
}

/** Spielt die gewählte Seite in dieser Partie der Leser? Gegen die Engine nur seine Farbe. */
function istLeserseite(k: Momentkontext): boolean {
  return k.partie.einstellung.gegner !== "engine" || k.seite === k.partie.einstellung.eigeneFarbe;
}

/** Die Urteile der gewählten Seite. */
function urteileDerSeite(k: Momentkontext): readonly Zugurteil[] {
  return k.urteile.filter((u) => seiteAn(k.partie, u.index) === k.seite);
}

/** Die erste klare Abweichung, nur für die Seite des Lesers (spiel/auswertung.ts). */
function abweichung(k: Momentkontext): Zugurteil | null {
  return istLeserseite(k) ? ersteAbweichung(k.partie, urteileDerSeite(k)) : null;
}

/**
 * Ende der Theorie: der letzte Theoriezug der Partie, mit der Zahl der Theoriezüge der Seite.
 * Beispiel: Italienisch, vier Theoriezüge je Seite → Moment bei 4... Lc5, Zahl 4.
 */
function theorie(k: Momentkontext): readonly Moment[] {
  const buch = k.urteile.filter((u) => u.klasse === "buch");
  const letzter = buch[buch.length - 1];
  if (!letzter) return [];
  const eigene = buch.filter((u) => seiteAn(k.partie, u.index) === k.seite).length;
  return [{ art: "theorie", index: letzter.index, klasse: "buch", zahl: eigene }];
}

/** Fehler, verpasste Gewinne und Patzer der Seite; die erste Abweichung steht schon als eigene. */
function fehler(k: Momentkontext): readonly Moment[] {
  const erste = abweichung(k)?.index ?? null;
  return urteileDerSeite(k)
    .filter((u) => FEHLERKLASSEN.has(u.klasse) && u.index !== erste)
    .map((u) => ({ art: "fehler", index: u.index, klasse: u.klasse, zahl: 0 }));
}

/**
 * Die absichtlichen Fehler der Engine (Protokoll der Partie), gleich welche Seite gewählt ist,
 * aber nur, wenn die Auswertung den Zug als Fehler, Patzer oder verpassten Gewinn einstuft
 * (Wunsch des Autors, 6.11.2026: keine absichtlichen Kleinigkeiten, nur wirkliche Fehler).
 */
function engine(k: Momentkontext): readonly Moment[] {
  const klasseAn = new Map(k.urteile.map((u) => [u.index, u.klasse]));
  const wirklich = (index: number) => {
    const klasse = klasseAn.get(index);
    return klasse !== undefined && FEHLERKLASSEN.has(klasse);
  };
  return enginefehler(k.partie)
    .filter((f) => wirklich(f.index))
    .map((f) => ({
      art: "engine",
      index: f.index,
      klasse: null,
      zahl: 0,
    }));
}

/**
 * Der Zug, mit dem die Partie entschieden war (spiel/entscheidung.ts): Danach zählt nichts mehr
 * für Spielstärke und Urteilswort (Wunsch des Autors, 8.12.2026). Gilt für beide Seiten, gleich
 * welche gewählt ist. Beispiel: Schwarz verliert mit 14... Dxb2?? die Dame und steht danach bis
 * zum Schluss unter 10 % → Moment bei 14... Dxb2.
 */
function entschieden(k: Momentkontext): readonly Moment[] {
  if (!k.werte) return [];
  const index = entscheidungszug(k.werte.map(gewinnwahrscheinlichkeit));
  return index === null ? [] : [{ art: "entschieden", index, klasse: null, zahl: 0 }];
}

/** Der letzte Zug der Partie, wenn sie beendet ist. */
function ende(k: Momentkontext): readonly Moment[] {
  const letzter = k.partie.zuege.length - 1;
  if (!k.partie.ende || letzter < 0) return [];
  return [{ art: "ende", index: letzter, klasse: null, zahl: 0 }];
}

/**
 * Beginn einer Phase (Q15-1): der erste Zug, der in ihr gespielt wird; die Karte zeigt die
 * Stellung davor (spiel/phasenkarte.ts). Variantenpartien (Schach960, spiel/besprechbar.ts)
 * bekommen keine Karte, ebenso eine Phase, die erst mit der Schlussstellung beginnt.
 * Beispiel: Endspiel ab Stellung 50 → Moment beim Halbzug 50 (der erste Zug im Endspiel).
 */
function phasenbeginn(phase: "mittelspiel" | "endspiel") {
  return (k: Momentkontext): readonly Moment[] => {
    if (!k.phasen || !besprechbarePartie(k.partie.einstellung)) return [];
    const stelle = phasenwechsel(k.phasen)[phase];
    if (stelle === null || stelle >= k.partie.zuege.length) return [];
    return [{ art: phase, index: stelle, klasse: null, zahl: 0 }];
  };
}

/**
 * Alle Momentarten. Eine neue Art: hier eintragen (mit Rechnung) und in MOMENTDARSTELLUNG
 * (momentdarstellung.ts) mit Titel, Text und Brett.
 */
export const MOMENTQUELLEN: readonly Momentquelle[] = [
  // Die Phasenkarten zuerst: Sie eröffnen den Abschnitt ihrer Phase.
  { art: "mittelspiel", sammle: phasenbeginn("mittelspiel") },
  { art: "endspiel", sammle: phasenbeginn("endspiel") },
  { art: "theorie", sammle: theorie },
  {
    art: "abweichung",
    sammle: (k) => {
      const u = abweichung(k);
      return u ? [{ art: "abweichung", index: u.index, klasse: u.klasse, zahl: 0 }] : [];
    },
  },
  { art: "fehler", sammle: fehler },
  { art: "engine", sammle: engine },
  { art: "entschieden", sammle: entschieden },
  { art: "ende", sammle: ende },
];

/**
 * Die Momente der Partie für die gewählte Seite, nach Zügen geordnet; bei gleichem Zug in der
 * Reihenfolge von MOMENTQUELLEN.
 * Beispiel: 1. f3 e5 2. g4?? Dh4# (Leser Weiß) → Abweichung bei 2. g4??, Ende bei 2... Dh4#.
 * Sonderfall: Gibt es keine Abweichung, meldet `gutGespielt` das (Karte „Gut gespielt!“).
 */
export function momente(k: Momentkontext): readonly Moment[] {
  const rang = (art: Momentart) => MOMENTQUELLEN.findIndex((q) => q.art === art);
  return MOMENTQUELLEN.flatMap((q) => q.sammle(k)).sort(
    (a, b) => a.index - b.index || rang(a.art) - rang(b.art),
  );
}

/** Hat die Seite des Lesers ohne klare Abweichung gespielt? Nur dann steht „Gut gespielt!“. */
export function gutGespielt(k: Momentkontext): boolean {
  return istLeserseite(k) && k.urteile.length > 0 && abweichung(k) === null;
}
