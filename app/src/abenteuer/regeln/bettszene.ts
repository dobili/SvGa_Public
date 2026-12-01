/**
 * Szenen, die mit „Schlafen bis morgen“ am eigenen Bett beginnen (Befund des Autors, 1.12.2026).
 *
 * Warum: Am ersten Abend schickt Mama den Helden ins Bett („Schlafen gehen“, Quest Erster Abend,
 * Schritt 2). Die Nacht mit Ambrose am Fenster begann aber nur, wenn man am Schreibtisch mit ihm
 * sprach; wer der Geschichte folgte und sich ins Bett legte, schlief einfach bis zum Morgen, und
 * die Nacht stand weiter aus. Jetzt beginnt sie auch im Bett. Sie fängt ohnehin dort an
 * (maple-falls-dachboden.erste_nacht: „#stelle:held>13,8>liegt“).
 * Rolle im Gesamtbild: gelesen von oberwelt/useWarten.tsx; Abhängigkeiten: keine.
 */

/** Eine Szene am Bett: Dialogknoten und wann er statt des Schlafens läuft. */
interface Bettszene {
  readonly knoten: string;
  readonly gilt: (variablen: Readonly<Record<string, unknown>>) => boolean;
}

/** Der Reihe nach; die erste, die gilt, läuft. */
const BETTSZENEN: readonly Bettszene[] = [
  {
    knoten: "maple-falls-dachboden.erste_nacht",
    gilt: (v) => v.ersterAbendGesehen === true && v.ersteNachtGesehen !== true,
  },
];

/**
 * Knoten der Szene, die beim Schlafengehen statt des Zeitraffers läuft, oder null.
 * Eingabe: die Dialogvariablen des Stands.
 * Beispiel: nach Mamas „Ab ins Bett“ (ersterAbendGesehen, noch keine erste Nacht) →
 * „maple-falls-dachboden.erste_nacht“; danach null, dann schläft der Held bis morgen.
 */
export function bettszene(variablen: Readonly<Record<string, unknown>>): string | null {
  return BETTSZENEN.find((s) => s.gilt(variablen))?.knoten ?? null;
}
