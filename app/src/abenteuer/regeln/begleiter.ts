/**
 * Ambrose als Begleiter (Wunsch des Autors, 24.11.2026): Der Geist ist immer bei dem Helden und
 * wird neben ihm sichtbar, sobald er im Gespräch etwas sagt; danach blendet er aus. Er läuft nicht
 * hinterher. Nur der Held hört ihn: Seine Zeilen in Gesprächen mit anderen sind geflüstert, und
 * der Held kann in Gedanken antworten (`#gedanke`).
 *
 * Rolle im Gesamtbild: reine Regeln ohne Phaser und React. oberwelt/begleiterschicht.ts stellt den
 * Geist auf das Feld, oberwelt/useBuehne.ts fragt je Zeile, dialog/Dialog.tsx gestaltet Flüstern
 * und Gedanken.
 * Abhängigkeiten: keine.
 */
import { seitlichZuerst, type Besetztfrage } from "./feldbelegung";

/** Blickrichtung wie in der Szene. */
export type Blick = "oben" | "unten" | "links" | "rechts";

/** Ein Feld der Karte in Kachelkoordinaten. */
export interface Kachelfeld {
  readonly x: number;
  readonly y: number;
}

/** So lange blendet der Begleiter ein und aus (ms): spürbar, aber kürzer als eine Zeile zu lesen. */
export const BEGLEITER_BLENDE_MS = 500;

/** Vorwärts je Blickrichtung in Feldern (y wächst nach unten). */
const VORWAERTS: Readonly<Record<Blick, readonly [number, number]>> = {
  oben: [0, -1],
  unten: [0, 1],
  links: [-1, 0],
  rechts: [1, 0],
};

/**
 * Die Nachbarfelder, auf denen der Begleiter stehen darf, in der Reihenfolge der Vorliebe:
 * seitlich rechts, seitlich links, schräg hinten rechts, schräg hinten links, zuletzt direkt
 * dahinter. Nie vor dem Helden: Dort steht, mit wem er spricht.
 * Schaut der Held nach links oder rechts, wäre „seitlich“ oben oder unten; unter dem Helden
 * verdeckt der Geist dessen Beine (Blickprobe 24.11.2026, Mrs. Calloway). Dann zuerst schräg hinten
 * oben, oben, dahinter, und die Felder unter dem Helden zuletzt.
 * Beispiel: Held auf (5, 5) mit Blick nach oben → (6, 5), (4, 5), (6, 6), (4, 6), (5, 6);
 * mit Blick nach rechts → (4, 4), (5, 4), (4, 5), (4, 6), (5, 6).
 */
export function begleiterfelder(held: Kachelfeld, blick: Blick): readonly Kachelfeld[] {
  const [vx, vy] = VORWAERTS[blick];
  // Rechts vom Blick aus: der Vorwärtsvektor um ein Viertel im Uhrzeigersinn gedreht.
  const [rx, ry] = [-vy, vx];
  const feld = (seite: number, zurueck: number): Kachelfeld => ({
    x: held.x + seite * rx - zurueck * vx,
    y: held.y + seite * ry - zurueck * vy,
  });
  if (vx === 0) return [feld(1, 0), feld(-1, 0), feld(1, 1), feld(-1, 1), feld(0, 1)];
  // Waagrechter Blick: „oben“ ist die Seite, deren Feld eine Zeile höher liegt.
  const oben = ry < 0 ? 1 : -1;
  return [feld(oben, 1), feld(oben, 0), feld(0, 1), feld(-oben, 1), feld(-oben, 0)];
}

/**
 * Das Feld, auf dem der Begleiter erscheint: das erste freie aus `begleiterfelder`, oder null.
 * Eingaben: Feld und Blick des Helden; `frei` sagt, ob ein Feld begehbar und unbesetzt ist (keine
 * Wand, kein Möbel, keine Figur). Beispiel: Held (5, 5) schaut nach oben, rechts steht eine Wand →
 * (4, 5). Sonderfall: Ist ringsum nichts frei (enger Steg), erscheint er nicht auf der Karte; das
 * Porträt im Gespräch bleibt. `andere`: wo andere Figuren stehen (ohne den Helden); Felder direkt
 * über oder unter ihnen kommen zuletzt (regeln/feldbelegung.ts).
 */
