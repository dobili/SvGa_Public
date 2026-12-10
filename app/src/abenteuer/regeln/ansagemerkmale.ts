/**
 * Merkmale einer Partie aus Sicht des Gegners, damit sich prüfen lässt, ob er spielt, wie er es
 * ankündigt (Ansage gegen Spiel, Spieltest Akt 1 und 2, Bündel E und 9, 8.12.2026).
 *
 * Warum: Im Spieltest sagte Clara „Im zweiten Zug geht sie los“ und zog die Dame nie früh, Jakob
 * kündigte Tauschen an und tauschte nie, Henry „Schach, Schach, Schach“ gab kein Schach, Mama
 * „Damengambit“ spielte kein c4. Die Prüfung (pipeline/abenteuer/ansage.py für die Texte,
 * abenteuer/ansagen.messung.ts für die Partien) braucht zählbare Merkmale: früher Damenzug,
 * Schachs, Abtausch, Damentausch, Damenverlust, früher Königszug ohne Not, Gabel, gespielte Linie.
 *
 * Rolle im Gesamtbild: Reine Funktionen über eine Zugliste in SAN; keine Engine. Der Messlauf
 * zählt die Merkmale über viele Partien und vergleicht die Anteile mit inhalte/abenteuer/ansagen.json.
 * Abhängigkeiten: chessops, schach/stellung.ts (Figurenwerte).
 * Regel: Kapitel 1, Zählen von Angreifern und Verteidigern (gleicher Abtausch: gleich wertvolle
 * Figuren wechseln, Springer und Läufer gelten gleich viel).
 */
import { attacks } from "chessops/attacks";
import { Chess } from "chessops/chess";
import { parseFen } from "chessops/fen";
import { parseSan } from "chessops/san";
import type { Color, Role, Square } from "chessops/types";
import { FIGURENWERT } from "../../schach/stellung";

/** So viele Halbzüge zählen (Eröffnung und frühes Mittelspiel, dort spielen Ansagen). */
export const MERKMAL_HALBZUEGE = 40;
/** Ein früher Damenzug: bis zum so vielten eigenen Zug. */
export const DAME_FRUEH_BIS = 4;
/** Ein früher Königszug ohne Not: bis zum so vielten eigenen Zug. */
export const KOENIG_FRUEH_BIS = 10;
/** Höchster Wertunterschied eines gleichen Abtauschs (Läufer gegen Springer zählt gleich). */
const GLEICH = 0;
/** Ab diesem Wert zählt eine angegriffene Figur für eine Gabel (Leichtfigur und mehr). */
const GABELWERT = 3;

/** Die Merkmale einer Partie aus Sicht des Gegners (alle in den ersten MERKMAL_HALBZUEGE). */
export interface Partiemerkmale {
  /** Eigener Zug, in dem die Dame zuerst zieht (1 = erster eigener Zug), null: nie. */
  readonly ersterDamenzug: number | null;
  readonly schachs: number;
  /** Gleiche Abtausche, die der Gegner mit einem Schlag begonnen hat. */
  readonly abtausche: number;
  /** Die Damen wurden getauscht, und der Gegner hat zuerst geschlagen. */
  readonly damentauschSelbst: boolean;
  readonly damentausch: boolean;
  /** Die Dame des Gegners ging verloren, ohne dass gleich danach die andere fiel. */
  readonly dameVerloren: boolean;
  /**
   * Der Gegner verlor eine Figur (ab Leichtfigur), ohne im Halbzug davor oder danach eine
   * mindestens gleich wertvolle zu schlagen (Einsteller; Schlussrunde 8.12.2026, Clubchefs).
   */
  readonly figurEingestellt: boolean;
  /** Ein Königszug ohne Rochade, ohne Schach davor, bis KOENIG_FRUEH_BIS. */
  readonly koenigFrueh: boolean;
  /** Der Gegner hat rochiert (Ansage „Mein König bleibt in der Mitte“). */
  readonly rochiert: boolean;
  /** Züge, nach denen die gezogene Figur zwei wertvolle Figuren (oder König und eine) angreift. */
  readonly gabeln: number;
  /** Wie viele Halbzüge die Partie einer Linie folgt (0 ohne Linie). */
  readonly linienlaenge: number;
}

