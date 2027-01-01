/**
 * Ambrose am Brett, Stufe B (docs/spiel/29_Tischgespraech.md, Abschnitt 9): fünf Auslöser, für die
 * es die Bewertung der Engine braucht: Nur sie unterscheidet einen Fehler von einem Opfer.
 *
 * Rolle im Gesamtbild: reine Regeln ohne React. Die Werte kommen aus der Hintergrundauswertung, die
 * ohnehin läuft (anbindung/ambrosewerte.ts); hier rechnet nichts. regeln/ambroseambrett.ts fragt
 * nach, regeln/tischgespraech.ts entscheidet über Zufall, Abstand und Höchstzahl.
 * Leitsatz: Kein Satz darf ein Tipp sein. Jeder Auslöser gilt deshalb erst, wenn alles auf dem Brett
 * geschehen ist, und immer direkt nach einem Zug des Helden: Dann ist der Gegner dran, und der Satz
 * kann keinen eigenen Zug verraten. Im Zweifel (ein Wert fehlt) schweigt Ambrose.
 * Buchbezug: Kapitel 1, Faustwerte der Figuren; Kapitel 7, Gabel.
 * Abhängigkeiten: regeln/partiemomente.ts, regeln/stellungsmerkmale.ts, schach/stellung.ts.
 */
import { parseUci } from "chessops/util";
import { makeBoardFen } from "chessops/fen";
import type { Square } from "chessops/types";
import { bilanzen, stellungspaar, type Partieverlauf } from "./partiemomente";
import { istGabel, zielfelder } from "./stellungsmerkmale";

/** Die Auslöser, nach Wichtigkeit: Das Seltenere und Schönere zuerst. */
export const WERTUNGSAUSLOESER = [
  "opfer",
  "gabel",
  "patzer",
  "materialgewinn",
  "starkerZug",
] as const;

export type Wertungsausloeser = (typeof WERTUNGSAUSLOESER)[number];

/** Was die Engine über eine Stellung schon weiß. */
export interface Stellungsurteil {
  /** Gewinnchance des Helden in Prozent. */
  readonly chance: number;
  /** Bester Zug (UCI) und sein Abstand zum zweitbesten in Bauerneinheiten. */
  readonly bester: string;
  readonly abstand: number;
}

/** Je Stellung (0: vor dem ersten Halbzug) das Urteil oder null, solange es fehlt. */
export type Urteile = readonly (Stellungsurteil | null)[];

/** Schwellen: Chancen in Prozentpunkten, Material in Bauerneinheiten (Messlauf 1.1.2027). */
export const WERTUNGSREGELN = {
  /** Ein schwerer Fehler kostet mindestens so viel Gewinnchance. */
  fehler: 25,
  /** So viel davon bleibt, nachdem der andere ihn genutzt hat. */
  genutzt: 20,
  /** So viel Material wechselt dabei mindestens die Seite. */
  material: 2,
  /** Ein Zug, der höchstens so viel kostet, war kein Fehler. */
  sauber: 5,
  /** Opfer: fehlendes Material, dann Mehrbesitz, und so lange darf es dauern (Halbzüge). */
  opferzurueck: 1,
  opferdauer: 14,
  /** Nach einem aufgegangenen Opfer steht der Held mindestens so gut. */
  opferchance: 60,
  /** Der beste Zug ist stark, wenn der zweitbeste so viel schlechter ist (Bauerneinheiten). */
  abstand: 1.5,
  /** Nur in offenen Partien: außerhalb ist jeder Zug recht. */
  offenAb: 15,
  offenBis: 85,
  /** Hat der Gegner weniger Züge zur Wahl, war es keine Leistung. */
  auswahl: 6,
  /** Mit so wenigen Steinen auf dem Brett zählt kein Schach mehr als starker Zug. */
  endspielsteine: 10,
} as const;

/** Bilanzen rund um einen Zug: So viele Halbzüge zurück zählen, damit kein Abtausch stört. */
const RUHE_HALBZUEGE = 3;

/** Die Bilanzen der letzten Stellungen bis `i` (mitten im Abtausch schwankt sie). */
function umfeld(verlauf: Partieverlauf, i: number): readonly number[] {
  return bilanzen(verlauf).slice(Math.max(0, i - RUHE_HALBZUEGE + 1), i + 1);
}

/** Änderung der Gewinnchance des Helden von Stellung `von` zu `bis`; null, wenn ein Wert fehlt. */
function wandel(urteile: Urteile, von: number, bis: number): number | null {
  const a = urteile[von];
  const b = urteile[bis];
  return a && b ? b.chance - a.chance : null;
}

