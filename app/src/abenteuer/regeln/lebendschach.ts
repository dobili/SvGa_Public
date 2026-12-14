/**
 * Lebendschach auf einem Rasenbrett der Karte (Wunsch des Autors, Befund 14 vom 14.12.2026,
 * Lichtung zwischen Crossroads und Pinewood): Auf dem Brett wird eine feste Partie nachgespielt.
 * Kinder in Westen sind die Figuren, der Held ist eine davon und geht nach Ansage auf sein
 * Zielfeld; die anderen ziehen von selbst, Geschlagene gehen vom Brett.
 *
 * Rolle im Gesamtbild: reine Regeln ohne Phaser und React (getestet in lebendschach.test.ts):
 * Daten lesen (inhalte/abenteuer/lebendschach.json, Format mit S2 abgestimmt), Felder des Bretts
 * auf der Karte, die Züge mit wechselnder Besetzung (wer ist welches Kind), Rochade, en passant,
 * Umwandlung. Den Ablauf steuert oberwelt/useLebendschach.ts, das Zeichnen
 * oberwelt/lebendschachschicht.ts.
 * Abhängigkeiten: chessops.
 * Beispiel: a1 = (9, 95), h8 = (16, 88) → „e4“ liegt auf (13, 92).
 */
import type { Role } from "chessops";
import { Chess } from "chessops/chess";
import { parseFen } from "chessops/fen";
import { parseSan } from "chessops/san";
import {
  kingCastlesTo,
  makeSquare,
  parseSquare,
  rookCastlesTo,
  squareFile,
  squareRank,
} from "chessops/util";

/** Ein Feld der Karte (Kachel). */
export interface Kartenfeld {
  readonly x: number;
  readonly y: number;
}

/** Eine Aufführung aus lebendschach.json. */
export interface Auffuehrung {
  readonly kennung: string;
  /** Karte, auf der das Brett liegt („wegCrossroadsPinewood.riesenbaeume“). */
  readonly karte: string;
  readonly a1: Kartenfeld;
  readonly h8: Kartenfeld;
  readonly fen: string;
  /** SAN ab der FEN, bis zum letzten Zug der Heldenfigur (danach optional weitere). */
  readonly zuege: readonly string[];
  /** Feld der Figur, die der Held spielt. */
  readonly held: string;
  /** Wer die Züge der Seite ansagt (Name einer Figur oder eines Statisten der Karte). */
  readonly sprecher: { readonly w: string; readonly b: string };
  /** Dialog nach Halbzug N (1 = erster Zug der Liste). */
  readonly zwischen: Readonly<Record<number, string>>;
  /** Dialog, wenn der Held auf ein falsches Feld tritt. */
  readonly falsch: string;
  /** Dialog nach dem letzten Zug (Szenenbilder bis zum Matt, Lohn). */
  readonly ende: string;
}

/** Eine Figur auf dem Rasenbrett; `id` bleibt über die Züge gleich (dasselbe Kind). */
export interface Steinfigur {
  readonly id: number;
  readonly quadrat: string;
  readonly farbe: "w" | "b";
  readonly rolle: Role;
  readonly held: boolean;
}

/** Ein Halbzug der Aufführung mit allen Bewegungen auf dem Brett. */
export interface Halbzug {
  readonly san: string;
  readonly farbe: "w" | "b";
  readonly figur: number;
  readonly von: string;
  readonly nach: string;
  /** Wer vom Brett geht (en passant: der Bauer neben dem Zielfeld). */
  readonly geschlagen: number | null;
  /** Rochade: der Turm geht mit. */
  readonly turm: { readonly figur: number; readonly von: string; readonly nach: string } | null;
  readonly umwandlung: Role | null;
  /** Zieht die Figur des Helden? Dann wartet der Ablauf auf ihn. */
  readonly heldZieht: boolean;
}

/** Ablauf einer Aufführung: Aufstellung vor dem ersten Zug und die Halbzüge. */
export interface Ablauf {
  readonly aufstellung: readonly Steinfigur[];
  readonly zuege: readonly Halbzug[];
}

/** So oft zieht die Figur des Helden (Wunsch des Autors). */
export const HELDZUEGE = 4;
const BRETTBREITE = 8;
/** Statt eines Namens vom Brett ins Leere: kein Feld. */
const KEIN_FELD = -1;

/**
 * Feld eines Quadrats auf der Karte. Die Ecken a1 und h8 legen Lage und Ausrichtung fest (Weiß
 * unten: a1 hat die größere Reihe). Beispiel siehe Dateikopf.
 */
export function feldAufKarte(a: Pick<Auffuehrung, "a1" | "h8">, quadrat: string): Kartenfeld {
  const q = parseSquare(quadrat) ?? 0;
  const sx = Math.sign(a.h8.x - a.a1.x) || 1;
  const sy = Math.sign(a.h8.y - a.a1.y) || -1;
  return { x: a.a1.x + sx * squareFile(q), y: a.a1.y + sy * squareRank(q) };
}

