/**
 * Ausgaben der Engine (UCI-Protokoll) lesen.
 *
 * Rolle im Gesamtbild: Stockfish meldet seine Rechnung als Textzeilen („info depth 12 … pv e2e4“).
 * Dieses Modul macht daraus Werte, die der Engine-Dienst weitergibt. Rein und ohne Engine testbar.
 * Abhängigkeiten: keine.
 */

/** Ein Wert der Engine: Bauerneinheiten oder Matt in n Zügen. Immer aus Sicht von Weiß. */
export type Wert =
  | { readonly art: "bauern"; readonly bauern: number }
  | { readonly art: "matt"; readonly zuege: number };

/** Eine Variante der Engine: Wert und Zugfolge (UCI-Schreibweise wie „e2e4“). */
export interface Variante {
  readonly nummer: number;
  readonly wert: Wert;
  readonly zuege: readonly string[];
}

/** Gelesene Infozeile. */
export interface Infozeile {
  readonly tiefe: number;
  readonly variante: Variante;
  readonly knotenJeSekunde: number;
}

/** Hundertstel Bauern je Bauerneinheit („cp“ heißt centipawns). */
const HUNDERTSTEL_JE_BAUER = 100;

/** Liest den Wert hinter „score“. Die Engine wertet aus Sicht der Seite am Zug. */
function leseWert(teile: readonly string[], weissAmZug: boolean): Wert | null {
  const stelle = teile.indexOf("score");
  const art = teile[stelle + 1];
  const zahl = Number(teile[stelle + 2]);
  if (stelle < 0 || !Number.isFinite(zahl)) {
    return null;
  }
  const vorzeichen = weissAmZug ? 1 : -1;
  if (art === "cp") {
    return { art: "bauern", bauern: (vorzeichen * zahl) / HUNDERTSTEL_JE_BAUER };
  }
  return art === "mate" ? { art: "matt", zuege: vorzeichen * zahl } : null;
}

/** Liest die Zahl hinter einem Schlüsselwort, etwa „depth 12“. */
function zahlNach(teile: readonly string[], schluessel: string, ersatz: number): number {
  const stelle = teile.indexOf(schluessel);
  const zahl = stelle < 0 ? Number.NaN : Number(teile[stelle + 1]);
  return Number.isFinite(zahl) ? zahl : ersatz;
}

/**
 * Liest eine Infozeile der Engine.
 *
 * Warum: Werte sollen in der App immer aus Sicht von Weiß erscheinen (Konzept 8.1), die Engine
 * rechnet aber aus Sicht der Seite am Zug. Deshalb wird bei Schwarz am Zug das Vorzeichen gedreht.
 * Eingaben: Zeile, ob Weiß am Zug ist.
 * Ausgabe: Infozeile oder null (Zeilen ohne Variante, Zwischenstände mit „lowerbound“ und
 * „upperbound“ werden übergangen, weil sie keinen genauen Wert tragen).
 * Beispiel: „info depth 10 multipv 1 score cp -25 … pv c5d4“ bei Schwarz am Zug → +0,25 für Weiß.
 */
export function leseInfozeile(zeile: string, weissAmZug: boolean): Infozeile | null {
  const teile = zeile.trim().split(/\s+/);
  if (
    teile[0] !== "info" ||
    !teile.includes("pv") ||
    teile.includes("lowerbound") ||
    teile.includes("upperbound")
  ) {
    return null;
  }
  const wert = leseWert(teile, weissAmZug);
  if (!wert) {
    return null;
  }
  const zuege = teile.slice(teile.indexOf("pv") + 1);
  return {
    tiefe: zahlNach(teile, "depth", 0),
    knotenJeSekunde: zahlNach(teile, "nps", 0),
    variante: { nummer: zahlNach(teile, "multipv", 1), wert, zuege },
  };
}

/** Die zuletzt genannte Infozeile je erstem Zug, solange ein Auftrag läuft. */
export type Zeilenspeicher = Map<string, Infozeile>;

/** Merkt sich eine Infozeile unter ihrem ersten Zug; die neueste steht am Ende. */
export function merkeZeile(speicher: Zeilenspeicher, info: Infozeile): void {
  const zug = info.variante.zuege[0] ?? "";
  speicher.delete(zug);
  speicher.set(zug, info);
}

/**
 * Die Varianten eines Auftrags in der Reihenfolge der Engine, höchstens `anzahl`, jeder Zug einmal.
 *
 * Warum: Endet die Rechenzeit mitten in einer Tiefe, stammen die Zeilen aus zwei Tiefen. Tauschen
 * dabei zwei Züge den Platz, stand früher ein Zug doppelt da und der andere fehlte (App-Prüfung,
 * 22.12.2026: „–“ statt eines Werts bei den Kandidaten zu Abb. 12.1). Je Platz gilt die neueste
 * Zeile; bleibt ein Platz leer, rückt der verdrängte Zug mit der größten Tiefe nach.
 * Beispiel: Tiefe 14 „1. Lxh7+, 2. Db1“, dann Tiefe 15 nur noch „1. Db1“ → Db1, Lxh7+.
 */
export function ordneVarianten(speicher: Zeilenspeicher, anzahl: number): Variante[] {
  const neuesteZuerst = [...speicher.values()].reverse();
  const jePlatz = new Map<number, Infozeile>();
  for (const info of neuesteZuerst)
    if (!jePlatz.has(info.variante.nummer)) jePlatz.set(info.variante.nummer, info);
  const gueltige = [...jePlatz.values()];
  const verdraengte = neuesteZuerst
    .filter((info) => !gueltige.includes(info))
    .sort((a, b) => b.tiefe - a.tiefe)
    .slice(0, Math.max(0, anzahl - gueltige.length));
  // Bei gleichem Platz steht die gültige Zeile vor der verdrängten (sort ist stabil).
  return [...gueltige, ...verdraengte]
    .sort((a, b) => a.variante.nummer - b.variante.nummer)
    .slice(0, anzahl)
    .map((info, i) => ({ ...info.variante, nummer: i + 1 }));
}

/** Liest den Zug aus „bestmove e2e4 ponder e7e5“; „(none)“ heißt: kein legaler Zug. */
export function leseBesterZug(zeile: string): string | null | undefined {
  const treffer = /^bestmove\s+(\S+)/.exec(zeile.trim());
  if (!treffer?.[1]) {
    return undefined;
  }
  return treffer[1] === "(none)" ? null : treffer[1];
}
