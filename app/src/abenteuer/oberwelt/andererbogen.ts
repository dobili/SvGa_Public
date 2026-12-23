/**
 * Trägt eine Figur gerade einen anderen Bogen als den aus orte.json? Rivalin statt Rivale
 * (regeln/rivalform.ts) oder andere Kleidung (regeln/portraetsatz.ts, Nova im Pullover).
 *
 * Rolle im Gesamtbild: weltdaten.ts lädt damit Bögen und Standbilder; fehlt der andere Bogen im
 * Paket, gilt der aus orte.json. In Erinnerungen trägt jeder, was er damals trug.
 * Abhängigkeiten: regeln/rivalform.ts, regeln/portraetsatz.ts.
 */
import { satzbogen } from "../regeln/portraetsatz";
import { rivalinbogen, rivalinGewaehlt } from "../regeln/rivalform";

/** Der andere Bogen zu Objektname und Sprite, oder null. */
export type AndererBogen = (name: string, sprite: string) => string | null;

/**
 * Die Regel für einen Kartenaufbau. Beispiel: andererBogenFuer({ endeAkt3Gesehen: true },
 * false)("nova", "figuren/nova.png") → "figuren/nova-pullover.png"; in einer Erinnerung null.
 */
export function andererBogenFuer(
  variablen: Readonly<Record<string, unknown>>,
  erinnerung: boolean,
): AndererBogen {
  const rivalin = rivalinGewaehlt(variablen);
  return (name, sprite) =>
    rivalinbogen(sprite, rivalin) ?? (erinnerung ? null : satzbogen(name, sprite, variablen));
}
