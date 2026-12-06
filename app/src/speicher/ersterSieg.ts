/**
 * Datum des ersten gewerteten Siegs gegen jeden Bot (Sammelalbum der Bots, Wunsch des Autors,
 * 6.12.2026).
 *
 * Rolle im Gesamtbild: Das Album im Profil (ui/komponenten/botalbum/) zeigt an jedem besiegten
 * Bot, wann der Leser ihn zum ersten Mal besiegt hat. `besiegt` (besiegt.ts) kennt kein Datum,
 * und gespeicherte Partien fallen nach 50 weg oder werden gelöscht. Deshalb merkt sich der
 * Spielstand das Datum selbst (`spiel.ersterSieg`, Kennung → ISO-Zeit), gefüllt beim Ablegen
 * einer Partie, wo auch `mitBesiegtem` greift. Ältere Stände bekommen es beim Lesen aus den noch
 * gespeicherten Partien; ein Bot, dessen Siegpartie schon weg ist, bleibt ohne Datum (das Album
 * zeigt dann nur „besiegt“). Als Datum gilt der Beginn der Partie, weil eine Partie keine Endzeit
 * hat. „Wertung zurücksetzen“ leert die Liste wie `besiegt`.
 * Abhängigkeiten: besiegt.ts (welcher Bot besiegt ist), spiel/partie.ts.
 */
import type { Partie } from "../spiel/partie";
import { besiegterBot } from "./besiegt";

/** Je Bot-Kennung die ISO-Zeit des ersten gewerteten Siegs. */
export type ErsteSiege = Readonly<Record<string, string>>;

/** Noch kein Sieg gemerkt. */
export const KEINE_ERSTEN_SIEGE: ErsteSiege = {};

/** Ist der Text eine lesbare Zeit? Beispiel: "2026-10-19T08:00:00.000Z" → true, "gestern" → false. */
function istZeit(wert: unknown): wert is string {
  return typeof wert === "string" && !Number.isNaN(Date.parse(wert));
}

/**
 * Die Liste mit dem Sieg dieser Partie, falls sie ein gewerteter Sieg gegen einen Bot ist
 * (besiegterBot) und für ihn ein früheres oder gleiches Datum noch fehlt.
 * Warum das frühere Datum gewinnt: Beim Nachfüllen aus alten Partien kommen sie in beliebiger
 * Reihenfolge; „erster Sieg“ ist immer der früheste.
 * Beispiel: {} + Sieg gegen „lotta“ am 19.10. → { lotta: "2026-10-19T…" }; ein späterer Sieg
 * am 21.10. ändert nichts.
 * Sonderfall: Partie ohne lesbaren Beginn → unverändert.
 */
export function mitErstemSieg(liste: ErsteSiege, partie: Partie): ErsteSiege {
  const bot = besiegterBot(partie);
  if (!bot || !istZeit(partie.begonnen)) return liste;
  const bisher = liste[bot];
  if (bisher !== undefined && Date.parse(bisher) <= Date.parse(partie.begonnen)) return liste;
  return { ...liste, [bot]: partie.begonnen };
}

/**
 * Die Liste aus Rohdaten, ergänzt um die Siege in den gespeicherten Partien (für Stände von vor
 * dem Album). Unlesbares fällt weg.
 * Beispiel: roh undefined, gespeichert ein Sieg gegen „mia“ vom 1.11. → { mia: "2026-11-01T…" }.
 */
export function ersteSiegeAus(roh: unknown, partien: readonly Partie[]): ErsteSiege {
  const gelesen: Record<string, string> = {};
  if (typeof roh === "object" && roh !== null && !Array.isArray(roh)) {
    for (const [bot, zeit] of Object.entries(roh as Record<string, unknown>)) {
      if (bot.length > 0 && istZeit(zeit)) gelesen[bot] = zeit;
    }
  }
  return partien.reduce(mitErstemSieg, gelesen);
}
