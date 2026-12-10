/**
 * Partien für die Erfolge (regeln/erfolge.ts): alle gespielten Partien eines Spielstands
 * (Protokoll und Revanchen) und die Merkmale einzelner Partien, die ein Erfolg braucht (Matt mit
 * wenig Material, Matt in wenigen Zügen, Sieg nach mehreren Niederlagen).
 *
 * Warum aus dem Protokoll: Jede Partie des Abenteuers steht mit Ergebnis und PGN im Spielstand
 * (regeln/rueckweg.ts); so erkennt das Spiel diese Erfolge auch nachträglich aus älteren Ständen.
 * Rolle im Gesamtbild: reine Regeln; die Schlussstellung rechnet chessops aus der PGN, je Partie
 * einmal (Merkliste nach der Kennung des Partieauftrags).
 * Abhängigkeiten: chessops (PGN, SAN), spiel/pgnimport.ts (deutsche Züge), schnittstelle/.
 * Regel: Kapitel 0, Wert der Figuren (Bauer 1, Springer und Läufer 3, Turm 5, Dame 9).
 */
import type { Board } from "chessops/board";
import { parsePgn, startingPosition } from "chessops/pgn";
import { parseSan } from "chessops/san";
import type { Color, Role } from "chessops/types";
import { steinwert } from "../../schach/stellung";
import { inEnglischerNotation } from "../../spiel/pgnimport";
import type { Ausgang, Partieergebnis } from "../schnittstelle/partie";
import type { Abenteuerstand, Staerkevergleich } from "../schnittstelle/spielstand";

/** Eine gespielte Partie, gleich ob aus dem Protokoll oder eine Revanche. */
export interface Gespielte {
  readonly gegner: string;
  readonly ausgang: Ausgang;
  readonly staerkevergleich?: Staerkevergleich;
  /** Nur Protokolleinträge tragen das ganze Ergebnis (PGN, Ende, Karten). */
  readonly ergebnis: Partieergebnis | null;
  readonly wiedereinstieg: boolean;
}

/**
 * Alle Partien des Stands: erst das Protokoll, dann die Revanchen.
 * Beispiel: ein Sieg gegen Jo im Protokoll und eine verlorene Revanche gegen Big Joe → zwei.
 */
export function allePartien(stand: Abenteuerstand): readonly Gespielte[] {
  const protokoll = stand.protokoll.map((e) => ({
    gegner: e.gegner,
    ausgang: e.ergebnis.ausgang,
    ...(e.staerkevergleich ? { staerkevergleich: e.staerkevergleich } : {}),
    ergebnis: e.ergebnis,
    wiedereinstieg: e.wiedereinstieg === true,
  }));
  const revanchen = (stand.revanchen ?? []).map((r) => ({
    gegner: r.gegner,
    ausgang: r.ausgang,
    ...(r.staerkevergleich ? { staerkevergleich: r.staerkevergleich } : {}),
    ergebnis: null,
    wiedereinstieg: false,
  }));
  return [...protokoll, ...revanchen];
}

/** Die Figuren, die als Material zählen (ohne König; Werte: schach/stellung.steinwert). */
const MATERIAL: readonly Exclude<Role, "king">[] = ["pawn", "knight", "bishop", "rook", "queen"];

/** Was die Schlussstellung über eine Partie sagt. */
interface Schluss {
  /** Material des Siegers ohne König. */
  readonly materialSieger: number;
  /** Begann die Partie aus der Grundstellung (keine FEN-Kopfzeile)? */
  readonly ausGrundstellung: boolean;
}

/** Schon gerechnete Schlussstellungen je Partiekennung (null: unlesbar). */
const merkliste = new Map<string, Schluss | null>();

/** Material einer Farbe ohne König auf einem chessops-Brett. */
function material(brett: Board, farbe: Color): number {
  return MATERIAL.reduce(
    (summe, rolle) => summe + steinwert(rolle) * brett.pieces(farbe, rolle).size(),
    0,
  );
}

