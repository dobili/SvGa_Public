/**
 * Drohungen und erzwingende Züge: Schachs, Schläge mit Bilanz, Drohungen nach der Buchdefinition.
 *
 * Rolle im Gesamtbild: Baustein „Drohungen“ des Stellungsprofils (Konzept 7.2). Darauf bauen die
 * Schach-Röntgen-Regel (k1-roentgen), Schritt 2 „erzwingende Züge“ (k7-erzwingend) und der
 * Sicherheitsblick (k12) auf. Konzept 7.2: „Ein Zug baut eine Drohung auf, wenn dieselbe Seite
 * danach, nochmals am Zug, Material gewinnen könnte (ein Schlag mit positiver Abtauschbilanz,
 * der vorher nicht ging) oder ein Matt in einem Zug hätte. Für die Drohungen des Gegners wird
 * gefragt, was er spielen würde, wenn er jetzt noch einmal am Zug wäre. Steht die Seite am Zug
 * im Schach, entfällt diese Frage.“
 * Abhängigkeiten: chessops, abtausch.ts, angreifer.ts, stellung.ts.
 * Buchbezug: Kapitel 1, Schach-Röntgen-Regel („Ein Zug droht etwas, wenn er im nächsten Zug
 * Material gewinnen oder mattsetzen würde“); Kapitel 7, Schritt 2.
 */
import { attacks, ray } from "chessops/attacks";
import type { Board } from "chessops/board";
import type { Chess } from "chessops/chess";
import { makeSan } from "chessops/san";
import { SquareSet } from "chessops/squareSet";
import type { Color, Move, NormalMove, Role, Square } from "chessops/types";
import { makeUci, opposite, parseUci, squareRank } from "chessops/util";
import { abtausch } from "./abtausch";
import { FIGURENWERT } from "./stellung";

/** Ein Zug mit Herkunft, Ziel und Schreibweise (SAN englisch wie in den Daten, dazu UCI). */
export interface Zugangabe {
  readonly von: Square;
  readonly nach: Square;
  readonly san: string;
  readonly uci: string;
}

/** Ein Schlag mit der Abtauschbilanz aus Sicht des Schlagenden (Kapitel 1, billigste zuerst). */
export interface Schlagzug extends Zugangabe {
  readonly geschlagen: Role;
  /** Gewinn in Bauerneinheiten, wenn der Gegner bestmöglich zurückschlägt oder aufhört. */
  readonly bilanz: number;
}

/** Ein Schach; `matt` sagt, ob es zugleich Matt ist. */
export interface Schachzug extends Zugangabe {
  readonly matt: boolean;
}

/** Eine Drohung: Materialgewinn durch einen Schlag oder Matt in einem Zug. */
export type Drohung =
  | { readonly art: "material"; readonly zug: Schlagzug }
  | { readonly art: "matt"; readonly zug: Zugangabe };

/** Ein Zug, der eine neue Drohung aufbaut (Röntgen-Frage 3). */
export interface DrohenderZug extends Zugangabe {
  readonly drohungen: readonly Drohung[];
}

/** Die erzwingenden Züge einer Seite (Kapitel 7, Schritt 2: Schachs, Schläge, Drohungen). */
export interface ErzwingendeZuege {
  readonly farbe: Color;
  readonly schachs: readonly Schachzug[];
  readonly schlaege: readonly Schlagzug[];
  readonly drohende: readonly DrohenderZug[];
}

/** Eine Kopie der Regeln, in der die gewünschte Farbe am Zug ist (Nullzug des Gegners). */
export function nullzug(regeln: Chess, farbe: Color): Chess {
  const kopie = regeln.clone();
  if (kopie.turn !== farbe) {
    kopie.turn = farbe;
    kopie.epSquare = undefined;
  }
  return kopie;
}

function angabe(regeln: Chess, zug: NormalMove): Zugangabe {
  return { von: zug.from, nach: zug.to, san: makeSan(regeln, zug), uci: makeUci(zug) };
}

