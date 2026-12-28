/**
 * Tag und Uhrzeit als Text (Spieluhr, Wunsch des Autors, 22.11.2026) im Kopf des Tagebuchs.
 * Beispiel: „Tag 2, Nacht, 23 Uhr“.
 * Abhängigkeiten: regeln/spieluhr.ts, texte/texte.ts.
 */
import { phase } from "../regeln/spieluhr";
import { tSpiel } from "../texte/texte";

/** Text der Tageszeit; das Himmelsbild daneben zeichnet Sonnenstand.tsx. */
export function Tageszeit({ stunde, tag }: { readonly stunde: number; readonly tag: number }) {
  const p = phase(stunde);
  return (
    <span className="abenteuer-tageszeit" data-phase={p}>
      {tSpiel("uhr.anzeige", {
        tag: String(tag),
        phase: tSpiel(`uhr.${p}`),
        stunde: String(stunde),
      })}
    </span>
  );
}
