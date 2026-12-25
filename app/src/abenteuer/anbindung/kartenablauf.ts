/**
 * Die Wirkung einer gespielten Karte am Brett und in der Partie (Regelwerk R23, R24): Anzeigen
 * (kartenwirken.ts), Mentor-Zug, Zweite Chance, Zeitkarten und Sprüche, Remisangebot.
 *
 * Rolle im Gesamtbild: Teil der Kartenleiste (anbindung/KartenleisteAnzeige.tsx), seit dem
 * 7.12.2026 ausgelagert, als die Karten mit Dauer und Einsätzen dazukamen (die Leiste blieb sonst
 * nicht unter 400 Zeilen). Die Leiste verbucht danach die Karte und lässt sie sprechen.
 * Abhängigkeiten: engine/engineDienst.ts, speicher (Partie), anbindung/kartenwirken.ts,
 * anbindung/kartenwirkungen.ts, anbindung/spruchkarte.ts, regeln/karten.ts.
 */
import type { Markierung } from "../../analyse/werkzeug";
import { AuftragAbgebrochen, engine } from "../../engine/engineDienst";
import { mitLaufender } from "../../speicher/partien";
import { aendere } from "../../speicher/speicher";
import type { Partie } from "../../spiel/partie";
import { uciZuSan } from "../../spiel/zuege";
import { neueste } from "../../ui/komponenten/partie/botzug";
import type { Partiesteuerung } from "../../ui/komponenten/partie/usePartie";
import type { Gegnerdaten } from "../daten/laden";
import { nurAnwesenheit } from "../regeln/karten";
import type { Kartensorte } from "../schnittstelle/karten";
import type { Partiekarten } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { eigeneZuege, kartenbild, zurueckOhneErlaubnis } from "./kartenwirken";
import { remisangebot, stellungNochGleich } from "./kartenwirkungen";
import { spieleZeitkarte, type Spruchzeilen } from "./spruchkarte";

/** Rechenzeit des Mentor-Zuges in Millisekunden (R23: Tiefe 14). */
const MENTOR_MS = 3000;

/** Was die Wirkung braucht: Steuerung und Partie, Karten, Gegner, angetipptes Feld. */
export interface Wirkkontext {
  readonly steuerung: Partiesteuerung;
  readonly partie: Partie;
  readonly karten: Partiekarten;
  readonly gegner: Gegnerdaten | undefined;
  /** Wie viele Sprüche schon fielen (die Antworten des Gegners wiederholen sich so nicht). */
  readonly spruecheBisher: number;
  readonly angetippt?: string | null;
}

/** Was die Karte herausfand: Sätze, Spruchzeilen und, bei Anzeigekarten, die Markierungen. */
export interface Wirkergebnis {
  readonly ergebnis: readonly string[];
  readonly spruch: Spruchzeilen | null;
  readonly markierungen: readonly Markierung[] | null;
  /**
   * Eigene Züge der Partie nach der Wirkung, wenn die Karte sie ändert (Mentor-Zug, Zweite Chance).
   * So lange, bis der Spieler wieder zieht, gilt der Satz der Karte.
   */
  readonly eigeneZuege?: number;
  /** false: Das Werkzeug gilt hier nicht; die Leiste verbucht die Karte dann nicht. */
  readonly gilt?: false;
}

/** Ein Ergebnis ohne Anzeige am Brett. */
function nurText(ergebnis: readonly string[], spruch: Spruchzeilen | null = null): Wirkergebnis {
  return { ergebnis, spruch, markierungen: null };
}

/** Mentor-Zug: der beste Zug der Engine; frei in der Begegnung (R29) nur Ambroses Anwesenheit. */
async function mentorzug(k: Wirkkontext, sorte: Kartensorte): Promise<Wirkergebnis> {
  if (nurAnwesenheit(k.karten, sorte.kennung)) return nurText([tSpiel("karte.mentorzug.erIstDa")]);
  const fen = k.steuerung.fen;
  const bewertung = await engine.bewerte(fen, MENTOR_MS, 1);
  // Inzwischen gezogen: Die Karte bleibt unverbraucht in der Hand.
  if (!stellungNochGleich(k.partie, neueste(k.partie.id))) throw new AuftragAbgebrochen();
  const san = bewertung.besterZug ? uciZuSan(fen, bewertung.besterZug) : null;
  if (!san) return nurText([]);
  k.steuerung.spieleLeser(san);
  return { ...nurText([]), eigeneZuege: eigeneZuege(k.partie) + 1 };
}

/** Remisangebot: Der Gegner nimmt an oder lehnt ab (kartenwirkungen.ts, remisangebot). */
async function remis(k: Wirkkontext): Promise<Wirkergebnis> {
  const name = tSpiel(k.gegner?.name ?? "");
  const angenommen = await remisangebot(k.partie, k.steuerung.fen);
  if (!stellungNochGleich(k.partie, neueste(k.partie.id))) throw new AuftragAbgebrochen();
  if (angenommen) await aendere((d) => ({ ...d, spiel: mitLaufender(d.spiel, angenommen) }));
  const antwort = angenommen ? "karte.remis.angenommen" : "karte.remis.abgelehnt";
  return nurText([tSpiel(antwort, { gegner: name })]);
}

/**
 * Die Wirkung der Karte; `werkzeug` wählt bei Karten mit Auswahl das Werkzeug.
 * Beispiel: Waage → „Die Waage neigt sich zu Weiß.“ ohne Markierungen; Gefahrenradar → rote Felder
 * und die Zeile dazu; Zweite Chance → letzter eigener Zug samt Antwort zurück.
 */
export async function wirkeKarte(
  k: Wirkkontext,
  sorte: Kartensorte,
  werkzeug?: string,
): Promise<Wirkergebnis> {
  const { partie } = k;
  const anzeige = await kartenbild(
    sorte,
    k.steuerung.fen,
    partie.einstellung.eigeneFarbe,
    k.angetippt,
    werkzeug,
  );
  if (anzeige) {
    return {
      ergebnis: anzeige.text ? [anzeige.text] : [],
      spruch: null,
      markierungen: anzeige.markierungen,
      ...(anzeige.gilt === false ? { gilt: false } : {}),
    };
  }
  switch (sorte.wirkung.art) {
    case "mentorzug":
      return mentorzug(k, sorte);
    case "zweiteChance": {
      const zurueck = zurueckOhneErlaubnis(partie);
      await aendere((d) => ({ ...d, spiel: mitLaufender(d.spiel, zurueck) }));
      return { ...nurText([]), eigeneZuege: eigeneZuege(zurueck) };
    }
    case "zeit":
    case "zeitnot": {
      const folge = spieleZeitkarte(partie, sorte, k.gegner, k.spruecheBisher);
      await aendere((d) => ({ ...d, spiel: mitLaufender(d.spiel, folge.partie) }));
      const immun = tSpiel("spruch.immun", { gegner: tSpiel(k.gegner?.name ?? "") });
      return nurText(folge.immun ? [immun] : [], sorte.spruch_art ? folge : null);
    }
    case "remis":
      return remis(k);
    default:
      return nurText([]);
  }
}
