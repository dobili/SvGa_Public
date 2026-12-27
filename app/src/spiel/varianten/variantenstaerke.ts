/**
 * Spielstärke der Variantenbots (Drei-Schach, Atom, Hügel, Rennen, Räuber, Märchenfiguren):
 * Suchtiefe und Breite der Wahl aus der Elo der Begegnung, und die gewichtete Wahl selbst.
 *
 * Warum so: Bis 0.3.97 spielten die Varianten über das Skill Level von Fairy-Stockfish. Die
 * Messung vom 4.12.2026 (docs/MESSUNG_VARIANTENBOTS.md) zeigte: Skill Level wählt (wie in Stockfish)
 * unter den vier besten Zügen der Suche, auch auf −20 und Tiefe 1. Der schwächste Bot schlug so einen
 * Zufallsspieler fast immer und war für Kinder (400 bis 700) zu stark; zwischen den Stufen
 * gab es Sprünge. Jetzt wählt der Bot wie die geeichten Schachstufen (engine/stufen.ts,
 * engine/grundschicht.ts): Die Engine bewertet in begrenzter Tiefe alle legalen Züge, der Bot
 * wählt gewichtet mit dem Kern (1 + Verlust/tau)^(−1). Großes tau heißt fast beliebig, kleines
 * fast immer der beste. Die Stärke je Ziel-Elo ist in den Varianten gemessen; ganz unten mischt
 * der Bot zufällige Züge bei. Ente, Nebel und Tandem wählen eigens (abenteuer/varianten/botwahl.ts),
 * absichtlich getrennt bis zur nächsten Eichung (Durchsicht der Doppelstrukturen 10.12.2026).
 * Abhängigkeiten: engine/menschlich.ts (gewichtete Wahl), spiel/varianten/variantenengine.ts (Typ).
 */
import { gewichteteZugwahl } from "../../engine/menschlich";
import type { Variantenkandidat } from "./variantenengine";

/** Wie der Variantenbot sucht und wählt. */
export interface Variantengrundschicht {
  /** Suchtiefe der Engine (Halbzüge). */
  readonly tiefe: number;
  /** So viele Züge bewertet die Engine (MultiPV); alle legalen in den unteren Stufen. */
  readonly breite: number;
  /** Breite des Kerns in Bauern: groß = fast beliebig, klein = fast immer der beste. */
  readonly tau: number;
  /** Anteil der Züge, die der Bot ganz zufällig unter allen bewerteten wählt (nur ganz unten). */
  readonly zufallsanteil: number;
}

type Leiterpunkt = readonly [grund: number, tiefe: number, tau: number, zufallsanteil: number];

/**
 * Die Grundleiter: Stufe der Leiter → Tiefe, tau und Zufallsanteil. Die Stufen 300 bis 3000
 * folgen den geeichten Schachstufen (engine/stufen.ts: 1x100 etwa 390, 1x3 etwa 650 …), unter
 * 300 mischt der Bot zufällige Züge bei (Stufe 0: nur Zufall). Zwischen den Punkten: Tiefe
 * gerundet linear, tau logarithmisch, Anteil linear.
 */
export const GRUNDLEITER: readonly Leiterpunkt[] = [
  [0, 1, 100, 1],
  [300, 1, 100, 0],
  [500, 1, 10, 0],
  [700, 1, 2.5, 0],
  [900, 1, 0.8, 0],
  [1100, 2, 0.4, 0],
  [1300, 3, 0.2, 0],
  [1600, 5, 0.1, 0],
  [2000, 8, 0.05, 0],
  [2400, 11, 0.02, 0],
  [3000, 14, 0.01, 0],
];

/**
 * Je Variante (UCI-Name bei Fairy-Stockfish): Ziel-Elo → Stufe der Grundleiter, gemessen am
 * 4.12.2026 (docs/MESSUNG_VARIANTENBOTS.md). Die Elo einer Variante ist wie bei den Schachstufen
 * der Abstand zum Zufallsspieler (etwa 380) in Partien der Bots. Dieselbe Leiterstufe ist in
 * Drei-Schach und Atom viel stärker (ein Schach oder eine Explosion entscheidet sofort), im
 * Räuberschach schwächer (Schlagzwang, auch Zufall verliert langsamer). Falke und Bison
 * („seirawan“) und Drache sind seit 13.12.2026 gemessen, das Königsrennen („racingkings“) seit
 * 27.12.2026. Unbekannte Varianten nehmen die Tabelle des Hügels, die dem Schach am nächsten kommt.
 */
