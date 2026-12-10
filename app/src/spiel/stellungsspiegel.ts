/**
 * Spiegeln einer Stellung (Farben tauschen): Schwarz wird Weiß und umgekehrt, die Reihen werden
 * gespiegelt (Reihe 1 wird Reihe 8), die Seite am Zug, die Rochaderechte und das
 * En-passant-Feld gehen mit. Schachlich ist es dieselbe Stellung mit vertauschten Farben; eine
 * Engine bewertet sie für die Seite am Zug gleich.
 *
 * Rolle im Gesamtbild: Wiederholte Stellungsduelle des Abenteuers werden jedes zweite Mal
 * gespiegelt angeboten, damit der Held nicht immer Weiß hat (abenteuer/anbindung/spiegelung.ts,
 * Befund des Autors 10.12.2026). Regel: Kapitel 0, Brett und Notation (Reihen 1 bis 8, Weiß unten).
 * Abhängigkeiten: keine.
 */

const REIHEN = 8;

/** Tauscht Groß- und Kleinschreibung (Figuren und Rochaderechte). Beispiel: „KQkq“ → „kqKQ“. */
function farbenGetauscht(text: string): string {
  return [...text].map((z) => (z === z.toUpperCase() ? z.toLowerCase() : z.toUpperCase())).join("");
}

/** Das En-passant-Feld der gespiegelten Stellung. Beispiel: „e3“ → „e6“, „-“ bleibt. */
function epGespiegelt(feld: string): string {
  if (feld === "-" || feld.length !== 2) return feld;
  return `${feld[0] ?? ""}${REIHEN + 1 - Number(feld[1])}`;
}

/**
 * Die gespiegelte FEN.
 * Beispiel: „4k3/8/8/8/8/8/4P3/4K3 w - - 0 1“ → „4k3/4p3/8/8/8/8/8/4K3 b - - 0 1“.
 * Sonderfall: Rochaderechte werden in die übliche Reihenfolge gebracht („kqKQ“ → „KQkq“).
 */
export function spiegleFen(fen: string): string {
  const [brett = "", amZug = "w", rochade = "-", ep = "-", halb = "0", voll = "1"] = fen.split(" ");
  const reihen = brett.split("/").reverse().map(farbenGetauscht);
  const rechte =
    rochade === "-"
      ? "-"
      : [...farbenGetauscht(rochade)]
          .sort((a, b) => "KQkq".indexOf(a) - "KQkq".indexOf(b))
          .join("");
  const zug = amZug === "w" ? "b" : "w";
  return [reihen.join("/"), zug, rechte, epGespiegelt(ep), halb, voll].join(" ");
}
