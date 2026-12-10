/**
 * Gedächtnis der Aufgaben (Befund des Autors, 10.12.2026: „Rätsel wiederholen sich“; Matt in 1 in
 * Silicon Bay wie am Anfang der Geschichte).
 *
 * Bisher zog jede Runde (anbindung/rundenaufgaben.ts) aus den Trainerdaten der App nach Thema und
 * Stufe mit fester Saat je Runde, ohne zu wissen, was schon dran war. Jetzt merkt sich der
 * Spielstand je Aufgabe, wann sie zuletzt kam (`aufgabenGesehen`, Zeit in ms), und die Auswahl
 * nimmt aus den passenden Aufgaben (Thema und Stärkeband) erst alle ungesehenen; erst wenn keine
 * mehr übrig ist, die am längsten nicht gesehenen zuerst.
 * Stärkeband: Schwierigkeit höchstens STAERKEBAND von der Zielstufe; reicht das Band nicht für die
 * Runde, wird es um die nächstnäheren Aufgaben erweitert (wie bisher die Trainer).
 * Geschrieben wird erst am Ende einer Runde: Wer mitten in der Runde die App schließt, bekommt beim
 * Weitermachen dieselben Aufgaben (feste Saat, Regel R5), weil sich das Gedächtnis nicht geändert hat.
 * Abhängigkeiten: keine (reine Regeln).
 */

/** Wann eine Aufgabe zuletzt kam (ms seit 1970), je Kennung der Aufgabe. */
export type Aufgabengedaechtnis = Readonly<Record<string, number>>;

/** Höchster Abstand der Schwierigkeit zur Zielstufe, der noch zum Band zählt. */
export const STAERKEBAND = 1;

/** Wie die Regel eine Aufgabe liest: Kennung und Schwierigkeit. */
export interface Aufgabenleser<T> {
  readonly kennung: (aufgabe: T) => string;
  readonly schwierigkeit: (aufgabe: T) => number;
}

/**
 * Die Aufgaben einer Runde aus allen passenden (schon nach Thema gefiltert, in der Reihenfolge des
 * Trainers): im Band zuerst die ungesehenen, dann die am längsten nicht gesehenen; das Ergebnis
 * aufsteigend nach Schwierigkeit wie bei den Trainern.
 * Eingaben: alle passenden Aufgaben, Zahl, Zielstufe (null: alle zählen zum Band), Leser, Gedächtnis.
 * Beispiel: Matt in 1, Stufe 2, Band {a (gesehen gestern), b, c (gesehen vorgestern)}, Zahl 2 →
 * [b, c]; Zahl 3 → [b, c, a].
 */
export function frischeAufgaben<T>(
  alle: readonly T[],
  anzahl: number,
  stufe: number | null,
  leser: NoInfer<Aufgabenleser<T>>,
  gesehen: Aufgabengedaechtnis,
): T[] {
  if (alle.length === 0 || anzahl <= 0) return [];
  const abstand = (a: T) => (stufe === null ? 0 : Math.abs(leser.schwierigkeit(a) - stufe));
  const nachAbstand = [...alle].sort((a, b) => abstand(a) - abstand(b));
  const randAbstand = abstand(nachAbstand[Math.min(anzahl, nachAbstand.length) - 1] as T);
  const grenze = Math.max(STAERKEBAND, Number.isFinite(randAbstand) ? randAbstand : 0);
  const band = nachAbstand.filter((a) => abstand(a) <= grenze);
  const zuletzt = (a: T) => gesehen[leser.kennung(a)] ?? Number.NEGATIVE_INFINITY;
  // Stabil sortiert: Ungesehene behalten die Reihenfolge des Trainers (dessen Zufall).
  const gewaehlt = [...band].sort((a, b) => zuletzt(a) - zuletzt(b)).slice(0, anzahl);
  return gewaehlt.sort((a, b) => leser.schwierigkeit(a) - leser.schwierigkeit(b));
}

/**
 * Das Gedächtnis nach einer Runde: Die Aufgaben der Runde gelten als jetzt gesehen.
 * Beispiel: ({a: 1}, [a, b], 5) → {a: 5, b: 5}.
 */
export function mitGesehen(
  gesehen: Aufgabengedaechtnis | undefined,
  kennungen: readonly string[],
  jetztMs: number,
): Aufgabengedaechtnis {
  const neu: Record<string, number> = { ...(gesehen ?? {}) };
  for (const k of kennungen) neu[k] = jetztMs;
  return neu;
}
