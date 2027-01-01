/**
 * Suchfeld „Liste filtern“ über einer Auswahlliste und die Liste der passenden Namen.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (1.1.2027) für die Auswahllisten der Eröffnungen: im
 * Trainer (Einstellzeile.tsx), in „Eröffnungen nach Spielstärke“ (Staerkewahl.tsx), in der
 * Eröffnungswahl vor der Partie und im Gegnereditor. Gefiltert wird mit daten/namensfilter.ts.
 * Abhängigkeiten: i18n, nachschlagebilder.css.
 */
import { t } from "../../../i18n/sprache";

/** Das Feld. Beispiel: „London“ → die Liste darunter zeigt nur Namen mit London. */
export function Namensfeld({ text, beiText }: { text: string; beiText: (text: string) => void }) {
  return (
    <input
      type="search"
      className="suchfeld namensfeld"
      data-testid="namensfeld"
      aria-label={t("namensfilter.feld")}
      placeholder={t("namensfilter.beispiel")}
      value={text}
      onChange={(e) => beiText(e.target.value)}
    />
  );
}

/** Ein wählbarer Name. */
export interface Namenseintrag {
  readonly wert: string;
  readonly text: string;
}

/**
 * Die passenden Namen als Knöpfe, der gewählte hervorgehoben; ohne Treffer ein Satz.
 * Beispiel: Trainer, Kapitel 2, „span“ → „Spanische Partie (Ruy Lopez)“.
 */
export function Namensliste({
  eintraege,
  gewaehlt,
  beiWahl,
}: {
  eintraege: readonly Namenseintrag[];
  gewaehlt: string | null;
  beiWahl: (wert: string) => void;
}) {
  if (eintraege.length === 0) return <KeinName />;
  return (
    <ul className="staerkewahl-liste namensliste">
      {eintraege.map((e) => (
        <li key={e.wert}>
          <button
            type="button"
            className="staerkewahl-zeile namenszeile"
            aria-pressed={e.wert === gewaehlt}
            onClick={() => beiWahl(e.wert)}
          >
            {e.text}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** „Kein Name passt.“, für Bildschirmleser angesagt. */
export function KeinName() {
  return (
    <p className="hinweis" role="status">
      {t("namensfilter.leer")}
    </p>
  );
}
