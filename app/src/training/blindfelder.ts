/**
 * Blindschach, Übung „Feld sehen“: Fragen zu Feldern, ohne dass ein Brett zu sehen ist.
 *
 * Rolle im Gesamtbild: Erste von drei Übungen des Trainers „blindschach“ (freigegeben vom Autor,
 * 12/2026). Wer blind rechnen will, muss jedes Feld vor sich sehen: seine Farbe, ob zwei Felder
 * gleich gefärbt sind, ob sie auf einer Diagonale liegen (der Weg des Läufers). Die Fragen
 * entstehen zufällig; es gibt keine Wiederholungskarten (Koordinaten bleiben ebenso draußen,
 * training/wiederholung.ts). Reine Funktionen.
 * Abhängigkeiten: training/zufall.ts, training/stufen.ts (Typ).
 * Buchbezug: Kapitel 0, „Die Schachregeln“ („Weiß rechts“: rechts unten ein helles Feld) und
 * „Das Koordinatensystem“.
 */
import type { Trainerstufe } from "./stufen";
import { mische, waehle, zahlBis, type Zufall } from "./zufall";

const LINIEN = "abcdefgh";
const REIHEN = 8;
/** Feldfarben, wie die Oberfläche sie nennt („hell“, „dunkel“). */
export type Feldfarbe = "hell" | "dunkel";
export type JaNein = "ja" | "nein";
export const FELDFARBEN: readonly Feldfarbe[] = ["hell", "dunkel"];
export const JA_NEIN: readonly JaNein[] = ["ja", "nein"];
/** Bei Ja-Nein-Fragen ist jede Antwort gleich wahrscheinlich. */
const HALB = 0.5;

/** Eine Frage der Übung „Feld sehen“ mit ihrer Antwort. */
export type Feldfrage =
  | { readonly art: "farbe"; readonly feld: string; readonly antwort: Feldfarbe }
  | {
      readonly art: "gleicheFarbe" | "diagonale";
      readonly felder: readonly [string, string];
      readonly antwort: JaNein;
    };
export type Feldfrageart = Feldfrage["art"];

/** Die Fragearten je Stufe; gemischt (null) nimmt alle. */
const ARTEN_JE_STUFE: Readonly<Record<Trainerstufe | "gemischt", readonly Feldfrageart[]>> = {
  leicht: ["farbe"],
  mittel: ["farbe", "gleicheFarbe"],
  schwer: ["gleicheFarbe", "diagonale", "diagonale"],
  gemischt: ["farbe", "gleicheFarbe", "diagonale"],
};

/** Linie und Reihe eines Feldes ab 0; Beispiel: „c3“ → [2, 2]. */
function lage(feld: string): readonly [number, number] {
  return [LINIEN.indexOf(feld.charAt(0)), Number(feld.charAt(1)) - 1];
}

/** Das Feld zu Linie und Reihe ab 0; Beispiel: (4, 3) → „e4“. */
function feldAus(linie: number, reihe: number): string {
  return `${LINIEN.charAt(linie)}${reihe + 1}`;
}

/** Alle 64 Felder, a1 bis h8. */
export const ALLE_FELDER: readonly string[] = Array.from({ length: LINIEN.length * REIHEN }, (_, i) =>
  feldAus(i % LINIEN.length, Math.floor(i / LINIEN.length)),
);

/**
 * Die Farbe eines Feldes.
 *
 * Warum: Blind sieht man kein Muster; man rechnet. Regel: Kapitel 0, „Die Schachregeln“
 * („Weiß rechts“): a1 ist dunkel, rechts unten aus Sicht von Weiß (h1) liegt ein helles Feld. Ist die Summe aus Linie
 * und Reihe gerade (a = 1), ist das Feld dunkel.
 * Eingaben: Feldname wie „e4“. Ausgabe: „hell“ oder „dunkel“.
 * Beispiele: a1 → dunkel, h1 → hell, e4 → hell, d4 → dunkel.
 * Sonderfall: Ein ungültiger Name wird nicht geprüft; Aufrufer geben nur echte Felder.
 */
