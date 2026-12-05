/**
 * Die erste Stelle einer Partie, an der der Leser selbst die Eröffnung des Buches verließ.
 *
 * Rolle im Gesamtbild: Funktion B „Eröffnungsabweichungen aus eigenen Partien in die
 * Wiederholung“ (vom Autor freigegeben, 5.12.2026). Die Auswertung zeigt die Stelle („Hier
 * verlässt du das Buch: 6. Lc4 statt 6. Le2, Kapitel 2, Abb. 2.31“,
 * ui/komponenten/auswertung/Buchabweichung.tsx), und die Stelle wird zur Wiederholungskarte im
 * Repertoire-Trainer (training/eigeneabweichungen.ts). Hier steht nur das Finden, rein und ohne
 * Engine: Was Buch ist, sagt der Eröffnungsindex der Kapitel 2 und 3.
 * Regeln (Entscheidungen zu B):
 * - Nur die erste Abweichung des Lesers je Partie, und nur, wenn die Stellung davor im Buch stand.
 * - Verlässt zuerst die Gegenseite das Buch, gibt es keine Abweichung (das übt der
 *   Abweichungstrainer, training/abweichungstrainer.ts).
 * - Gleichwertige Buchzüge sind keine Abweichung: ein anderer Buchzug der Stellung oder ein Zug,
 *   der per Zugumstellung in eine Buchstellung führt (Regel: Kapitel 2, Abschnitt 2.12
 *   „Zugumstellungen“). Ein Zug, den das Buch mit „?“ markiert, ist eine Abweichung.
 * - Endet die Buchvariante, bevor der Leser abweicht, gibt es nichts zu üben.
 * - Partien mit eigenen Regeln (Varianten) und Partien des Schach-Abenteuers zählen nicht.
 * Abhängigkeiten: schach/eroeffnungsindex.ts, spiel/partie.ts, spiel/zuege.ts, erzeugte Typen.
 * Buchbezug: Kapitel 2, „Deine Entscheidung: Welche Eröffnungen spielst du?“ und Steckbriefe.
 */
import type { Abbildung } from "../daten/generiert/kapitel";
import {
  buchzuegeAb,
  buchzugschluessel,
  stellungsschluessel,
  type Eroeffnungseintrag,
  type Eroeffnungsindex,
} from "../schach/eroeffnungsindex";
import { stellungen, varianteDer, zugDesLesers, type Partie } from "./partie";
import { fenNach } from "./zuege";

/** So viele Felder der FEN bilden die Kennung der Stellung: alles ohne die beiden Zugzähler. */
const KENNUNGSFELDER = 4;
/** Die Felder der FEN mit Zugrecht und Zugnummer. */
const FELD_ZUGRECHT = 1;
const FELD_ZUGNUMMER = 5;

/** Was die Suche braucht: den Eröffnungsindex und die Abbildungen der Kapitel 2 und 3. */
export interface Abweichungsquellen {
  readonly index: Eroeffnungsindex;
  readonly abbildungen: readonly Abbildung[];
}

/** Die erste Abweichung des Lesers in einer Partie. */
export interface Eroeffnungsabweichung {
  /** Index des Halbzuges in der Partie. */
  readonly halbzug: number;
  /** Stellung vor dem Zug (vollständige FEN, für Brett und Zugnummer). */
  readonly fen: string;
  /** Stabile Kennung der Stellung: FEN ohne Zugzähler (eine Karte je Stellung). */
  readonly kennung: string;
  /** Der gespielte Zug (englische Kurznotation). */
  readonly gespielt: string;
  /** Die Buchzüge der Stellung ohne „?“, der passendste zuerst (englische Kurznotation). */
  readonly buchzuege: readonly string[];
  /** Name der Eröffnung des ersten Buchzuges, sonst null. */
  readonly eroeffnung: string | null;
  readonly kapitel: number | null;
  /** Abbildung zur Stelle („2.31“), sonst null. */
  readonly abbildung: string | null;
}

