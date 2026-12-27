/**
 * Eingewöhnung in Varianten: In den ersten Partien je Variante mit eigenen Regeln (Atomschach,
 * Räuberschach, Königsrennen …) oder eigenen Figuren (Falke und Bison, Drache) spielt der Gegner
 * etwas schwächer, als sein Versatz zur Abenteuerwertung sagt.
 *
 * Warum (Rückfrage des Spiel-Chats und Empfehlung des App-Chats, 13.12.2026): Die Stärke der
 * Variantenbots ist unter Bots geeicht (spiel/varianten/variantenstaerke.ts). Ein Mensch kennt die
 * neuen Regeln, Figuren und das Einsetzen aus der Tasche anfangs kaum und spielt dort schwächer
 * als im Schach; seine Abenteuerwertung A zählt aber nur Schachpartien. Ein fester Abschlag in
 * den ersten Partien gleicht das aus und baut sich von selbst ab, ohne eigene Varianten-Wertung
 * (die aus wenigen Partien stark schwanken würde).
 * Seit 27.12.2026 auch für die Regelvarianten: Man begegnet ihnen schon in Akt 1, und erst ein Sieg
 * macht sie in der App frei; er soll einem Einsteiger bald gelingen.
 * Abhängigkeiten: spiel/varianten (Art der Variante), schnittstelle/spielstand (Protokoll).
 */
import { varianteVon } from "../../spiel/varianten/alle";
import type { Variantenkennung } from "../../spiel/varianten/variante";
import type { Protokolleintrag } from "../schnittstelle/spielstand";

/** So viel Elo schwächer spielt der Gegner in den ersten Partien einer Variante. */
export const EINGEWOEHNUNG_ABSCHLAG = -150;
/** So viele Partien je Variante gilt der Abschlag. */
export const EINGEWOEHNUNG_PARTIEN = 5;

/** Schach960 mischt nur die Grundstellung; gespielt wird gewöhnliches Schach. */
const SCHACH960 = "schach960";

/** Hat die Variante Regeln oder Figuren, die ein Schachspieler erst lernen muss? */
function istUngewohnt(variante: Variantenkennung): boolean {
  const art = varianteVon(variante)?.art;
  return art === "figuren" || (art === "regel" && variante !== SCHACH960);
}

/**
 * Der Abschlag auf die Zielstärke für eine Begegnung.
 *
 * Eingaben: Variante der Begegnung (oder keine), Partieprotokoll des Spielstands, Zuordnung
 * Begegnung → Variante (aus den Spieldaten).
 * Ausgabe: EINGEWOEHNUNG_ABSCHLAG, solange weniger als EINGEWOEHNUNG_PARTIEN Partien dieser
 * Variante im Protokoll stehen und sie eigene Regeln oder Figuren hat; sonst 0.
 * Beispiel: dritte Partie Drache gegen Emmett (Versatz 0), A = 1200 → Ziel 1050.
 * Sonderfälle: Ohne Abschlag bleiben Schach, Schach960 und Blindschach (dieselben Regeln, normale
 * Stufen) sowie Ente, Nebel und Tandem (eigene Staffel, varianten/botwahl.ts); abgebrochene Partien
 * stehen nicht im Protokoll und zählen nicht.
 */
export function eingewoehnungsabschlag(
  variante: Variantenkennung | undefined,
  protokoll: readonly Protokolleintrag[],
  varianteDerBegegnung: (begegnung: string) => Variantenkennung | undefined,
): number {
  if (!variante || !istUngewohnt(variante)) return 0;
  const gespielt = protokoll.filter(
    (p) => varianteDerBegegnung(p.ergebnis.kennung.split("#")[0] ?? "") === variante,
  ).length;
  return gespielt < EINGEWOEHNUNG_PARTIEN ? EINGEWOEHNUNG_ABSCHLAG : 0;
}
