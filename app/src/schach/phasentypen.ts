/**
 * Typen des Endspiels, die sich zuverlässig aus der Stellung ablesen lassen: nach dem Material.
 * Das Mittelspiel nach der Bauernstruktur steht in mittelspieltypen.ts, die Merkmale des
 * Endspiels (Mehrbauer, Freibauer, Opposition) in endspielmerkmale.ts.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (6.11.2026, Q15-1): Karten für Mittel- und Endspiel wie
 * die Eröffnungskarte, dort, wo die Phase beginnt (ui/komponenten/auswertung, spiel/phasenkarte.ts).
 * Nur Einordnungen, die eine Rechnung sicher trifft; Pläne („Angriff am Damenflügel“) bleiben weg,
 * wo sie sich nicht zuverlässig ablesen lassen. Reine Funktionen.
 * Schachliche Prüfung (4.12.2026): Bis dahin hieß jedes Endspiel nur mit Türmen „Turmendspiel“,
 * auch Turm gegen nichts; zwei Läufer gegen einen hießen „gleichfarbige Läufer“, Turm und Läufer
 * gegen Turm und Springer „Turm gegen Leichtfigur“. Jetzt verlangen die reinen Typen gleiches
 * Material je Figurenart; Turm gegen Leichtfigur und „Qualität mehr“ sind eigene Typen, alles
 * andere ist „gemischt“ (die Karte zeigt dann die allgemeinen Endspielregeln).
 * Abhängigkeiten: chessops (Board).
 * Buchbezug: Kapitel 8 (Endspiel-Fundament: Bauernendspiele, sechs goldene Endspielregeln),
 * Kapitel 9 (Turmendspiele, Läufer- und Springerendspiele, Turm gegen Läufer), Kapitel 1
 * (Qualität: Turm gegen Leichtfigur).
 */
import type { Board } from "chessops/board";
import type { Color, Role, Square } from "chessops/types";
import { parseSquare, squareFile, squareRank } from "chessops/util";

/** Endspieltypen nach Material (ohne Könige und Bauern). */
export type Endspieltyp =
  | "bauern"
  | "turm"
  | "dame"
  | "laeuferGleich"
  | "laeuferUngleich"
  | "springer"
  | "laeuferSpringer"
  | "leichtfiguren"
  | "turmLeichtfigur"
  | "qualitaet"
  | "gemischt";

export const FARBEN: readonly Color[] = ["white", "black"];
const FIGUREN: readonly Role[] = ["knight", "bishop", "rook", "queen"];
const LEICHTFIGUREN: readonly Role[] = ["knight", "bishop"];

/** Wie viele Figuren einer Art eine Seite hat. */
export function anzahl(brett: Board, farbe: Color, rolle: Role): number {
  return brett.pieces(farbe, rolle).size();
}

/** Steht ein Bauer der Farbe auf dem Feld („d4“)? */
export function bauer(brett: Board, farbe: Color, feld: string): boolean {
  const f = parseSquare(feld);
  return f !== undefined && brett.pieces(farbe, "pawn").has(f);
}

/** Hat die Farbe Bauern auf dieser Linie (0 = a)? */
export function aufLinie(brett: Board, farbe: Color, linie: number): boolean {
  for (const f of brett.pieces(farbe, "pawn")) if (squareFile(f) === linie) return true;
  return false;
}

/** Die Feldfarbe (0 dunkel, 1 hell) eines Feldes. */
function feldfarbe(feld: Square): number {
  return (squareFile(feld) + squareRank(feld)) % 2;
}

/** Feldfarben der Läufer einer Seite. */
export function laeuferfarben(brett: Board, farbe: Color): number[] {
  return [...brett.pieces(farbe, "bishop")].map(feldfarbe);
}

/** Zahl der Figuren einer Seite aus den genannten Arten. */
function summe(brett: Board, farbe: Color, rollen: readonly Role[]): number {
  return rollen.reduce((s, r) => s + anzahl(brett, farbe, r), 0);
}

/** Haben beide Seiten von jeder Figurenart gleich viele? */
function gleichesMaterial(brett: Board): boolean {
  return FIGUREN.every((r) => anzahl(brett, "white", r) === anzahl(brett, "black", r));
}