/** Quadrat zu einem Feld der Karte, oder null neben dem Brett. Beispiel: (13, 92) → „e4“. */
export function quadratAuf(a: Pick<Auffuehrung, "a1" | "h8">, feld: Kartenfeld): string | null {
  const sx = Math.sign(a.h8.x - a.a1.x) || 1;
  const sy = Math.sign(a.h8.y - a.a1.y) || -1;
  const linie = (feld.x - a.a1.x) * sx;
  const reihe = (feld.y - a.a1.y) * sy;
  if (linie < 0 || reihe < 0 || linie >= BRETTBREITE || reihe >= BRETTBREITE) return null;
  return makeSquare(reihe * BRETTBREITE + linie);
}

/** Aufstellung nach der FEN, Figuren von a1 bis h8 durchnummeriert. */
function aufstellungAus(pos: Chess, held: string): Steinfigur[] {
  const figuren: Steinfigur[] = [];
  for (const q of pos.board.occupied) {
    const p = pos.board.get(q);
    if (!p) continue;
    const quadrat = makeSquare(q);
    const farbe = p.color === "white" ? "w" : "b";
    figuren.push({ id: figuren.length, quadrat, farbe, rolle: p.role, held: quadrat === held });
  }
  return figuren;
}

/** Wer steht auf dem Quadrat? */
const auf = (figuren: readonly Steinfigur[], quadrat: string) =>
  figuren.find((f) => f.quadrat === quadrat) ?? null;

/** Bewegungen eines legalen Zugs: Rochade (König auf Turm in chessops), en passant, Umwandlung. */
function bewegungen(pos: Chess, von: number, nach: number) {
  const stein = pos.board.get(von);
  const ziel = pos.board.get(nach);
  const rochade = stein?.role === "king" && ziel?.role === "rook" && ziel.color === stein.color;
  if (rochade) {
    const seite = squareFile(nach) > squareFile(von) ? "h" : "a";
    const turm = { von: nach, nach: rookCastlesTo(stein.color, seite) };
    return { nach: kingCastlesTo(stein.color, seite), geschlagen: KEIN_FELD, turm };
  }
  const enPassant = stein?.role === "pawn" && !ziel && squareFile(von) !== squareFile(nach);
  const geschlagen = enPassant
    ? squareRank(von) * BRETTBREITE + squareFile(nach)
    : ziel
      ? nach
      : KEIN_FELD;
  return { nach, geschlagen, turm: null };
}

/** Ein Halbzug: berechnet ihn und die neue Aufstellung; wirft bei einem unlesbaren Zug. */
function spieleHalbzug(pos: Chess, figuren: Steinfigur[], san: string): Halbzug {
  const zug = parseSan(pos, san);
  if (!zug || !("from" in zug)) throw new Error(`Lebendschach: Zug „${san}“ nicht legal`);
  const b = bewegungen(pos, zug.from, zug.to);
  const von = makeSquare(zug.from);
  const nach = makeSquare(b.nach);
  const stein = auf(figuren, von);
  if (!stein) throw new Error(`Lebendschach: Auf ${von} steht niemand`);
  const opfer = b.geschlagen === KEIN_FELD ? null : auf(figuren, makeSquare(b.geschlagen));
  const turmstein = b.turm ? auf(figuren, makeSquare(b.turm.von)) : null;
  const turm =
    b.turm && turmstein
      ? { figur: turmstein.id, von: makeSquare(b.turm.von), nach: makeSquare(b.turm.nach) }
      : null;
  const neu = figuren
    .filter((f) => f.id !== opfer?.id)
    .map((f) => {
      if (f.id === stein.id) return { ...f, quadrat: nach, rolle: zug.promotion ?? f.rolle };
      if (turm && f.id === turm.figur) return { ...f, quadrat: turm.nach };
      return f;
    });
  figuren.splice(0, figuren.length, ...neu);
  pos.play(zug);
  return {
    ...{ san, farbe: stein.farbe, figur: stein.id, von, nach },
    ...{ geschlagen: opfer?.id ?? null, turm, umwandlung: zug.promotion ?? null },
    heldZieht: stein.held,
  };
}

/**
 * Berechnet den Ablauf einer Aufführung. Ausgabe: Aufstellung und Halbzüge. Wirft, wenn die FEN
 * oder ein Zug nicht stimmt oder auf dem Feld des Helden niemand steht (Datenfehler, Test fängt ihn).
 */
export function ablaufVon(a: Pick<Auffuehrung, "fen" | "zuege" | "held">): Ablauf {
  const pos = Chess.fromSetup(parseFen(a.fen).unwrap()).unwrap();
  const aufstellung = aufstellungAus(pos, a.held);
  if (!aufstellung.some((f) => f.held))
    throw new Error(`Lebendschach: Auf ${a.held} steht niemand`);
  const figuren = [...aufstellung];
  const zuege = a.zuege.map((san) => spieleHalbzug(pos, figuren, san));
  return { aufstellung, zuege };
}

