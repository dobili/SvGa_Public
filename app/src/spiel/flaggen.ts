/**
 * Flaggen: der Bully-Modus der Bots (Spielen auf Zeit in verlorener Stellung).
 *
 * Rolle im Gesamtbild: Bullies des Schach-Abenteuers (Entscheidung des Autors 10.12.2026,
 * docs/spiel/auftraege/bullies_10-12.md). Hat der Bully deutlich mehr Zeit als der Leser, steht
 * aber klar schlechter, rechnet er nicht mehr, sondern zieht fast sofort: sichere statt beste
 * Züge, Schachs aus Trotz, Mauern, mit dem nackten König die Ecke suchen (Patt). So gewinnen
 * Blitzspieler im Netz verlorene Partien auf Zeit; der Leser lernt, schnell und einfach zu
 * gewinnen. Die Regeln stehen hier rein und ohne Engine; die Partie ruft sie in
 * ui/komponenten/partie/botflaggen.ts, die Messung in spiel/flaggen.messung.ts.
 * Regel: Kapitel 12, Zeiteinteilung (Zeit ist ein Teil der Stellung; in Zeitnot einfach spielen).
 * Abhängigkeiten: spiel/zuege.ts, spiel/stellungsbau.ts, chessops.
 */
import type { Color } from "chessops/types";
import type { Partiezug } from "./partie";
import { mitAmZug } from "./stellungsbau";
import { fenNach, regelstellung, uciZuSan } from "./zuege";

/** Klar schlechter: Die Engine sieht den Bully mindestens so viele Bauern hinten. */
export const FLAGGEN_AB_BAUERN = 2;
/** Mehr Zeit: Der Bully hat mindestens so viel mal die Restzeit des Lesers. */
export const FLAGGEN_ZEITFAKTOR = 1.5;
/** Und mindestens so viel mehr in Millisekunden (sonst lohnt Flaggen nicht). */
export const FLAGGEN_VORSPRUNG_MS = 10_000;
/** Erst wenn der Leser weniger als so viel hat, spielt der Bully auf Zeit. */
export const FLAGGEN_LESER_UNTER_MS = 90_000;
/** Sicher heißt: höchstens so viele Bauern schlechter als der beste Zug. */
export const FLAGGEN_SICHER_BAUERN = 1;
/** Anteil der Trotzschachs, wenn ein sicheres Schach da ist. */
export const TROTZSCHACH_ANTEIL = 0.6;
/** Bedenkzeit eines Flaggzuges: so schnell wie ein Bulletspieler (kürzeste und längste). */
export const FLAGGZUG_MS: readonly [number, number] = [150, 600];

/** Wie der Bully einen Zug beim Flaggen ausgesucht hat (für Tischsprüche und die Messung). */
export type Flaggart = NonNullable<Partiezug["flagg"]>;

/** Alle Flaggarten (für das Lesen gespeicherter Partien). */
const FLAGGARTEN: readonly Flaggart[] = ["patt", "schach", "mauern", "sicher"];

/** Die Flaggart eines gespeicherten Zuges als Teil des Zuges; leer, wenn keine gültige da ist. */
export function flaggteil(roh: unknown): { flagg?: Flaggart } {
  const art = FLAGGARTEN.find((a) => a === roh);
  return art ? { flagg: art } : {};
}

/** Ein Kandidat der Engine: Zug und Wert aus Sicht des Bullys in Bauern. */
export interface Flaggkandidat {
  readonly uci: string;
  readonly wert: number;
}

/**
 * Reicht die Uhr zum Flaggen? Erst diese billige Prüfung, dann die Bewertung (flaggt).
 * Beispiel: Bully 2:10, Leser 0:40 → ja; Bully 0:50, Leser 0:40 → nein (zu wenig Vorsprung).
 */
export function uhrZumFlaggen(botRestMs: number | null, leserRestMs: number | null): boolean {
  if (botRestMs === null || leserRestMs === null) return false;
  return (
    leserRestMs < FLAGGEN_LESER_UNTER_MS &&
    botRestMs >= leserRestMs * FLAGGEN_ZEITFAKTOR &&
    botRestMs - leserRestMs >= FLAGGEN_VORSPRUNG_MS
  );
}

/**
 * Flaggt der Bully jetzt? Uhr wie uhrZumFlaggen und Stellung klar schlechter (bester Kandidat
 * höchstens −FLAGGEN_AB_BAUERN aus seiner Sicht).
 * Beispiel: Uhr reicht, Engine −3,4 → ja; Engine −0,8 → nein (dann spielt er normal).
 */
