/**
 * Hinweis „Neue Version verfügbar – Jetzt aktualisieren“.
 *
 * Rolle im Gesamtbild: Erscheint erst, wenn die neue Version vollständig geladen ist, und
 * aktualisiert nur nach Tippen (Konzept 11.3). Hat ein anderer Tab aktualisiert, zeigt er statt
 * dessen „Neue Version aktiv, bitte neu laden“ (Prüfbericht PWA, 4.12.2026): Die Seite lädt dann
 * nicht ungefragt mitten in einer Partie neu.
 * Abhängigkeiten: app/offline.ts, i18n.
 */
import { aktualisiereJetzt, ladeNeu, useOfflineStand } from "../../../app/offline";
import { t } from "../../../i18n/sprache";

/**
 * Der Hinweis „Neue Version verfügbar“: erscheint, wenn die neue Version geladen ist, und
 * aktualisiert erst nach Tippen.
 */
export function UpdateHinweis() {
  const { updateVerfuegbar, neuLadenNoetig } = useOfflineStand();
  if (neuLadenNoetig) {
    return (
      <div className="update-hinweis" role="status">
        <span>{t("update.aktivText")}</span>
        <button type="button" onClick={ladeNeu}>
          {t("update.neuLaden")}
        </button>
      </div>
    );
  }
  if (!updateVerfuegbar) {
    return null;
  }
  return (
    <div className="update-hinweis" role="status">
      <span>{t("update.text")}</span>
      <button type="button" onClick={() => void aktualisiereJetzt()}>
        {t("update.knopf")}
      </button>
    </div>
  );
}
