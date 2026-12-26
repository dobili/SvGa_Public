/**
 * Züge für Partieformen mit Tasche im Spieler-Durchlauf: Drachenpartie in Summit City (S-Chess mit
 * Drachen, FEN „…[Dd]“) und Tandem im Pinewood Camp (Crazyhouse je Brett). chessops liest diese
 * Stellungen nicht (ERR_POCKETS); hier rechnet ffish, die Regelbibliothek von Fairy-Stockfish, mit
 * derselben variants.ini wie die App (spiel/varianten/maerchenfiguren.ts, maerchenregeln.ts).
 *
 * Warum: Der Durchlauf gab beide Partien auf (Drache: Stellung unlesbar; Tandem: kein Zug, nach
 * zwei Minuten Stillstand aufgegeben, Durchlauf Akt 4, 29.11.2026). Gespielt werden sollen sie
 * wie jede andere Partie, mit den Regeln, die auch die App benutzt.
 * Spielstärke: zwei Halbzüge tief nach Material (Figuren auf dem Brett und in der Tasche) und Matt,
 * bei Gleichstand fester Zufall. Das stellt keine Figur ein, spielt aber ohne Plan; ob die Partie
 * gewonnen oder verloren wird, ist dem Durchlauf gleich, sie soll nur regulär enden.
 * Abhängigkeiten: ffish-es6 (WebAssembly, in Node direkt aus der Datei geladen), eingabe.ts,
 * spiel/varianten/maerchenfiguren.ts (Abschnitt der variants.ini für den Drachen).
 * Beispiel: waehleVariantenzug("drache", DRACHE_START, new Set()) → etwa „g1f3d“ (Springer nach
 * f3, Drache auf g1 eingesetzt) oder ein Bauernzug.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import type { FairyStockfish } from "ffish-es6";
import { DRACHE_INI } from "../../src/spiel/varianten/maerchenfiguren";
import { tippe, type Lauf } from "./eingabe";

export type Brett = InstanceType<FairyStockfish["Board"]>;

/** Name bei Fairy-Stockfish je Variante der App; Tandem rechnet je Brett als Crazyhouse. */
const UCI_VARIANTE: Readonly<Record<string, string>> = {
  drache: "drache",
  falkeUndBison: "seirawan",
  tandem: "crazyhouse",
  // Räuberschach (Pinewood Camp, Ezra): Schlagzwang, wer alle Figuren los ist, gewinnt.
  raeuberschach: "antichess",
  // Eigene Regeln für Schlagen, Ziel oder Schach: Mit den Standardregeln las der Durchlauf falsche
  // Stellungen und tippte Züge, die es nicht gibt (Partienlauf 26.12.2026).
  atomschach: "atomic",
  dreischach: "3check",
  koenigDerHuegel: "kingofthehill",
  koenigsrennen: "racingkings",
};

/** Varianten, in denen weniger eigenes Material besser ist (Räuberschach). */
const UMGEKEHRT = new Set(["antichess"]);

/** Materialwert je Figur (FEN-Buchstabe klein): Drache = Dame + Springer, Falke, Bison. */
const WERT: Readonly<Record<string, number>> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
  h: 6,
  e: 8,
  d: 12,
};
/** Ein Matt zählt mehr als jedes Material. */
const MATT = 1000;
/**
 * Kleiner Zuschlag für das Einsetzen einer Märchenfigur beim Zug („g1f3d“): Im Material ändert es
 * nichts (die Tasche zählt mit), aber so kommt der Drache ins Spiel, wie es das Fest will.
 */
const BONUS = 0.5;
const EINSETZEN = /^[a-h][1-8][a-h][1-8][hed]$/;

let modul: FairyStockfish | null = null;