export function flaggt(
  botRestMs: number | null,
  leserRestMs: number | null,
  besterWert: number,
): boolean {
  return uhrZumFlaggen(botRestMs, leserRestMs) && besterWert <= -FLAGGEN_AB_BAUERN;
}

/** Bedenkzeit eines Flaggzuges, zufällig zwischen den Grenzen von FLAGGZUG_MS. */
export function flaggBedenkzeit(zufall: () => number): number {
  const [kurz, lang] = FLAGGZUG_MS;
  return Math.round(kurz + (lang - kurz) * zufall());
}

/** Hat die Seite nur noch den König und Bauern, die nicht ziehen können? Dann sucht sie das Patt. */
export function nurNochKoenig(fen: string): boolean {
  const pos = regelstellung(fen);
  if (!pos) return false;
  const farbe: Color = pos.turn;
  const eigene = pos.board[farbe];
  const figuren = eigene.diff(pos.board.king).diff(pos.board.pawn);
  if (figuren.nonEmpty()) return false;
  for (const feld of eigene.intersect(pos.board.pawn)) {
    if (pos.dests(feld).nonEmpty()) return false;
  }
  return true;
}

/** Felder, auf die der König der Seite nach dem Zug noch könnte (weniger heißt näher am Patt). */
function koenigsfreiheit(fen: string, uci: string, farbe: Color): number {
  const san = uciZuSan(fen, uci);
  const danach = san ? fenNach(fen, san) : null;
  const pos = danach ? regelstellung(mitAmZug(danach, farbe)) : null;
  const koenig = pos?.board.kingOf(farbe);
  if (!pos || koenig === undefined) return Number.POSITIVE_INFINITY;
  return pos.dests(koenig).size();
}

/** Ein zufälliges Element (die Liste ist nicht leer). */
function eines<T>(liste: readonly T[], zufall: () => number): T {
  return liste[Math.min(Math.floor(zufall() * liste.length), liste.length - 1)] as T;
}

/** Ein ruhiger Figurenzug: kein Schlag, kein Bauer, kein Schach (die Stellung bleibt zu). */
function ruhig(san: string): boolean {
  return !san.includes("x") && !/^[a-h]/.test(san) && !/[+#]/.test(san);
}

/**
 * Der Zug des Bullys beim Flaggen.
 *
 * Eingaben: Stellung (Bully am Zug), Kandidaten der Engine mit Wert aus seiner Sicht, Zufall.
 * Ausgabe: Zug und Art, null ohne Kandidaten. Sicher sind Kandidaten höchstens
 * FLAGGEN_SICHER_BAUERN hinter dem besten. Vorrang: (1) nur noch der König: der sichere Zug, nach
 * dem er am wenigsten Felder hat (Pattsuche); (2) ein sicheres Schach mit TROTZSCHACH_ANTEIL;
 * (3) ein ruhiger Figurenzug (Mauern); (4) irgendein sicherer Zug.
 * Beispiel: Turm weniger, Kandidaten Te1+ (−3,1), Kg2 (−3,0), h4 (−4,5) → meist Te1+, sonst Kg2.
 */
export function flaggzug(
  fen: string,
  kandidaten: readonly Flaggkandidat[],
  zufall: () => number,
): { uci: string; art: Flaggart } | null {
  const mitSan = kandidaten
    .map((k) => ({ ...k, san: uciZuSan(fen, k.uci) }))
    .filter((k): k is Flaggkandidat & { san: string } => k.san !== null);
  if (mitSan.length === 0) return null;
  const bester = Math.max(...mitSan.map((k) => k.wert));
  const sicher = mitSan.filter((k) => k.wert >= bester - FLAGGEN_SICHER_BAUERN);
  const pos = regelstellung(fen);
  if (pos && nurNochKoenig(fen)) {
    const enge = sicher
      .map((k) => ({ uci: k.uci, frei: koenigsfreiheit(fen, k.uci, pos.turn) }))
      .sort((a, b) => a.frei - b.frei);
    if (enge[0]) return { uci: enge[0].uci, art: "patt" };
  }
  const schachs = sicher.filter((k) => /[+#]/.test(k.san));
  if (schachs.length > 0 && zufall() < TROTZSCHACH_ANTEIL) {
    return { uci: eines(schachs, zufall).uci, art: "schach" };
  }
  const ruhige = sicher.filter((k) => ruhig(k.san));
  if (ruhige.length > 0) return { uci: eines(ruhige, zufall).uci, art: "mauern" };
  return { uci: eines(sicher, zufall).uci, art: "sicher" };
}
