/**
 * Kurze Regelerklärung einer Variante zum Aufklappen („Regeln ansehen“), Wunsch des Autors
 * 14.12.2026: „Eine kurze Regelerklärung in der App, die man optional aufrufen kann, sollte auch
 * nicht fehlen.“
 *
 * Rolle im Gesamtbild: steht auf der Seite „Varianten“ unter der Liste (für die gewählte Variante)
 * und im Partiebildschirm einer Variante unter dem Status. Zugeklappt stört sie niemanden, der die
 * Regeln kennt; ein Satz zur Regel steht ohnehin in der Liste. Die Texte liegen in src/i18n
 * („spielvarianten.erklaerung.<kennung>“), damit auch die Fassung ohne Spiel sie hat.
 * Abhängigkeiten: variantentexte.ts, i18n.
 */
import { t } from "../../../../i18n/sprache";
import { variantenerklaerung, variantenname } from "./variantentexte";

/**
 * Aufklappbare Erklärung; nichts, wenn es für die Kennung keinen Text gibt.
 * Beispiel: kennung "koenigDerHuegel" → zugeklappt „Regeln ansehen: König der Hügel“, aufgeklappt
 * drei Sätze zu Hügel, Matt und Schach.
 */
export function Regelerklaerung({ kennung }: { readonly kennung: string }) {
  const text = variantenerklaerung(kennung);
  if (!text) return null;
  return (
    <details
      className="karte variantenregeln"
      data-testid="variantenregeln"
      data-tour="varianten-regeln"
    >
      <summary>
        {t("spielvarianten.regelnAnsehen")}: {variantenname(kennung)}
      </summary>
      <p>{text}</p>
    </details>
  );
}