export function begleiterfeld(
  held: Kachelfeld,
  blick: Blick,
  frei: (x: number, y: number) => boolean,
  andere: Besetztfrage = () => false,
): Kachelfeld | null {
  // Nicht direkt über oder unter einer anderen Figur (Ambrose deckte Juno zu, feldbelegung.ts),
  // und nie direkt vor (südlich von) dem Helden: Dort wird er über ihm gezeichnet und deckt ihn zu
  // (Spieltest 0.3.181, Brücke, 9.12.2026).
  const felder = begleiterfelder(held, blick).filter((f) => !vorDemHelden(f, held));
  return seitlichZuerst(felder, andere).find((f) => frei(f.x, f.y)) ?? null;
}

/** Liegt das Feld direkt südlich des Helden (dort deckt eine Figur ihn zu)? */
function vorDemHelden(feld: Kachelfeld, held: Kachelfeld): boolean {
  return feld.x === held.x && feld.y === held.y + 1;
}

/**
 * Wohin der Begleiter schaut: wie der Held zum Gegenüber. Schaut der Held nach oben, sähe man vom
 * Geist nur den Rücken; dann wendet er sich dem Helden zu (von der Seite), damit sein Gesicht zu
 * sehen ist. Beispiel: Held schaut nach unten → unten; Held schaut nach oben, Geist rechts neben
 * ihm → links; Geist direkt hinter ihm → oben.
 */
export function begleiterblick(feld: Kachelfeld, held: Kachelfeld, blick: Blick): Blick {
  if (blick !== "oben") return blick;
  if (feld.x > held.x) return "links";
  return feld.x < held.x ? "rechts" : "oben";
}

/** Steht der Begleiter noch neben dem Helden (Nachbarfeld, auch schräg, nicht dasselbe Feld)? */
export function nebenDemHelden(feld: Kachelfeld, held: Kachelfeld): boolean {
  const abstand = Math.max(Math.abs(feld.x - held.x), Math.abs(feld.y - held.y));
  return abstand === 1;
}

/** Was die Bühne über eine Dialogzeile weiß. */
export interface Begleiterlage {
  /** Sprecher der Zeile (`#sprecher`), ohne Tag undefined. */
  readonly sprecher: string | undefined;
  /** Kurznamen der geisterhaften Figuren (regeln/geist.ts). */
  readonly geister: ReadonlySet<string>;
  /** Erinnerung (Karte oder `#erinnerung` im Dialog): Dort lebt Ambrose noch. */
  readonly erinnerung: boolean;
  /** Ambrose ist nicht da (regeln/abwesenheit.ts, ambroseNichtDa). */
  readonly nichtDa: boolean;
  /** Die Figur steht schon auf der Karte (Dachboden) oder ist dort erschienen (`#erscheint`). */
  readonly aufKarte: boolean;
}

/**
 * Der Geist, um den es in einer Zeile geht: `#geist`, sonst ein Geist, der mit `#gehe` geht, sonst
 * der Sprecher. Warum (Durchlauf Akt 4, 9.12.2026): `#gehe:ambrose>9,3` in einer Erzählzeile wirkte
 * nicht, weil Ambrose nur als Sprecher oder mit `#geist` erschien und so nicht da war, um zu gehen.
 * Beispiel: { sprecher: "erzaehler", gehe: "ambrose>9,3" } → "ambrose"; { sprecher: "juno" } → "juno".
 */
export function geistDerZeile(
  tags: Readonly<Record<string, string>>,
  geister: ReadonlySet<string>,
): string | undefined {
  const gehend = (tags.gehe ?? "")
    .split(";")
    .map((teil) => teil.split(">")[0]?.trim() ?? "")
    .find((name) => geister.has(name));
  return tags.geist ?? gehend ?? tags.sprecher;
}

/**
 * Erscheint mit dieser Zeile der Begleiter neben dem Helden? Ja, wenn ein Geist spricht, der nicht
 * schon auf der Karte steht; nicht in Erinnerungen und nicht, solange er nicht da ist.
 * Beispiel: Ambrose mischt sich im Diner ein → ja; auf dem Dachboden steht er schon → nein;
 * zwischen Tiefpunkt und Versöhnung → nein.
 */