/** Aufstellung nach `halbzug` Halbzügen (0 = vor dem ersten). */
export function aufstellungNach(ablauf: Ablauf, halbzug: number): Steinfigur[] {
  let figuren = [...ablauf.aufstellung];
  for (const z of ablauf.zuege.slice(0, halbzug)) {
    figuren = figuren
      .filter((f) => f.id !== z.geschlagen)
      .map((f) => {
        if (f.id === z.figur) return { ...f, quadrat: z.nach, rolle: z.umwandlung ?? f.rolle };
        if (z.turm && f.id === z.turm.figur) return { ...f, quadrat: z.turm.nach };
        return f;
      });
  }
  return figuren;
}

/** Wie oft zieht die Figur des Helden? (Datenprüfung: soll HELDZUEGE sein.) */
export function heldzuege(ablauf: Ablauf): number {
  return ablauf.zuege.filter((z) => z.heldZieht).length;
}

/** Text oder leer. */
const text = (w: unknown): string => (typeof w === "string" ? w : "");

/** Feld aus [x, y], sonst null. */
function feldAus(w: unknown): Kartenfeld | null {
  if (!Array.isArray(w) || w.length !== 2) return null;
  const [x, y] = w as unknown[];
  return typeof x === "number" && typeof y === "number" ? { x, y } : null;
}

/** Dialoge nach Halbzug: Schlüssel als Zahl, Wert als Text. */
function zwischenAus(w: unknown): Record<number, string> {
  if (typeof w !== "object" || w === null) return {};
  const paare = Object.entries(w as Record<string, unknown>).filter(
    ([n, v]) => Number.isInteger(Number(n)) && typeof v === "string",
  );
  return Object.fromEntries(paare.map(([n, v]) => [Number(n), v as string]));
}

/** Eine Aufführung aus ihrem Eintrag, oder null, wenn Pflichtangaben fehlen. */
function auffuehrungAus(kennung: string, roh: unknown): Auffuehrung | null {
  if (typeof roh !== "object" || roh === null) return null;
  const e = roh as Record<string, unknown>;
  const a1 = feldAus(e.a1);
  const h8 = feldAus(e.h8);
  const zuege = Array.isArray(e.zuege) ? e.zuege.filter((z) => typeof z === "string") : [];
  const sprecher = (typeof e.sprecher === "object" && e.sprecher) || {};
  const s = sprecher as Record<string, unknown>;
  const pflicht = [text(e.karte), text(e.fen), text(e.held), text(e.ende)];
  if (!a1 || !h8 || zuege.length === 0 || pflicht.some((p) => !p)) return null;
  return {
    ...{ kennung, karte: text(e.karte), a1, h8, fen: text(e.fen), zuege, held: text(e.held) },
    sprecher: { w: text(s.w), b: text(s.b) },
    ...{ zwischen: zwischenAus(e.zwischen), falsch: text(e.falsch), ende: text(e.ende) },
  };
}

/**
 * Liest lebendschach.json ({ kennung: Eintrag }). Unvollständige Einträge fallen weg (die
 * Datenprüfung in lebendschach.test.ts meldet sie). Beispiel: { lichtung: {…} } → [Lichtung].
 */
export function liesAuffuehrungen(roh: unknown): Auffuehrung[] {
  if (typeof roh !== "object" || roh === null) return [];
  return Object.entries(roh as Record<string, unknown>).flatMap(([k, v]) => {
    const a = auffuehrungAus(k, v);
    return a ? [a] : [];
  });
}

/** Dialogvariable: Kennung der laufenden Aufführung, leer ohne (Spielstand, übersteht Neuladen). */
export const LEBENDSCHACH_LAEUFT = "lebendschachLaeuft";
/** Dialogvariable: so viele Halbzüge der laufenden Aufführung sind gespielt. */
export const LEBENDSCHACH_HALBZUG = "lebendschachHalbzug";

/** Ink `beginneLebendschach(kennung)`: die Aufführung beginnt beim ersten Halbzug. */
export function mitLebendschach<T extends Readonly<Record<string, number | string | boolean>>>(
  variablen: T,
  kennung: string,
  halbzug = 0,
): T {
  return { ...variablen, [LEBENDSCHACH_LAEUFT]: kennung, [LEBENDSCHACH_HALBZUG]: halbzug };
}

/** Laufende Aufführung und Halbzug aus den Dialogvariablen, oder null. */
export function laufendesLebendschach(
  variablen: Readonly<Record<string, number | string | boolean>>,
): { readonly kennung: string; readonly halbzug: number } | null {
  const kennung = variablen[LEBENDSCHACH_LAEUFT];
  const halbzug = variablen[LEBENDSCHACH_HALBZUG];
  if (typeof kennung !== "string" || !kennung) return null;
  return { kennung, halbzug: typeof halbzug === "number" ? halbzug : 0 };
}