/** Umwandlungsfiguren in der Reihenfolge der Züge: die Dame zuerst (der übliche Zug). */
const UMWANDLUNGSFIGUREN: readonly Role[] = ["queen", "rook", "bishop", "knight"];

/** Zieht der Zug einen Bauern auf die letzte Reihe? */
function istUmwandlung(regeln: Chess, von: Square, nach: Square): boolean {
  return regeln.board.pawn.has(von) && SquareSet.backranks().has(nach);
}

/**
 * Alle legalen Züge der Seite am Zug als NormalMove (ohne Einsetzen, das gibt es nicht).
 *
 * Regel: Ein Bauer, der die letzte Reihe erreicht, muss sich umwandeln (Kapitel 0, Umwandlung).
 * Deshalb steht jeder solche Zug viermal in der Liste, mit Dame, Turm, Läufer und Springer, die
 * Dame zuerst. Ohne Umwandlungsangabe bliebe der Bauer bei chessops ein Bauer auf der letzten
 * Reihe: Schachs und Matts durch Umwandlung (etwa e8=D#) fehlten, die SAN hieße „bxa8“.
 * Ausgabe: Züge in der Reihenfolge von chessops, Umwandlungen je Feld Dame, Turm, Läufer, Springer.
 */
export function legaleZuege(regeln: Chess): NormalMove[] {
  const zuege: NormalMove[] = [];
  for (const [von, ziele] of regeln.allDests()) {
    for (const nach of ziele) {
      if (istUmwandlung(regeln, von, nach)) {
        for (const promotion of UMWANDLUNGSFIGUREN) zuege.push({ from: von, to: nach, promotion });
      } else {
        zuege.push({ from: von, to: nach });
      }
    }
  }
  return zuege;
}

/**
 * Lohnt eine Unterverwandlung? Sie erreicht etwas, das die Damenumwandlung desselben Zuges nicht
 * erreicht: Schach, wo die Dame keins gibt, Matt, wo die Dame nicht mattsetzt, oder die
 * Damenumwandlung wäre Patt. Alle anderen Züge lohnen immer.
 *
 * Regel: Kapitel 7, Motiv Umwandlung (Abb. 7.26: e8=S+ statt e8=D, weil nur der Springer Schach
 * gibt); Kapitel 10, Abb. 10.23: f8=S#. Sonst ist die Dame immer mindestens so stark.
 */
function umwandlungLohnt(regeln: Chess, zug: NormalMove): boolean {
  if (zug.promotion === undefined || zug.promotion === "queen") return true;
  const mitDame = nachZug(regeln, { ...zug, promotion: "queen" });
  if (mitDame.isStalemate()) return true;
  const unter = nachZug(regeln, zug);
  if (unter.isCheckmate()) return !mitDame.isCheckmate();
  return unter.isCheck() && !mitDame.isCheck();
}

/**
 * Die Züge, die die Werkzeuge nennen (Kandidaten, Schachs, Schläge, Drohungen): alle legalen
 * Züge, Unterverwandlungen aber nur, wenn sie sich lohnen (umwandlungLohnt).
 *
 * Warum: legaleZuege bleibt vollständig (Regelprüfung, Engine, Ergebnisprüfung). In den Listen
 * der Werkzeuge stünde sonst neben a8=D+ auch a8=L+ als eigener Kandidat (Abb. 8.48).
 * Eingaben: Regeln (Seite am Zug). Ausgabe: Züge in der Reihenfolge von legaleZuege.
 * Beispiel: Abb. 7.26: e8=D und e8=S+ (nur der Springer gibt Schach), nicht e8=T und e8=L.
 */
export function werkzeugzuege(regeln: Chess): NormalMove[] {
  return legaleZuege(regeln).filter((zug) => umwandlungLohnt(regeln, zug));
}

