/**
 * Die Uhr der Bots in der Partie: Lage des Zuges, simulierte Bedenkzeit und
 * der Zug mit Abzug von der Uhr (auch Zeitverlust).
 *
 * Rolle im Gesamtbild: Plan „menschlichere Bots und Uhr der Bots“ (vom Autor freigegeben am
 * 20.10.2026). Die Engine rechnet in etwa einer Sekunde; mit Uhr zieht ihr die App stattdessen
 * die Zeit ab, die ein Mensch dieser Stärke gebraucht hätte (engine/bedenkzeit.ts). Der Bot
 * zieht, sobald die Engine fertig ist, und seine Uhr springt auf den Stand nach der
 * simulierten Bedenkzeit (Klarstellung des Autors, 24.10.2026: Die Uhr läuft künstlich herunter,
 * der Zug kommt nicht künstlich später).
 * Reicht seine Zeit nicht, verliert er auf Zeit, wie ein Mensch. Ohne Uhr gibt es keinen Abzug.
 * Abhängigkeiten: engine/bedenkzeit.ts, spiel/partie.ts, spiel/uhr.ts, spiel/ablauf.ts,
 * spiel/zuege.ts.
 */
import type { Color } from "chessops/types";
import { bedenkzeitMs, type Zuglage } from "../engine/bedenkzeit";
import { wertungInZeitklasse } from "../engine/zeitklassenabstand";
import { wertungstempo } from "./elomodell";
import { zieheMitUhr } from "./ablauf";
import {
  amZug,
  mitUhr,
  stellungen,
  zeitUeberschritten,
  type Partie,
  type Partiezug,
} from "./partie";
import { halte, restzeit } from "./uhr";
import { sanZuUci } from "./zuege";

/** Die volle Engine (Stufe 8) denkt wie Menschen über 2400. */
export const WERTUNG_VOLLE_ENGINE = 2600;
const BEZUGSFELD_LAENGE = 2;
const BRETTREIHEN = 8;

/** Die Restzeit der Seite am Zug (null ohne Uhr). */
export function eigeneRestzeit(partie: Partie, jetztMs: number): number | null {
  if (!partie.uhr || !partie.einstellung.uhr) return null;
  return restzeit(partie.uhr, amZug(partie), jetztMs);
}

/** Gefühlte Restzeit unter „Großes Maul“: zwischen 30 und 60 Sekunden, Zeitnotstufe „30“. */
export const GEFUEHLTE_ZEITNOT_MS = 45_000;

/**
 * Gefühlte Restzeit für die Zugwahl: so viel glaubt der Bot noch zu haben. Gleich der echten
 * Restzeit, außer der Leser hat im Abenteuer den Spruch „Großes Maul“ gespielt
 * (einstellung.abenteuer.zeitnotBis): Bis vor diesen Halbzug spielt der Bot, als hätte er nur noch
 * GEFUEHLTE_ZEITNOT_MS, auch ohne Uhr.
 * Warum: Der Gegner will es zeigen und spielt zu schnell; die Engine greift dabei daneben wie in
 * echter Zeitnot (engine/menschenprofil.ts, Stufe „30“). Die Uhr bleibt unberührt (docs/spiel/10, S1).
 * Regel: Kapitel 12, Zeiteinteilung (Zeitnot erzeugt Fehler).
 * Beispiel: zeitnotBis 15, nach 10 Halbzügen, Uhr 4:00 → 45 000; nach 15 Halbzügen → 240 000.
 */
export function wahlRestzeit(partie: Partie, jetztMs: number): number | null {
  const echt = eigeneRestzeit(partie, jetztMs);
  const bis = partie.einstellung.abenteuer?.zeitnotBis;
  if (bis === undefined || partie.zuege.length >= bis) return echt;
  return echt === null ? GEFUEHLTE_ZEITNOT_MS : Math.min(echt, GEFUEHLTE_ZEITNOT_MS);
}

/**
 * Fehlerhäufigkeit für die Zugwahl: die der Partie, ab `einstellung.abenteuer.abgelenktAb.halbzug`
 * mal dem Faktor (Halbfinale des Abenteuers: Das Signal des Geräts fällt aus, der Gegner spielt
 * allein und abgelenkt). Ohne Feld unverändert.
 * Beispiel: Grundwert 1, abgelenktAb {40, 1,5}, nach 40 Halbzügen → 1,5.
 */
export function wahlHaeufigkeit(partie: Partie, grund: number | undefined): number | undefined {
  const wechsel = partie.einstellung.abenteuer?.abgelenktAb;
  if (!wechsel || partie.zuege.length < wechsel.halbzug) return grund;
  return (grund ?? 1) * wechsel.faktor;
}

/** Zielfeld eines UCI-Zuges („e4d5“ → „d5“). */
function ziel(uci: string): string {
  return uci.slice(BEZUGSFELD_LAENGE, 2 * BEZUGSFELD_LAENGE);
}

/**
 * Die Lage des Zuges für die Bedenkzeit: Wiederschlag (Schlag auf das Feld, auf dem der Gegner
 * eben geschlagen hat), Schach, ein einziger guter Zug, wenige oder viele gleich gute.
 * Beispiel: nach 1. e4 d5 2. exd5 ist 2... Dxd5 ein Wiederschlag.
 */
export function zuglage(partie: Partie, uci: string, breite: number | undefined): Zuglage {
  const fens = stellungen(partie);
  const jetzt = fens.at(-1) ?? "";
  const vorher = fens.at(-2);
  const letzter = partie.zuege.at(-1);
  if (vorher && letzter && letzter.san.includes("x")) {
    const vorigerUci = sanZuUci(vorher, letzter.san);
    if (vorigerUci && istSchlag(jetzt, uci) && ziel(vorigerUci) === ziel(uci))
      return "wiederschlag";
  }
  if (letzter?.san.includes("+")) return "schach";
  if (breite === undefined) return "eng";
  return breite <= 1 ? "einzig" : breite <= 3 ? "eng" : "offen";
}

