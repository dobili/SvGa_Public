/**
 * Varianten, die der Held im Spiel freigespielt hat, für die App (Teil C der Varianten in der App,
 * Festlegung des Autors 14.12.2026): Ein Sieg in einer Begegnung mit Variante schreibt deren
 * Kennung in `freieVarianten` des Spielstands.
 *
 * Warum ein Sieg und nicht das Lernen: Die App gibt eine Variante frei, wenn der Leser sie
 * beherrscht; im Spiel zeigt das der erste gewonnene Variantenkampf. Bis ein Spielstand die
 * Liste hat, liest die App übergangsweise auch die gelernten Varianten (training/variantenfreigabe.ts).
 * Rolle im Gesamtbild: regeln/rueckweg.ts ruft es nach jeder beendeten Partie.
 * Abhängigkeiten: daten/laden.ts, schnittstelle/spielstand.ts, schnittstelle/partie.ts.
 */
import type { Spieldaten } from "../daten/laden";
import type { Ausgang } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/** Die Variante einer Begegnung (Kennung ohne „#…“), sonst null. */
export function varianteDerBegegnung(daten: Spieldaten, begegnung: string): string | null {
  return daten.begegnungen.find((b) => b.kennung === begegnung)?.variante ?? null;
}

/**
 * Der Stand mit der freigespielten Variante.
 *
 * Eingaben: Stand nach der Partie, Variante der Begegnung (null ohne), Ausgang aus Sicht des
 * Helden. Ausgabe: derselbe Stand, wenn es keine Variante, kein Sieg oder schon frei ist; sonst
 * mit der Kennung am Ende der Liste.
 * Beispiel: Sieg im Drei-Schach bei Ray in Desert Springs → freieVarianten ["dreischach"].
 * Sonderfälle: Remis und Niederlage geben nichts frei; Varianten, die es in der App nicht gibt
 * (Nebel, Ente, Tandem), stehen trotzdem in der Liste und stören die App nicht.
 */
export function mitFreierVariante(
  stand: Abenteuerstand,
  variante: string | null,
  ausgang: Ausgang,
): Abenteuerstand {
  if (!variante || ausgang !== "sieg") return stand;
  const bisher = stand.freieVarianten ?? [];
  if (bisher.includes(variante)) return stand;
  return { ...stand, freieVarianten: [...bisher, variante] };
}
