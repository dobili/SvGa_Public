/**
 * Vorstellungen der Orte: Welche Karten (in welcher Fassung) hat der Held schon betreten?
 *
 * Rolle im Gesamtbild: Die Oberwelt merkt sich jedes Betreten einer Karte im Spielstand
 * (`vorstellungen`, je Karte und Fassung) und fragt vor einem Dialog beim Betreten, ob die Karte
 * schon gesehen ist. Ist sie es und erzählt der Dialog nur (dialog/vorstellung.ts), läuft er nicht.
 * Eine neue Fassung der Karte (orte.json `zustaende`) zählt als neu: Dann gibt es etwas zu zeigen.
 * Warum (Wunsch des Autors, 10.12.2026): Die Vorstellung eines Ortes kam bei jedem Betreten wieder.
 * Abhängigkeiten: schnittstelle/spielstand.ts, daten/laden.ts.
 */
import type { Spieldaten } from "../daten/laden";
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/** Schlüssel einer Karte in einer Fassung. Beispiel: („riverton.aussen“, null) → „riverton.aussen“. */
export function vorstellungsschluessel(karte: string, fassung: string | null): string {
  return fassung ? `${karte}#${fassung}` : karte;
}

/** Hat der Held diese Karte in dieser Fassung schon betreten? */
export function vorgestellt(stand: Abenteuerstand, schluessel: string): boolean {
  return stand.vorstellungen?.includes(schluessel) ?? false;
}

/** Der Stand mit dieser Karte als betreten (unverändert, wenn sie es schon ist). */
export function mitVorstellung(stand: Abenteuerstand, schluessel: string): Abenteuerstand {
  if (vorgestellt(stand, schluessel)) return stand;
  return { ...stand, vorstellungen: [...(stand.vorstellungen ?? []), schluessel] };
}

/**
 * Die Knoten („datei.knoten“), auf die gerade eine Quest wartet: der Dialogschritt jeder laufenden
 * Quest und der Startknoten jeder Quest, die noch nicht begonnen hat. Ein Dialog, der einen davon
 * besucht, ist keine bloße Vorstellung (er bringt eine Quest voran) und läuft immer.
 * Beispiel: Akademie im Schritt „silicon-bay-aussen.ankunft_zu_fuss“ → dieser Knoten wartet; ist
 * der Schritt getan, wartet er nicht mehr, und das zweite Ankommen stellt nur noch vor.
 */
export function wartendeKnoten(stand: Abenteuerstand, daten: Spieldaten): ReadonlySet<string> {
  const begonnen = new Set(stand.quests.map((q) => q.kennung));
  const laufend = stand.quests.flatMap((q) => {
    const e = q.erledigt
      ? undefined
      : daten.quests.find((d) => d.kennung === q.kennung)?.schritte[q.schritt]?.ereignis;
    return e?.art === "dialog" ? [e.knoten] : [];
  });
  const starts = daten.quests.flatMap((d) =>
    !begonnen.has(d.kennung) && "knoten" in d.start ? [d.start.knoten] : [],
  );
  return new Set([...laufend, ...starts]);
}
