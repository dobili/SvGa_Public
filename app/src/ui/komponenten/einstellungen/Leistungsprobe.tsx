/**
 * Verborgene Leistungsprobe auf der Seite „Über die App“ (Hardwaremessung, Eichung an echten
 * Geräten, docs/spiel/HARDWAREMESSUNG.md): fünfmal auf die Versionsnummer tippen zeigt einen
 * kleinen Knopf; er misst Rechen- und Grafikleistung und nennt zwei Zahlen, die der Autor oder
 * ein Tester weitergeben kann. Ohne Netz, nichts wird gesendet oder gespeichert.
 * Abhängigkeiten: app/leistungsprobe.ts, i18n.
 */
import { useState } from "react";
import { leistungsprobe, type Leistungsergebnis } from "../../../app/leistungsprobe";
import { t } from "../../../i18n/sprache";

/** Knopf und Ergebniszeile der Leistungsprobe. */
export function Leistungsprobe() {
  const [ergebnis, setzeErgebnis] = useState<Leistungsergebnis | null>(null);
  const [laeuft, setzeLaeuft] = useState(false);
  const starte = () => {
    setzeLaeuft(true);
    // Eine Pause, damit die Anzeige „läuft“ erscheint, bevor die Probe den Faden belegt.
    window.setTimeout(() => {
      setzeErgebnis(leistungsprobe());
      setzeLaeuft(false);
    }, 50);
  };
  return (
    <div className="leistungsprobe" data-testid="leistungsprobe">
      <button type="button" className="knopf-zweit" disabled={laeuft} onClick={starte}>
        {laeuft ? t("leistung.laeuft") : t("leistung.starten")}
      </button>
      {ergebnis && (
        <p className="hinweis" role="status" data-testid="leistungsprobe-ergebnis">
          {t("leistung.ergebnis", {
            rechnen: ergebnis.rechenPunkte,
            grafik: ergebnis.grafikPunkte ?? t("leistung.keineGrafik"),
          })}
        </p>
      )}
    </div>
  );
}