export function feldfarbe(feld: string): Feldfarbe {
  const [linie, reihe] = lage(feld);
  return (linie + reihe) % 2 === 0 ? "dunkel" : "hell";
}

/**
 * Liegen zwei verschiedene Felder auf einer gemeinsamen Diagonale?
 *
 * Regel: Kapitel 0, Gangart des Läufers: Er zieht schräg, also nur auf Diagonalen; dort ist der
 * Abstand der Linien gleich dem Abstand der Reihen.
 * Beispiele: c1 und h6 → ja; c1 und h7 → nein; ein Feld mit sich selbst → nein.
 */
export function aufDiagonale(a: string, b: string): boolean {
  const [la, ra] = lage(a);
  const [lb, rb] = lage(b);
  return a !== b && Math.abs(la - lb) === Math.abs(ra - rb);
}

/** Ein zufälliges Feld. */
function zufallsfeld(zufall: Zufall): string {
  return feldAus(zahlBis(LINIEN.length, zufall), zahlBis(REIHEN, zufall));
}

/** Zwei verschiedene Felder, gleich gefärbt oder nicht, je zur Hälfte. */
function farbpaar(zufall: Zufall): Feldfrage {
  const erstes = zufallsfeld(zufall);
  const gleich = zufall() < HALB;
  const passend = ALLE_FELDER.filter(
    (f) => f !== erstes && (feldfarbe(f) === feldfarbe(erstes)) === gleich,
  );
  const zweites = waehle(passend, zufall) ?? erstes;
  return { art: "gleicheFarbe", felder: [erstes, zweites], antwort: gleich ? "ja" : "nein" };
}

/**
 * Zwei Felder auf einer Diagonale oder nicht, je zur Hälfte. Das „nein“-Feld hat dieselbe Farbe
 * wie das erste: Sonst verriete die Farbe die Antwort schon.
 */
function diagonalpaar(zufall: Zufall): Feldfrage {
  const erstes = zufallsfeld(zufall);
  const ja = zufall() < HALB;
  const passend = ALLE_FELDER.filter(
    (f) =>
      f !== erstes &&
      feldfarbe(f) === feldfarbe(erstes) &&
      aufDiagonale(erstes, f) === ja,
  );
  const zweites = waehle(passend, zufall) ?? erstes;
  return { art: "diagonale", felder: [erstes, zweites], antwort: ja ? "ja" : "nein" };
}

/** Eine Frage der gewünschten Art. */
function frage(art: Feldfrageart, zufall: Zufall): Feldfrage {
  if (art === "gleicheFarbe") return farbpaar(zufall);
  if (art === "diagonale") return diagonalpaar(zufall);
  const feld = zufallsfeld(zufall);
  return { art: "farbe", feld, antwort: feldfarbe(feld) };
}

/**
 * Eine Runde „Feld sehen“.
 *
 * Warum: Leicht fragt nur nach der Farbe eines Feldes, mittel dazu, ob zwei Felder gleich gefärbt
 * sind, schwer vor allem nach Diagonalen (der Läufer im Kopf), gemischt nach allem.
 * Eingaben: Zahl der Fragen, Zufall, Stufe (null: gemischt).
 * Ausgabe: so viele Fragen, die Arten gleichmäßig verteilt und gemischt.
 * Beispiel: (4, Zufall, "leicht") → vier Farbfragen wie „Welche Farbe hat e4?“ (hell).
 */
export function feldsehrunde(
  anzahl: number,
  zufall: Zufall,
  stufe: Trainerstufe | null,
): Feldfrage[] {
  const arten = ARTEN_JE_STUFE[stufe ?? "gemischt"];
  const fragen = Array.from({ length: anzahl }, (_, i) =>
    frage(arten[i % arten.length] ?? "farbe", zufall),
  );
  return mische(fragen, zufall);
}
