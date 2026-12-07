/**
 * Welche Karten im Profil der Leser zugeklappt hat (Wunsch des Autors, 7.12.2026: „jede der
 * Kategorien gleich mit so einem kleinen Symbol einklappbar“).
 *
 * Rolle im Gesamtbild: eine Bequemlichkeit je Gerät wie die zuletzt geöffnete Abbildung; sie liegt
 * deshalb als Merker (app/merker.ts) und nicht im Speicher, zieht nicht mit der Datensicherung um
 * und darf verloren gehen (dann ist alles wieder offen).
 * Abhängigkeiten: app/merker.ts.
 */
import { liesMerker, schreibeMerker } from "../../../app/merker";

/** Name des Merkers: JSON-Liste der Kennungen zugeklappter Karten, etwa ["extras","wertung"]. */
export const MERKER_EINGEKLAPPT = "profilEingeklappt";

/**
 * Liest die zugeklappten Karten aus einem Merkerwert.
 *
 * Eingabe: Wert des Merkers oder null. Ausgabe: Menge der Kennungen.
 * Beispiel: '["extras"]' → {"extras"}.
 * Sonderfälle: kein Merker, kaputtes JSON oder keine Liste → leere Menge (alles offen); Einträge,
 * die keine Zeichenkette sind, fallen weg.
 */
export function eingeklapptAus(wert: string | null): ReadonlySet<string> {
  if (wert === null) return new Set();
  let gelesen: unknown;
  try {
    gelesen = JSON.parse(wert);
  } catch (fehler) {
    console.warn("Merker der zugeklappten Karten unlesbar, alles offen:", fehler);
    return new Set();
  }
  if (!Array.isArray(gelesen)) return new Set();
  return new Set(gelesen.filter((eintrag): eintrag is string => typeof eintrag === "string"));
}

/**
 * Schaltet eine Karte um: zugeklappt wird offen und umgekehrt.
 *
 * Eingaben: bisherige Menge, Kennung. Ausgabe: neue Menge (die alte bleibt unverändert).
 * Beispiel: {"extras"} und "extras" → {}.
 */
export function umgeschaltet(bisher: ReadonlySet<string>, kennung: string): ReadonlySet<string> {
  const neu = new Set(bisher);
  if (!neu.delete(kennung)) neu.add(kennung);
  return neu;
}

/** Die zugeklappten Karten auf diesem Gerät. */
export function liesEingeklappt(): ReadonlySet<string> {
  return eingeklapptAus(liesMerker(MERKER_EINGEKLAPPT));
}

/**
 * Klappt eine Karte um und merkt es sich auf dem Gerät.
 *
 * Eingabe: Kennung der Karte. Ausgabe: ob sie jetzt zugeklappt ist.
 * Warum jedes Mal neu gelesen: Zwei Karten können nacheinander umschalten; der Merker ist die
 * einzige Quelle, damit keine die Wahl der anderen überschreibt.
 */
export function schalteEingeklappt(kennung: string): boolean {
  const neu = umgeschaltet(liesEingeklappt(), kennung);
  schreibeMerker(MERKER_EINGEKLAPPT, JSON.stringify([...neu].sort()));
  return neu.has(kennung);
}
