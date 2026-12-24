/**
 * Kurzübungen im Endspieltrainer: Quadrat, Opposition, Schlüsselfelder und das Quiz „Welches
 * Erkennungsbild?“, dazu die Zug-Übungen und der Plan zum Erkennungsbild aus
 * endspielzugdrills.ts (P4, R47).
 *
 * Rolle im Gesamtbild: Pflichtenheft 7 nennt für den Endspieltrainer neben den Partien gegen die
 * Engine kurze Drills und ein Erkennungsbild-Quiz. Die Stellungen der Drills erzeugt die App
 * zufällig (König und Bauer gegen König oder zwei Könige); die Antwort rechnen dieselben
 * Bausteine, die auch die Werkzeuge des Kapitels 8 tragen (schach/quadrat.ts, opposition.ts,
 * schluesselfelder.ts). Die Lösung am Brett zeichnet beim Quadrat das Werkzeug k8-quadrat wie
 * das Buch (goldener Pfeil der Bauernweg, graue Pfeile die übrigen Seiten, Abb. 8.35; Wunsch des
 * Autors, R47). Das Quiz nimmt die Buchstellungen des Endspieltrainers, für die das Werkzeug
 * „Erkennungsbild“ (Kapitel 9) ein Bild der Tabelle erkennt. Reine Funktionen.
 * Abhängigkeiten: schach/, analyse/k8-quadrat.ts (nur aufgerufen), training/zufall.ts.
 */
import type { Color, Square } from "chessops/types";
import { quadratregel } from "../analyse/k8-quadrat";
import type { Markierung } from "../analyse/werkzeug";
import { erkennungsbild, type Bildname } from "../schach/erkennungsbilder";
import { koenigsabstand } from "../schach/koenigsweg";
import { kpkErgebnis } from "../schach/kpk";
import { hatOpposition } from "../schach/opposition";
import { quadrat } from "../schach/quadrat";
import { schluesselfelder } from "../schach/schluesselfelder";
import { feldname, stellungAusFen, type Stellung } from "../schach/stellung";
import type { Zufall } from "./zufall";

export type Drillart =
  | "quadrat"
  | "opposition"
  | "schluesselfelder"
  | "bild"
  | "quadratzug"
  | "oppositionszug"
  | "bildplan";
/** Reihenfolge in einer Runde: erst die vier Grundübungen, dann die schwereren. */
export const DRILLARTEN: readonly Drillart[] = [
  "quadrat",
  "opposition",
  "schluesselfelder",
  "bild",
  "quadratzug",
  "oppositionszug",
  "bildplan",
];

/** Eine Kurzübung: Stellung, Antwortmöglichkeiten (Schlüssel), die richtige, Lösung am Brett. */
export interface Drill {
  readonly art: Drillart;
  readonly fen: string;
  readonly optionen: readonly string[];
  readonly richtig: string;
  /** Markierungen nach der Antwort: Quadrat wie im Buch, Schlüsselfelder gold, Zug als Pfeil. */
  readonly loesung: readonly Markierung[];
}

const FELDER = 64;
const LINIEN = 8;
const VERSUCHE = 400;
/** Mindestabstand des eigenen Königs zum Bauern: Er soll nicht begleiten (Quadrat, Abb. 8.19). */
const FERN = 4;
/** Königsabstand 1: Der König steht neben dem Bauern und kann ihn schlagen. */
const NACHBAR = 1;
const ANTWORTEN_BILD = 4;
const NEBENFELDER = 2;
/** Felder a2 bis h6: dort steht der Bauer der Drills (erstes Feld a2, 40 Felder bis h6). */
const ERSTES_BAUERNFELD = 8;
const BAUERNFELDER = 40;
const HAELFTE = 0.5;
/** Anteil der Oppositionsdrills mit Königen auf einer Linie oder Reihe (sonst zufällig). */
const ANTEIL_GEGENUEBER = 0.6;
/** Abstände der Könige bei „gegenüber“: 2, 4 oder 6 Felder (eine ungerade Zahl dazwischen). */
const ABSTAENDE = 3;
const ABSTANDSSCHRITT = 2;
/** Nebenfelder: bis drei Reihen vor dem Bauern, bis zwei Linien zur Seite. */
const REIHEN_VOR = 3;
const LINIEN_SEITLICH = 2;
/** Drei Steine: Bauer und zwei Könige. */
const STEINE_KPK = 3;

