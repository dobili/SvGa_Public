/**
 * Wochenrückblick „Deine Schwächen“ (Punkt A, vom Autor am 5.12.2026 freigegeben): die bis zu
 * drei häufigsten Kategorien „Fehler mit Buchbezug“ aus den Partien der letzten sieben Tage, je
 * mit Trainer und Kapitel.
 *
 * Rolle im Gesamtbild: Die Kachel „Muster aus deinen Partien“ (training/musterausPartien.ts)
 * nennt höchstens ein Muster über zehn Partien und erst ab fünf Partien. Der Wochenrückblick
 * macht daraus einen Wochenplan: Was lief diese Woche schief, und was übe ich dafür? Er steht als
 * eigener Reiter in der Wochenkarte von „Heute“ (ui/komponenten/start/wochenabschnitte.ts).
 * Gezählt werden Partien, nicht Züge, wie beim Muster (Konzept „Fehler mit Buchbezug“ 4.3).
 * Abhängigkeiten: training/musterausPartien.ts, spiel/buchkuerzel.ts, spiel/buchbezug.ts.
 */
import { BUCHBEZUG, type Buchkennung } from "../spiel/buchbezug";
import { kuerzelAktuell } from "../spiel/buchkuerzel";
import type { Nutzerdaten } from "../speicher/format";
import type { Partieeintrag } from "../speicher/partien";
import { kategorienDerPartie, vergleicheKategorien } from "./musterausPartien";

/** Die Woche: Partien der letzten so vielen Tage. */
export const WOCHE_TAGE = 7;
/** Höchstens so viele Schwächen (drei sind ein Plan, mehr eine Liste). */
export const SCHWAECHEN_HOECHSTENS = 3;
/**
 * Eine Kategorie zählt erst ab so vielen Partien der Woche. Warum: Ein einzelner Fehler ist Pech;
 * zweimal in einer Woche lohnt das Üben (strenger wäre das Muster mit drei von zehn).
 */
export const SCHWAECHE_AB_PARTIEN = 2;
const MS_JE_TAG = 86_400_000;

/** Eine Schwäche der Woche. */
export interface Wochenschwaeche {
  readonly kennung: Buchkennung;
  /** In so vielen Partien der Woche kam sie vor. */
  readonly anzahl: number;
  /** Hat der Leser den passenden Trainer seit der letzten Partie mit dieser Schwäche geübt? */
  readonly geuebt: boolean;
}

/** Der Wochenrückblick: die Schwächen und die Zahl der ausgewerteten Partien der Woche. */
export interface Wochenrueckblick {
  readonly schwaechen: readonly Wochenschwaeche[];
  readonly partien: number;
}

/** Die ausgewerteten Partien mit aktuellen Kürzeln aus den letzten sieben Tagen. */
export function partienDerWoche(partien: readonly Partieeintrag[], jetzt: Date): Partieeintrag[] {
  const ab = jetzt.getTime() - WOCHE_TAGE * MS_JE_TAG;
  return partien.filter(
    (e) =>
      e.werte.length > 0 &&
      kuerzelAktuell(e.buchbezug) &&
      Date.parse(e.partie.begonnen) >= ab &&
      Date.parse(e.partie.begonnen) <= jetzt.getTime(),
  );
}

/** Je Kategorie: Zahl der Partien und Beginn der neuesten Partie, in der sie vorkam. */
function zaehle(partien: readonly Partieeintrag[]): Map<Buchkennung, { n: number; zuletzt: number }> {
  const zaehler = new Map<Buchkennung, { n: number; zuletzt: number }>();
  for (const e of partien) {
    const beginn = Date.parse(e.partie.begonnen);
    for (const k of kategorienDerPartie(e)) {
      const bisher = zaehler.get(k) ?? { n: 0, zuletzt: 0 };
      zaehler.set(k, { n: bisher.n + 1, zuletzt: Math.max(bisher.zuletzt, beginn) });
    }
  }
  return zaehler;
}

/**
 * Der Wochenrückblick des Lesers.
 *
 * Warum: Ein klarer Wochenplan statt eines einzelnen Hinweises (Wunsch des Autors, 5.12.2026).
 * Eingaben: Nutzerdaten (Partien, neueste zuerst, und Trainerfortschritt), Zeitpunkt.
 * Ausgabe: bis zu drei Schwächen, häufigste zuerst; bei Gleichstand wie beim Muster hohe
 * Zuverlässigkeit, kleineres Kapitel, Warum vor Finden.
 * Beispiel: sechs Partien in der Woche, in dreien blieb eine Drohung stehen (W3), in zweien fehlte
 * die Entwicklung → [W3 (3), …]. Wurde der Schach-Röntgen-Trainer nach der letzten dieser Partien
 * geübt, ist W3 „geübt“.
 * Sonderfälle: keine Partie der Woche oder keine Kategorie in zwei Partien → leere Liste.
 */
export function wochenrueckblick(daten: Nutzerdaten, jetzt: Date): Wochenrueckblick {
  const partien = partienDerWoche(daten.spiel.partien, jetzt);
  const schwaechen = [...zaehle(partien)]
    .filter(([, z]) => z.n >= SCHWAECHE_AB_PARTIEN)
    .sort(([ka, a], [kb, b]) => b.n - a.n || vergleicheKategorien(ka, kb))
    .slice(0, SCHWAECHEN_HOECHSTENS)
    .map(([kennung, z]) => {
      const zuletztGeuebt = daten.fortschritt.trainer[BUCHBEZUG[kennung].trainer]?.zuletzt ?? "";
      const geuebt = zuletztGeuebt !== "" && Date.parse(zuletztGeuebt) > z.zuletzt;
      return { kennung, anzahl: z.n, geuebt };
    });
  return { schwaechen, partien: partien.length };
}

/**
 * Gibt es diese Woche mindestens eine Schwäche? Für den Reiter „Schwächen“ und dafür, dass die
 * Wochenkarte auch ohne Wochenziel und Lerntag erscheint, wenn nur Partien gespielt wurden.
 * Beispiel: zwei Partien dieser Woche mit stehen gelassener Drohung (W3) → true.
 */
export function hatWochenschwaechen(daten: Nutzerdaten, jetzt: Date): boolean {
  return wochenrueckblick(daten, jetzt).schwaechen.length > 0;
}