/** Schlägt der UCI-Zug in der Stellung eine Figur? (Zielfeld besetzt; en passant zählt nicht.) */
function istSchlag(fen: string, uci: string): boolean {
  const brett = fen.split(" ")[0] ?? "";
  const reihen = brett.split("/");
  const linie = uci.charCodeAt(BEZUGSFELD_LAENGE) - "a".charCodeAt(0);
  const reihe = Number(uci[BEZUGSFELD_LAENGE + 1]);
  const zeile = reihen[BRETTREIHEN - reihe] ?? "";
  let spalte = 0;
  for (const zeichen of zeile) {
    if (/\d/.test(zeichen)) spalte += Number(zeichen);
    else {
      if (spalte === linie) return true;
      spalte += 1;
    }
  }
  return false;
}

/**
 * Simulierte Bedenkzeit des Bots für diesen Zug (null ohne Uhr).
 * Eingaben: Partie vor dem Zug, Zug (UCI, Herkunft, Breite), Stärke, Zeit, Zufall.
 */
export function botBedenkzeit(
  partie: Partie,
  zug: { readonly uci: string; readonly quelle: string; readonly breite?: number },
  wertung: number | null,
  jetztMs: number,
  zufall: () => number,
): number | null {
  const rest = eigeneRestzeit(partie, jetztMs);
  if (rest === null) return null;
  const tempo = wertungstempo(partie.einstellung.uhr);
  return bedenkzeitMs(
    {
      // Seit 0.2.131 die Wertung desselben Menschen in dieser Zeitklasse (engine/zeitklassenabstand.ts).
      wertung: wertungInZeitklasse(wertung ?? WERTUNG_VOLLE_ENGINE, tempo),
      tempo,
      restMs: rest,
      zugnummer: Math.floor(partie.zuege.length / 2) + 1,
      lage: zuglage(partie, zug.uci, zug.breite),
      buchzug: zug.quelle === "buch",
    },
    zufall,
  );
}

/**
 * Zählt die Zeit eines Botzuges auf seiner Uhr (simulierte Bedenkzeit, auch die Zehntelsekunde
 * eines Vorzugs im Notmodus, spiel/notmodus.ts)?
 * Ja, wenn seine Uhr läuft, und auch, wenn sie nur angehalten ist (App im Hintergrund, Bildschirm
 * verlassen, Dialog): Die Bedenkzeit gehört zum Zug, nicht zur Uhrzeit. Nein ohne Uhr, vor dem
 * ersten Zug der Partie (die Uhr ist noch nicht gestartet) und wenn die Uhr der Gegenseite läuft.
 * Beispiel: 1. e4 gespielt, App im Hintergrund (Uhr steht), Schwarz zieht → true.
 */
export function botzeitZaehlt(partie: Partie, gezogen: Color): boolean {
  const uhr = partie.uhr;
  if (!uhr) return false;
  if (uhr.laeuft === null) return partie.zuege.length > 0;
  return uhr.laeuft === gezogen;
}

/**
 * Spielt den Zug des Bots und zieht ihm die simulierte Bedenkzeit ab (statt der echten Zeit);
 * reicht seine Restzeit nicht, verliert er auf Zeit, und der Zug wird nicht mehr gespielt.
 * Warum auch bei angehaltener Uhr: Zieht der Bot, während die App im Hintergrund ist, hätte er
 * sonst seine Bedenkzeit geschenkt bekommen; wer nach jedem Zug kurz die App wechselte, spielte
 * gegen einen Bot ohne Zeitverbrauch und ohne Zeitnot (Befund der Engine-Prüfung, 4.12.2026).
 * Die Bedenkzeit gehört zum Zug, nicht zur Uhrzeit. Die Uhr des Lesers bleibt danach angehalten,
 * solange die App nicht sichtbar ist (zieheMitUhr); der Zuschlag gilt wie sonst.
 * Regel: Kapitel 12, Zeiteinteilung (Fischer-Uhr mit Zuschlag je Zug).
 * Ohne Uhr oder vor dem ersten Zug der Partie wie zieheMitUhr.
 * Beispiel: 5 + 3, Bot mit 4:00, Bedenkzeit 7 s → 3:53 und der Zuschlag, also 3:56; ebenso,
 * wenn die App dabei im Hintergrund ist.
 */
export function zieheBotMitUhr(
  partie: Partie,
  zug: Partiezug,
  bedenkMs: number | null,
  jetztMs: number,
  appSichtbar = true,
): Partie | null {
  const uhr = partie.uhr;
  const gezogen: Color = amZug(partie);
  if (!uhr || bedenkMs === null || !botzeitZaehlt(partie, gezogen)) {
    return zieheMitUhr(partie, zug, jetztMs, appSichtbar);
  }
  // Angehaltene Uhr: restMs ist die Restzeit jetzt; laufende: die Restzeit bei seitMs. In beiden
  // Fällen läuft die Uhr des Bots rechnerisch die simulierte Bedenkzeit lang bis jetzt.
  const rest = uhr.restMs[gezogen];
  const simuliert = { ...uhr, laeuft: gezogen, seitMs: jetztMs - bedenkMs };
  if (bedenkMs >= rest) {
    return mitUhr(zeitUeberschritten(partie, gezogen), halte(simuliert, jetztMs));
  }
  return zieheMitUhr(mitUhr(partie, simuliert), zug, jetztMs, appSichtbar);
}
