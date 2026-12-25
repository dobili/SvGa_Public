/**
 * Merkt den laufenden geführten Weg des Helden je Szene, damit jeder Weg sein Ende meldet.
 *
 * Warum (Fund N78, 25.12.2026, Hauptquest Akt 4): In der Capital Arena ging der Held zur
 * Turnierleiterin, und {rivale} ließ ihn in derselben Zeile zur Seite treten. Der zweite Weg ersetzte
 * den ersten in der Szene; dessen Ende kam nie, „Weiter“ blieb gesperrt, und das Halbfinale begann
 * nie. Jetzt gilt: Ein neuer Weg löst den alten ab, und der alte ist damit beendet.
 * Rolle im Gesamtbild: reine Buchführung ohne Phaser für fuehrungsschicht.ts. Der Schlüssel ist die
 * Szene; ihre Wege enden mit ihr.
 * Beispiel: beginne → „gilt“; zweites beginne → der erste Weg ist beendet und gilt nicht mehr.
 */

/** Ein geführter Weg des Helden. */
export interface Heldweg {
  /** Erfüllt, wenn der Weg fertig ist oder ein neuer ihn abgelöst hat. */
  readonly ende: Promise<void>;
  /** Ist er noch der laufende? Abgelöste Wege stellen nichts mehr ein. */
  readonly gilt: () => boolean;
  /** Der Held ist angekommen. */
  readonly fertig: () => void;
}

const laufende = new WeakMap<object, Heldweg>();

/** Beginnt einen Weg und beendet den, der noch läuft. */
export function beginneHeldweg(szene: object): Heldweg {
  laufende.get(szene)?.fertig();
  let erfuelle: () => void = () => undefined;
  const ende = new Promise<void>((fertig) => (erfuelle = fertig));
  const weg: Heldweg = {
    ende,
    gilt: () => laufende.get(szene) === weg,
    fertig: () => {
      if (laufende.get(szene) === weg) laufende.delete(szene);
      erfuelle();
    },
  };
  laufende.set(szene, weg);
  return weg;
}

/** Das Ende des laufenden Wegs, oder null, wenn der Held gerade nicht geführt geht. */
export function laufenderHeldweg(szene: object): Promise<void> | null {
  return laufende.get(szene)?.ende ?? null;
}