/** Das Feld, auf dem Halbzug `h` einen Stein schlug, sonst null (en passant: das Zielfeld). */
function schlagfeld(verlauf: Partieverlauf, h: number): Square | null {
  const s = stellungspaar(verlauf, h);
  if (!s || s.nach.brett.occupied.size() >= s.vor.brett.occupied.size()) return null;
  const farbe = s.vor.amZug;
  return zielfelder(s.vor.brett, s.nach.brett, farbe)[0] ?? null;
}

/**
 * Schwerer Fehler des Helden mit Halbzug `h − 2`, vom Gegner sofort genutzt, und der Held hat schon
 * geantwortet. Beispiel: Springer eingestellt, geschlagen, der Held zieht weiter → ja; bekommt er
 * mit seiner Antwort den Springer zurück → nein.
 */
function patzer(verlauf: Partieverlauf, h: number, urteile: Urteile): boolean {
  const vorher = h - 3;
  if (vorher < 0 || schlagfeld(verlauf, h - 1) === null) return false;
  const r = WERTUNGSREGELN;
  const davor = Math.min(...umfeld(verlauf, vorher));
  const liste = bilanzen(verlauf);
  if ([h - 1, h].some((i) => (liste[i] ?? 0) > davor - r.material)) return false;
  const fehler = wandel(urteile, vorher, h - 2);
  const danach = wandel(urteile, vorher, h - 1);
  return fehler !== null && danach !== null && fehler <= -r.fehler && danach <= -r.genutzt;
}

/**
 * Schwerer Fehler des Gegners mit Halbzug `h − 3`, den der Held sofort mit einem Schlag nutzte; der
 * Gewinn hielt auch die Antwort und den nächsten Zug aus.
 */
function materialgewinn(verlauf: Partieverlauf, h: number, urteile: Urteile): boolean {
  const vorher = h - 4;
  if (vorher < 0 || schlagfeld(verlauf, h - 2) === null) return false;
  if (!behaelt(verlauf, vorher, h)) return false;
  const fehler = wandel(urteile, vorher, h - 3);
  const danach = wandel(urteile, vorher, h - 1);
  const r = WERTUNGSREGELN;
  return fehler !== null && danach !== null && fehler >= r.fehler && danach >= r.genutzt;
}

/** Hat der Held nach `h − 1` und `h` spürbar mehr Material als rund um Stellung `vorher`? */
function behaelt(verlauf: Partieverlauf, vorher: number, h: number): boolean {
  const davor = Math.max(...umfeld(verlauf, vorher));
  const liste = bilanzen(verlauf);
  return [h - 1, h].every((i) => (liste[i] ?? 0) >= davor + WERTUNGSREGELN.material);
}

/**
 * Gabel des Helden mit Halbzug `h − 4`; mit `h − 2` schlug die gabelnde Figur eines ihrer Ziele, und
 * der Gewinn hielt. Regel: Kapitel 7, Gabel (regeln/stellungsmerkmale.ts, istGabel).
 */
function gabel(verlauf: Partieverlauf, h: number, urteile: Urteile): boolean {
  const vorher = h - 5;
  const zug = vorher >= 0 ? stellungspaar(verlauf, h - 4) : null;
  const schlag = stellungspaar(verlauf, h - 2);
  if (!zug || !schlag || schlagfeld(verlauf, h - 2) === null) return false;
  if (!behaelt(verlauf, vorher, h)) return false;
  const gabelnd = zielfelder(zug.vor.brett, zug.nach.brett, verlauf.held).filter(
    (f) =>
      istGabel(zug.nach.brett, f) &&
      schlag.vor.brett.get(f)?.color === verlauf.held &&
      schlag.nach.brett.get(f) === undefined,
  );
  const kosten = wandel(urteile, vorher, h - 4);
  const danach = wandel(urteile, vorher, h - 1);
  return (
    gabelnd.length > 0 &&
    kosten !== null &&
    danach !== null &&
    kosten >= -WERTUNGSREGELN.sauber &&
    danach >= -WERTUNGSREGELN.sauber
  );
}

/** Gab der Held mit Halbzug `m` Material her, das mindestens drei Halbzüge lang fehlte? */
function opferte(verlauf: Partieverlauf, m: number, urteile: Urteile): boolean {
  const liste = bilanzen(verlauf);
  const davor = Math.min(...umfeld(verlauf, m - 1));
  const fehlt = [m + 1, m + 2, m + 3].every(
    (i) => (liste[i] ?? 0) <= davor - WERTUNGSREGELN.material,
  );
  const kosten = fehlt ? wandel(urteile, m - 1, m) : null;
  return kosten !== null && kosten >= -WERTUNGSREGELN.sauber;
}

/**
 * Opfer des Helden, das mit Halbzug `h` aufgegangen ist: Das Material ist mit Zinsen zurück, und er
 * steht gut. Nur beim ersten Halbzug, für den das gilt.
 */