/** Stellung aus einer FEN; wirft bei Unsinn (die Partien kommen aus dem Messlauf). */
function stellungAus(fen: string): Chess {
  const setup = parseFen(fen);
  if (setup.isErr) throw new Error(`FEN unlesbar: ${fen}`);
  const pos = Chess.fromSetup(setup.value);
  if (pos.isErr) throw new Error(`FEN regelwidrig: ${fen}`);
  return pos.value;
}

/** Ein ausgeführter Halbzug mit allem, was die Merkmale brauchen. */
interface Halbzug {
  readonly farbe: Color;
  readonly rolle: Role;
  readonly nach: Square;
  readonly geschlagen: Role | null;
  readonly rochade: boolean;
  readonly schach: boolean;
  readonly imSchachDavor: boolean;
  /** Werte der gegnerischen Figuren, die die gezogene Figur danach angreift. */
  readonly angegriffen: readonly number[];
  readonly san: string;
}

/** Werte der Figuren der anderen Seite, die die Figur auf `feld` angreift. */
function angegriffeneWerte(pos: Chess, feld: Square): number[] {
  const figur = pos.board.get(feld);
  if (!figur) return [];
  const ziele = attacks(figur, feld, pos.board.occupied).intersect(
    pos.board[figur.color === "white" ? "black" : "white"],
  );
  return [...ziele].map((f) => FIGURENWERT[pos.board.getRole(f) ?? "pawn"]);
}

/** Spielt die Züge und hält jeden Halbzug fest; ein unlesbarer Zug beendet die Liste. */
export function halbzuegeAus(startFen: string, zuege: readonly string[]): Halbzug[] {
  const pos = stellungAus(startFen);
  const aus: Halbzug[] = [];
  for (const san of zuege.slice(0, MERKMAL_HALBZUEGE)) {
    const zug = parseSan(pos, san);
    if (!zug || !("from" in zug)) break;
    const rolle = pos.board.getRole(zug.from) ?? "pawn";
    const ziel = pos.board.get(zug.to);
    const farbe = pos.turn;
    const rochade = rolle === "king" && ziel?.role === "rook" && ziel.color === farbe;
    const imSchachDavor = pos.isCheck();
    const geschlagen = rochade ? null : (ziel?.role ?? (san.includes("x") ? "pawn" : null));
    pos.play(zug);
    const angegriffen = rochade ? [] : angegriffeneWerte(pos, zug.to);
    const schach = pos.isCheck();
    aus.push({
      farbe,
      rolle,
      nach: zug.to,
      geschlagen,
      rochade,
      schach,
      imSchachDavor,
      angegriffen,
      san,
    });
  }
  return aus;
}

/** Ist der Halbzug i ein Schlag, den der nächste auf demselben Feld gleich wertvoll beantwortet? */
function gleicherAbtausch(z: readonly Halbzug[], i: number): boolean {
  const erster = z[i];
  const zweiter = z[i + 1];
  if (!erster?.geschlagen || !zweiter?.geschlagen || zweiter.nach !== erster.nach) return false;
  return Math.abs(FIGURENWERT[erster.geschlagen] - FIGURENWERT[zweiter.geschlagen]) <= GLEICH;
}

/** Wert ab dem eine verlorene Figur als eingestellt zählt (Leichtfigur, Kapitel 1). */
const FIGUR_AB = 3;

/**
 * Verliert der Gegner eine Figur ab Leichtfigur, ohne im Halbzug davor oder danach mindestens
 * gleich viel zu schlagen? Beispiel: 6. Lg5? h6 7. … Lxf6 fällt nicht darunter (Tausch), Lg5 hxg5
 * ohne Rückschlag schon.
 */
function figurverlust(z: readonly Halbzug[], gegner: Color): boolean {
  return z.some((h, i) => {
    if (h.farbe === gegner || !h.geschlagen) return false;
    const wert = FIGURENWERT[h.geschlagen];
    if (wert < FIGUR_AB) return false;
    const ausgleich = (x: Halbzug | undefined) =>
      x?.farbe === gegner && x.geschlagen !== null && FIGURENWERT[x.geschlagen] >= wert;
    return !ausgleich(z[i - 1]) && !ausgleich(z[i + 1]);
  });
}

