/**
 * Zeile „Tagesaufgabe“ auf der Karte „Heute“: offen oder gelöst, mit der Serie.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (22.12.2026): Die Tagesaufgabe soll jeden Tag sichtbar
 * sein, auch für Leser ohne Buch und auch nach dem Lösen (dann führt die Zeile zum Teilen). Steht
 * sie schon als Kachel unter den Vorschlägen, entfällt die Zeile; wer noch keine Figur ziehen
 * kann (Kurs und Kapitel 0 offen), sieht sie nicht.
 * Abhängigkeiten: training/vorschlagsarten.ts, training/kurzplaene.ts, Navigation, i18n.
 */
import { Check, ChevronRight, Puzzle } from "lucide-react";
import { liesMerker } from "../../../app/merker";
import { useNavigation } from "../../../app/navigationsKontext";
import { t, tZahl } from "../../../i18n/sprache";
import { geltendeSerie, serieAus } from "../../../training/kurzplaene";
import type { Lage, Vorschlag } from "../../../training/naechsterSchritt";
import { bereitFuerAufgaben, NAECHSTER_ANSICHT } from "../../../training/vorschlagsarten";
import { MERKER_SERIE } from "./naechsterLage";

const SYMBOLGROESSE = 20;

/** Die Zeile. Beispiel: gelöst, Serie 5 → „Tagesaufgabe gelöst · Serie: 5 Tage“. */
export function Tageszeile({ lage, liste }: { lage: Lage | null; liste: readonly Vorschlag[] }) {
  const { navigiere } = useNavigation();
  if (!lage || !bereitFuerAufgaben(lage)) return null;
  if (liste.some((v) => v.art === "tagesaufgabe")) return null;
  const geloest = lage.tagesaufgabeErledigt;
  const serie = geltendeSerie(serieAus(liesMerker(MERKER_SERIE)));
  const Symbol = geloest ? Check : Puzzle;
  return (
    <button
      type="button"
      className="tageszeile"
      data-testid="tageszeile"
      onClick={() =>
        navigiere({ bildschirm: "zusatz", kennung: NAECHSTER_ANSICHT, wert: "tagesaufgabe" })
      }
    >
      <Symbol size={SYMBOLGROESSE} aria-hidden="true" />
      <span className="tageszeile-text">
        <strong>{t(geloest ? "tageszeile.geloest" : "tageszeile.offen")}</strong>
        {serie > 0 && <span>{tZahl("tageszeile.serie", serie, { anzahl: serie })}</span>}
      </span>
      <ChevronRight size={SYMBOLGROESSE} aria-hidden="true" />
    </button>
  );
}