/**
 * Vorprüfung, ob ein Zug Schach geben kann, ohne ihn zu spielen.
 *
 * Warum: Die Drohungssuche spielt sonst für jeden Kandidaten jeden Folgezug (über tausend Kopien
 * je Stellung). Ein Zug kann nur Schach geben, wenn die Figur vom Zielfeld aus den König trifft,
 * das Startfeld auf einer Linie mit dem König liegt (Abzugsschach), ein Bauer umwandelt, ein
 * Bauer en passant schlägt (der geschlagene Bauer steht auf keinem der beiden Felder und kann
 * eine Linie zum König öffnen, etwa exd6 e.p. mit Läufer a2 gegen König g8) oder der König
 * rochiert (der Turm könnte Schach geben). Was hier durchkommt, wird gespielt und genau
 * geprüft; die Vorprüfung lässt nie ein Schach aus.
 */
function kannSchachGeben(regeln: Chess, zug: NormalMove, koenig: Square): boolean {
  const figur = regeln.board.get(zug.from);
  if (!figur) return false;
  const belegung = regeln.board.occupied.without(zug.from).with(zug.to);
  if (attacks(figur, zug.to, belegung).has(koenig)) return true;
  if (ray(zug.from, koenig).nonEmpty()) return true;
  if (figur.role === "pawn" && (squareRank(zug.to) === 0 || squareRank(zug.to) === 7)) return true;
  if (figur.role === "pawn" && zug.to === regeln.epSquare) return true;
  return figur.role === "king" && regeln.board[regeln.turn].has(zug.to);
}

/** Die Stellung nach einem Zug, auf einer Kopie. */
function nachZug(regeln: Chess, zug: Move): Chess {
  const kopie = regeln.clone();
  kopie.play(zug);
  return kopie;
}

/**
 * Die Figur, die eine Figur an den eigenen König fesselt, sodass sie nicht auf `ziel` schlagen
 * darf, oder null.
 *
 * Regel: Kapitel 2 (absolute Fesselung): Die Figur steht zwischen dem eigenen König und einer
 * gegnerischen Langschrittfigur. Schlagen darf sie nur entlang der Fesselungslinie.
 * Beispiel: Abb. 2.25: Der Springer c3 ist an den König e1 gefesselt (Lb4) und deckt e4 nicht,
 * deshalb gewinnt 7... Sxe4 den Bauern.
 */
function fesselndeFigur(brett: Board, feld: Square, ziel: Square): Square | null {
  const figur = brett.get(feld);
  const koenig = figur ? brett.kingOf(figur.color) : undefined;
  if (!figur || koenig === undefined || figur.role === "king") return null;
  const linie = ray(koenig, feld);
  if (linie.isEmpty() || linie.has(ziel)) return null;
  const ohne = brett.occupied.without(feld);
  for (const stand of linie.intersect(brett[opposite(figur.color)])) {
    const fessler = brett.get(stand);
    if (fessler && attacks(fessler, stand, ohne).has(koenig)) return stand;
  }
  return null;
}

/** Gesperrte Figuren für abtausch(): Felder und, wo es eine Fesselung ist, die fesselnde Figur. */
interface Schlagsperre {
  readonly gesperrt: SquareSet;
  readonly fessler: ReadonlyMap<Square, Square>;
}

/**
 * Figuren, die das Feld nach dem Schlag zwar angreifen, aber nicht legal schlagen dürfen.
 *
 * Regel: Kapitel 1, Abb. 1.12: „Ein gefesselter … Verteidiger zählt weniger“; an den König
 * gefesselt zählt er gar nicht, denn der Schlag wäre illegal. Für den Gegner (am Zug) gelten die
 * legalen Züge: an den König gefesselt, oder der Schlag gab Schach und der Rückschlag wehrt es
 * nicht ab (Abzugsschach). Für die schlagende Seite gilt die Fesselung an den eigenen König.
 * Ausgabe: gesperrte Felder für abtausch(): Sie schlagen nicht mit, verstellen aber weiter ihre
 * Linie. Nur direkte Angreifer: Eine Figur in der Batterie dahinter bleibt frei. Zu jeder
 * gefesselten Figur die fesselnde: Schlägt diese im Abtausch mit, ist die Fesselung aufgehoben.
 * Der König bleibt außen vor: Ob er schlagen darf, prüft abtausch() bei jedem Schlag selbst. Darf
 * er jetzt nicht (Feld gedeckt), kann er es nach weiteren Schlägen dürfen (Abb. 11.3: Lxf7+ Dxf7
 * Dxf7+ Kxf7).
 */
