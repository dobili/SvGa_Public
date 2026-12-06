/**
 * Regeln der Kartenlehre (Wunsch des Autors, 6.12.2026): Beim allerersten Spielen jeder Kartensorte
 * erklärt Ambrose ausführlich, wofür sie ist und wann sie sich lohnt, mit Beispielbrettern; danach
 * nur noch, wenn man die Karte gedrückt hält.
 *
 * Rolle im Gesamtbild: Reine Funktionen ohne Oberfläche. Die Kartenleiste
 * (anbindung/KartenleisteAnzeige.tsx) und die Deckwahl (oberwelt/Deckwahl.tsx) fragen hier, ob vor
 * der Wirkung erst die Lehre kommt, und merken sie sich danach im Spielstand (`erklaerteKarten`).
 * Die Inhalte stehen in inhalte/abenteuer/kartenlehre.json (anbindung/kartenlehredaten.ts).
 * Abhängigkeiten: schnittstelle/spielstand.ts, schnittstelle/karten.ts.
 */
import type { Kartensorte } from "../schnittstelle/karten";
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/** Der Teil des Spielstands, den die Kartenlehre liest. */
export type Lehrstand = Pick<Abenteuerstand, "erklaerteKarten">;

/** Die Karten, die Ambrose schon erklärt hat (ältere Stände: keine). */
function erklaert(stand: Lehrstand): readonly string[] {
  return stand.erklaerteKarten ?? [];
}

/**
 * Kommt vor der Wirkung erst Ambroses Lehre? Ja beim allerersten Spielen der Sorte, solange
 * Ambrose da ist. Fehlt er (Tiefpunkt, nach dem Abschied), wartet die Lehre, bis er zurück ist:
 * Seine Worte ohne ihn wären falsch (regeln/abwesenheit.ts).
 * Beispiel: neuer Stand, Fingerzeig, Ambrose da → true; danach → false.
 */
export function lehreVorWirkung(
  stand: Lehrstand,
  sorte: Pick<Kartensorte, "kennung">,
  ambroseDa: boolean,
): boolean {
  return ambroseDa && !erklaert(stand).includes(sorte.kennung);
}

/**
 * Merkt sich, dass Ambrose die Sorte erklärt hat (einmal je Spielstand).
 * Beispiel: erklaerteKarten ["fingerzeig"], neu "waage" → ["fingerzeig", "waage"].
 */
export function mitErklaerterKarte(stand: Abenteuerstand, kennung: string): Abenteuerstand {
  if (erklaert(stand).includes(kennung)) return stand;
  return { ...stand, erklaerteKarten: [...erklaert(stand), kennung] };
}

/**
 * Steht der Hinweis „Gedrückt halten erklärt die Karte erneut“ unter der Lehre? Nur bei der
 * allerersten Lehre des Spielstands (Wunsch des Autors: ein kurzer Hinweis beim ersten Mal).
 * Beispiel: noch keine Karte erklärt → true; eine erklärt → false.
 */
export function mitLanghinweis(stand: Lehrstand): boolean {
  return erklaert(stand).length === 0;
}