/** Ein zufälliges Feld des Bretts, für die zufälligen Stellungen der Endspiel-Kurzübungen. */
export function zufallsfeld(zufall: Zufall): Square {
  return Math.floor(zufall() * FELDER) as Square;
}

/** Ein Feld für den weißen Bauern, a2 bis h6. */
export function zufallsbauer(zufall: Zufall): Square {
  return (ERSTES_BAUERNFELD + Math.floor(zufall() * BAUERNFELDER)) as Square;
}

/** FEN aus einzelnen Steinen (Feld → FEN-Zeichen) und der Seite am Zug. */
export function fenAus(steine: ReadonlyMap<Square, string>, amZug: Color): string {
  const reihen: string[] = [];
  for (let reihe = LINIEN - 1; reihe >= 0; reihe--) {
    let zeile = "";
    let leer = 0;
    for (let linie = 0; linie < LINIEN; linie++) {
      const stein = steine.get((reihe * LINIEN + linie) as Square);
      if (!stein) leer++;
      else {
        zeile += (leer > 0 ? String(leer) : "") + stein;
        leer = 0;
      }
    }
    reihen.push(zeile + (leer > 0 ? String(leer) : ""));
  }
  return `${reihen.join("/")} ${amZug === "white" ? "w" : "b"} - - 0 1`;
}

/**
 * Eine legale Stellung aus den Steinen, sonst null (Könige zu nah, Seite nicht am Zug im Schach,
 * Matt oder Patt). Zwei nackte Könige sind erlaubt, obwohl die Partie dort remis wäre.
 */
export function legal(steine: ReadonlyMap<Square, string>, amZug: Color): Stellung | null {
  const s = stellungAusFen(fenAus(steine, amZug));
  if (!s.ok || s.wert.regeln === null) return null;
  const r = s.wert.regeln;
  return r.isCheckmate() || r.isStalemate() ? null : s.wert;
}

/**
 * Stimmt das Urteil der Quadratregel mit der Endspieldatenbank überein?
 *
 * Warum: Regel: Kapitel 8, Schachtipp zum Quadrat: Die Regel gilt nur für einen Bauern, dem kein
 * eigener König hilft. Der Abstand allein (FERN) fängt das nicht ab: In 51 von 1500 Fragen gewann
 * Weiß, obwohl „holt ihn ein“ als richtig galt (Prüfrunde vom 24.12.2026). Solche Stellungen
 * würfeln die Übungen neu.
 * Eingaben: Stellung König und Bauer gegen König, Urteil der Regel. Ausgabe: true, wenn „holt
 * ein“ wirklich remis ist und „läuft durch“ wirklich gewinnt.
 * Beispiel: 7K/8/k7/8/3P4/8/8/8 w, „holt ein“ → false (1. Kg7 gewinnt).
 */
export function regelStimmt(s: Stellung, haeltAuf: boolean): boolean {
  return kpkErgebnis(s.brett, s.amZug) === (haeltAuf ? "remis" : "gewinn");
}

/**
 * Quadrat: Weißer Bauer (2. bis 6. Reihe), schwarzer König, weißer König weit weg. Frage: Holt
 * der König den Bauern ein? Nur Stellungen ohne Vorbehalt und ohne Ausnahme des Buches, in denen
 * die Endspieldatenbank der Regel recht gibt (regelStimmt). Die Lösung zeichnet das Werkzeug k8-quadrat (Pfeile wie im Buch, Abb. 8.35).
 * Regel: Kapitel 8, die Quadratregel (am Zug ins Quadrat treten heißt einholen).
 */