function schlagsperre(danach: Chess, feld: Square): Schlagsperre {
  const brett = danach.board;
  let gesperrt = SquareSet.empty();
  const fesselnde = new Map<Square, Square>();
  const gegnerisch = danach.kingAttackers(feld, danach.turn, brett.occupied).diff(brett.king);
  // Kein Rückschlag möglich: Nichts ist zu sperren (der häufigste Fall, ohne Zugberechnung).
  if (gegnerisch.isEmpty()) return { gesperrt, fessler: fesselnde };
  const lage = danach.ctx(); // einmal je Stellung statt je Figur
  const eigen = danach.kingAttackers(feld, opposite(danach.turn), brett.occupied).diff(brett.king);
  for (const stand of gegnerisch.union(eigen)) {
    const fessler = fesselndeFigur(brett, stand, feld);
    const illegal = gegnerisch.has(stand) && !danach.dests(stand, lage).has(feld);
    if (fessler === null && !illegal) continue;
    gesperrt = gesperrt.with(stand);
    if (fessler !== null) fesselnde.set(stand, fessler);
  }
  return { gesperrt, fessler: fesselnde };
}

/**
 * Bilanz eines bestimmten Schlages: Der genannte Angreifer schlägt zuerst, danach läuft die
 * Abtauschrechnung mit der billigsten Figur weiter (Kapitel 1).
 *
 * Warum nicht einfach abtausch(): Dort schlägt die billigste Figur zuerst; hier fragt das Buch
 * „Was gewinnt dieser Zug?“ (etwa Sxd3 mit dem Springer, obwohl ein Bauer billiger wäre).
 * Sonderfälle: Figuren, die nicht legal schlagen dürfen, zählen nicht
 * (schlagsperre; Beispiel: Läufer e6 an König e8 gefesselt, Lxd5 gewinnt den Springer
 * d5). Bei einer Umwandlung kommt der Gewinn aus der Umwandlung dazu (bxa8=D: Turm und Dame
 * statt Bauer); schlägt der Gegner die neue Dame zurück, kostet das ihren vollen Wert.
 */
function bilanzDesSchlages(regeln: Chess, zug: NormalMove, geschlagen: Role): number {
  const schlaeger = regeln.board.get(zug.from);
  if (!schlaeger) return 0;
  const danach = nachZug(regeln, zug);
  const umwandlung = zug.promotion ? FIGURENWERT[zug.promotion] - FIGURENWERT.pawn : 0;
  const sperre = schlagsperre(danach, zug.to);
  const rueckschlag = abtausch(danach.board, zug.to, sperre.gesperrt, sperre.fessler);
  const verlust = rueckschlag ? Math.max(0, rueckschlag.bilanz) : 0;
  return FIGURENWERT[geschlagen] + umwandlung - verlust;
}

/** Ob ein Zug die Figur auf dem Zielfeld oder en passant einen Bauern schlägt. */
function geschlageneRolle(regeln: Chess, zug: NormalMove): Role | null {
  const opfer = regeln.board.get(zug.to);
  if (opfer && opfer.color !== regeln.turn) return opfer.role;
  const bauer = regeln.board.get(zug.from);
  return bauer?.role === "pawn" && zug.to === regeln.epSquare ? "pawn" : null;
}

/**
 * Alle Schläge der Seite am Zug mit ihrer Bilanz.
 *
 * Beispiel: Abb. 1.23 (Weiß am Zug): Sxc5 mit Bilanz 0 („ein schlichter Abtausch“).
 * Abb. 1.28 (Schwarz am Zug): Sxd4 mit Bilanz +1 (Sxd4 Sxd4 Dxd4).
 */
