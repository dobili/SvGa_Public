/**
 * Die Erfolge des Schach-Abenteuers (Wunsch des Autors, 6.12.2026) als Liste: Kennung, Gruppe und
 * ob der Erfolg geheim ist, solange er offen ist. Namen und Beschreibungen stehen in den
 * Spieltexten (`erfolg.<kennung>.titel` und `.text`, inhalte/abenteuer/texte/de.json und en.json).
 *
 * Warum eine eigene Datei ohne Spielregeln: Die Übersicht der Erfolge steht auch im Hauptmenü
 * (anbindung/Erfolgsfenster.tsx), das ohne Spieldaten und ohne die Erkennung auskommt; die
 * Erkennung steht in regeln/erfolge.ts.
 * Geheim („???“) sind Erfolge, deren Name oder Text etwas aus der Geschichte verriete (Abspann,
 * zweiter Durchlauf, Finchs Figuren).
 * Rolle im Gesamtbild: gelesen von regeln/erfolge.ts, anbindung/Erfolgsuebersicht.tsx.
 * Abhängigkeiten: keine.
 */

/** Gruppen der Übersicht in ihrer Reihenfolge. */
export const ERFOLGSGRUPPEN = ["geschichte", "schach", "mut", "sammeln", "entdecken"] as const;

export type Erfolgsgruppe = (typeof ERFOLGSGRUPPEN)[number];

/** Ein Erfolg der Liste. */
export interface Erfolg {
  readonly kennung: string;
  readonly gruppe: Erfolgsgruppe;
  /** Offen nur als „???“ zeigen (Name und Text verrieten die Geschichte). */
  readonly geheim: boolean;
}

/** Alle Erfolge in der Reihenfolge der Übersicht. */
export const ERFOLGE = [
  { kennung: "akt1", gruppe: "geschichte", geheim: false },
  { kennung: "akt2", gruppe: "geschichte", geheim: false },
  { kennung: "akt3", gruppe: "geschichte", geheim: false },
  { kennung: "abspann", gruppe: "geschichte", geheim: true },
  { kennung: "neuesSpielPlus", gruppe: "geschichte", geheim: true },
  { kennung: "nebenquests10", gruppe: "geschichte", geheim: false },
  { kennung: "nebenquests30", gruppe: "geschichte", geheim: false },
  { kennung: "alleQuests", gruppe: "geschichte", geheim: false },
  { kennung: "ersterSieg", gruppe: "schach", geheim: false },
  { kennung: "siege25", gruppe: "schach", geheim: false },
  { kennung: "siege100", gruppe: "schach", geheim: false },
  { kennung: "ersteNadel", gruppe: "schach", geheim: false },
  { kennung: "alleNadeln", gruppe: "schach", geheim: false },
  { kennung: "goldnadel", gruppe: "schach", geheim: false },
  { kennung: "alleGoldnadeln", gruppe: "schach", geheim: false },
  { kennung: "rivale", gruppe: "schach", geheim: false },
  { kennung: "mattWenig", gruppe: "schach", geheim: false },
  { kennung: "kurzerProzess", gruppe: "schach", geheim: false },
  { kennung: "ohneKarten", gruppe: "schach", geheim: false },
  { kennung: "varianten", gruppe: "schach", geheim: false },
  { kennung: "bots10", gruppe: "schach", geheim: false },
  { kennung: "alleBots", gruppe: "schach", geheim: false },
  { kennung: "mut200", gruppe: "mut", geheim: false },
  { kennung: "mut400", gruppe: "mut", geheim: false },
  { kennung: "hartnaeckig", gruppe: "mut", geheim: false },
  { kennung: "wiedereinstieg", gruppe: "mut", geheim: false },
  { kennung: "revanche", gruppe: "mut", geheim: false },
  { kennung: "funde50", gruppe: "sammeln", geheim: false },
  { kennung: "alleFunde", gruppe: "sammeln", geheim: false },
  { kennung: "finch", gruppe: "sammeln", geheim: true },
  { kennung: "karten10", gruppe: "sammeln", geheim: false },
  { kennung: "alleKarten", gruppe: "sammeln", geheim: false },
  { kennung: "muenzen500", gruppe: "sammeln", geheim: false },
  { kennung: "galerie30", gruppe: "sammeln", geheim: false },
  { kennung: "galerie50", gruppe: "sammeln", geheim: false },
  { kennung: "orte10", gruppe: "entdecken", geheim: false },
  { kennung: "alleOrte", gruppe: "entdecken", geheim: false },
  { kennung: "blick10", gruppe: "entdecken", geheim: false },
  { kennung: "blick50", gruppe: "entdecken", geheim: false },
] as const satisfies readonly Erfolg[];

export type Erfolgskennung = (typeof ERFOLGE)[number]["kennung"];

/** Textschlüssel eines Erfolgs. Beispiel: („ersterSieg“, „titel“) → „erfolg.ersterSieg.titel“. */
export function erfolgstext(kennung: string, teil: "titel" | "text"): string {
  return `erfolg.${kennung}.${teil}`;
}
