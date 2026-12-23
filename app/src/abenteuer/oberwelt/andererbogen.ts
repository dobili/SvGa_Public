/**
 * Trägt eine Figur gerade einen anderen Bogen als den aus orte.json? Rivalin statt Rivale
 * (regeln/rivalform.ts) oder andere Kleidung (regeln/portraetsatz.ts, Nova im Pullover).
 *
 * Rolle im Gesamtbild: weltdaten.ts lädt damit Bögen und Standbilder; fehlt der andere Bogen im
 * Paket, gilt der aus orte.json. In Erinnerungen trägt jeder, was er damals trug.
 * Abhängigkeiten: regeln/rivalform.ts, regeln/portraetsatz.ts, figurbogen.ts.
 */
import { satzbogen } from "../regeln/portraetsatz";
import { rivalinbogen, rivalinGewaehlt } from "../regeln/rivalform";
import { figurenbildAdresse } from "./figurbogen";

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

/**
 * Die Bögen der Figuren einer Karte (Pfad aus `sprite` in orte.json), nur wo das Paket ein Bild hat.
 * Beispiel: Objekt „juno“, Sprite „figuren/juno.png“ → { juno: "blob:…" }.
 */
export async function figurenbilderFuer(
  spriteVon: (name: string) => string | undefined,
  namen: readonly string[],
  andererBogen: AndererBogen,
): Promise<Record<string, string>> {
  const paare = await Promise.all(
    namen.map(async (name) => {
      const sprite = spriteVon(name);
      // Rivalin oder andere Kleidung; solange der Bogen fehlt, der aus orte.json.
      const anderer = sprite ? andererBogen(name, sprite) : null;
      const eigene = anderer ? await figurenbildAdresse(anderer) : null;
      const adresse = eigene ?? (sprite ? await figurenbildAdresse(sprite) : null);
      return adresse ? ([name, adresse] as const) : null;
    }),
  );
  return Object.fromEntries(paare.filter((p) => p !== null));
}
