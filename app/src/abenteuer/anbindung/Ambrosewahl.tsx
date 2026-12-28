/**
 * Schalter im Spielmenü: Ambrose am Brett an („ab und zu“, Vorgabe) oder aus („still“)
 * (docs/spiel/29_Tischgespraech.md, Abschnitt 9). Wer sich konzentrieren will, stellt ihn ab.
 *
 * Rolle im Gesamtbild: Teil von anbindung/Menueeinstellungen.tsx. Der Wert steht wie Ton und
 * Steuerkreuz in den Einstellungen der App (ambroseambrett); Tischgespraech.tsx und Zeithinweis.tsx
 * lesen ihn. Geschriebene Momente, Karten und Rätsel bleiben davon unberührt.
 * Abhängigkeiten: app/einstellungen.ts, texte/texte.ts, Menuekachel.tsx.
 */
import { aendereEinstellungen, useEinstellungen } from "../../app/einstellungen";
import { t } from "../../i18n/sprache";
import { tSpiel } from "../texte/texte";
import { Menuezeile, Schalter } from "./Menuekachel";

/** Die Zeile mit Schalter; was er tut, steht hinter ⓘ. */
export function Ambrosewahl() {
  const { ambroseambrett } = useEinstellungen();
  const name = tSpiel("huelle.ambroseAmBrett.titel");
  return (
    <Menuezeile symbol="ambrose" name={name} erklaerung={t("abenteuer.menue.ambroseInfo")}>
      <Schalter
        name={name}
        an={ambroseambrett === "abUndZu"}
        testid="abenteuer-ambrose"
        beiWechsel={(an) => aendereEinstellungen({ ambroseambrett: an ? "abUndZu" : "still" })}
      />
    </Menuezeile>
  );
}
