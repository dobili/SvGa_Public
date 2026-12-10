/**
 * Bully-Modus in der laufenden Partie: Prüft vor dem Zug des Bots, ob er auf Zeit spielt, und
 * holt dann Kandidaten und Zug.
 *
 * Rolle im Gesamtbild: Die Regeln stehen rein in spiel/flaggen.ts (Bullies des Abenteuers,
 * Entscheidung des Autors 10.12.2026). Hier kommt die Engine dazu: erst die billige Prüfung der
 * Uhr, nur dann eine kurze Bewertung mit mehreren Kandidaten. ui/komponenten/partie/botzug.ts
 * spielt das Ergebnis mit der kurzen Bedenkzeit eines Bulletspielers.
 * Abhängigkeiten: spiel/flaggen.ts, engine/spielbewerter.ts, spiel/partie.ts, spiel/uhr.ts.
 */
import type { Staerke } from "../../../engine/engineDienst";
import { wertFuer, type Spielbewerter } from "../../../engine/spielbewerter";
import { flaggBedenkzeit, flaggt, flaggzug, uhrZumFlaggen } from "../../../spiel/flaggen";
import { amZug, type Partie, type Partiezug } from "../../../spiel/partie";
import { restzeit } from "../../../spiel/uhr";
import { uciZuSan } from "../../../spiel/zuege";

/** So viele Kandidaten sieht der Bully an. */
const KANDIDATEN = 6;
/** Flach gerechnet: Wer flaggt, schaut nicht tief. */
const FLAGGTIEFE: Staerke = { art: "tiefe", tiefe: 10 };
const FLAGGRECHNEN_MS = 500;

/** Ein Flaggzug: Zug für die Partie, UCI und Bedenkzeit für die Uhr. */
export interface Flaggergebnis {
  readonly zug: Partiezug;
  readonly uci: string;
  readonly bedenkMs: number;
  /** Wie bei der Zugwahl der Engine; beim Flaggen ohne Belang. */
  readonly breite?: number;
}

/** Die Restzeiten von Bot (am Zug) und Leser jetzt; null ohne Uhr. */
function restzeiten(partie: Partie, jetztMs: number): { bot: number; leser: number } | null {
  if (!partie.uhr || !partie.einstellung.uhr) return null;
  const bot = amZug(partie);
  const leser = bot === "white" ? "black" : "white";
  return { bot: restzeit(partie.uhr, bot, jetztMs), leser: restzeit(partie.uhr, leser, jetztMs) };
}

/**
 * Der Zug des Bullys, wenn er jetzt flaggt; sonst null (dann zieht er wie immer).
 *
 * Eingaben: Partie (Bot am Zug), Stellung, Zeitpunkt, Bewerter, Zufall. Nur in Partien mit
 * `einstellung.abenteuer.flaggen`. Beispiel: Bully 2:10, Leser 0:40, Engine sieht den Bully
 * eine Figur hinten → Schach aus Trotz oder ein ruhiger Königszug, nach 0,2 bis 0,6 Sekunden.
 */
export async function flaggErgebnis(
  partie: Partie,
  fen: string,
  jetztMs: number,
  bewerter: Spielbewerter,
  zufall: () => number,
): Promise<Flaggergebnis | null> {
  if (partie.einstellung.abenteuer?.flaggen !== true) return null;
  const zeiten = restzeiten(partie, jetztMs);
  if (!zeiten || !uhrZumFlaggen(zeiten.bot, zeiten.leser)) return null;
  const b = await bewerter.bewerte(fen, FLAGGRECHNEN_MS, KANDIDATEN, FLAGGTIEFE);
  const weiss = amZug(partie) === "white";
  const kandidaten = b.varianten.flatMap((v) => {
    const uci = v.zuege[0];
    return uci ? [{ uci, wert: wertFuer(v.wert, weiss) }] : [];
  });
  const bester = Math.max(...kandidaten.map((k) => k.wert));
  if (kandidaten.length === 0 || !flaggt(zeiten.bot, zeiten.leser, bester)) return null;
  const wahl = flaggzug(fen, kandidaten, zufall);
  const san = wahl ? uciZuSan(fen, wahl.uci) : null;
  if (!wahl || !san) return null;
  const verlust = Math.max(
    0,
    bester - (kandidaten.find((k) => k.uci === wahl.uci)?.wert ?? bester),
  );
  const zug: Partiezug = {
    san,
    von: "engine",
    quelle: "engine",
    fehler: null,
    verlust,
    flagg: wahl.art,
  };
  return { zug, uci: wahl.uci, bedenkMs: flaggBedenkzeit(zufall) };
}
