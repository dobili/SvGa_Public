/**
 * Gemeinsames der Varianten-Bots (Nebel, Ente, Tandem): die Engine als eingesteckte Funktion und
 * die Wahl unter guten Zügen.
 *
 * Warum: Die Bots sollen nicht immer den besten Zug spielen, sondern menschlich streuen, und sie
 * sollen ohne die Engine testbar sein (Attrappe in den Tests). Die Engine (Stockfish oder
 * Fairy-Stockfish, Zusatzpaket von mittel-3) reicht die Partiehülle herein.
 * Absichtlich getrennt von spiel/varianten/variantenstaerke.ts (Varianten mit Fairy-Stockfish,
 * Wahl mit Kern tau): Beide sind eigens geeicht (4.12.2026); zusammenlegen erst bei der nächsten
 * Eichung einer Sonderform (Durchsicht der Doppelstrukturen 10.12.2026).
 * Abhängigkeiten: keine.
 */

/** Ein von der Engine bewerteter Zug: UCI und Wert in Centipawns aus Sicht des Ziehenden. */
export interface Bewerteterzug {
  readonly zug: string;
  readonly wert: number;
}

/**
 * Die Engine von außen: FEN, Zahl der Varianten und Suchtiefe (fehlt sie: nur die Rechenzeit
 * begrenzt) → die besten Züge, bester zuerst.
 */
export type Zugbewerter = (
  fen: string,
  varianten: number,
  tiefe?: number,
) => Promise<readonly Bewerteterzug[]>;

/** Wie der Bot spielt: Zahl der Varianten, erlaubter Abstand zum besten Zug, Zufallsquelle. */
export interface Botstil {
  readonly varianten: number;
  /** Züge bis so viele Centipawns schlechter als der beste kommen in die Wahl. */
  readonly spielraumCp: number;
  /** Zufallszahl in [0, 1), für Tests fest. */
  readonly zufall: () => number;
  /** Suchtiefe der Engine; fehlt sie, rechnet die Engine bis zur Rechenzeit. */
  readonly tiefe?: number;
  /**
   * Anteil der Anfängerzüge ohne Engine (Ente: irgendein Zug, Ente irgendwohin; Nebel und
   * Tandem: ihr Notplan, den wertvollsten Stein schlagen, sonst irgendein Zug). 0 oder fehlend: nie.
   */
  readonly zufallsanteil?: number;
}

/**
 * Spielt der Bot diesen Zug nach dem Notplan (Anfängerzug statt Engine)? Zieht nur dann eine
 * Zufallszahl, wenn der Stil einen Anteil hat (Tests mit festem Zufall bleiben unberührt).
 */
export function spieltAnfaengerzug(stil: Botstil): boolean {
  const anteil = stil.zufallsanteil ?? 0;
  return anteil > 0 && stil.zufall() < anteil;
}

/**
 * Wählt zufällig unter den Zügen, die höchstens `spielraumCp` schlechter sind als der beste,
 * gewichtet zugunsten der besseren. Ausgabe: der Index in `liste` (nicht leer).
 */
export function waehle(liste: readonly Bewerteterzug[], stil: Botstil): number {
  const bester = liste[0]?.wert ?? 0;
  const gute = liste.filter((z) => bester - z.wert <= stil.spielraumCp);
  const gewichte = gute.map((_, i) => gute.length - i);
  let rest = stil.zufall() * gewichte.reduce((a, b) => a + b, 0);
  for (let i = 0; i < gewichte.length; i++) {
    rest -= gewichte[i] ?? 0;
    if (rest < 0) return liste.indexOf(gute[i] as Bewerteterzug);
  }
  return 0;
}

/**
 * Staffel der Sonderformen (Ente, Tandem, Nebel) je Elo der Begegnung: Zahl der Varianten,
 * Spielraum in Centipawns, Suchtiefe und Anteil der Anfängerzüge. Geeicht am 4.12.2026 im
 * Entenschach (Partien gegen einen Zufallsspieler und untereinander, docs/MESSUNG_VARIANTENBOTS.md):
 * Vorher spielte der Bot in jeder Stufe mit voller Tiefe unter den vier besten Zügen und war
 * schon auf 600 Elo fast so stark wie auf 2000. Zwischen den Punkten linear, außerhalb der Rand.
 */
export const STAFFEL_SONDERFORMEN: readonly (readonly [
  elo: number,
  varianten: number,
  spielraumCp: number,
  tiefe: number,
  zufallsanteil: number,
])[] = [
  [300, 8, 400, 1, 0.95],
  [500, 8, 300, 1, 0.75],
  [700, 6, 200, 2, 0.35],
  [900, 5, 150, 3, 0.15],
  [1100, 4, 100, 4, 0.05],
  [1300, 4, 70, 5, 0],
  [1600, 4, 40, 7, 0],
  [2000, 4, 15, 10, 0],
];
/** Hundertstel für den gerundeten Anteil der Anfängerzüge. */
const ANTEIL_RUNDUNG = 100;

/**
 * Stil eines Varianten-Bots aus der Stärke des Gegners (Elo der Begegnung), nach der Staffel.
 * Beispiel: 500 → 8 Varianten, 300 cp, Tiefe 1, 75 % Anfängerzüge; 2000 → 4, 15 cp, Tiefe 10.
 * Sonderfall: unter 300 und über 2000 der Rand der Staffel.
 */
export function botstilFuer(elo: number, zufall: () => number = Math.random): Botstil {
  const erster = STAFFEL_SONDERFORMEN[0] as (typeof STAFFEL_SONDERFORMEN)[number];
  const oben = STAFFEL_SONDERFORMEN.findIndex(([e]) => e >= elo);
  const b = oben < 0 ? STAFFEL_SONDERFORMEN.at(-1) : STAFFEL_SONDERFORMEN[oben];
  const a = oben <= 0 ? (b ?? erster) : (STAFFEL_SONDERFORMEN[oben - 1] ?? erster);
  const [eloA, ...werteA] = a;
  const [eloB, ...werteB] = b ?? erster;
  const t = eloB === eloA ? 0 : Math.min(1, Math.max(0, (elo - eloA) / (eloB - eloA)));
  const [varianten, spielraumCp, tiefe, anteil] = werteA.map(
    (w, i) => w + ((werteB[i] ?? w) - w) * t,
  ) as [number, number, number, number];
  return {
    varianten: Math.round(varianten),
    spielraumCp: Math.round(spielraumCp),
    tiefe: Math.round(tiefe),
    zufallsanteil: Math.round(anteil * ANTEIL_RUNDUNG) / ANTEIL_RUNDUNG,
    zufall,
  };
}
