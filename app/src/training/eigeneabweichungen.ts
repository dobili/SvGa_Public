/**
 * Eigene Eröffnungsabweichungen als Wiederholungskarten des Repertoire-Trainers.
 *
 * Rolle im Gesamtbild: Funktion B (vom Autor freigegeben, 5.12.2026). Weicht der Leser in einer
 * ausgewerteten Partie vom Buch ab (spiel/eroeffnungsabweichung.ts), wird die Stelle eine Karte:
 * Stellung vor dem Zug, gesucht ist der Buchzug. Die Karten liegen wie alle anderen in
 * `karten` (training/wiederholung.ts, Kennung „repertoire:<Stellung>“); was eine Karte zeigt
 * (Stellung, Buchzüge, Eröffnung, Fundstelle) und welche Partien schon geprüft sind, steht im
 * Feld `eigeneAbweichungen` der Nutzerdaten (Format 12, speicher/format.ts). Eine Stelle, die der
 * Leser mit „Nicht üben“ verwirft, bleibt als verworfen stehen, damit spätere Partien sie nicht
 * wieder aufnehmen. Reine Funktionen.
 * Abhängigkeiten: spiel/eroeffnungsabweichung.ts, training/wiederholung.ts, speicher/partieeintrag.ts.
 * Buchbezug: Kapitel 2, „Deine Entscheidung: Welche Eröffnungen spielst du?“.
 */
import type { Color } from "chessops/types";
import type { Partieeintrag } from "../speicher/partieeintrag";
import {
  findeEigeneAbweichung,
  type Abweichungsquellen,
  type Eroeffnungsabweichung,
} from "../spiel/eroeffnungsabweichung";
import { ERSTER_KASTEN, trainerkarte, type Karte, type Karten } from "./wiederholung";

/**
 * Version der Regeln des Findens. Steigt sie, gelten alle Partien als ungeprüft und werden neu
 * geprüft (vorhandene Karten bleiben). 1: erste Fassung (5.12.2026).
 */
export const ABWEICHUNG_REGELN = 1;
/** Der Trainer, in dem die Karten erscheinen. */
export const ABWEICHUNGSTRAINER = "repertoire";

/** Was eine Karte braucht, gespeichert unter der Kennung der Stellung. */
export interface Abweichungseintrag {
  /** Stellung vor dem Zug (vollständige FEN). */
  readonly fen: string;
  /** Buchzüge ohne „?“ (englische Kurznotation), der passendste zuerst. */
  readonly buchzuege: readonly string[];
  /** Der zuletzt in einer Partie gespielte Zug an dieser Stelle. */
  readonly gespielt: string;
  readonly eroeffnung: string | null;
  readonly kapitel: number | null;
  readonly abbildung: string | null;
  /** Partie und Beginn der Partie, aus der die Stelle zuletzt kam. */
  readonly partie: string;
  readonly datum: string;
  /** „Nicht üben“: keine Karte, auch nicht aus späteren Partien. */
  readonly verworfen: boolean;
}

export interface Abweichungsstand {
  readonly regeln: number;
  /** Kennungen der Partien, die nach diesen Regeln geprüft sind. */
  readonly geprueft: readonly string[];
  readonly eintraege: Readonly<Record<string, Abweichungseintrag>>;
}

export const LEERER_ABWEICHUNGSSTAND: Abweichungsstand = {
  regeln: ABWEICHUNG_REGELN,
  geprueft: [],
  eintraege: {},
};

/** Was sich beim Prüfen ändert: Stand und Karten. */
export interface Abweichungsdaten {
  readonly eigeneAbweichungen: Abweichungsstand;
  readonly karten: Karten;
}

/** Kennung der Wiederholungskarte zu einer Stellung („repertoire:r1bqkbnr/… w KQkq -“). */
export function abweichungskarte(kennung: string): string {
  return trainerkarte(ABWEICHUNGSTRAINER, kennung);
}

/** Die Seite am Zug in der Stellung des Eintrags (die Seite des Lesers an dieser Stelle). */
export function seiteDes(eintrag: Pick<Abweichungseintrag, "fen">): Color {
  return eintrag.fen.split(" ")[1] === "b" ? "black" : "white";
}

/** Ein Eintrag aus einer gefundenen Abweichung und der Partie, aus der sie kommt. */
export function eintragAus(
  fund: Eroeffnungsabweichung,
  partie: { readonly id: string; readonly begonnen: string },
  verworfen = false,
): Abweichungseintrag {
  const { fen, buchzuege, gespielt, eroeffnung, kapitel, abbildung } = fund;
  return {
    fen,
    buchzuege,
    gespielt,
    eroeffnung,
    kapitel,
    abbildung,
    partie: partie.id,
    datum: partie.begonnen,
    verworfen,
  };
}

/** Eine neue Karte, heute fällig, in Kasten 1. */
function neueKarte(jetzt: Date): Karte {
  return { kasten: ERSTER_KASTEN, faellig: jetzt.toISOString(), verlauf: [] };
}

/**
 * Die Karte nach einer neuen Partie mit derselben Abweichung.
 * Warum: Wer die Stelle nach dem letzten Üben wieder verlässt, hat sie nicht sicher; die Karte
 * kommt zurück in Kasten 1 und ist heute fällig. Eine ältere Partie (Nachtrag) ändert nichts.
 */