/** Fällt die Dame des Gegners, ohne dass im Halbzug davor oder danach die andere fällt? */
function damenverlust(z: readonly Halbzug[], gegner: Color): boolean {
  return z.some((h, i) => {
    if (h.farbe === gegner || h.geschlagen !== "queen") return false;
    const davor = z[i - 1];
    const danach = z[i + 1];
    return davor?.geschlagen !== "queen" && danach?.geschlagen !== "queen";
  });
}

/** Tauscht der Gegner die Damen (er schlägt zuerst, die andere Seite schlägt zurück)? */
function damentauschVon(z: readonly Halbzug[], seite: Color): boolean {
  return z.some(
    (h, i) => h.farbe === seite && h.geschlagen === "queen" && z[i + 1]?.geschlagen === "queen",
  );
}

/** Ist der Halbzug eine Gabel: die gezogene Figur greift zwei Figuren ab Leichtfigur an (der König zählt mit)? */
function istGabel(h: Halbzug): boolean {
  return h.angegriffen.filter((w) => w >= GABELWERT).length >= 2;
}

/** So viele eigene Züge einer Systemeröffnung müssen stehen, damit die Ansage als erfüllt gilt. */
export const SYSTEMZUEGE = 2;

/**
 * Spielt der Gegner seine Systemeröffnung, gleich was der Leser zieht? Verglichen werden nur die
 * eigenen Züge (erster Halbzug ab der Grundstellung: Weiß), bis SYSTEMZUEGE oder bis die Linie
 * endet. Warum: Bei einer Systemeröffnung („Ich renn dir die Bauern ins Gesicht“) zählt, was der
 * Gegner zieht; das volle Präfix (linienlaengeIn) verlangte, dass auch der Leser mitspielt
 * (Messlauf der Bullies, 10.12.2026). Beispiel: Linie e4 e5 f4, gespielt e4 c5 f4 → ja.
 */
export function systemtreu(
  zuege: readonly string[],
  linie: readonly string[],
  gegnerWeiss: boolean,
): boolean {
  const rest = gegnerWeiss ? 0 : 1;
  const eigen = (folge: readonly string[]) => folge.filter((_, i) => i % 2 === rest);
  const soll = eigen(linie).slice(0, SYSTEMZUEGE);
  const ist = eigen(zuege);
  return soll.length > 0 && soll.every((san, i) => ist[i] === san);
}

/** Wie viele Halbzüge die Partie der Linie folgt (Präfix). */
export function linienlaengeIn(zuege: readonly string[], linie: readonly string[]): number {
  let n = 0;
  while (n < linie.length && zuege[n] === linie[n]) n += 1;
  return n;
}

/**
 * Die Merkmale einer Partie aus Sicht des Gegners.
 * Eingaben: Startstellung, Züge in SAN, Farbe des Gegners, Linie der Eröffnung (leer: keine).
 * Beispiel: Grundstellung, e4 e5 Qh5 Nc6 Bc4 Nf6 Qxf7#, Gegner Weiß, Linie e4 e5 Qh5 →
 * ersterDamenzug 2, schachs 1, linienlaenge 3.
 */
export function partiemerkmale(
  startFen: string,
  zuege: readonly string[],
  gegner: Color,
  linie: readonly string[] = [],
): Partiemerkmale {
  const z = halbzuegeAus(startFen, zuege);
  const eigene = z.filter((h) => h.farbe === gegner);
  const damenzug = eigene.findIndex((h) => h.rolle === "queen");
  const fruehKoenig = eigene
    .slice(0, KOENIG_FRUEH_BIS)
    .some((h) => h.rolle === "king" && !h.rochade && !h.imSchachDavor);
  const andere: Color = gegner === "white" ? "black" : "white";
  return {
    ersterDamenzug: damenzug < 0 ? null : damenzug + 1,
    schachs: eigene.filter((h) => h.schach).length,
    abtausche: z.filter((h, i) => h.farbe === gegner && gleicherAbtausch(z, i)).length,
    damentauschSelbst: damentauschVon(z, gegner),
    damentausch: damentauschVon(z, gegner) || damentauschVon(z, andere),
    dameVerloren: damenverlust(z, gegner),
    figurEingestellt: figurverlust(z, gegner),
    koenigFrueh: fruehKoenig,
    rochiert: eigene.some((h) => h.rochade),
    gabeln: eigene.filter(istGabel).length,
    linienlaenge: linie.length ? linienlaengeIn(zuege, linie) : 0,
  };
}