export function schlaege(regeln: Chess): Schlagzug[] {
  const ergebnis: Schlagzug[] = [];
  for (const zug of werkzeugzuege(regeln)) {
    const geschlagen = geschlageneRolle(regeln, zug);
    if (geschlagen === null) continue;
    ergebnis.push({
      ...angabe(regeln, zug),
      geschlagen,
      bilanz: bilanzDesSchlages(regeln, zug, geschlagen),
    });
  }
  return ergebnis;
}

/** Alle Züge der Seite am Zug, die Schach geben; Matt ist dabei vermerkt. */
export function schachs(regeln: Chess): Schachzug[] {
  const ergebnis: Schachzug[] = [];
  const koenig = regeln.board.kingOf(opposite(regeln.turn));
  for (const zug of werkzeugzuege(regeln)) {
    if (koenig !== undefined && !kannSchachGeben(regeln, zug, koenig)) continue;
    const danach = nachZug(regeln, zug);
    if (!danach.isCheck()) continue;
    ergebnis.push({ ...angabe(regeln, zug), matt: danach.isCheckmate() });
  }
  return ergebnis;
}

/**
 * Was die Seite am Zug sofort hätte: Schläge mit Gewinn und Matt in einem Zug.
 *
 * Eingaben: Regeln (die fragliche Seite am Zug). Ausgabe: Drohungen, Matt zuerst.
 * Beispiel: Abb. 1.34 (Weiß am Zug): Matt mit Dxh7#. Für Schwarz, wenn er am Zug wäre:
 * Sxd3 (+6: Dame gegen Springer) und Dxg5 (+3 … nur wenn der Springer ungedeckt wäre).
 */
export function sofortigeGewinne(regeln: Chess): Drohung[] {
  const matt: Drohung[] = schachs(regeln)
    .filter((zug) => zug.matt)
    .map((zug) => ({ art: "matt", zug }));
  const material: Drohung[] = schlaege(regeln)
    .filter((zug) => zug.bilanz > 0)
    .map((zug) => ({ art: "material", zug }));
  return [...matt, ...material];
}

/** Schlüssel, mit dem sich Drohungen vergleichen lassen („vorher nicht ging“). */
function schluessel(drohung: Drohung): string {
  return `${drohung.art}:${drohung.zug.uci}`;
}

/**
 * Die Drohungen einer Farbe: was sie hätte, wenn sie jetzt (nochmals) am Zug wäre.
 *
 * Warum: Röntgen-Frage 3 für den Gegner („Baut der Zug meines Gegners eine Drohung auf?“).
 * Eingaben: Regeln, Farbe. Ausgabe: Drohungen, oder null, wenn die Seite am Zug im Schach steht
 * (dann entfällt die Frage, Konzept 7.2) oder die Farbe selbst am Zug ist und im Schach steht.
 * Beispiel: Abb. 1.30 (Weiß am Zug): Schwarz droht Sxd4 (+1), „damit ist die Drohung gegen d4
 * echt“. Abb. 1.34: Schwarz droht Sxd3 und Dxg5.
 */
export function drohungenVon(regeln: Chess, farbe: Color): Drohung[] | null {
  if (regeln.isCheck()) return null;
  return sofortigeGewinne(nullzug(regeln, farbe));
}

/**
 * Droht der Zug nur mit einer Figur, die der Gegner vorher mit Gewinn schlägt?
 *
 * Warum: Abb. 9.3: „Tb6 droht Txh6“ ist keine Drohung, denn Schwarz schlägt den Turm auf b6
 * einfach (Durchspielen 24.12.2026). Es bleiben: Matt, Drohungen einer anderen Figur (Abzug),
 * Bauernzüge (Abb. 7.8: 1. g5! als Angebot) und Angebote, deren Annahme mindestens den Wert der
 * Figur kostet (Abb. 11.64: Sd4! cxd4 Txc8+; Abb. 11.44: Lb5 axb5 Dxa8).
 * Regel: Kapitel 1, Zählen von Angreifern und Verteidigern (Abtausch auf dem Zielfeld).
 * Eingaben: Regeln vor und nach dem Zug, Zug, seine neuen Drohungen, Schlüssel der Drohungen,
 * die es schon vorher gab (sie zählen nicht als Rückgewinn).
 */
