/**
 * Hook: beginnt eine Turnierpartie gegen einen Bot des Monatsturniers (Wunsch des Autors,
 * 6.12.2026) und merkt sie sich im Turnier.
 *
 * Rolle im Gesamtbild: Die Partie läuft wie jede gewertete Partie aus „Spielen“ (useSpielwahl):
 * aus der Grundstellung, gegen diesen Bot mit seinen Stufen, gewertet, ohne Hilfen. Anders als
 * die Vorbelegung (vorbelegung.ts) beginnt sie sofort, weil Farbe und Zeitklasse feststehen: die
 * Farbe aus der Berger-Tafel, eine Bedenkzeit der Turnierzeitklasse. Die Kennung der neuen Partie
 * geht ins Turnier (`laeuft`), damit ihr Ergebnis zählt (training/turnierfolge.ts).
 * Abhängigkeiten: spielstart/useSpielwahl.ts, spielstart/vorbelegung.ts, training/turnierfolge.ts,
 * training/monatsturnier.ts, speicher.
 */
import { EROEFFNUNG_PRAXIS } from "../../../spiel/partie";
import { aendere, useSpeicher } from "../../../speicher/speicher";
import { farbeGegen, type Monatsturnier } from "../../../training/monatsturnier";
import { mitTurnierstart } from "../../../training/turnierfolge";
import { useSpielwahl } from "../spielstart/useSpielwahl";
import { vorbelegteVorlieben } from "../spielstart/vorbelegung";

/**
 * Liefert eine Funktion, die die Partie gegen `bot` beginnt.
 * Beispiel: `const spiele = useTurnierpartie(turnier); spiele("lotte")` → Partie mit Schwarz in
 * 10 + 0 gegen Lotte, das Turnier merkt sich ihre Kennung.
 */
export function useTurnierpartie(turnier: Monatsturnier | null): (bot: string) => void {
  const sw = useSpielwahl(undefined, undefined);
  const eigene = useSpeicher((z) => z.daten.spiel.eigeneGegner);
  return (bot) => {
    if (!turnier) return;
    const vorlieben = vorbelegteVorlieben(sw.wahl.vorlieben, { bot, tempo: turnier.tempo }, eigene);
    const id = sw.beginne({
      farbe: farbeGegen(turnier, bot),
      vorlieben,
      eroeffnung: EROEFFNUNG_PRAXIS,
      ueberschreiben: false,
    });
    if (id) void aendere((d) => mitTurnierstart(d, bot, id, new Date()));
  };
}
