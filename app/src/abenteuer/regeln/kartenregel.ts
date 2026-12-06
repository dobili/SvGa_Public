/**
 * Kartenregel im neuen Durchlauf („Neues Spiel+“, Erweiterung L, 6.12.2026): Wer die Geschichte
 * noch einmal spielt, wählt beim Start, wie viel die Sammelbilder helfen dürfen.
 *
 * Warum eine Wahl: Im zweiten Durchlauf bleiben die Karten (Entscheidung des Autors, 5.12.2026,
 * N2986). Mit vollem Deck aus dem ersten Durchlauf ist Akt 1 trotz stärkerer Gegner leicht; wer
 * mehr Widerstand will, nimmt weniger Karten mit oder spielt ganz ohne. „Neu sammeln“ lässt den
 * Bogen der Wirtschaft wie im ersten Durchlauf tragen (Karten aus Läden und Quests, ab null).
 * Rolle im Gesamtbild: anbindung/NeuesSpielPlus.tsx bietet die Regeln an, regeln/durchlauf.ts
 * schreibt die gewählte in `handlung.kartenregel`; oberwelt/Oberwelt.tsx (Deckwahl),
 * oberwelt/usePartiestart.ts und oberwelt/partiestart.ts halten sich mit `deckgrenzeDes` daran.
 * Regel: docs/spiel/06_Regelwerk.md, R24 (Deck aus bis zu fünf Karten).
 * Abhängigkeiten: schnittstelle/karten.ts (DECKGROESSE), schnittstelle/spielstand.ts.
 */
import { DECKGROESSE } from "../schnittstelle/karten";
import type { Abenteuerstand, Kartenregel } from "../schnittstelle/spielstand";

/** Die Regeln in der Reihenfolge der Knöpfe; die erste gilt ohne Wahl. */
export const KARTENREGELN: readonly Kartenregel[] = [
  "mitnehmen",
  "neuSammeln",
  "hoechstensDrei",
  "ohneKarten",
];

/**
 * Deckgröße bei „höchstens drei“. Warum drei: Zwei Karten weniger als R24 zwingen zur Wahl
 * zwischen Hilfe in der Eröffnung und Rettung im Endspiel, eine Karte allein wäre kaum mehr als
 * „ohne“ mit einer Ausnahme.
 */
export const DECKGROESSE_KNAPP = 3;

/**
 * Wie viele Karten in ein Deck dürfen. Eingabe: Stand (nur `handlung`). Ausgabe: 5 (R24) ohne
 * Regel oder bei „mitnehmen“ und „neuSammeln“, 3 bei „hoechstensDrei“, 0 bei „ohneKarten“.
 * Freie Karten einer Begegnung (R29, etwa der Mentorzug im Halbfinale) gehören zur Geschichte und
 * kommen weiter dazu.
 */
export function deckgrenzeDes(stand: Pick<Abenteuerstand, "handlung">): number {
  switch (stand.handlung.kartenregel) {
    case "ohneKarten":
      return 0;
    case "hoechstensDrei":
      return DECKGROESSE_KNAPP;
    default:
      return DECKGROESSE;
  }
}

/**
 * Das gewählte Deck nach der Kartenregel gekürzt (Sicherung hinter der Deckwahl, falls ein Deck
 * aus einem Wiedereinstieg oder einer älteren Oberfläche mehr Karten trägt).
 * Beispiel: Regel „hoechstensDrei“, [a, b, c, d] → [a, b, c]; „ohneKarten“ → [].
 */
export function deckNachKartenregel(
  stand: Pick<Abenteuerstand, "handlung">,
  deck: readonly string[],
): readonly string[] {
  const grenze = deckgrenzeDes(stand);
  return deck.length > grenze ? deck.slice(0, grenze) : deck;
}

/** Erlaubt die Kartenregel in einer Begegnung mit Karten überhaupt eine Deckwahl? */
export function kartenErlaubtIm(
  stand: Pick<Abenteuerstand, "handlung">,
  begegnungErlaubt: boolean,
): boolean {
  return begegnungErlaubt && deckgrenzeDes(stand) > 0;
}

/**
 * Die Angaben der Deckwahl unter der Kartenregel (oberwelt/Deckwahl.tsx: `mitKarten`, `groesse`).
 * Beispiel: Regel „hoechstensDrei“, Begegnung mit Karten → { mitKarten: true, groesse: 3 };
 * „ohneKarten“ → { mitKarten: false, groesse: 0 }.
 */
export function deckwahlregel(
  stand: Pick<Abenteuerstand, "handlung">,
  begegnungErlaubt: boolean,
): { readonly mitKarten: boolean; readonly groesse: number } {
  return { mitKarten: kartenErlaubtIm(stand, begegnungErlaubt), groesse: deckgrenzeDes(stand) };
}
