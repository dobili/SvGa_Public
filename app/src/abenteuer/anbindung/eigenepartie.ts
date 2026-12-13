/**
 * Ende und Erkennung eigener Variantenpartien (Tandem, Ente, Nebel; 26.11.2026): das Ergebnis der
 * Komponente als Ende der Partie der App, und ob eine Partie so läuft.
 *
 * Warum so: Die Oberwelt liest nach dem Rückweg das Ende der Partie (partieergebnis.ts). Schreibt
 * die Hülle das Ergebnis der Komponente als Ende nach den Regeln der Variante hinein, laufen
 * Ergebniskarte, Dialogknoten danach und Belohnung wie bei jeder Variantenpartie, ohne eigenen Weg.
 * Abgebrochen heißt aufgegeben (wie „Aufgeben“ in der Hülle).
 * Abhängigkeiten: variantenpartien.ts, spiel/partie.ts, ui/komponenten/partie/variantenbotzug.ts.
 */
import type { Color } from "chessops/types";
import { gibAuf, stellungen, type Partie } from "../../spiel/partie";
import { hatEigenenAblauf } from "../../ui/komponenten/partie/variantenbotzug";
import { variantenpartie, type Variantenergebnis } from "./variantenpartien";

/** Das Ende der Partie zum Ergebnis der Komponente, aus Sicht des Lesers mit Farbe `eigene`. */
export function endeAusErgebnis(partie: Partie, ergebnis: Variantenergebnis): Partie {
  if (partie.ende) return partie;
  const eigene = partie.einstellung.eigeneFarbe;
  const gegner: Color = eigene === "white" ? "black" : "white";
  const kennung = partie.einstellung.abenteuer?.variante ?? "";
  const grund = `variante.${kennung}.ende`;
  const halbzuege = ergebnis.halbzuege;
  const schluss = ergebnis.schluss ? { schluss: ergebnis.schluss } : {};
  switch (ergebnis.ausgang) {
    case "abgebrochen":
      return gibAuf(partie);
    case "remis":
      return { ...partie, ende: { art: "varianteRemis", grund, halbzuege, ...schluss } };
    case "sieg":
      return { ...partie, ende: { art: "variante", sieger: eigene, grund, halbzuege, ...schluss } };
    case "niederlage":
      return { ...partie, ende: { art: "variante", sieger: gegner, grund, halbzuege, ...schluss } };
  }
}

/** Zuletzt gemeldete Stellung je laufender eigener Variantenpartie (nur im Speicher der Sitzung). */
const GEMELDET = new Map<string, string>();

/** Merkt die Stellung einer eigenen Variantenpartie (Variantenumgebung.beiStellung). */
export function merkeSchluss(partieId: string, fen: string): void {
  GEMELDET.set(partieId, fen);
}

/**
 * Was das Brett der Hülle nach dem Ende einer Partie zeigt. Eigene Variantenpartien (Nebel, Ente,
 * Tandem) schreiben keine Züge in die Partie; ohne diese Funktion stand nach ihrem Ende die
 * Grundstellung auf dem Brett (Variantenprobe 13.12.2026). Reihenfolge: Schlussstellung im Ende,
 * sonst die zuletzt gemeldete (nach „Aufgeben“ in dieser Sitzung), sonst `fen` (alle anderen).
 * Beispiel: Nebelpartie, König geschlagen → ende.schluss mit dem ganzen Brett ohne Nebel.
 */
function schlussFen(partie: Partie, fen: string): string {
  if (
    !partie.ende ||
    partie.zuege.length > 0 ||
    !hatEigenenAblauf(partie.einstellung.abenteuer?.variante)
  )
    return fen;
  const schluss = "schluss" in partie.ende ? partie.ende.schluss : undefined;
  return schluss ?? GEMELDET.get(partie.id) ?? fen;
}

/**
 * Spielt diese Partie in einer eigenen Komponente? Die Variante sagt „eigene_partie“, und ihre
 * Komponente ist angemeldet. Fehlt die Komponente, zeigt die Hülle einen Hinweis statt des Bretts.
 */
export function eigenerAblauf(partie: Partie): "komponente" | "fehlt" | null {
  const kennung = partie.einstellung.abenteuer?.variante;
  if (!hatEigenenAblauf(kennung)) return null;
  return variantenpartie(kennung ?? "") ? "komponente" : "fehlt";
}

/**
 * Die Stellung auf dem Brett der Hülle: nach `gezeigt` Halbzügen beim Nachspielen, sonst die
 * aktuelle (`fen`), nach dem Ende einer eigenen Variantenpartie ihre Schlussstellung.
 */
export function gezeigteFen(partie: Partie, fen: string, gezeigt: number): string {
  if (gezeigt === partie.zuege.length) return schlussFen(partie, fen);
  return stellungen(partie)[gezeigt] ?? fen;
}
