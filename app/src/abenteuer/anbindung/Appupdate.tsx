/**
 * Startkarte, wenn auf dem Server nur ein Spielpaket für eine neuere App liegt (24.12.2026): Statt
 * „Spiel laden“ steht hier das Update der App.
 *
 * Warum: Nach einer Veröffentlichung läuft die alte App weiter, bis der Leser das Update annimmt. Ein
 * Paket für die neue passt nicht zu ihrem Code (paket/paketserver.ts, fuerNeuereApp). Wer das Spiel
 * schon hat, spielt mit seinem Paket weiter und sieht das hier nie.
 * Ebenso, wenn das Laden scheitert und schon ein Update bereitliegt (Startkarte.tsx).
 * Abhängigkeiten: app/offline.ts, i18n. Beispiel: App 0.4.27 ohne Spiel, Server 0.4.28 → „Nach Update
 * suchen“, danach „Jetzt aktualisieren“.
 */
import { aktualisiereJetzt, sucheUpdate, useOfflineStand } from "../../app/offline";
import { t } from "../../i18n/sprache";

export function Appupdate() {
  const { updateVerfuegbar } = useOfflineStand();
  return (
    <button
      type="button"
      className="knopf-haupt"
      data-testid="abenteuer-appupdate"
      onClick={() => void (updateVerfuegbar ? aktualisiereJetzt() : sucheUpdate())}
    >
      {t(updateVerfuegbar ? "update.knopf" : "ich.updateSuchen")}
    </button>
  );
}
