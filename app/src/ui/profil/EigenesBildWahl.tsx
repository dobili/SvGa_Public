/**
 * Ein eigenes Bild als Porträt wählen (Wunsch des Autors vom 7.12.2026): Knopf „Bild wählen“,
 * Zuschneider mit Rahmen und Zoom, Hinweis zum Datenschutz, Fehlermeldung.
 *
 * Rolle im Gesamtbild: Teil der Porträtwahl im Profil (Portraetwahl.tsx, Art „Eigenes Bild“).
 * Der Knopf öffnet die Dateiauswahl des Geräts (am Handy: Fotos oder Kamera). Das Foto bleibt
 * nur für diese Sitzung des Editors im Speicher, damit man es zuschneiden kann; ins Profil kommt
 * allein das kleine Quadrat (eigenesBild.ts), und das erst mit „Speichern“ im Profileditor. Ein
 * schon gespeichertes eigenes Bild zeigt die Vorschau; zum neuen Zuschneiden wählt man das Foto
 * noch einmal.
 * Abhängigkeiten: eigenesBild.ts, Zuschneider.tsx, portraetwahlZustand.ts, i18n.
 */
import { useEffect, useRef, useState } from "react";
import { t } from "../../i18n/sprache";
import { ladeBild, type Bildfehler } from "./eigenesBild";
import type { Portraetwahlzustand } from "./portraetwahlZustand";
import { Zuschneider } from "./Zuschneider";

/** Gewähltes Foto und Fehler; ein neues Foto gibt das alte frei. */
function useFoto() {
  const [foto, setzeFoto] = useState<ImageBitmap | null>(null);
  const [fehler, setzeFehler] = useState<Bildfehler | null>(null);
  const [laedt, setzeLaedt] = useState(false);
  useEffect(() => {
    // Ein neues Foto oder das Schließen des Editors gibt den Speicher des alten frei.
    return () => foto?.close();
  }, [foto]);
  const lade = async (datei: File | undefined) => {
    if (!datei) return;
    setzeLaedt(true);
    const ergebnis = await ladeBild(datei);
    setzeLaedt(false);
    setzeFehler(ergebnis.ok ? null : ergebnis.grund);
    if (ergebnis.ok) setzeFoto(ergebnis.bild);
  };
  return { foto, fehler, laedt, lade };
}

/**
 * Knopf, Zuschneider oder Vorschau, Hinweise. Beispiel: Foto gewählt → Fenster mit Bild und
 * Zoomregler; PDF gewählt → „Das ist kein Bild …“.
 */
export function EigenesBildWahl({ zustand }: { zustand: Portraetwahlzustand }) {
  const feld = useRef<HTMLInputElement>(null);
  const { foto, fehler, laedt, lade } = useFoto();
  return (
    <div className="eigenesbild" data-testid="eigenesbild">
      {foto ? (
        <Zuschneider bild={foto} beiZuschnitt={zustand.setzeEigenes} />
      ) : (
        zustand.eigenes && (
          <img
            className="eigenesbild-vorschau"
            src={zustand.eigenes}
            alt={t("profil.eigen.vorschau")}
          />
        )
      )}
      <input
        ref={feld}
        type="file"
        accept="image/*"
        hidden
        data-testid="eigenesbild-datei"
        onChange={(e) => {
          void lade(e.target.files?.[0]);
          e.target.value = ""; // dieselbe Datei darf noch einmal gewählt werden
        }}
      />
      <button
        type="button"
        className="knopf-zweit"
        disabled={laedt}
        onClick={() => feld.current?.click()}
      >
        {t(zustand.eigenes ? "profil.eigen.anderes" : "profil.eigen.waehlen")}
      </button>
      {fehler && (
        <p className="hinweis eigenesbild-fehler" role="alert">
          {t(`profil.eigen.fehler.${fehler}`)}
        </p>
      )}
      <p className="hinweis">{t("profil.eigen.hinweis")}</p>
    </div>
  );
}