/** Zug ohne Schach- und Mattzeichen, damit „Bb5+“ und „Bb5“ gleich zählen. */
export function ohneZeichen(san: string): string {
  return san.replace(/[+#]$/, "");
}

/**
 * Kennung einer Stellung: FEN ohne Halbzug- und Zugzähler.
 * Beispiel: „r1bqkbnr/… w KQkq - 2 3“ → „r1bqkbnr/… w KQkq -“; dieselbe Stellung aus zwei
 * Partien (auch nach Zugumstellung) ergibt dieselbe Kennung.
 */
export function stellungskennung(fen: string): string {
  return fen.trim().split(/\s+/).slice(0, KENNUNGSFELDER).join(" ");
}

/**
 * Der Zug mit Zugnummer aus der Stellung davor, im Buchformat.
 * Beispiel: Stellung mit „w … 6“, „Le2“ → „6. Le2“; mit „b … 6“, „Le7“ → „6... Le7“.
 */
export function zugMitNummer(fen: string, zug: string): string {
  const felder = fen.trim().split(/\s+/);
  const nummer = felder[FELD_ZUGNUMMER] ?? "1";
  return felder[FELD_ZUGRECHT] === "b" ? `${nummer}... ${zug}` : `${nummer}. ${zug}`;
}

/** Steht die Stellung im Buch (als Stellung einer Variante oder mit Buchzügen ab hier)? */
function imBuch(index: Eroeffnungsindex, fen: string): boolean {
  return index.stellungen.has(stellungsschluessel(fen)) || buchzuegeAb(index, fen).length > 0;
}

/** Ist der Zug im Buch mit „?“ markiert (mit oder ohne Schachzeichen geschrieben)? */
function fragwuerdig(index: Eroeffnungsindex, fen: string, san: string): boolean {
  const vorher = stellungsschluessel(fen);
  const kern = ohneZeichen(san);
  return [kern, `${kern}+`, `${kern}#`].some(
    (s) => index.buchzuege.get(buchzugschluessel(vorher, s))?.includes("?") ?? false,
  );
}

/**
 * Bleibt der Zug im Buch? Ja bei einem Buchzug ohne „?“ und bei einer Zugumstellung in eine
 * Buchstellung (Regel: Kapitel 2, Abschnitt 2.12 „Zugumstellungen“).
 */
function bleibtImBuch(index: Eroeffnungsindex, vorher: string, san: string, nachher?: string) {
  if (buchzuegeAb(index, vorher).some((b) => ohneZeichen(b) === ohneZeichen(san))) return true;
  if (fragwuerdig(index, vorher, san) || nachher === undefined) return false;
  return index.stellungen.has(stellungsschluessel(nachher));
}

/** Die Einträge des Index zur Stellung nach einem Zug (leer, wenn der Zug nicht geht). */
function eintraegeNach(index: Eroeffnungsindex, fen: string, san: string) {
  const danach = fenNach(fen, san);
  return danach ? (index.stellungen.get(stellungsschluessel(danach)) ?? []) : [];
}

/**
 * Die Buchzüge, der passendste zuerst: zuerst die, die auf einer Hauptvariante liegen.
 * Beispiel: nach 1. e4 e5 2. Sf3 Sc6 → 3. Lb5 (Spanisch, Hauptvariante) vor den übrigen.
 */
function geordneteBuchzuege(index: Eroeffnungsindex, fen: string): string[] {
  const zuege = buchzuegeAb(index, fen);
  const haupt = (san: string) => eintraegeNach(index, fen, san).some((e) => e.hauptvariante);
  return [...zuege.filter(haupt), ...zuege.filter((z) => !haupt(z))];
}

/** Kapitel aus der Abschnittsnummer („2.5“ → 2), sonst null. */
function kapitelAus(abschnitt: string): number | null {
  const kapitel = Number.parseInt(abschnitt, 10);
  return Number.isInteger(kapitel) ? kapitel : null;
}

/**
 * Die Abbildung zur Stelle: die späteste Stellung der Partie bis zur Abweichung, die eine
 * Abbildung desselben Abschnitts zeigt; sonst die erste Abbildung des Abschnitts (Steckbrief).
 * Beispiel: Schottisch, Abweichung nach 2... Sc6 → Abb. 2.31 (dieselbe Stellung im Abschnitt
 * „Schottische Partie“), nicht Abb. 2.1 aus dem Abschnitt der Spanischen Partie.
 */
function abbildungZu(
  abbildungen: readonly Abbildung[],
  fens: readonly string[],
  eintrag: Eroeffnungseintrag,
): string | null {
  const imAbschnitt = abbildungen.filter((a) => a.abschnitt?.nummer === eintrag.abschnitt);
  for (const fen of [...fens].reverse()) {
    const schluessel = stellungsschluessel(fen);
    const treffer = imAbschnitt.find((a) => stellungsschluessel(a.fen) === schluessel);
    if (treffer) return treffer.id;
  }
  return eintrag.abbildung;
}

/** Baut die Abweichung an Halbzug `halbzug` (Buchzüge, Eröffnung, Fundstelle). */
function abweichungAn(
  quellen: Abweichungsquellen,
  fens: readonly string[],
  halbzug: number,
  gespielt: string,
): Eroeffnungsabweichung | null {
  const fen = fens[halbzug] ?? "";
  const buchzuege = geordneteBuchzuege(quellen.index, fen);
  const erster = buchzuege[0];
  if (erster === undefined) return null;
  const eintrag = eintraegeNach(quellen.index, fen, erster)[0] ?? null;
  return {
    halbzug,
    fen,
    kennung: stellungskennung(fen),
    gespielt,
    buchzuege,
    eroeffnung: eintrag?.name ?? null,
    kapitel: eintrag ? kapitelAus(eintrag.abschnitt) : null,
    abbildung: eintrag
      ? abbildungZu(quellen.abbildungen, fens.slice(0, halbzug + 1), eintrag)
      : null,
  };
}

/**
 * Die erste Abweichung des Lesers von der Eröffnung des Buches, oder null.
 *
 * Warum: Das Repertoire festigt sich dort, wo es in echten Partien wackelt (Funktion B).
 * Eingaben: Partie, Quellen (Eröffnungsindex der Kapitel 2 und 3, ihre Abbildungen).
 * Ausgabe: Halbzug, Stellung davor, gespielter Zug, Buchzüge, Eröffnung und Fundstelle.
 * Beispiel: 1. e4 e5 2. Sf3 Sc6 3. d4 exd4 4. Sxd4 Sf6 5. Lc4 (Leser Weiß) → Halbzug 8,
 * „5. Lc4 statt 5. Sc3“, Schottische Partie, Kapitel 2.
 * Sonderfälle: Weicht die Gegenseite zuerst ab, null; ein anderer Buchzug oder eine
 * Zugumstellung ins Buch zählt nicht; endet die Buchvariante vorher, null; Partien mit eigenen
 * Regeln oder aus dem Schach-Abenteuer: null.
 */
export function findeEigeneAbweichung(
  partie: Partie,
  quellen: Abweichungsquellen,
): Eroeffnungsabweichung | null {
  if (varianteDer(partie) !== undefined || partie.einstellung.abenteuer) return null;
  const fens = stellungen(partie);
  for (const [halbzug, zug] of partie.zuege.entries()) {
    const vorher = fens[halbzug];
    if (vorher === undefined || !imBuch(quellen.index, vorher)) return null;
    if (bleibtImBuch(quellen.index, vorher, zug.san, fens[halbzug + 1])) continue;
    // Der erste Zug aus dem Buch heraus: Nur ein eigener Zug des Lesers ergibt eine Karte.
    return zugDesLesers(partie, halbzug) ? abweichungAn(quellen, fens, halbzug, zug.san) : null;
  }
  return null;
}