function drohtVergeblich(
  danach: Chess,
  zug: NormalMove,
  drohungen: readonly Drohung[],
  vorher: ReadonlySet<string>,
): boolean {
  const figur = danach.board.get(zug.to);
  if (!figur || figur.role === "pawn") return false;
  if (drohungen.some((d) => d.art === "matt" || d.zug.von !== zug.to)) return false;
  const wert = FIGURENWERT[figur.role];
  const holtZurueck = (schlag: Schlagzug) =>
    sofortigeGewinne(nachZug(danach, parseUci(schlag.uci) as NormalMove)).some(
      (d) => !vorher.has(schluessel(d)) && (d.art === "matt" || d.zug.bilanz >= wert),
    );
  return schlaege(danach).some((s) => s.nach === zug.to && s.bilanz > 0 && !holtZurueck(s));
}

/**
 * Züge der Seite am Zug, die eine neue Drohung aufbauen.
 *
 * Regel: Konzept 7.2: Nach dem Zug, nochmals am Zug, gäbe es einen Schlag mit Gewinn, den es
 * vorher nicht gab, oder ein Matt in einem Zug. Schachs und Schläge selbst zählen hier nicht,
 * sie stehen in den eigenen Listen (Reihenfolge der Röntgen-Regel).
 * Beispiel: Abb. 7.8 (Weiß am Zug): 1. g5! droht gxf6 (und nach dem Wegzug Dxh7#).
 * Eine Figur, die der Gegner auf ihrem Zielfeld einfach schlägt, droht nichts (Abb. 9.3).
 * Sonderfälle: Steht die Seite am Zug im Schach, gibt es keine „vorher“-Liste; dann zählt jede
 * Drohung nach dem Zug.
 */
export function drohendeZuege(regeln: Chess): DrohenderZug[] {
  const vorher = new Set((drohungenVon(regeln, regeln.turn) ?? []).map(schluessel));
  const ergebnis: DrohenderZug[] = [];
  for (const zug of werkzeugzuege(regeln)) {
    if (geschlageneRolle(regeln, zug) !== null) continue;
    const danach = nachZug(regeln, zug);
    if (danach.isCheck()) continue;
    const neue = sofortigeGewinne(nullzug(danach, regeln.turn)).filter(
      (drohung) => !vorher.has(schluessel(drohung)),
    );
    if (neue.length > 0 && !drohtVergeblich(danach, zug, neue, vorher))
      ergebnis.push({ ...angabe(regeln, zug), drohungen: neue });
  }
  return ergebnis;
}

/**
 * Die erzwingenden Züge der Seite am Zug in der Reihenfolge des Buches: Schachs, Schläge,
 * Drohungen (Kapitel 7, Schritt 2; Kapitel 1, Schach-Röntgen-Regel).
 *
 * Eingaben: Regeln. Ausgabe: drei Listen. Beispiel: Abb. 1.23: Schachs [Sf6+, …], Schläge
 * [Sxc5 (0)], Drohungen […]. Die Schläge sind nach Bilanz absteigend sortiert.
 */
export function erzwingendeZuege(regeln: Chess): ErzwingendeZuege {
  return {
    farbe: regeln.turn,
    schachs: schachs(regeln),
    schlaege: schlaege(regeln).sort((a, b) => b.bilanz - a.bilanz),
    drohende: drohendeZuege(regeln),
  };
}

/** Felder, die eine Liste von Drohungen trifft (für Markierungen). */
export function bedrohteFelder(drohungen: readonly Drohung[]): SquareSet {
  return drohungen.reduce((menge, drohung) => menge.with(drohung.zug.nach), SquareSet.empty());
}
