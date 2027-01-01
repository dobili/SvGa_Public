/**
 * Kann die gewöhnliche Stockfish-Engine eine FEN lesen? Prüfung vor jedem Auftrag des Engine-Dienstes.
 *
 * Warum: Stockfish 19 lite beendet sich bei einer FEN, die er nicht lesen kann („Invalid FEN“),
 * mit exit(1). Im Browser stirbt dabei der Worker, die Konsole meldet „Engine-Fehler: Uncaught
 * [object Object]“ und die Seite eine unbehandelte Ausnahme „k“ (die minifizierte Klasse ExitStatus
 * der Engine). Befund im Spieler-Durchlauf, 29.11.2026: Nach jeder verlorenen Drachenpartie in
 * Summit City (Taschen „[Dd]“, Drache „D“) bekam die Engine die Stellungen der Kipppunktsuche.
 * Varianten mit Taschen oder Märchenfiguren gehören zu Fairy-Stockfish (spiel/varianten/).
 * Dazu seit dem 1.1.2027 die Prüfung der Steinzahl: Zu viele Figuren („Too many pieces“) beenden
 * Stockfish 19 ebenso; solche Stellungen rechnet die Ersatzengine.
 * Abhängigkeiten: chessops, spiel/umwandlung.ts.
 */
import { parseFen } from "chessops/fen";
import { steineMoeglich } from "../spiel/umwandlung";

/** Zeichen, die im Brettteil einer FEN für die gewöhnliche Engine vorkommen dürfen. */
const BRETTZEICHEN = /^[pnbrqkPNBRQK1-8/]+$/;
/** Taschen („[Dd]“) und beförderte Figuren („Q~“) aus Crazyhouse, Seirawan und Drache. */
const TASCHEN_ODER_BEFOERDERT = /[[\]~]/;

/**
 * Ob die FEN nur gewöhnliche Figuren und keine Taschen enthält.
 * Eingabe: FEN. Ausgabe: true, wenn Stockfish sie lesen kann (Schach960-Rochaderechte wie „HAha“
 * eingeschlossen; die prüft die Engine selbst).
 * Beispiel: Grundstellung → true; Drachenfest „rnbqkbnr/…/RNBQKBNR[Dd] w KQBCDFGkqbcdfg - 0 1“ → false;
 * eine Stellung mit dem Drachen „D“ auf dem Brett → false.
 * Sonderfall: leere FEN → false.
 */
export function stockfishKannLesen(fen: string): boolean {
  const brett = fen.trim().split(" ")[0] ?? "";
  return brett !== "" && BRETTZEICHEN.test(brett) && !TASCHEN_ODER_BEFOERDERT.test(fen);
}

/**
 * Ob Stockfish 19 die Zahl der Steine annimmt: je Seite höchstens acht Bauern und nicht mehr
 * zusätzliche Figuren, als Bauern fehlen.
 * Beispiel: Grundstellung → true; drei weiße Damen neben acht weißen Bauern → false.
 * Sonderfall: unlesbare FEN → true (dann entscheidet wie bisher die Engine selbst).
 */
export function stockfishNimmtSteine(fen: string): boolean {
  const gelesen = parseFen(fen);
  if (gelesen.isErr) return true;
  const { board } = gelesen.value;
  return steineMoeglich(board, "white") && steineMoeglich(board, "black");
}
