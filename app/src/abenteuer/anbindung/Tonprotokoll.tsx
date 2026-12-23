/**
 * Tonprotokoll auf der Aufgabenseite des Autors: die letzten Ereignisse rund um die Musik zum
 * Kopieren (ton/tonprotokoll.ts). Nur für den Autor, nichts wird verschickt.
 *
 * Warum (23.12.2026): Setzt die Musik am iPhone aus, zeigt das Protokoll, was davor geschah.
 * Rolle im Gesamtbild: Teil der Karte „Schach-Abenteuer“ (AbenteuerAdmin.tsx).
 * Abhängigkeiten: ton/tonprotokoll.ts, i18n.
 */
import { useState } from "react";
import { t } from "../../i18n/sprache";
import { HOECHSTENS, tonprotokoll } from "../ton/tonprotokoll";

/** Aufklappbares Protokoll mit „Kopieren“; liest beim Öffnen der Seite. */
export function Tonprotokoll() {
  const [text] = useState(tonprotokoll);
  const [kopiert, setzeKopiert] = useState<"ja" | "vonHand" | null>(null);
  const kopiere = async () => {
    try {
      await navigator.clipboard.writeText(`${text}\n${navigator.userAgent}`);
      setzeKopiert("ja");
    } catch (fehler) {
      console.warn("Zwischenablage nicht erreichbar:", fehler);
      setzeKopiert("vonHand");
    }
  };
  return (
    <details data-testid="abenteuer-tonprotokoll">
      <summary>{t("abenteuer.tonprotokoll.titel")}</summary>
      <p className="hinweis">{t("abenteuer.tonprotokoll.erklaerung", { anzahl: HOECHSTENS })}</p>
      {text && (
        <button type="button" className="knopf-zweit" onClick={() => void kopiere()}>
          {t("abenteuer.tonprotokoll.kopieren")}
        </button>
      )}
      {kopiert && (
        <p className="meldung" role="status">
          {t(kopiert === "ja" ? "autor.kopiert" : "autor.vonHand")}
        </p>
      )}
      <pre className="autortext" data-testid="abenteuer-tonprotokoll-text">
        {text || t("abenteuer.tonprotokoll.leer")}
      </pre>
    </details>
  );
}