export const VARIANTENSKALEN: Readonly<
  Record<string, readonly (readonly [ziel: number, grund: number])[]>
> = {
  "3check": [
    [380, 0],
    [600, 120],
    [775, 300],
    [972, 500],
    [1200, 750],
    [1580, 1150],
    [1792, 1600],
    [2098, 2000],
    [2425, 2400],
    [3000, 3000],
  ],
  atomic: [
    [380, 0],
    [520, 100],
    [646, 250],
    [815, 500],
    [984, 700],
    [1087, 900],
    [1185, 1200],
    [1361, 1600],
    [1715, 2000],
    [2032, 2400],
    [3000, 3000],
  ],
  kingofthehill: [
    [380, 0],
    [475, 150],
    [513, 300],
    [730, 600],
    [961, 900],
    [1144, 1100],
    [1257, 1300],
    [1446, 1600],
    [1702, 2000],
    [2041, 2400],
    [3000, 3000],
  ],
  // Falke und Bison und Drache: gemessen am 13.12.2026 (16 Partien je Paarung). Dieselbe Stufe
  // spielt in Falke und Bison deutlich stärker als im Hügel (mehr Figuren, mehr Taktik); im Drachen
  // etwa wie dort. Drache ohne N100 (lag mit 345 im Rauschen unter dem Zufall).
  seirawan: [
    [380, 0],
    [439, 100],
    [588, 300],
    [787, 500],
    [1008, 700],
    [1208, 900],
    [1410, 1100],
    [1701, 1300],
    [2067, 1600],
    [2414, 2000],
    [2845, 2400],
    [3000, 3000],
  ],
  drache: [
    [380, 0],
    [457, 300],
    [546, 500],
    [683, 700],
    [848, 900],
    [1130, 1100],
    [1328, 1300],
    [1639, 1600],
    [2100, 2000],
    [2421, 2400],
    [3000, 3000],
  ],
  antichess: [
    [380, 0],
    [400, 100],
    [479, 250],
    [498, 500],
    [558, 700],
    [647, 900],
    [715, 1100],
    [802, 1300],
    [1051, 1600],
    [1256, 2000],
    [1505, 2400],
    [3000, 3000],
  ],
  // Königsrennen: gemessen am 27.12.2026 (16 Partien je Paarung). Bis Stufe 700 kaum besser als
  // Zufall, weil nichts sofort verliert (N100 bis N500 liegen im Rauschen bei 480 bis 510 und
  // stehen als ein Punkt); erst mit etwas Vorausschau läuft der König zielstrebig.
  racingkings: [
    [380, 0],
    [490, 300],
    [540, 700],
    [794, 900],
    [913, 1100],
    [1176, 1300],
    [1355, 1600],
    [1894, 2000],
    [2199, 2400],
    [3000, 3000],
  ],
};
const STANDARDSKALA = "kingofthehill";
/** Ab dieser Tiefe genügen die besten Züge (die anderen haben bei kleinem tau kein Gewicht). */
const TIEF_AB = 8;
/** Alle legalen Züge bewerten (die Engine begrenzt MultiPV selbst auf die Zahl der Züge). */
export const ALLE_ZUEGE = 256;
const BESTE_ZUEGE = 8;
/** Wert eines Matts in Bauern (weit über jeder Bewertung) und Hundertstel je Bauer. */
const MATT_BAUERN = 1000;
const CENTIPAWNS_JE_BAUER = 100;

/** Lineare Zwischenstelle von a nach b beim Anteil t (0 bis 1). */
const zwischen = (a: number, b: number, t: number): number => a + (b - a) * t;

/**
 * Die beiden Nachbarpunkte einer Tabelle um x (erste Spalte aufsteigend) und der Anteil t
 * dazwischen; außerhalb zweimal der Randpunkt.
 */
