/**
 * Der Textschlüssel zum Ende einer Variantenpartie, aus Sicht des Lesers.
 *
 * Warum: Im Räuberschach gewinnt, wer alles verliert. Der eine Satz „Alles verloren und damit
 * gewonnen.“ stand auch unter „Verloren“ und widersprach sich (Verifizierer, 27.12.2026). Die übrigen
 * Varianten sagen nur, was geschah („Dreimal Schach!“); ihr Satz passt für beide Seiten.
 * Rolle im Gesamtbild: für die Ergebnisblende des Schach-Abenteuers (abenteuer/anbindung/
 * huellentexte.ts) und die Variantenpartie der App (ui/bildschirme/Variantenpartie.tsx).
 * Abhängigkeiten: spiel/partie.ts.
 */
import { stellungen, type Partie } from "../partie";

/** Endet die Partie so, hängt der Satz am Sieger. */
const RAEUBERSCHACH = "variante.raeuberschach.ende";

/** Hat diese Farbe in der Stellung noch eine Figur? */
function hatFiguren(fen: string, farbe: "white" | "black"): boolean {
  return (farbe === "white" ? /[A-Z]/ : /[a-z]/).test(fen.split(" ")[0] ?? "");
}

/**
 * Schlüssel des Satzes zum Ende, oder null, wenn die Partie nicht nach Variantenregeln endete.
 * Beispiel: Drei-Schach → „variante.dreischach.ende“; Räuberschach, der Gegner ist alle Figuren los
 * → „variante.raeuberschach.ende.gegner.los“; er kann nicht mehr ziehen → „….gegner.fest“.
 * Sonderfall: Remis im Räuberschach → der Schlüssel ohne Zusatz.
 */
export function endeschluessel(partie: Partie): string | null {
  const { ende } = partie;
  if (ende?.art !== "variante" && ende?.art !== "varianteRemis") return null;
  if (ende.grund !== RAEUBERSCHACH || ende.art === "varianteRemis") return ende.grund;
  const wer = ende.sieger === partie.einstellung.eigeneFarbe ? "du" : "gegner";
  const wie = hatFiguren(stellungen(partie).at(-1) ?? "", ende.sieger) ? "fest" : "los";
  return `${RAEUBERSCHACH}.${wer}.${wie}`;
}
