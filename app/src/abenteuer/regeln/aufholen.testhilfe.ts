/**
 * Testhilfe zum Aufholmodus der Abenteuerwertung (Regelwerk R2b, Wunsch des Autors, 8.12.2026):
 * spielt für einen Spielertyp viele Partienfolgen mit `nachStoryPartie` und zählt, nach wie vielen
 * gezählten Partien A die wahre Stärke erstmals auf ±100 trifft, mit und ohne Aufholmodus.
 *
 * Rolle im Gesamtbild: wertung.test.ts prüft damit, dass der Aufholmodus schneller ist und
 * stabile Spieler kaum berührt; aufholen.messung.ts druckt die Zahlen für den Bericht.
 * Modell: Gegner Z = A ± 150 (gleich verteilt, wie Straße und Club um A), Ausgang Sieg mit der
 * Erwartung der wahren Stärke gegen Z, sonst Niederlage (ohne Remis); je Partie ein Tag.
 * „Ohne Aufholmodus“ heißt: Datum und offene Aufholpartien werden nach jeder Partie gelöscht, so
 * dass weder Pause noch Serie wirken; alles andere rechnet wie im Spiel.
 */
import { erwartung } from "../../spiel/wertung";
import { festerZufall, type Zufall } from "../../training/zufall";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { leererAbenteuerstand } from "./spielstand";
import { nachStoryPartie } from "./wertung";

/** Ein Spielertyp der Messung. */
export interface Spielertyp {
  readonly name: string;
  /** A beim Start der Messung und die wahre Stärke. */
  readonly start: number;
  readonly wahr: number;
  /** Schon für A gezählte Partien (ab 10 gilt sonst K = 20). */
  readonly gezaehlt: number;
  /** Tage seit der letzten gezählten Partie (über 30: Pause). */
  readonly pauseTage: number;
}

/** Die drei Typen des Auftrags und ein stabiler Spieler zum Vergleich. */
export const SPIELERTYPEN: readonly Spielertyp[] = [
  {
    name: "Rückkehrer, nach 60 Tagen 400 stärker",
    start: 1000,
    wahr: 1400,
    gezaehlt: 40,
    pauseTage: 60,
  },
  { name: "Kind, 500 zu hoch eingestuft", start: 1100, wahr: 600, gezaehlt: 0, pauseTage: 0 },
  { name: "Normal, 200 unterschätzt", start: 1000, wahr: 1200, gezaehlt: 40, pauseTage: 1 },
  { name: "Stabil, A stimmt", start: 1000, wahr: 1000, gezaehlt: 40, pauseTage: 1 },
];

/** Grenze „getroffen“: |A − wahr| höchstens so viel. */
export const TREFFER = 100;
const STREUUNG_GEGNER = 150;
const MS_JE_TAG = 86_400_000;
const BEGINN = Date.parse("2026-12-01T12:00:00Z");

/** Ergebnis einer Partienfolge: erste Partie im Ziel (oder null). */
interface Folge {
  readonly erreicht: number | null;
  /** Mittlere Abweichung |A − wahr| über alle Partien der Folge. */
  readonly abweichung: number;
  /** Mittel von (A − wahr)² über die Folge, für die Standardabweichung. */
  readonly quadrate: number;
}

/** Der Stand eines Typs zu Beginn der Messung. */
function startstand(typ: Spielertyp, aufholen: boolean): Abenteuerstand {
  const leer = leererAbenteuerstand(new Date(BEGINN), "Kim", null, typ.gezaehlt >= 10);
  return {
    ...leer,
    wertung: typ.start,
    eingangswertung: typ.start,
    wertungPartien: typ.gezaehlt,
    ...(typ.gezaehlt > 0 && aufholen
      ? { letzteWertungspartie: new Date(BEGINN - typ.pauseTage * MS_JE_TAG).toISOString() }
      : {}),
  };
}

/** Eine Folge von `partien` Partien eines Typs. */
function folge(typ: Spielertyp, aufholen: boolean, partien: number, zufall: Zufall): Folge {
  let stand = startstand(typ, aufholen);
  let erreicht: number | null = null;
  let summe = 0;
  let quadrate = 0;
  for (let n = 1; n <= partien; n++) {
    const ziel = Math.round(stand.wertung + (zufall() * 2 - 1) * STREUUNG_GEGNER);
    const sieg = zufall() < erwartung(typ.wahr, ziel);
    const am = new Date(BEGINN + n * MS_JE_TAG).toISOString();
    // Ohne Aufholmodus: kein Datum (keine Pause) und keine offenen Aufholpartien.
    stand = nachStoryPartie(
      stand,
      ziel,
      sieg ? "sieg" : "niederlage",
      [],
      null,
      aufholen ? am : null,
    );
    if (!aufholen) stand = { ...stand, aufholPartien: 0, aufholserie: 0, aufholverlauf: [] };
    const abstand = Math.abs(stand.wertung - typ.wahr);
    summe += abstand;
    quadrate += abstand * abstand;
    if (erreicht === null && abstand <= TREFFER) erreicht = n;
  }
  return { erreicht, abweichung: summe / partien, quadrate: quadrate / partien };
}

/** Kennzahlen eines Typs über viele Folgen. */
export interface Messwerte {
  /** Median und Mittel der Partien bis ±100; nie erreicht zählt als `partien` + 1. */
  readonly median: number;
  readonly mittel: number;
  /** Anteil der Folgen, die ±100 nie erreichen. */
  readonly nie: number;
  /** Mittlere Abweichung |A − wahr| über die ganze Folge. */
  readonly abweichung: number;
  /** Standardabweichung von A um die wahre Stärke über alle Partien aller Folgen. */
  readonly streuung: number;
}

/**
 * Misst einen Typ über `laeufe` Folgen zu je `partien` Partien (fester Zufall je Lauf).
 * Beispiel: messe(Rückkehrer, true) → Median etwa 9 Partien bis ±100.
 */
export function messe(typ: Spielertyp, aufholen: boolean, laeufe = 2000, partien = 100): Messwerte {
  const bis: number[] = [];
  let abweichung = 0;
  let quadrate = 0;
  for (let lauf = 1; lauf <= laeufe; lauf++) {
    const f = folge(typ, aufholen, partien, festerZufall(lauf));
    bis.push(f.erreicht ?? partien + 1);
    abweichung += f.abweichung;
    quadrate += f.quadrate;
  }
  bis.sort((a, b) => a - b);
  return {
    median: bis[Math.floor(bis.length / 2)] ?? 0,
    mittel: bis.reduce((a, b) => a + b, 0) / bis.length,
    nie: bis.filter((b) => b > partien).length / bis.length,
    abweichung: abweichung / laeufe,
    streuung: Math.sqrt(quadrate / laeufe),
  };
}