export function quadratdrill(zufall: Zufall): Drill | null {
  for (let i = 0; i < VERSUCHE; i++) {
    const bauer = zufallsbauer(zufall);
    const schwarz = zufallsfeld(zufall);
    const weiss = zufallsfeld(zufall);
    if (new Set([bauer, schwarz, weiss]).size < STEINE_KPK || koenigsabstand(weiss, bauer) < FERN)
      continue;
    const amZug: Color = zufall() < HAELFTE ? "white" : "black";
    // Schlägt der König am Zug den Bauern sofort, stellt sich die Quadratfrage nicht.
    if (amZug === "black" && koenigsabstand(schwarz, bauer) <= NACHBAR) continue;
    const s = legal(
      new Map([
        [bauer, "P"],
        [schwarz, "k"],
        [weiss, "K"],
      ]),
      amZug,
    );
    if (!s) continue;
    const q = quadrat(s, bauer);
    if (q.vorbehalte.length > 0 || q.ausnahme !== null || q.haeltAuf === null) continue;
    // Hilft der weiße König doch (7K/8/k7/8/3P4/8/8/8 w: 1. Kg7 gewinnt), gilt die Regel nicht.
    if (!regelStimmt(s, q.haeltAuf)) continue;
    return {
      art: "quadrat",
      fen: s.fen,
      optionen: ["ja", "nein"],
      richtig: q.haeltAuf ? "ja" : "nein",
      loesung: quadratregel(s, s.amZug, feldname(bauer)).markierungen,
    };
  }
  return null;
}

/**
 * Opposition: zwei Könige, in gut der Hälfte der Fälle auf einer Linie oder Reihe mit Abstand.
 * Frage: Wer hat die Opposition? Regel: Kapitel 8, die Opposition (wer nicht am Zug ist, hat sie).
 */
export function oppositionsdrill(zufall: Zufall): Drill | null {
  for (let i = 0; i < VERSUCHE; i++) {
    const weiss = zufallsfeld(zufall);
    const schwarz = zufall() < ANTEIL_GEGENUEBER ? gegenueber(weiss, zufall) : zufallsfeld(zufall);
    if (schwarz === null || weiss === schwarz) continue;
    const amZug: Color = zufall() < HAELFTE ? "white" : "black";
    const s = legal(
      new Map([
        [weiss, "K"],
        [schwarz, "k"],
      ]),
      amZug,
    );
    if (!s) continue;
    const wer = hatOpposition(s);
    return {
      art: "opposition",
      fen: s.fen,
      optionen: ["white", "black", "keiner"],
      richtig: wer ?? "keiner",
      loesung: [],
    };
  }
  return null;
}

/** Ein Feld auf derselben Linie oder Reihe im Abstand 2, 4 oder 6, sonst null. */
function gegenueber(feld: Square, zufall: Zufall): Square | null {
  const abstand = ABSTANDSSCHRITT * (1 + Math.floor(zufall() * ABSTAENDE));
  const richtung = zufall() < HAELFTE ? 1 : -1;
  const linie = feld % LINIEN;
  const reihe = Math.floor(feld / LINIEN);
  const senkrecht = zufall() < HAELFTE;
  const l = senkrecht ? linie : linie + richtung * abstand;
  const r = senkrecht ? reihe + richtung * abstand : reihe;
  if (l < 0 || l >= LINIEN || r < 0 || r >= LINIEN) return null;
  return (r * LINIEN + l) as Square;
}

/**
 * Schlüsselfelder: weißer Bauer, beide Könige abseits. Frage: Welches der drei Felder ist ein
 * Schlüsselfeld? Regel: Kapitel 8, Tabelle der Schlüsselfelder.
 */