/** Haben nur Figuren dieser Arten auf dem Brett (beide Seiten zusammen)? */
function nurArten(brett: Board, erlaubt: readonly Role[]): boolean {
  return FIGUREN.every(
    (r) => erlaubt.includes(r) || summe(brett, "white", [r]) + summe(brett, "black", [r]) === 0,
  );
}

/**
 * Die Seite mit der Qualität mehr: ein Turm mehr und eine Leichtfigur weniger, Damen gleich.
 * Regel: Kapitel 1, Qualität (Turm gegen Leichtfigur). Beispiel: T+L gegen L+L → Weiß.
 */
export function qualitaetMehr(brett: Board): Color | null {
  for (const [a, b] of [
    ["white", "black"],
    ["black", "white"],
  ] as const) {
    const turm = anzahl(brett, a, "rook") === anzahl(brett, b, "rook") + 1;
    const leicht = summe(brett, a, LEICHTFIGUREN) + 1 === summe(brett, b, LEICHTFIGUREN);
    const dame = anzahl(brett, a, "queen") === anzahl(brett, b, "queen");
    if (turm && leicht && dame) return a;
  }
  return null;
}

/** Endspiele nur mit Leichtfiguren: Läufer gleich/ungleich, Springer, Läufer gegen Springer. */
function leichtfigurentyp(brett: Board): Endspieltyp {
  const [w = [], s = []] = FARBEN.map((f) => laeuferfarben(brett, f));
  const springer = FARBEN.map((f) => anzahl(brett, f, "knight"));
  const einzeln = FARBEN.every((f) => summe(brett, f, LEICHTFIGUREN) === 1);
  if (einzeln && w.length === 1 && s.length === 1)
    return w[0] === s[0] ? "laeuferGleich" : "laeuferUngleich";
  if (einzeln && springer[0] === 1 && springer[1] === 1) return "springer";
  if (einzeln) return "laeuferSpringer";
  const gleichViele = summe(brett, "white", LEICHTFIGUREN) === summe(brett, "black", LEICHTFIGUREN);
  return gleichViele ? "leichtfiguren" : "gemischt";
}

/** Turm gegen Leichtfigur: eine Seite nur ein Turm, die andere nur eine Leichtfigur. */
function turmGegenLeichtfigur(brett: Board): boolean {
  const nurTurm = (f: Color) =>
    anzahl(brett, f, "rook") === 1 && summe(brett, f, ["knight", "bishop", "queen"]) === 0;
  const nurLeicht = (f: Color) =>
    summe(brett, f, LEICHTFIGUREN) === 1 && summe(brett, f, ["rook", "queen"]) === 0;
  return (nurTurm("white") && nurLeicht("black")) || (nurTurm("black") && nurLeicht("white"));
}

/**
 * Der Endspieltyp nach Material.
 * Eingabe: Brett. Ausgabe: Typ; die reinen Typen verlangen gleiches Material je Figurenart.
 * Beispiel: nur Türme und Bauern, je ein Turm → „turm“ (Kapitel 9); je ein Läufer auf
 * verschiedenen Feldfarben → „laeuferUngleich“ (Abb. 9.35); Turm gegen Läufer → „turmLeichtfigur“
 * (Kapitel 9, Turm gegen Läufer).
 * Sonderfall: Ungleiches Material ohne eigenen Typ (Turm gegen nichts, Dame und Turm gegen Dame)
 * → „gemischt“.
 */
export function endspieltyp(brett: Board): Endspieltyp {
  if (nurArten(brett, [])) return "bauern";
  if (turmGegenLeichtfigur(brett)) return "turmLeichtfigur";
  if (qualitaetMehr(brett)) return "qualitaet";
  if (nurArten(brett, LEICHTFIGUREN)) return leichtfigurentyp(brett);
  if (!gleichesMaterial(brett)) return "gemischt";
  if (nurArten(brett, ["rook"])) return "turm";
  if (nurArten(brett, ["queen"])) return "dame";
  return "gemischt";
}
