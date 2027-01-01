/**
 * Filter nach Namen für Auswahllisten (Eröffnungen, Varianten, Gambits).
 *
 * Rolle im Gesamtbild: Wunsch des Autors (1.1.2027): In den Listen der Eröffnungen „London“
 * eingeben, und nur Eröffnungen mit London im Namen bleiben stehen. Reine Funktionen; das Feld
 * dazu steht in ui/komponenten/bausteine/Namensfeld.tsx.
 * Abhängigkeiten: keine.
 */

/** Ohne Groß- und Kleinschreibung, Akzente und Umlautpunkte; Bindestrich und Apostroph trennen nicht. */
function normal(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Ist gerade ein Filter gesetzt? Leerzeichen allein zählen nicht. */
export function istGefiltert(suchtext: string): boolean {
  return normal(suchtext) !== "";
}

/**
 * Passt einer Eröffnung der Suchtext? Jedes Wort muss vorkommen, in beliebiger Folge.
 *
 * Eingaben: Suchtext, alle Namen der Eröffnung (deutsch und englisch). Ohne Suchtext passt alles.
 * Beispiele: „london“ → „London-System“; „konigs“ → „Königsgambit“; „italienisch evans“ →
 * Italienische Partie mit „Italian Game: Evans Gambit“, weil beide Namen zusammen gelten.
 */
export function passtZumNamen(suchtext: string, ...namen: readonly string[]): boolean {
  const heuhaufen = normal(namen.join(" "));
  return normal(suchtext)
    .split(" ")
    .every((wort) => heuhaufen.includes(wort));
}
