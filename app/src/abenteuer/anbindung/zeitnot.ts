/**
 * Zeitnot des Helden in der Spielhülle (docs/spiel/29_Tischgespraech.md, Abschnitt 3): Wann begann sie,
 * damit das Tischgespräch genau einmal darauf eingeht (anbindung/Tischgespraech.tsx)?
 * Abhängigkeiten: spiel/partie.ts (Typ), spiel/uhr.ts.
 */
import type { Partie } from "../../spiel/partie";
import { restzeit } from "../../spiel/uhr";

/** Unter so viel Restzeit (ms) ist der Held in Zeitnot (Abschnitt 3). */
const ZEITNOT_MS = 30_000;

/** Ist die Uhr des Helden gerade in der Zeitnot? */
export function inZeitnot(partie: Partie, jetztMs: number): boolean {
  const { uhr, einstellung, ende } = partie;
  return uhr !== null && !ende && restzeit(uhr, einstellung.eigeneFarbe, jetztMs) < ZEITNOT_MS;
}

/**
 * Nach welchem Halbzug fiel die Uhr des Helden unter die Zeitnot? Aus den Restzeiten der Züge, damit
 * der Plan nach dem Neuladen derselbe ist; `jetzt`: Es geschieht gerade, der Zug steht noch aus.
 */
export function zeitnotNach(partie: Partie, jetzt: boolean): number | null {
  const zug = partie.zuege.findIndex(
    (z) => z.von === "leser" && z.uhrMs !== undefined && z.uhrMs < ZEITNOT_MS,
  );
  if (zug >= 0) return zug;
  return jetzt ? partie.zuege.length : null;
}
