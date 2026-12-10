/**
 * Das Profil des Bots für den nächsten Zug: Gewichte, Stil, Flecken, Tagesform, Restzeit und
 * Maia; bei Gruppenstufen die Mitglieder und ihre gemeinsame Zugwahl.
 *
 * Rolle im Gesamtbild: Aus botzug.ts ausgelagert (10.12.2026), damit die Datei unter 400 Zeilen
 * bleibt, als die Echtzeit der Bully-Partien (echtzeit.ts) dazukam. Unverändert übernommen.
 * Abhängigkeiten: engine/ (Gegner, Gruppen, Stufen, Maia), spiel/botzeit.ts, spiel/phasen.ts.
 */
import { wertungDerPersoenlichkeit } from "../../../engine/persoenlichkeitswertung";
import { engine } from "../../../engine/engineDienst";
import { gegnerVon } from "../../../engine/gegner";
import { gruppenstufe } from "../../../engine/gruppe";
import { gruppenzug, mitgliederFuer, type Gruppenmitglied } from "../../../engine/gruppenwahl";
import { faktorenAus } from "../../../engine/gegnerbau";
import { tagesform, type Verlauf } from "../../../engine/menschlich";
import { wahltempo } from "../../../engine/wahlmodell";
import { MAIA_WEB } from "../../../engine/maia-web";
import { REINES_PROFIL, type Gegnerprofil } from "../../../engine/zugwahl";
import { wahlHaeufigkeit, wahlRestzeit } from "../../../spiel/botzeit";
import type { Partie, Partiezug } from "../../../spiel/partie";
import { phaseVon } from "../../../spiel/phasen";
import { uciZuSan } from "../../../spiel/zuege";

/**
 * Maia für die Züge des Bots (0.2.143), wenn die Partie mit Maia begann (Paket geladen und
 * eingeschaltet, Spielen.tsx). Die Laufzeit lädt die Netze beim ersten Zug aus dem Speicher.
 */
function maiaDerPartie(partie: Partie): Pick<Gegnerprofil, "maia"> {
  return partie.einstellung.maia ? { maia: { laufzeit: MAIA_WEB } } : {};
}

function verlaufVon(partie: Partie): Verlauf {
  return { tagesform: tagesform(partie.id) };
}

/**
 * Das Profil des Gegners für den nächsten Zug: ohne Bot die reine Stufe (seit 0.2.117), bei eigenen
 * Gegnern die Einstellung der Partie, bei vorgefertigten Bots Gewichte und Zufallszüge aus der
 * Liste, dazu Verlauf und Restzeit der eigenen Uhr (Zeitnot, seit 0.2.117).
 */
export function profilDerPartie(partie: Partie, jetztMs: number): Gegnerprofil {
  const e = partie.einstellung;
  if (e.bot === null && e.stilname !== undefined) {
    // Seit 0.2.126 spielt die eigene Stufe wie ein eigener Bot (Wunsch des Autors): angehakte
    // Fehlerarten wie Menschen, angehakte Flecken an, übrige aus; Stil und Regler wie dort.
    return {
      fleckenStandard: 0,
      fleckGewicht: 1,
      fehlerarten: e.fehlerarten ?? null,
      stil: e.stil ?? 0,
      stilname: e.stilname,
      stilmix: e.stilmix,
      blindeFlecken: e.blindeFlecken ?? [],
      gewichte: e.gewichte,
      haeufigkeit: wahlHaeufigkeit(partie, e.haeufigkeit),
      hoechstverlust: e.hoechstverlust,
      verlauf: verlaufVon(partie),
      restMs: wahlRestzeit(partie, jetztMs),
      tempo: wahltempo(e.uhr),
      ...maiaDerPartie(partie),
    };
  }
  if (e.bot === null) {
    // Partien von vor 0.2.126 (ohne Stil): Die Stufe spielt rein wie damals; nur abgehakte
    // blinde Flecken kommen dazu
    return {
      ...REINES_PROFIL,
      blindeFlecken: e.blindeFlecken ?? [],
      fleckGewicht: 1,
      verlauf: verlaufVon(partie),
      restMs: wahlRestzeit(partie, jetztMs),
      tempo: wahltempo(e.uhr),
      ...maiaDerPartie(partie),
    };
  }
  const bot = gegnerVon(e.bot);
  // Eigene Gegner: Abgehakte Flecken sind an (wie Menschen), die übrigen aus
  const eigen = bot ? {} : { fleckenStandard: 0, fleckGewicht: 1 };
  return {
    ...eigen,
    fehlerarten: e.fehlerarten ?? null,
    stil: e.stil ?? 0,
    blindeFlecken: e.blindeFlecken ?? [],
    verlauf: verlaufVon(partie),
    // Spaß-Bots (0.2.88) und Gewichte der Bots stehen in der Liste, nicht in der Partie.
    zufallszuege: bot?.zufallszuege,
    // Vorgefertigte Bots (0.2.125): Faktoren aus den Stufen ihrer Persönlichkeit und ihrer Wertung
    // (seit 0.2.143 die feste Wertung der Messung, engine/persoenlichkeitswertung.ts)
    gewichte:
      e.gewichte ??
      (bot ? faktorenAus(bot.persoenlichkeit, wertungDerPersoenlichkeit(bot)) : undefined),
    // Eigene Gegner mit gewähltem Stil (0.2.126) wie vorgefertigte Bots
    stilname: e.stilname ?? bot?.stilname,
    stilmix: e.stilmix,
    haeufigkeit: wahlHaeufigkeit(partie, e.haeufigkeit ?? bot?.haeufigkeit),
    hoechstverlust: e.hoechstverlust,
    restMs: wahlRestzeit(partie, jetztMs),
    tempo: wahltempo(e.uhr),
    ...maiaDerPartie(partie),
  };
}

/** Die Mitglieder der Gruppe für diesen Zug mit Tagesform, Restzeit und Zeitklasse der Partie. */
function gruppenmitglieder(partie: Partie, fen: string, jetztMs: number): Gruppenmitglied[] {
  const e = partie.einstellung;
  const nummer = gruppenstufe(e.bot);
  if (nummer === null) return [];
  return mitgliederFuer(nummer, phaseVon(fen) ?? "mittelspiel", {
    verlauf: verlaufVon(partie),
    restMs: wahlRestzeit(partie, jetztMs),
    tempo: wahltempo(e.uhr),
    ...maiaDerPartie(partie),
  });
}

/** Die Zugwahl der Gruppe als Ergebnis wie engineZugMitLage; null ohne legalen Zug. */
export async function gruppenZugMitLage(
  partie: Partie,
  fen: string,
  jetztMs: number,
): Promise<{ zug: Partiezug; uci: string; breite?: number } | null> {
  const mitglieder = gruppenmitglieder(partie, fen, jetztMs);
  const wahl = await gruppenzug(engine, fen, mitglieder, Math.random, verlaufVon(partie));
  const san = wahl ? uciZuSan(fen, wahl.uci) : null;
  if (!wahl || !san) return null;
  const zug: Partiezug = {
    san,
    von: "engine",
    quelle: wahl.quelle,
    fehler: wahl.fehler,
    verlust: wahl.verlust,
  };
  return { zug, uci: wahl.uci, breite: wahl.breite };
}