/** Spielt die PGN bis zum Ende; null, wenn sie fehlt oder ein Zug nicht passt. */
function rechneSchluss(pgn: string, sieger: Color): Schluss | null {
  const spiel = parsePgn(inEnglischerNotation(pgn).text)[0];
  const start = spiel ? startingPosition(spiel.headers) : null;
  if (!spiel || !start || start.isErr) return null;
  const pos = start.value;
  for (const knoten of spiel.moves.mainline()) {
    const zug = parseSan(pos, knoten.san);
    if (!zug) return null;
    pos.play(zug);
  }
  return {
    materialSieger: material(pos.board, sieger),
    ausGrundstellung: !spiel.headers.has("FEN"),
  };
}

/** Der Schluss einer gewonnenen Mattpartie des Helden, sonst null. */
function schlussDesMatts(e: Partieergebnis): Schluss | null {
  if (e.ausgang !== "sieg" || e.ende?.art !== "matt" || typeof e.pgn !== "string") return null;
  const sieger = e.ende.sieger;
  if (!merkliste.has(e.kennung)) merkliste.set(e.kennung, rechneSchluss(e.pgn, sieger));
  return merkliste.get(e.kennung) ?? null;
}

/** Höchstens so viel Material (ohne König) hat der Held beim „Matt mit wenig Material“: ein Turm. */
export const WENIG_MATERIAL = 5;

/**
 * Hat der Held mit wenig Material mattgesetzt (höchstens ein Turm oder Gleichwertiges neben dem
 * König)? Beispiel: Matt mit König und Turm gegen König → ja; mit Dame und Turm → nein.
 */
export function mattMitWenigMaterial(e: Partieergebnis): boolean {
  const schluss = schlussDesMatts(e);
  return schluss !== null && schluss.materialSieger <= WENIG_MATERIAL;
}

/** Höchstens so viele Halbzüge hat ein „kurzer Prozess“ (20 Züge jeder Seite). */
export const KURZ_HALBZUEGE = 40;

/**
 * Matt aus der Grundstellung in höchstens 20 Zügen? Kurze Partieformen aus einer Stellung zählen
 * nicht, sie beginnen mitten in der Partie. Beispiel: Schäfermatt nach 7 Halbzügen → ja.
 */
export function kurzerProzess(e: Partieergebnis): boolean {
  const schluss = schlussDesMatts(e);
  return schluss !== null && schluss.ausGrundstellung && e.halbzuege <= KURZ_HALBZUEGE;
}

/** So viele Niederlagen in Folge vor dem Sieg braucht „hartnäckig“. */
export const HARTNAECKIG_NIEDERLAGEN = 3;

/**
 * Hat der Held einen Gegner besiegt, gegen den er davor mindestens dreimal in Folge verloren hat
 * (Remis unterbricht die Folge, Abbrüche zählen nicht)?
 * Beispiel: Big Joe: Niederlage, Niederlage, Niederlage, Sieg → ja.
 */
export function hartnaeckigGesiegt(partien: readonly Gespielte[]): boolean {
  const folge = new Map<string, number>();
  for (const p of partien) {
    if (p.ausgang === "abgebrochen") continue;
    const bisher = folge.get(p.gegner) ?? 0;
    if (p.ausgang === "sieg" && bisher >= HARTNAECKIG_NIEDERLAGEN) return true;
    folge.set(p.gegner, p.ausgang === "niederlage" ? bisher + 1 : 0);
  }
  return false;
}

/**
 * Der größte Abstand (Gegner minus Held, Elo) eines Siegs; 0 ohne Sieg mit Stärkevergleich.
 * Beispiel: Sieg gegen 1100 bei eigener 850 → 250.
 */
export function groessterMut(partien: readonly Gespielte[]): number {
  return partien.reduce((max, p) => {
    if (p.ausgang !== "sieg" || !p.staerkevergleich) return max;
    return Math.max(max, p.staerkevergleich.gegner - p.staerkevergleich.held);
  }, 0);
}