function nachbarn<T extends readonly number[]>(tabelle: readonly T[], x: number): [T, T, number] {
  const oben = tabelle.findIndex((p) => (p[0] ?? 0) >= x);
  const letzter = tabelle[tabelle.length - 1] as T;
  const b = oben < 0 ? letzter : (tabelle[oben] as T);
  const a = oben < 0 ? letzter : oben === 0 ? b : (tabelle[oben - 1] as T);
  const xa = a[0] ?? 0;
  const xb = b[0] ?? 0;
  return [a, b, xb === xa ? 0 : Math.min(1, Math.max(0, (x - xa) / (xb - xa)))];
}

/**
 * Tiefe, Breite, tau und Zufallsanteil einer Stufe der Grundleiter.
 * Beispiel: 500 → Tiefe 1, tau 10 (fast beliebig, aber selten ein Einzügerverlust);
 * 150 → Tiefe 1, tau 100, jeder zweite Zug zufällig. Sonderfall: außerhalb der Rand.
 */
export function grundleiter(stufe: number): Variantengrundschicht {
  const [[, tiefeA, tauA, anteilA], [, tiefeB, tauB, anteilB], t] = nachbarn(GRUNDLEITER, stufe);
  const tiefe = Math.round(zwischen(tiefeA, tiefeB, t));
  const tau = Math.exp(zwischen(Math.log(tauA), Math.log(tauB), t));
  const zufallsanteil = zwischen(anteilA, anteilB, t);
  return { tiefe, tau, zufallsanteil, breite: tiefe >= TIEF_AB ? BESTE_ZUEGE : ALLE_ZUEGE };
}

/**
 * Stufe der Grundleiter für eine Ziel-Elo in einer Variante (Tabelle VARIANTENSKALEN).
 * Beispiel: Atom 815 → 500; Räuber 647 → 900 (im Räuberschach braucht dieselbe Elo mehr Tiefe).
 */
export function leiterstufe(elo: number, uciVariante?: string): number {
  const skala = VARIANTENSKALEN[uciVariante ?? ""] ?? VARIANTENSKALEN[STANDARDSKALA] ?? [];
  const [[, grundA], [, grundB], t] = nachbarn(skala, elo);
  return zwischen(grundA, grundB, t);
}

/**
 * Tiefe, Breite, tau und Zufallsanteil für die Elo der Begegnung in einer Variante.
 * Beispiel: Drei-Schach 500 → Leiterstufe etwa 65, also drei von vier Zügen zufällig, die anderen
 * fast beliebig ohne Einzügerverlust. Sonderfall: ohne Variante die Tabelle des Hügels.
 */
export function variantengrundschicht(elo: number, uciVariante?: string): Variantengrundschicht {
  return grundleiter(leiterstufe(elo, uciVariante));
}

/** Wert eines Kandidaten in Bauern aus Sicht der Seite am Zug (Matt weit über allem). */
export function inBauern(k: Variantenkandidat): number {
  if ("cp" in k.wert) return k.wert.cp / CENTIPAWNS_JE_BAUER;
  const n = k.wert.matt;
  return Math.sign(n) * (MATT_BAUERN - Math.abs(n));
}

/**
 * Wählt unter den Kandidaten der Engine gewichtet zufällig mit dem Kern (1 + Verlust/tau)^(−1);
 * mit dem Zufallsanteil der Schicht stattdessen gleich verteilt unter allen.
 * Ausgabe: der Zug (UCI) oder null ohne Kandidaten.
 * Beispiel: Verluste 0 und 3 Bauern bei tau 1 → Gewichte 1 und 1/4.
 * Sonderfall: Zufall 0 ergibt immer den besten Zug; ohne Zufallsanteil wird nur einmal gezogen.
 */
export function waehleVariantenzug(
  kandidaten: readonly Variantenkandidat[],
  schicht: Pick<Variantengrundschicht, "tau" | "zufallsanteil">,
  zufall: () => number,
): string | null {
  if (kandidaten.length > 0 && schicht.zufallsanteil > 0 && zufall() < schicht.zufallsanteil) {
    return kandidaten[Math.floor(zufall() * kandidaten.length)]?.zug ?? null;
  }
  const tau = schicht.tau;
  const bester = Math.max(...kandidaten.map(inBauern));
  const liste = kandidaten
    .map((k) => ({ uci: k.zug, verlust: bester - inBauern(k) }))
    .sort((x, y) => x.verlust - y.verlust);
  return gewichteteZugwahl(liste, tau, zufall, 1)?.uci ?? null;
}
