/**
 * Abschnitt „Schwächen“ der Wochenkarte (Punkt A, Wochenrückblick „Deine Schwächen“, vom Autor
 * am 5.12.2026 freigegeben): die bis zu drei häufigsten Fehler mit Buchbezug aus den Partien der
 * letzten sieben Tage, je mit Fundstelle im Buch, Knopf „Üben“ und Haken, wenn schon geübt.
 *
 * Rolle im Gesamtbild: Eintrag in WOCHENABSCHNITTE (Rang 50, nach den Zielen), sichtbar nur, wenn
 * es diese Woche eine Schwäche gibt (training/wochenschwaechen.ts). „Üben“ öffnet den Trainer der
 * Kategorie mit ihrem Thema, wie die Kachel „Muster aus deinen Partien“.
 * Abhängigkeiten: training/wochenschwaechen.ts, spiel/buchbezug.ts, Speicher, Navigation, i18n.
 */
import { Check } from "lucide-react";
import { useNavigation } from "../../../app/navigationsKontext";
import type { Ansicht } from "../../../app/stapel";
import { t, tZahl } from "../../../i18n/sprache";
import { BUCHBEZUG } from "../../../spiel/buchbezug";
import { useSpeicher } from "../../../speicher/speicher";
import { wochenrueckblick, type Wochenschwaeche } from "../../../training/wochenschwaechen";
import { Reiterstand } from "./Reiterstand";

/** Ziel von „Üben“: der Trainer der Kategorie, mit Thema, wenn sie eins hat. */
function uebungsziel(schwaeche: Wochenschwaeche): Ansicht {
  const bezug = BUCHBEZUG[schwaeche.kennung];
  return bezug.thema
    ? { bildschirm: "trainer", kennung: bezug.trainer, thema: bezug.thema }
    : { bildschirm: "trainer", kennung: bezug.trainer };
}

/** Eine Zeile: Name, Häufigkeit, Fundstelle, Knopf oder Haken. */
function Schwaechenzeile({ schwaeche, partien }: { schwaeche: Wochenschwaeche; partien: number }) {
  const { navigiere } = useNavigation();
  const bezug = BUCHBEZUG[schwaeche.kennung];
  return (
    <li className="schwaechenzeile" data-testid={`wochenschwaeche-${schwaeche.kennung}`}>
      <div>
        <strong>{t(bezug.anzeige)}</strong>
        <p className="hinweis">
          {tZahl("woche.schwaechen.haeufigkeit", partien, { anzahl: schwaeche.anzahl, partien })}
          {" · "}
          {t(bezug.quelle)}
        </p>
      </div>
      {schwaeche.geuebt ? (
        <span className="schwaechenzeile-geuebt">
          <Check aria-hidden="true" size={16} />
          {t("woche.schwaechen.geuebt")}
        </span>
      ) : (
        <button
          type="button"
          className="knopf-zweit"
          onClick={() => navigiere(uebungsziel(schwaeche))}
        >
          {t("woche.schwaechen.ueben")}
        </button>
      )}
    </li>
  );
}

/** Der Abschnitt mit den Schwächen der Woche. */
export function Schwaechenabschnitt() {
  const daten = useSpeicher((z) => z.daten);
  const rueckblick = wochenrueckblick(daten, new Date());
  return (
    <div className="wochenkarte-abschnitt" data-testid="wochenschwaechen">
      <p>
        {tZahl("woche.schwaechen.einleitung", rueckblick.partien, { partien: rueckblick.partien })}
      </p>
      <ol className="schwaechenliste">
        {rueckblick.schwaechen.map((s) => (
          <Schwaechenzeile key={s.kennung} schwaeche={s} partien={rueckblick.partien} />
        ))}
      </ol>
    </div>
  );
}

/** Stand im Reiter: geübte von allen Schwächen der Woche („1/3“). */
export function SchwaechenStand() {
  const daten = useSpeicher((z) => z.daten);
  const { schwaechen } = wochenrueckblick(daten, new Date());
  return (
    <Reiterstand erreicht={schwaechen.filter((s) => s.geuebt).length} gesamt={schwaechen.length} />
  );
}
