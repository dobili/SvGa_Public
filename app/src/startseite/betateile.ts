/**
 * Bausteine der statischen Seiten, die nur die Beta zeigt (Wunsch des Autors, 19.12.2026: den
 * E-Book-Kauf über Payhip erst auf der Beta ansehen und später entscheiden, ob er auf main kommt;
 * dafür fehlt auch noch das Einverständnis des Verlags).
 *
 * Rolle im Gesamtbild: vite.config.ts (texteInHtml, liesTeil) fragt hier, ob ein Baustein
 * eingesetzt wird. Beta ist der Vorschau-Bau eines anderen Zweigs als main (WORKERS_CI_BRANCH),
 * lokal zum Ansehen auch BETA_TEILE=1. Die Spielseite Chessfare bekommt die Bausteine nie: Sie
 * verkauft das Buch nicht (spielrecht.ts).
 * Freigabe für main: den Namen aus BETA_TEILE nehmen, dann steht der Baustein überall (die
 * Abholseite /ebook/ folgt der Kaufkarte, vite.config.ts SEITEN).
 * Abhängigkeiten: keine.
 */
import type { Fassung } from "../pwa/fassung";

/**
 * Die Bausteine nur für die Beta: Kaufkarte auf der Buchseite, Absatz im Datenschutz und der
 * Probekauf der Abholseite /ebook/ (der bleibt auch nach der Freigabe hier).
 */
export const BETA_TEILE: ReadonlySet<string> = new Set([
  "ebookkauf",
  "ebookdatenschutz",
  "ebookprobe",
]);

/** Bausteine nur für Bauten mit Buch und Schach-Abenteuer (der Einstieg ins Spiel, 25.12.2026). */
export const SPIEL_TEILE: ReadonlySet<string> = new Set(["einstiegabenteuer"]);

/**
 * Wird der Baustein in diesem Bau eingesetzt? Eingaben: Name, Beta-Bau ja/nein, Fassung, ob die
 * Leiste den Reiter „Abenteuer“ zeigt (ohne ihn gibt es auch keinen Einstieg dorthin).
 * Ausgabe: true für alle gewöhnlichen Bausteine; für einen Beta-Baustein nur in der Beta und nicht
 * in der Spielseite. Beispiel: („ebookkauf“, false, „voll“) → false, also auf main nichts.
 */
export function teilImBau(
  name: string,
  beta: boolean,
  fassung: Fassung,
  mitReiter = true,
): boolean {
  if (SPIEL_TEILE.has(name)) return fassung === "voll" && mitReiter;
  if (!BETA_TEILE.has(name)) return true;
  return beta && fassung !== "spiel";
}