export function schluesseldrill(zufall: Zufall): Drill | null {
  for (let i = 0; i < VERSUCHE; i++) {
    const bauer = zufallsbauer(zufall);
    const sf = schluesselfelder(bauer, "white");
    const richtig = sf.felder[Math.floor(zufall() * sf.felder.length)];
    if (richtig === undefined) continue;
    const andere = nebenfelder(bauer, new Set(sf.felder), zufall);
    if (andere.length < NEBENFELDER) continue;
    const weiss = zufallsfeld(zufall);
    const schwarz = zufallsfeld(zufall);
    const besetzt = new Set([bauer, weiss, schwarz, ...sf.felder, ...andere]);
    if (besetzt.size < STEINE_KPK + sf.felder.length + andere.length) continue;
    const s = legal(
      new Map([
        [bauer, "P"],
        [weiss, "K"],
        [schwarz, "k"],
      ]),
      "white",
    );
    if (!s) continue;
    const optionen = mische([richtig, ...andere], zufall).map(feldname);
    return {
      art: "schluesselfelder",
      fen: s.fen,
      optionen,
      richtig: feldname(richtig),
      loesung: sf.felder.map((feld) => ({ typ: "feld", farbe: "gold", feld: feldname(feld) })),
    };
  }
  return null;
}

/** Zwei Felder vor dem Bauern (höchstens drei Reihen), die keine Schlüsselfelder sind. */
function nebenfelder(bauer: Square, schluessel: ReadonlySet<Square>, zufall: Zufall): Square[] {
  const kandidaten: Square[] = [];
  for (let dr = 1; dr <= REIHEN_VOR; dr++) {
    for (let dl = -LINIEN_SEITLICH; dl <= LINIEN_SEITLICH; dl++) {
      const linie = (bauer % LINIEN) + dl;
      const reihe = Math.floor(bauer / LINIEN) + dr;
      if (linie < 0 || linie >= LINIEN || reihe >= LINIEN) continue;
      const feld = (reihe * LINIEN + linie) as Square;
      if (!schluessel.has(feld)) kandidaten.push(feld);
    }
  }
  return mische(kandidaten, zufall).slice(0, NEBENFELDER);
}

/**
 * Erkennungsbild-Quiz: Aus den Buchstellungen (FEN) die nehmen, für die das Werkzeug ein Bild
 * erkennt, dazu drei andere Bilder als Auswahl. Mit `art` „bildplan“ fragt dieselbe Stellung
 * nach dem Plan des Bildes (R47). Regel: Kapitel 9, „Rückblick: die Erkennungsbilder“.
 */
export function bilddrills(
  fens: readonly string[],
  zufall: Zufall,
  art: "bild" | "bildplan" = "bild",
): Drill[] {
  const erkannt = fens.flatMap((fen) => {
    const s = stellungAusFen(fen);
    const bild = s.ok ? erkennungsbild(s.wert, s.wert.amZug) : null;
    return bild ? [{ fen, bild: bild.bild }] : [];
  });
  const namen = [...new Set(erkannt.map((e) => e.bild))];
  return erkannt.map(({ fen, bild }) => {
    const falsche = mische(
      namen.filter((n): n is Bildname => n !== bild),
      zufall,
    ).slice(0, ANTWORTEN_BILD - 1);
    return { art, fen, optionen: mische([bild, ...falsche], zufall), richtig: bild, loesung: [] };
  });
}

/** Mischt eine Liste (Fisher-Yates) mit dem übergebenen Zufall. */
export function mische<T>(liste: readonly T[], zufall: Zufall): T[] {
  const neu = [...liste];
  for (let i = neu.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [neu[i], neu[j]] = [neu[j] as T, neu[i] as T];
  }
  return neu;
}

/** Erzeuger je Art für die Runde; die Bild-Arten ziehen aus ihren Vorräten. */
export type Drillerzeuger = (art: Drillart) => Drill | null;

/**
 * Eine gemischte Runde Kurzübungen: je Art reihum (DRILLARTEN), das Quiz aus den Buchstellungen.
 * Beispiel: 8 Aufgaben → Quadrat, Opposition, Schlüsselfelder, Bild, Quadrat als Zug, Opposition
 * als Zug, Plan zum Bild, Quadrat.
 */
export function drillrunde(erzeuge: Drillerzeuger, anzahl: number): Drill[] {
  const runde: Drill[] = [];
  for (let i = 0; runde.length < anzahl && i < anzahl * 2; i++) {
    const art = DRILLARTEN[i % DRILLARTEN.length];
    const drill = art ? erzeuge(art) : null;
    if (drill) runde.push(drill);
  }
  return runde;
}
