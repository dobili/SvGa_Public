/**
 * Nachlass in Pflichtpartien: Wer an einer Partie der Hauptquest immer wieder verliert, bekommt ab
 * der fünften Partie einen schwächeren Gegner, bis er ihn schlagen kann.
 *
 * Warum (Browserdurchgang und Hauptchat, 24.12.2026): „Überheblich“ (R9) wächst nur bis zur vierten
 * Niederlage und macht den Gegner höchstens etwa 210 Elo leichter. Das Halbfinale liegt 650 Elo über
 * der Eingangswertung und lässt nur einen Sieg gelten; ein Leser mit 800 kam dort kaum durch.
 * Die ersten Versuche bleiben unverändert, starke Leser merken nichts.
 *
 * Rolle im Gesamtbild: oberwelt/auftraege.ts zieht den Nachlass von der Zielstärke ab. Gezählt wird
 * aus dem Partieprotokoll, das Speicherformat bleibt gleich. Regel: docs/spiel/06_Regelwerk.md, R9a.
 * Abhängigkeiten: daten/laden.ts (Quests), schnittstelle/spielstand.ts (Protokoll).
 */
import type { Questdaten } from "../daten/laden";
import type { Protokolleintrag } from "../schnittstelle/spielstand";

/** So viele Niederlagen in Folge bleiben ohne Nachlass (bis dahin wächst „überheblich“). */
export const NIEDERLAGEN_OHNE_NACHLASS = 3;
/**
 * Nachlass in Elo je weiterer Niederlage. 200 statt 100 seit 25.12.2026: Ein Leser mit Stärke 500,
 * den die App mit 800 führt, brauchte gegen Ward im Mittel 8,4 Versuche, nun 7,2 (Messung in R9a).
 */
export const NACHLASS_JE_NIEDERLAGE = 200;
/** Schwächer als die aktuelle Wertung des Lesers minus diesen Abstand wird der Gegner nie. */
export const NACHLASS_GRENZE = 100;

/** Mit welchen Ausgängen die Pflichtpartie als geschafft gilt („sieg“, „remis“). */
type Geschafft = ReadonlySet<string>;

/**
 * Ist diese Begegnung ein Schritt der Hauptquest, den eine Niederlage nicht weiterbringt? Ausgabe:
 * die Ausgänge, die weiterbringen, sonst null.
 * Beispiel: capitalArena.halbfinale → {sieg}; mapleFalls.clubkampf → {sieg, remis}.
 * Sonderfall: Das Finale zählt bei jedem Ausgang, dort hängt niemand → null.
 */
export function pflichtausgaenge(
  begegnung: string,
  quests: readonly Questdaten[],
): Geschafft | null {
  for (const quest of quests) {
    if (!quest.haupt) continue;
    for (const { ereignis } of quest.schritte) {
      if (ereignis.art !== "partie" || ereignis.begegnung !== begegnung) continue;
      const ausgaenge = new Set<string>(ereignis.ausgang);
      return ausgaenge.has("niederlage") ? null : ausgaenge;
    }
  }
  return null;
}

/**
 * Verlorene Partien dieser Begegnung seit dem letzten Mal, dass sie geschafft war. Ein Remis, das
 * nicht weiterbringt (Halbfinale), unterbricht die Serie nicht, zählt aber auch nicht. Ein
 * verlorener Wiedereinstieg zählt nicht extra (wie bei „überheblich“, R9).
 * Beispiel Halbfinale: Niederlage, Remis, Niederlage → 2.
 */
export function niederlagenserie(
  begegnung: string,
  protokoll: readonly Protokolleintrag[],
  geschafft: Geschafft,
): number {
  let serie = 0;
  for (const eintrag of [...protokoll].reverse()) {
    if (eintrag.ergebnis.kennung.split("#")[0] !== begegnung) continue;
    const { ausgang } = eintrag.ergebnis;
    if (geschafft.has(ausgang)) break;
    if (ausgang === "niederlage" && !eintrag.wiedereinstieg) serie += 1;
  }
  return serie;
}

/**
 * Der Nachlass in Elo (0 oder mehr), der von der Zielstärke abgeht.
 * Eingaben: Niederlagen in Folge, Zielstärke des Gegners, aktuelle Wertung des Lesers.
 * Beispiel: Kade 1450, Leser 800: nach 3 Niederlagen 0, nach 4 200, nach 6 600, nie mehr als 750
 * (Gegner 700). Sonderfall: Ist der Gegner schon schwächer als die Grenze, 0.
 */
export function pflichtnachlass(serie: number, zielElo: number, wertung: number): number {
  const roh = NACHLASS_JE_NIEDERLAGE * Math.max(0, serie - NIEDERLAGEN_OHNE_NACHLASS);
  return Math.min(roh, Math.max(0, zielElo - (wertung - NACHLASS_GRENZE)));
}