/** Lädt ffish einmal je Prozess (in Node mit der WebAssembly als Bytes) und meldet den Drachen an. */
async function ffish(): Promise<FairyStockfish> {
  if (modul) return modul;
  const lade = createRequire(import.meta.url);
  const { default: Module } = await import("ffish-es6");
  const geladen = await Module({
    wasmBinary: readFileSync(lade.resolve("ffish-es6/ffish.wasm")),
  } as Parameters<typeof Module>[0]);
  geladen.loadVariantConfig(DRACHE_INI);
  modul = geladen;
  return geladen;
}

/** Name der Variante bei Fairy-Stockfish, oder null, wenn der Durchlauf sie nicht kennt. */
export function uciVariante(variante: string | undefined): string | null {
  return UCI_VARIANTE[variante ?? ""] ?? null;
}

/**
 * Ein Brett für einen Aufruf; danach wird es freigegeben. `chess960`: Rochade als König schlägt
 * Turm (Schach960, Variantenprobe 13.12.2026).
 */
export async function mitBrett<T>(
  variante: string,
  fen: string,
  arbeit: (b: Brett) => T,
  chess960 = false,
): Promise<T> {
  const m = await ffish();
  const brett = new m.Board(variante, fen, chess960);
  try {
    return arbeit(brett);
  } finally {
    brett.delete();
  }
}

/**
 * Kurznotation ohne Schach- und Mattzeichen: Die App schreibt sie nach ihren Regeln („Qe5+“ im
 * Atomschach, „Kb8#“ am Ziel im Königsrennen), Fairy-Stockfish nicht immer (Variantenprobe).
 */