function opfer(verlauf: Partieverlauf, h: number, urteile: Urteile): boolean {
  const r = WERTUNGSREGELN;
  const urteil = urteile[h - 1];
  if (!urteil || urteil.chance < r.opferchance) return false;
  const liste = bilanzen(verlauf);
  for (let m = h - 4; m >= Math.max(1, h - r.opferdauer); m -= 2) {
    const ziel = Math.max(...umfeld(verlauf, m - 1)) + r.opferzurueck;
    const zurueck = (i: number) => (liste[i] ?? 0) >= ziel && (liste[i - 1] ?? 0) >= ziel;
    if (!zurueck(h) || !opferte(verlauf, m, urteile)) continue;
    let schonVorher = false;
    for (let i = m + 4; i < h; i += 2) schonVorher ||= zurueck(i);
    if (!schonVorher) return true;
  }
  return false;
}

/** Spielte Halbzug `h` den besten Zug? Verglichen wird das Brett danach. */
function warBester(verlauf: Partieverlauf, h: number, bester: string): boolean {
  const s = stellungspaar(verlauf, h);
  const zug = parseUci(bester);
  if (!s?.vor.regeln || !zug) return false;
  const probe = s.vor.regeln.clone();
  probe.play(zug);
  return makeBoardFen(probe.board) === makeBoardFen(s.nach.brett);
}

/** Zahl der Züge, die in der Stellung vor Halbzug `h` zur Wahl standen. */
function auswahl(verlauf: Partieverlauf, h: number): number {
  const regeln = stellungspaar(verlauf, h)?.vor.regeln;
  if (!regeln) return 0;
  let zahl = 0;
  for (const ziele of regeln.allDests().values()) zahl += ziele.size();
  return zahl;
}

/**
 * Der Gegner fand mit Halbzug `h − 1` den klar besten Zug: ein Schach, oder er gab mit einem Schlag
 * Material her, das der Held genommen hat. Nicht, wenn der Held vorher patzte oder die Partie schon
 * entschieden war. Warum kein gewöhnlicher Schlag: Eine hängende Figur oder ein Abtausch ist oft
 * auch der klar beste Zug, aber kein starker (Messlauf 1.1.2027: nur die Hälfte hielt der Probe stand).
 */
function starkerZug(verlauf: Partieverlauf, h: number, urteile: Urteile): boolean {
  const z = h - 1;
  const vor = urteile[z - 1];
  const nach = urteile[z];
  const s = stellungspaar(verlauf, z);
  if (z < 2 || !vor || !nach || !s) return false;
  const r = WERTUNGSREGELN;
  const offen = (u: Stellungsurteil) => u.chance >= r.offenAb && u.chance <= r.offenBis;
  if (!offen(vor) || !offen(nach) || vor.abstand < r.abstand) return false;
  const liste = bilanzen(verlauf);
  const gewinnDesHelden = (liste[h] ?? 0) - (liste[z - 1] ?? 0);
  const feld = schlagfeld(verlauf, z);
  if (feld === null && s.nach.regeln?.isCheck() !== true) return false;
  if (gewinnDesHelden < (feld === null ? 0 : r.material)) return false;
  if (feld !== null && schlagfeld(verlauf, h) !== feld) return false; // er nahm woanders
  if (s.vor.brett.occupied.size() <= r.endspielsteine) return false; // Dauerschach und Ähnliches
  const meinZug = wandel(urteile, z - 2, z - 1);
  if (meinZug === null || meinZug < -r.sauber) return false; // Strafe für einen Fehler: patzer
  return auswahl(verlauf, z) >= r.auswahl && warBester(verlauf, z, vor.bester);
}

const PRUEFUNG: Readonly<
  Record<Wertungsausloeser, (v: Partieverlauf, h: number, u: Urteile) => boolean>
> = { opfer, gabel, patzer, materialgewinn, starkerZug };

/**
 * Der Auslöser, der mit Halbzug `h` gilt, oder null.
 *
 * Eingaben: Verlauf, Halbzug (1-basiert), Urteile je Stellung. Gebraucht werden nur Urteile bis zur
 * Stellung vor dem letzten Zug; die hatte die Engine, während der Held nachdachte.
 * Beispiel: 1. e4 e5 2. Sf3 Sc6 3. Sxe5 Sxe5 4. d4 → „patzer“ mit Halbzug 7 (Springer für Bauer).
 * Sonderfälle: nach einem Zug des Gegners nie; fehlt ein nötiges Urteil, null.
 */
export function wertungsausloeser(
  verlauf: Partieverlauf,
  h: number,
  urteile: Urteile,
): Wertungsausloeser | null {
  if (verlauf.vomHelden[h - 1] !== true) return null;
  return WERTUNGSAUSLOESER.find((a) => PRUEFUNG[a](verlauf, h, urteile)) ?? null;
}
