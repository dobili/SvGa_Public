/**
 * Welche Partien die Engine auswerten und Ambrose besprechen darf: nur Partien nach den normalen
 * Regeln (Wunsch des Autors, 26.11.2026).
 *
 * Rolle im Gesamtbild: Die Regel lag in abenteuer/regeln/besprechung.ts. Die Auswertung der App
 * (ui/komponenten/auswertung/useAuswertung.ts) braucht sie auch, seit der Bericht des
 * Schach-App-Chats (4.12.2026) zeigte, dass sie Atom- und Räuberstellungen ohne König an Stockfish
 * gab. Hier steht sie ohne Abhängigkeit vom Spielcode, damit die Buch-Fassung sie nutzen kann.
 * Abhängigkeiten: keine.
 */

/** Varianten mit den normalen Regeln: nur die Darstellung ist anders (Blindschach, nach Gehör). */
const BESPRECHBARE_VARIANTEN: ReadonlySet<string> = new Set(["blind", "gehoer"]);

/** Was die Regel von der Einstellung einer Partie braucht. */
export interface Varianteneinstellung {
  readonly abenteuer?: { readonly variante?: string };
  /** Variantenpartie der App (spiel/appvariante.ts). */
  readonly variante?: { readonly kennung: string };
}

/**
 * Lässt sich die Partie besprechen und auswerten? Ohne Variante oder mit „blind“ und „gehoer“
 * ja; „schach960“ nein (Theorie und Fehlerarten passen nicht, und Ambrose lernt 960 selbst erst).
 * Jede andere, auch künftige Variante bleibt draußen, bis sie hier ausdrücklich steht.
 * Beispiel: { abenteuer: { kennung: "…", variante: "schach960" } } → false; ohne variante → true.
 */
export function besprechbarePartie(einstellung: Varianteneinstellung): boolean {
  const variante = einstellung.variante?.kennung ?? einstellung.abenteuer?.variante;
  return variante === undefined || BESPRECHBARE_VARIANTEN.has(variante);
}
