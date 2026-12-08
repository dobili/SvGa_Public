/**
 * Bildschirm „Drucken“: Abbildungen, Übungen oder Taktikaufgaben als Arbeitsblatt mit
 * Lösungsseite, für Vereinstrainer und Lehrer.
 *
 * Rolle im Gesamtbild: Funktion C „Druckansicht“ (Freigabe des Autors, 5.12.2026). Eine
 * Zusatzansicht (app/zusatzansichten.ts, Kennung „druck“), erreichbar aus jedem Kapitel
 * („Abbildungen drucken“, „Übungen drucken“) und von der Startkarte des Taktiktrainers. Oben die
 * Auswahl, darunter der Knopf „Drucken“ (Druckdialog des Browsers, dort auch „Als PDF sichern“)
 * und die Vorschau des Blattes. Beim Drucken zeigt druck.css nur das Blatt.
 * Abhängigkeiten: druck/*, ui/komponenten/druck/*, Kopfzeile, Ladefehler, i18n.
 */
import { Printer, Shuffle } from "lucide-react";
import { useMemo, useState } from "react";
import { leseDruckwert, type Druckwahl } from "../../druck/druckwahl";
import { t } from "../../i18n/sprache";
import { anzahlJeThema, TAKTIKTHEMEN } from "../../training/taktiktrainer";
import { Ladefehler } from "../komponenten/bausteine/Ladefehler";
import { Arbeitsblatt } from "../komponenten/druck/Arbeitsblatt";
import { Druckauswahl, type Auswahllisten } from "../komponenten/druck/Druckauswahl";
import { ueberschrift } from "../komponenten/druck/drucktexte";
import { useDruckdaten, type Druckquelldaten } from "../komponenten/druck/useDruckdaten";
import { Kopfzeile } from "../komponenten/rahmen/Kopfzeile";

/** Größe der Symbole in den Knöpfen. */
const SYMBOL = 18;

/** Listen der Auswahl aus den geladenen Daten. */
function auswahllisten(
  quelle: Druckquelldaten | null,
  verzeichnis: Auswahllisten["verzeichnis"],
): Auswahllisten {
  if (quelle?.art === "taktik") {
    const anzahl = anzahlJeThema(quelle.aufgaben);
    const themen = TAKTIKTHEMEN.filter((th) => (anzahl.get(th) ?? 0) > 0);
    return { verzeichnis, kapitel: null, themen };
  }
  return { verzeichnis, kapitel: quelle?.kapitel ?? null, themen: [] };
}

/** Zahl der Aufgaben und Seiten, der Knopf „Drucken“ und bei Taktik „Andere Aufgaben“. */
function Druckknoepfe({
  wahl,
  setze,
  anzahl,
}: {
  wahl: Druckwahl;
  setze: (wahl: Druckwahl) => void;
  anzahl: number;
}) {
  // Gezählt werden nur die Aufgabenseiten; wie viele Seiten die Lösungen füllen, weiß erst der
  // Druck (Kapitel 5: zwei Lösungsseiten, die Vorschau sagte „Seiten: 9“, das PDF hatte 10;
  // Selbstprüfung N2979, 6.12.2026).
  const seiten = Math.ceil(anzahl / wahl.jeSeite);
  const mitLoesungen = wahl.loesungen && anzahl > 0;
  return (
    <div className="karte druckknoepfe" data-tour="druck-knoepfe">
      <p className="hinweis" data-testid="druck-umfang">
        {t(mitLoesungen ? "druck.umfangLoesungen" : "druck.umfang", { anzahl, seiten })}
      </p>
      <div className="knopfreihe">
        <button
          type="button"
          className="knopf-haupt"
          disabled={anzahl === 0}
          onClick={() => window.print()}
          data-testid="druck-knopf"
        >
          <Printer size={SYMBOL} aria-hidden="true" />
          {t("druck.drucken")}
        </button>
        {wahl.quelle === "taktik" && (
          <button
            type="button"
            className="knopf-zweit"
            onClick={() => setze({ ...wahl, saat: wahl.saat + 1 })}
          >
            <Shuffle size={SYMBOL} aria-hidden="true" />
            {t("druck.andere")}
          </button>
        )}
      </div>
      <p className="hinweis">{t("druck.pdfHinweis")}</p>
    </div>
  );
}

/**
 * Bildschirm der Druckansicht.
 *
 * Eingabe: Wert der Zusatzansicht, etwa „abbildungen:5“, „uebungen:7“, „taktik:spiess“
 * (druck/druckwahl.ts). Beispiel: aus Kapitel 5 geöffnet → 48 Abbildungen auf acht Seiten.
 * Sonderfall: Ein Ladefehler (etwa offline ohne Speicher) zeigt den üblichen Hinweis.
 */
export function Druckansicht({ wert }: { readonly wert: string | null }) {
  const [wahl, setzeWahl] = useState(() => leseDruckwert(wert));
  const { quelle, index, aufgaben } = useDruckdaten(wahl);
  const listen = useMemo(
    () =>
      auswahllisten(
        quelle.art === "fertig" ? quelle.wert : null,
        index.art === "fertig" ? index.wert : null,
      ),
    [quelle, index],
  );
  return (
    <div className="bildschirm druckansicht" data-testid="druckansicht">
      <Kopfzeile titel={t("druck.titel")} zurueckText={t("druck.zurueck")} />
      <p className="hinweis">{t("druck.einleitung")}</p>
      <Druckauswahl wahl={wahl} setze={setzeWahl} listen={listen} />
      <Druckknoepfe wahl={wahl} setze={setzeWahl} anzahl={aufgaben.length} />
      <h2 className="druckvorschau-titel" data-tour="druck-vorschau">
        {t("druck.vorschau")}
      </h2>
      {quelle.art === "laedt" && <p className="lade">…</p>}
      {quelle.art === "fehler" && <Ladefehler meldung={quelle.meldung} />}
      {quelle.art === "fertig" && aufgaben.length === 0 && (
        <p className="hinweis">{t("druck.leer")}</p>
      )}
      {aufgaben.length > 0 && (
        <Arbeitsblatt aufgaben={aufgaben} wahl={wahl} ueberschrift={ueberschrift(wahl)} />
      )}
    </div>
  );
}
