/**
 * Eingewöhnung in Märchenvarianten: In den ersten Partien je Variante mit eigenen Figuren
 * (Falke und Bison, Drache) spielt der Gegner etwas schwächer, als sein Versatz zur
 * Abenteuerwertung sagt.
 *
 * Warum (Rückfrage des Spiel-Chats und Empfehlung des App-Chats, 13.12.2026): Die Stärke der
 * Variantenbots ist unter Bots geeicht (spiel/varianten/variantenstaerke.ts). Ein Mensch kennt
 * Falke, Bison, Drache und das Einsetzen aus der Tasche anfangs kaum und spielt dort schwächer
 * als im Schach; seine Abenteuerwertung A zählt aber nur Schachpartien. Ein fester Abschlag in
 * den ersten Partien gleicht das aus und baut sich von selbst ab, ohne eigene Varianten-Wertung
 * (die aus wenigen Partien stark schwanken würde).
 * Abhängigkeiten: spiel/varianten (Art der Variante), schnittstelle/spielstand (Protokoll).
 */
import { varianteVon } from "../../spiel/varianten/alle";
import type { Variantenkennung } from "../../spiel/varianten/variante";
import type { Protokolleintrag } from "../schnittstelle/spielstand";

/** So viel Elo schwächer spielt der Gegner in den ersten Partien einer Märchenvariante. */
export const EINGEWOEHNUNG_ABSCHLAG = -150;
/** So viele Partien je Variante gilt der Abschlag. */
export const EINGEWOEHNUNG_PARTIEN = 5;

/**
 * Der Abschlag auf die Zielstärke für eine Begegnung.
 *
 * Eingaben: Variante der Begegnung (oder keine), Partieprotokoll des Spielstands, Zuordnung
 * Begegnung → Variante (aus den Spieldaten).
 * Ausgabe: EINGEWOEHNUNG_ABSCHLAG, solange weniger als EINGEWOEHNUNG_PARTIEN Partien dieser
 * Variante im Protokoll stehen und die Variante eigene Figuren hat; sonst 0.
 * Beispiel: dritte Partie Drache gegen Emmett (Versatz 0), A = 1200 → Ziel 1050.
 * Sonderfälle: Schach und Regelvarianten (Drei-Schach, Atom …) bleiben ohne Abschlag; abgebrochene
 * Partien stehen nicht im Protokoll und zählen nicht.
 */
export function eingewoehnungsabschlag(
  variante: Variantenkennung | undefined,
  protokoll: readonly Protokolleintrag[],
  varianteDerBegegnung: (begegnung: string) => Variantenkennung | undefined,
): number {
  if (!variante || varianteVon(variante)?.art !== "figuren") return 0;
  const gespielt = protokoll.filter(
    (p) => varianteDerBegegnung(p.ergebnis.kennung.split("#")[0] ?? "") === variante,
  ).length;
  return gespielt < EINGEWOEHNUNG_PARTIEN ? EINGEWOEHNUNG_ABSCHLAG : 0;
}
