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
import { sanInSprache } from "../../schach/notation";
import { mitLaufender } from "../../speicher/partien";
import { aendere } from "../../speicher/speicher";
import { stellungen, type Partie } from "../../spiel/partie";
import { sanZuUci, uciZuSan } from "../../spiel/zuege";
import { neueste } from "../../ui/komponenten/partie/botzug";
import type { Partiesteuerung } from "../../ui/komponenten/partie/usePartie";
import type { Gegnerdaten } from "../daten/laden";
import { nurAnwesenheit } from "../regeln/karten";
import { letztesSpiel } from "../regeln/kartendauer";
import type { Kartensorte } from "../schnittstelle/karten";
import type { Partiekarten } from "../schnittstelle/spielstand";
import { spielsprache, tSpiel } from "../texte/texte";
import { eigeneZuege, kartenbild, zurueckOhneErlaubnis } from "./kartenwirken";
import { remisangebot, stellungNochGleich, type Kartenanzeige } from "./kartenwirkungen";
import { spieleZeitkarte, type Spruchzeilen } from "./spruchkarte";

/** Kennung des Mentor-Zugs in karten.json. */
const MENTORZUG = "mentorzug";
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
  /**
   * Halbzug der Stellung nach der Wirkung, wenn die Karte ihn ändert (Zweite Chance). „Eine Karte je
   * Zug“ zählt dann dort, nicht im zurückgenommenen Zug, den der Spieler gerade neu macht.
   */
  readonly halbzug?: number;
  /** false: Das Werkzeug gilt hier nicht; die Leiste verbucht die Karte dann nicht. */
  readonly gilt?: false;
}

/** Ein Ergebnis ohne Anzeige am Brett. */
function nurText(ergebnis: readonly string[], spruch: Spruchzeilen | null = null): Wirkergebnis {
  return { ergebnis, spruch, markierungen: null };
}

/**
 * Mentor-Zug: der beste Zug der Engine; frei in der Begegnung (R29) nur Ambroses Anwesenheit.
 * Ambrose nennt seinen Zug („Ich spiele Sf6+.“), und ein goldener Pfeil zeigt ihn, bis der Spieler
 * wieder zieht: „Schau dir danach an, warum ich so zog“ ging vorher nur aus dem Gedächtnis.
 */
async function mentorzug(k: Wirkkontext, sorte: Kartensorte): Promise<Wirkergebnis> {
  if (nurAnwesenheit(k.karten, sorte.kennung)) return nurText([tSpiel("karte.mentorzug.erIstDa")]);
  const fen = k.steuerung.fen;
  const uci = (await engine.bewerte(fen, MENTOR_MS, 1)).besterZug;
  // Inzwischen gezogen: Die Karte bleibt unverbraucht in der Hand.
  if (!stellungNochGleich(k.partie, neueste(k.partie.id))) throw new AuftragAbgebrochen();
  const san = uci ? uciZuSan(fen, uci) : null;
  if (!uci || !san) return nurText([]);
  k.steuerung.spieleLeser(san);
  const bild = mentorbild(uci, san);
  return {
    ergebnis: [bild.text],
    spruch: null,
    markierungen: bild.markierungen,
    eigeneZuege: eigeneZuege(k.partie) + 1,
  };
}

/**
 * Pfeil und Satz des Mentor-Zugs nach dem Neuladen: Der Zug steht in der Partie an dem Halbzug, in
 * dem die Karte gespielt wurde. Null, wenn der Spieler danach selbst gezogen hat, die Karte frei war
 * (R29, kein Zug) oder der Zug fehlt.
 * Beispiel: im Halbzug 10 gespielt, Ambrose zog Lxc3, der Gegner antwortete → Pfeil d2–c3 und „Ich
 * spiele Lxc3.“
 */
export function mentoranzeige(partie: Partie, karten: Partiekarten): Kartenanzeige | null {
  const spiel = letztesSpiel(karten, MENTORZUG);
  if (!spiel || spiel.frei === true) return null;
  const zug = partie.zuege[spiel.halbzug];
  if (!zug || partie.zuege.slice(spiel.halbzug + 1).some((z) => z.von === "leser")) return null;
  const uci = sanZuUci(stellungen(partie)[spiel.halbzug] ?? "", zug.san);
  return uci ? mentorbild(uci, zug.san) : null;
}

/** Was der Mentor-Zug zeigt: ein goldener Pfeil und Ambroses Satz. */
function mentorbild(uci: string, san: string): Kartenanzeige {
  return {
    markierungen: [{ typ: "pfeil", farbe: "gold", von: uci.slice(0, 2), nach: uci.slice(2, 4) }],
    text: tSpiel("karte.mentorzug.zug", { zug: sanInSprache(san, spielsprache()) }),
  };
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
      return {
        ...nurText([]),
        eigeneZuege: eigeneZuege(zurueck),
        halbzug: zurueck.zuege.length,
      };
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
