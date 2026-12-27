/**
 * Wahl im Spielmenü: Ambrose am Brett „ab und zu“ (Vorgabe) oder „still“
 * (docs/spiel/29_Tischgespraech.md, Abschnitt 9). Wer sich konzentrieren will, stellt ihn ab.
 *
 * Rolle im Gesamtbild: Teil von anbindung/Menueeinstellungen.tsx. Der Wert steht wie Ton und
 * Steuerkreuz in den Einstellungen der App (ambroseambrett); Tischgespraech.tsx und Zeithinweis.tsx
 * lesen ihn. Geschriebene Momente, Karten und Rätsel bleiben davon unberührt.
 * Abhängigkeiten: app/einstellungen.ts, texte/texte.ts.
 */
import { aendereEinstellungen, useEinstellungen } from "../../app/einstellungen";
import { tSpiel } from "../texte/texte";

const WAHLEN = ["abUndZu", "still"] as const;

/** Die zwei Wahlknöpfe. */
export function Ambrosewahl() {
  const { ambroseambrett } = useEinstellungen();
  return (
    <fieldset className="abenteuer-ton" data-testid="abenteuer-ambrosewahl">
      <legend>{tSpiel("huelle.ambroseAmBrett.titel")}</legend>
      {WAHLEN.map((wahl) => (
        <label key={wahl} className="abenteuer-tonregler">
          <input
            type="radio"
            name="abenteuer-ambrose"
            value={wahl}
            checked={ambroseambrett === wahl}
            data-testid={`abenteuer-ambrose-${wahl}`}
            onChange={() => aendereEinstellungen({ ambroseambrett: wahl })}
          />
          {tSpiel(`huelle.ambroseAmBrett.${wahl}`)}
        </label>
      ))}
    </fieldset>
  );
}