export function ohneZeichen(san: string): string {
  return san.replace(/[+#]$/, "");
}

/**
 * Die Stellung nach den Zügen der Partie (Kurznotation, wie die App sie speichert); null, wenn ein
 * Zug nicht passt. Beispiel: Drache-Start und ["Nf3/D"] → FEN mit Schwarz am Zug.
 */
export async function variantenstellung(
  variante: string,
  startFen: string,
  zuege: readonly string[],
  chess960 = false,
): Promise<string | null> {
  return mitBrett(
    variante,
    startFen,
    (brett) => {
      for (const san of zuege) {
        const uci = brett
          .legalMoves()
          .split(" ")
          .find((z) => z !== "" && ohneZeichen(brett.sanMove(z)) === ohneZeichen(san));
        if (!uci) return null;
        brett.push(uci);
      }
      return brett.fen();
    },
    chess960,
  );
}

/** Material aus Sicht von `farbe` („w“/„b“): Brett und Tasche (Großbuchstaben sind Weiß). */
function material(fen: string, farbe: string): number {
  const teil = fen.split(" ")[0] ?? "";
  let summe = 0;
  for (const z of teil) {
    const wert = WERT[z.toLowerCase()];
    if (wert === undefined) continue;
    const weiss = z !== z.toLowerCase();
    summe += (weiss === (farbe === "w") ? 1 : -1) * wert;
  }
  return summe;
}

/** Legale Züge der Stellung; Umwandlungen nur in die Dame (wie das Tippen sie wählt). */
function zuegeVon(brett: Brett): string[] {
  return brett
    .legalMoves()
    .split(" ")
    .filter((z) => z !== "" && !/^[a-h][1-8][a-h][1-8][rbn]$/.test(z));
}

/** Je Reihe, die der eigene König vor dem fremden liegt (Königsrennen); klein gegen eine Figur. */
const JE_REIHE = 0.6;

/** Vorsprung im Königsrennen, sonst 0. Ohne ihn liefen die Könige nie los, die Partie endete nicht. */
function laufwert(variante: string, fen: string, farbe: string): number {
  if (variante !== "racingkings") return 0;
  const reihen = (fen.split(" ")[0] ?? "").split("/");
  const reihe = (koenig: string) => reihen.findIndex((r) => r.includes(koenig));
  const vorsprung = reihe("k") - reihe("K"); // Reihe 8 steht vorn in der FEN
  return JE_REIHE * (farbe === "w" ? vorsprung : -vorsprung);
}

/** Wert nach dem Zug des Gegners aus Sicht von `farbe`: Matt, Patt, sonst Material (Räuberschach umgekehrt). */
function blattwert(brett: Brett, farbe: string, variante: string): number {
  const umgekehrt = UMGEKEHRT.has(variante);
  const amZug = brett.turn() === (farbe === "w");
  // Siege der Variante (König auf dem Hügel, drittes Schach, Explosion des Königs, Königsrennen)
  // kennt ffish selbst; ohne diese Abfrage galten sie als Remis (Variantenprobe 13.12.2026).
  const ergebnis = brett.isGameOver() ? brett.result() : "";
  if (ergebnis === "1-0" || ergebnis === "0-1")
    return (ergebnis === "1-0") === (farbe === "w") ? MATT : -MATT;
  if (brett.numberLegalMoves() === 0) {
    // Räuberschach: Wer nicht mehr ziehen kann, hat gewonnen.
    if (umgekehrt) return amZug ? MATT : -MATT;
    if (!brett.isCheck()) return 0;
    return amZug ? -MATT : MATT;
  }
  const wert = material(brett.fen(), farbe) + laufwert(variante, brett.fen(), farbe);
  return umgekehrt ? -wert : wert;
}

/** Wert des eigenen Zugs: die beste Antwort des Gegners zählt (zwei Halbzüge). */
function zugwert(brett: Brett, zug: string, farbe: string, variante: string): number {
  brett.push(zug);
  try {
    const antworten = brett.isGameOver() ? [] : zuegeVon(brett);
    if (antworten.length === 0) return blattwert(brett, farbe, variante);
    let schlechtester = Number.POSITIVE_INFINITY;
    for (const antwort of antworten) {
      brett.push(antwort);
      schlechtester = Math.min(schlechtester, blattwert(brett, farbe, variante));
      brett.pop();
    }
    return schlechtester;
  } finally {
    brett.pop();
  }
}

/**
 * Wählt einen legalen Zug (UCI wie Fairy-Stockfish: „g1f3d“, „N@e4“, „e1g1“), ohne die Züge in
 * `ohne` (schon abgelehnt). `zufall` liefert Zahlen in [0, 1) für die Wahl unter gleich guten.
 * Ausgabe: null, wenn es keinen Zug gibt.
 */
export async function waehleVariantenzug(
  variante: string,
  fen: string,
  ohne: ReadonlySet<string>,
  zufall: () => number,
  chess960 = false,
): Promise<string | null> {
  const farbe = fen.split(" ")[1] ?? "w";
  return mitBrett(
    variante,
    fen,
    (brett) => {
      const alle = zuegeVon(brett);
      const kandidaten = alle.filter((z) => !ohne.has(z));
      const liste = kandidaten.length > 0 ? kandidaten : alle;
      const werte = liste.map(
        (z) => zugwert(brett, z, farbe, variante) + (EINSETZEN.test(z) ? BONUS : 0),
      );
      const bester = Math.max(...werte);
      const gute = liste.filter((_, i) => werte[i] === bester);
      return gute[Math.floor(zufall() * gute.length)] ?? null;
    },
    chess960,
  );
}

/** So lange wartet der Spieler auf die Frage nach dem Einsetzen, wenn der Zug keinen Zusatz hat (ms). */
const ZUSATZ_OHNE_MS = 400;
const ZUSATZ_MIT_MS = 3000;

/** Beantwortet die Frage nach dem Einsetzen, falls sie kommt; true, wenn nichts fehlt. */
export async function waehleZusatz(lauf: Lauf, zusatz: string): Promise<boolean> {
  const wahl = lauf.seite.getByTestId("zusatzwahl");
  const frist = zusatz ? ZUSATZ_MIT_MS : ZUSATZ_OHNE_MS;
  const da = await wahl
    .waitFor({ state: "visible", timeout: frist })
    .then(() => true)
    .catch(() => false);
  if (!da) return zusatz === "";
  const knopf = lauf.seite.getByTestId(`zusatz-${zusatz || "ohne"}`);
  return tippe(lauf, knopf, `Einsetzen: ${zusatz || "ohne"}`);
}