export function begleiterErscheint(lage: Begleiterlage): boolean {
  if (!lage.sprecher || !lage.geister.has(lage.sprecher)) return false;
  return !lage.erinnerung && !lage.nichtDa && !lage.aufKarte;
}

/** Sprecher, die nicht als „andere Figur“ im Gespräch zählen: der Erzähler und der Held. */
const KEIN_GEGENUEBER: ReadonlySet<string> = new Set(["erzaehler", "held"]);

/**
 * Hat mit dieser Zeile eine andere Figur als der Geist gesprochen? Der Dialog merkt sich das, um
 * die Zeilen des Geistes danach als geflüstert zu zeigen.
 * Beispiel: „juno“ → ja; „ambrose“, „erzaehler“ oder kein Sprecher → nein.
 */
export function istGegenueber(sprecher: string | undefined, geister: ReadonlySet<string>): boolean {
  if (!sprecher) return false;
  return !geister.has(sprecher) && !KEIN_GEGENUEBER.has(sprecher);
}

/** Hörweite in Feldern (größere Achse): So weit weg hört eine Figur, was laut gesagt wird. */
export const HOERWEITE_FELDER = 6;

/**
 * Ist außer dem Helden jemand da, der Ambrose hören würde, wenn er laut spräche? Ja mit einem
 * Begleiter (Juno, Mama: geht mit, ist immer dabei) oder einer Figur der Karte höchstens
 * HOERWEITE_FELDER vom Helden (größere Achse; das ist etwa der Kameraausschnitt im Hochformat).
 * Warum (Spieltest Akt 1 aus Kindersicht, 7.12.2026, Bündel 7): Ambrose sprach laut, wenn er als
 * Erster sprach (Blickpunkt, Gesprächsanfang), obwohl Mama oder Juno daneben standen.
 * Eingaben: Feld des Helden, Felder der anwesenden Figuren (ohne Geister), ob Begleiter da sind.
 * Beispiel: Held (5, 5), Mama auf (8, 9) → ja; Wirt auf (20, 5) → nein; Juno begleitet → ja.
 */
export function andereHoeren(
  held: Kachelfeld,
  figuren: readonly Kachelfeld[],
  begleitung: boolean,
): boolean {
  if (begleitung) return true;
  return figuren.some(
    (f) => Math.max(Math.abs(f.x - held.x), Math.abs(f.y - held.y)) <= HOERWEITE_FELDER,
  );
}

/**
 * Ist die Zeile geflüstert („nur du hörst ihn“)? Ja, wenn ein Geist spricht und andere da sind
 * (`andereDa`: in diesem Gespräch hat schon jemand anderes gesprochen, oder jemand ist in Hörweite,
 * andereHoeren), oder wenn die Zeile `#fluestern` trägt. Nicht in Erinnerungen: Dort lebt er und
 * alle hören ihn.
 * Beispiel: Juno spricht, dann Ambrose → geflüstert; Mama steht daneben, Ambrose spricht zuerst →
 * geflüstert; Ambrose allein auf dem Dachboden → nicht.
 */
export function gefluestert(
  tags: Readonly<Record<string, string>> | undefined,
  geister: ReadonlySet<string>,
  andereDa: boolean,
  erinnerung: boolean,
): boolean {
  const sprecher = tags?.sprecher;
  if (!sprecher || !geister.has(sprecher) || erinnerung) return false;
  return andereDa || tags?.fluestern !== undefined;
}

/** Ist die Zeile ein Gedanke des Helden (`#gedanke`)? Andere Figuren hören ihn nicht. */
export function istGedanke(tags: Readonly<Record<string, string>> | undefined): boolean {
  return tags?.gedanke !== undefined;
}

/**
 * Bleibt der Begleiter in der nächsten Zeile, wo er ist? Ja neben dem Helden und immer, wenn er sich
 * gesetzt hat (`#stelle:ambrose>9,5>sitzt`), auch wenn der Held den Platz wechselte.
 * Beispiel: Ambrose sitzt am Brett (9, 5), der Held links (6, 5) → true; stehend → false.
 */
export function bleibtAmPlatz(feld: Kachelfeld, held: Kachelfeld, sitzt: boolean): boolean {
  return sitzt || nebenDemHelden(feld, held);
}