function karteNachPartie(alt: Karte | undefined, datum: string, jetzt: Date): Karte {
  if (!alt) return neueKarte(jetzt);
  const zuletzt = alt.verlauf.at(-1)?.datum;
  if (zuletzt !== undefined && Date.parse(datum) <= Date.parse(zuletzt)) return alt;
  const faellig = Math.min(Date.parse(alt.faellig), jetzt.getTime());
  return { ...alt, kasten: ERSTER_KASTEN, faellig: new Date(faellig).toISOString() };
}

/** Nimmt eine gefundene Abweichung auf (Eintrag und Karte), außer sie ist verworfen. */
function mitFund(
  daten: Abweichungsdaten,
  fund: Eroeffnungsabweichung,
  partie: { readonly id: string; readonly begonnen: string },
  jetzt: Date,
): Abweichungsdaten {
  const stand = daten.eigeneAbweichungen;
  const alt = stand.eintraege[fund.kennung];
  if (alt?.verworfen) return daten;
  if (alt && Date.parse(alt.datum) > Date.parse(partie.begonnen)) return daten;
  const karte = abweichungskarte(fund.kennung);
  return {
    eigeneAbweichungen: {
      ...stand,
      eintraege: { ...stand.eintraege, [fund.kennung]: eintragAus(fund, partie) },
    },
    karten: { ...daten.karten, [karte]: karteNachPartie(daten.karten[karte], partie.begonnen, jetzt) },
  };
}

/** Ist die Partie nach den aktuellen Regeln schon geprüft? */
function geprueft(stand: Abweichungsstand, id: string): boolean {
  return stand.regeln === ABWEICHUNG_REGELN && stand.geprueft.includes(id);
}

/**
 * Die ausgewerteten Partien, die noch nicht geprüft sind, älteste zuerst.
 * Beispiel: drei ausgewertete Partien, eine geprüft → die beiden anderen, die ältere vorn.
 * Sonderfall: Nach einer Änderung der Regeln gelten alle als ungeprüft.
 */
export function ungepruefte(
  partien: readonly Partieeintrag[],
  stand: Abweichungsstand,
): Partieeintrag[] {
  return partien.filter((e) => e.werte.length > 0 && !geprueft(stand, e.partie.id)).reverse();
}

/**
 * Prüft Partien auf eigene Abweichungen und nimmt jede gefundene Stelle als Karte auf.
 *
 * Warum: Die Karte entsteht beim Abschluss der Auswertung; ältere Partien werden einmal
 * nachgetragen (ui/komponenten/auswertung/useAbweichungsNachtrag.ts).
 * Eingaben: Stand und Karten, die zu prüfenden Partien (älteste zuerst), alle Partien (zum
 * Aufräumen der Liste „geprüft“), Quellen, Zeitpunkt.
 * Ausgabe: neuer Stand (Partien als geprüft vermerkt) und Karten.
 * Beispiel: Partie mit 5. Lc4 statt 5. Sc3 → Eintrag und Karte „repertoire:…“, heute fällig.
 * Sonderfälle: dieselbe Stelle aus zwei Partien ergibt eine Karte; verworfene Stellen bleiben
 * draußen; Partien, die nicht mehr gespeichert sind, fallen aus „geprüft“.
 */
export function mitGeprueftenPartien(
  daten: Abweichungsdaten,
  pruefen: readonly Partieeintrag[],
  alle: readonly Partieeintrag[],
  quellen: Abweichungsquellen,
  jetzt: Date,
): Abweichungsdaten {
  let ergebnis = daten;
  for (const e of pruefen) {
    const fund = findeEigeneAbweichung(e.partie, quellen);
    if (fund) ergebnis = mitFund(ergebnis, fund, e.partie, jetzt);
  }
  const stand = ergebnis.eigeneAbweichungen;
  const vorhanden = new Set(alle.map((e) => e.partie.id));
  const bisher = stand.regeln === ABWEICHUNG_REGELN ? stand.geprueft : [];
  const neu = [...bisher, ...pruefen.map((e) => e.partie.id)].filter((id) => vorhanden.has(id));
  return {
    ...ergebnis,
    eigeneAbweichungen: { ...stand, regeln: ABWEICHUNG_REGELN, geprueft: [...new Set(neu)] },
  };
}

/**
 * „Nicht üben“ oder „Doch üben“ für eine Stelle aus der Auswertung.
 *
 * Warum: Wer an einer Stelle bewusst etwas anderes spielt, will keine Karte dazu.
 * Eingaben: Stand und Karten, Eintrag (aus der Auswertung, falls die Stelle noch nicht
 * gespeichert ist), verworfen ja oder nein, Zeitpunkt.
 * Ausgabe: verworfen → Eintrag verworfen, Karte weg; nicht verworfen → Karte heute fällig.
 * Beispiel: „Nicht üben“ bei 5. Lc4 → keine Karte mehr, auch nicht aus der nächsten Partie.
 */
export function mitVerworfen(
  daten: Abweichungsdaten,
  kennung: string,
  eintrag: Abweichungseintrag,
  verworfen: boolean,
  jetzt: Date,
): Abweichungsdaten {
  const stand = daten.eigeneAbweichungen;
  const alt = stand.eintraege[kennung] ?? eintrag;
  const eintraege = { ...stand.eintraege, [kennung]: { ...alt, verworfen } };
  const karte = abweichungskarte(kennung);
  const { [karte]: weg, ...ohne } = daten.karten;
  const karten = verworfen ? ohne : { ...daten.karten, [karte]: weg ?? neueKarte(jetzt) };
  return { eigeneAbweichungen: { ...stand, eintraege }, karten };
}
