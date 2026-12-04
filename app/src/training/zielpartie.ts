/**
 * Ziel einer ausgespielten Stellung: wann ist „Gewinne“, „Halte Remis“ oder „Setze matt in N“
 * erreicht oder verfehlt? Reine Regeln ohne Engine und ohne Oberfläche.
 *
 * Rolle im Gesamtbild: Gemeinsamer Kern des Endspieltrainers (ui/trainer/useEndspielpartie.ts,
 * Pflichtenheft 7) und von „Mit Ziel ausspielen“ an einer Abbildung (Empfehlung Q5-1c,
 * ui/bildschirme/Zielpartie.tsx). Die Ziele der Abbildungen kommen offline aus Tablebase und
 * Stockfish (pipeline/trainer/abbildungsziele.py, inhalte/de/trainer/abbildungsziele.json).
 * Abhängigkeiten: training/endspieltrainer.ts (Kippgrenzen, Ergebnisarten), daten/trainerdaten.ts.
 */
import type { Abbildungsziel, Endspielaufgabe } from "../daten/trainerdaten";
import {
  gekippt,
  HALTEN_ZUEGE,
  istUmwandlung,
  type Endspielergebnis,
  type Massstab,
} from "./endspieltrainer";

/**
 * Was die Partie gegen die Engine braucht: Stellung, Seite des Lesers, Ziel. Die Aufgaben des
 * Endspieltrainers passen ohne Umbau; die Abbildungen setzen dazu `mattIn` und `aufgabeAb`.
 */
export interface Spielauftrag {
  readonly fen: string;
  readonly leser: Endspielaufgabe["leser"];
  readonly ziel: Endspielaufgabe["ziel"];
  /** „Setze matt in N“: Nach so vielen eigenen Zügen ohne Matt ist das Ziel verfehlt. */
  readonly mattIn?: number | null;
  /** Ab diesem Wert (Sicht des Leser, Bauerneinheiten) gibt die Engine auf; null: nie. */
  readonly aufgabeAb?: number | null;
}

/**
 * Ab etwa einer Dame Vorsprung gibt die Engine auf (wie ein Mensch in einer klar verlorenen
 * Stellung). Regel: Kapitel 0, Wert der Figuren (Dame 9); ein Bauer Spielraum dazu.
 */
export const AUFGABE_AB = 10;

/** Zahl der Züge des Lesers in der Zugliste: jeder zweite ab dem ersten, wenn er begann. */
export function leserzuege(auftrag: Spielauftrag, zuege: readonly string[]): number {
  const leserBeginnt = auftrag.fen.split(" ")[1] === auftrag.leser;
  return zuege.filter((_, i) => (i % 2 === 0) === leserBeginnt).length;
}

/**
 * Ergebnis nach dem Zug des Lesers aus dem Wert der Engine (aus Sicht des Lesers); null, solange
 * die Partie weitergeht. Matt, Patt und Remis nach den Regeln erkennt vorher spiel/ergebnis.ts.
 *
 * Warum diese Reihenfolge: Ein gekippter Wert verfehlt jedes Ziel zuerst. „Matt in N“ zählt
 * danach die eigenen Züge (das Matt selbst endet die Partie schon vorher). Beim Gewinnziel reicht
 * eine Umwandlung (der Rest ist Technik, wie im Endspieltrainer) oder die Aufgabe der Engine.
 * Beim Remisziel gelten zwölf gehaltene Züge als erreicht (Regel: Kapitel 8, Remis halten).
 * Beispiel: Abb. 8.4 als „Setze matt in 6“: Nach dem sechsten Zug ohne Matt → verfehlt, „zuLang“.
 */
export function urteilNachLeserzug(
  auftrag: Spielauftrag,
  massstab: Massstab,
  wertLeser: number,
  zuege: readonly string[],
  gehalten: string | null,
): Endspielergebnis | null {
  if (gekippt(auftrag.ziel, wertLeser, massstab)) {
    return { art: "verfehlt", grund: "gekippt", gehalten };
  }
  const anzahl = leserzuege(auftrag, zuege);
  if (auftrag.mattIn != null) {
    return anzahl >= auftrag.mattIn ? { art: "verfehlt", grund: "zuLang", gehalten: null } : null;
  }
  if (auftrag.ziel === "gewinn" && istUmwandlung(zuege[zuege.length - 1])) {
    return { art: "erreicht", grund: "umwandlung" };
  }
  if (auftrag.ziel === "gewinn" && auftrag.aufgabeAb != null && wertLeser >= auftrag.aufgabeAb) {
    return { art: "erreicht", grund: "aufgabe" };
  }
  if (auftrag.ziel === "remis" && anzahl >= HALTEN_ZUEGE) {
    return { art: "erreicht", grund: "gehalten" };
  }
  return null;
}

/**
 * Der Auftrag zu einer Abbildung: „matt“ spielt als Gewinnziel mit Zugzahl; die Engine gibt nur
 * auf, wenn die Stellung anfangs noch nicht so klar war (sonst muss der Leser selbst matt setzen).
 * Beispiel: Abb. 8.4 (Dame gegen König, Wert 94) → Gewinnziel ohne Aufgabe der Engine.
 */
export function auftragAusZiel(ziel: Abbildungsziel): Spielauftrag {
  const gewinnt = ziel.ziel !== "remis";
  return {
    fen: ziel.fen,
    leser: ziel.leser,
    ziel: gewinnt ? "gewinn" : "remis",
    mattIn: ziel.ziel === "matt" ? ziel.mattIn : null,
    aufgabeAb: ziel.ziel === "gewinn" && ziel.wert < AUFGABE_AB ? AUFGABE_AB : null,
  };
}
