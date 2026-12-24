/**
 * Der Hinweis über den Karten der Deckwahl (oberwelt/Deckwahl.tsx), passend zu dem, was der Leser
 * schon kennt.
 *
 * Rolle im Gesamtbild: reine Textwahl für die Deckwahl; ob der Clubkampf bekannt ist, rechnet
 * regeln/kartenregel.ts (clubkampfBekannt) aus dem Spielstand.
 * Regel: docs/spiel/06_Regelwerk.md, R24 (Deck aus bis zu fünf Karten, Gold nur ohne Karten).
 * Abhängigkeiten: schnittstelle/karten.ts, texte/texte.ts.
 */
import { HOECHSTKOPIEN, type Kartenbesitz } from "../schnittstelle/karten";
import { tSpiel } from "../texte/texte";

/**
 * Der Hinweis über den Karten. Wer nur eine einzige Karte besitzt, liest statt der Deckregeln
 * („bis zu 5 Karten, dieselbe bis zu 3-mal“) einen einfachen Satz; der Satz zu Gold im Clubkampf
 * kommt erst, wenn der Leser den Clubkampf kennt (regeln/kartenregel.ts, clubkampfBekannt).
 * Warum: Prüfrunde 24.12.2026, schwacher Neuling: Vor der allerersten Partie überfuhr der Hinweis
 * das Kind mit Regeln für Dinge, die es noch nicht kannte.
 * Beispiel: eine Karte, kein Clubkampf → „Du kannst deine Karte mitnehmen: Tippe sie an.“
 */
export function deckhinweis(
  besitz: readonly Kartenbesitz[],
  groesse: number,
  clubkampfBekannt: boolean,
): string {
  const eineKarte = besitz.length === 1 && besitz[0]?.anzahl === 1;
  const regel = eineKarte
    ? tSpiel("deck.hinweisEine")
    : tSpiel("deck.hinweis", { max: groesse, kopien: HOECHSTKOPIEN });
  return clubkampfBekannt ? `${regel} ${tSpiel("deck.hinweisGold")}` : regel;
}
