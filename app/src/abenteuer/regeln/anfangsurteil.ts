/**
 * Startwertung starker Spieler (Regelwerk R2c, Auftrag vom 25.12.2026): In den ersten zehn für A
 * gezählten Partien schätzt das Abenteuer die Stärke aus drei Quellen zugleich und rückt A heran,
 * wenn sie deutlich daneben liegt.
 *
 * Warum: Ein Spieler mit 2200, der bei 1500 beginnt, stand nach fünf Partien erst bei 1600 und
 * langweilte sich. Quellen, jede nach ihrer Genauigkeit gewichtet: der Startwert, die Züge aller
 * brauchbaren Partien (spiel/elomodell.ts, mit jeder Partie enger) und die Ergebnisse gegen die
 * Zielstärke der Gegner. Das Urteil gilt erst ab der dritten Partie, nur bei mehr als 100
 * Abstand, nur in Richtung der Ergebnisse (auch nach unten) und bewegt A höchstens um 300 je Partie.
 * Die Züge wertet die App im Hintergrund aus; A rückt deshalb erst, wenn das fertig ist, und nie
 * mitten in einer Partie. Alte Spielstände mit gezählten Partien behalten die Regel von vorher.
 *
 * Rolle im Gesamtbild: regeln/rueckweg.ts trägt jede gezählte Partie ein (mitAnfangspartie), die
 * Oberwelt fragt beim Schreiben nach fertigen Auswertungen (mitAnfangsurteil, oberwelt/kern.ts).
 * Abhängigkeiten: spiel/elomodell.ts, spiel/wertung.ts, regeln/zeitklassenwertung.ts.
 * Beispiel: Start 1500, drei Siege, Züge wie 2100 → Urteil um 1950, A 1547 → 1847.
 */
import {
  kennzahlenMittel,
  schaetzung,
  wertungstempo,
  type Partiekennzahlen,
} from "../../spiel/elomodell";
import { erwartung } from "../../spiel/wertung";
import type { Kartenspiel } from "../schnittstelle/karten";
import type { Partieergebnis } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { wertungsklasse, type Zeitlage } from "./zeitklassenwertung";

/** So viele Partien dauert der Anfang (wie E, R3). */
export const ANFANG_PARTIEN = 10;
/** Ab so vielen gezählten Partien gilt ein Urteil. */
export const URTEIL_AB = 3;
/** Bis auf diesen Abstand rückt A an das Urteil heran; liegt es näher, bleibt A. */
export const URTEIL_ABSTAND = 100;
/** Höchstens so weit bewegt ein Urteil A nach einer Partie. */
export const URTEIL_HOECHSTENS = 300;
/** Streuung des Startwerts (Selbsteinschätzung und Probe) in Elo. */
const STREUUNG_START = 300;
/** Halbe Spanne für 90 von 100 Spielern, geteilt hierdurch, ist die Streuung. */
const SPANNE_ZU_STREUUNG = 1.645;
/** So viele gezählte eigene Züge braucht eine Partie, damit ihre Züge etwas sagen. */
export const ZUEGE_MINDESTENS = 15;
/** Suchbereich und Schritt des Urteils in Elo. */
const SUCHE = { von: 100, bis: 3000, schritt: 5 } as const;
const BLITZ_GEWICHT = 0.5;
/** Nachkommastellen der Kennzahlen im Spielstand. */
const STELLEN = 10_000;

/** Eine gezählte Partie des Anfangs, wie sie im Spielstand steht. */
export interface Anfangspartie {
  readonly partieId: string;
  /** Zielstärke des Gegners, dieselbe Zahl wie im Elo-Schritt (sonst zögen beide gegeneinander). */
  readonly gegner: number;
  readonly ergebnis: number;
  /** Eine Blitzpartie zählt halb (wie in A). */
  readonly gewicht: number;
  /** Kennzahlen der Züge; „offen“, solange die App rechnet; null, wenn die Züge nicht zählen. */
  readonly zuege: Partiekennzahlen | "offen" | null;
}

/** Die Rechnung der ersten zehn Partien (Feld `anfang` im Spielstand). */
export interface Anfangsrechnung {
  readonly start: number;
  readonly partien: readonly Anfangspartie[];
  /** Für so viele Partien ist das Urteil schon gefällt. */
  readonly geurteilt: number;
}

/** Fragt die App nach den Kennzahlen einer Partie; undefined, solange sie nicht ausgewertet ist. */
export type Zugquelle = (partieId: string) => Partiekennzahlen | null | undefined;

/**
 * Sagen die Züge dieser Partie etwas über den Leser? Nicht mit einer Karte in der Partie (sie zeigt
 * einen Zug oder nimmt einen ab), nicht nach einer Rücknahme, nicht im Blitz.
 */
function zuegeZaehlen(
  ergebnis: Pick<Partieergebnis, "gespielteKarten" | "ruecknahmen">,
  blitz: boolean,
): boolean {
  const inDerPartie = (k: Kartenspiel) => k.halbzug > 0;
  return !blitz && ergebnis.ruecknahmen === 0 && !ergebnis.gespielteKarten.some(inDerPartie);
}

/**
 * Trägt eine Partie ein, die eben für A gezählt hat.
 * Eingaben: Stand vor und nach dem Elo-Schritt, Zielstärke, Ergebnis der Partie, Uhr.
 * Beispiel: erste gezählte Partie → `anfang` mit A davor als Startwert und einer Partie.
 * Sonderfälle: Partie zählte nicht → unverändert; schon gezählte Partien ohne `anfang` (alter
 * Stand) oder eine App-Wertung beim Beginn (sie steckt schon voller Züge) → keine Rechnung.
 */
export function mitAnfangspartie(
  vorher: Abenteuerstand,
  nachher: Abenteuerstand,
  zielElo: number,
  ergebnis: Partieergebnis,
  zeit: Zeitlage | null,
): Abenteuerstand {
  if (nachher.wertungPartien === vorher.wertungPartien) return nachher;
  const neu = vorher.wertungPartien === 0 && vorher.appWertungZuletzt === null;
  const alt = vorher.anfang ?? (neu ? { start: vorher.wertung, partien: [], geurteilt: 0 } : null);
  if (!alt) return nachher;
  if (alt.partien.length >= ANFANG_PARTIEN) return ohneAnfang(nachher);
  const blitz = istBlitz(zeit);
  const partie: Anfangspartie = {
    partieId: ergebnis.appPartieId,
    gegner: zielElo,
    ergebnis: ergebnis.ausgang === "sieg" ? 1 : ergebnis.ausgang === "remis" ? 0.5 : 0,
    gewicht: blitz ? BLITZ_GEWICHT : 1,
    zuege: zuegeZaehlen(ergebnis, blitz) ? "offen" : null,
  };
  return { ...nachher, anfang: { ...alt, partien: [...alt.partien, partie] } };
}

/** Blitz nach der eingestellten oder der genutzten Zeit, auch ohne Zeitwahl. */
function istBlitz(zeit: Zeitlage | null): boolean {
  if (!zeit?.uhr) return false;
  const eingestellt = wertungstempo({
    grundzeitMs: zeit.uhr.sekunden * 1000,
    zuschlagMs: zeit.uhr.zuschlag * 1000,
  });
  return eingestellt === "blitz" || wertungsklasse(zeit) === "blitz";
}

function ohneAnfang(stand: Abenteuerstand): Abenteuerstand {
  const rest: { -readonly [K in keyof Abenteuerstand]: Abenteuerstand[K] } = { ...stand };
  delete rest.anfang;
  return rest;
}

/** Kennzahlen, wie sie im Spielstand stehen: brauchbar ab ZUEGE_MINDESTENS Zügen, kurz gerundet. */
function gemerkt(k: Partiekennzahlen | null): Partiekennzahlen | null {
  if (!k || (k.n ?? 0) < ZUEGE_MINDESTENS) return null;
  return Object.fromEntries(
    Object.entries(k).map(([n, w]) => [n, w === null ? null : Math.round(w * STELLEN) / STELLEN]),
  );
}

/**
 * Das Urteil über die Stärke: der wahrscheinlichste Wert aus Startwert, Zügen und Ergebnissen.
 * Beispiel: Start 1500, keine Partie → 1500; drei Siege gegen 1500er ohne Züge → 1770.
 */
export function anfangsurteil(anfang: Pick<Anfangsrechnung, "start" | "partien">): number {
  const zuege = anfang.partien
    .map((p) => p.zuege)
    .filter((z): z is Partiekennzahlen => z !== null && z !== "offen");
  const s = zuege.length > 0 ? schaetzung("rapid", kennzahlenMittel(zuege), zuege.length) : null;
  const streuung = s ? Math.max(1, (s.bis - s.mitte) / SPANNE_ZU_STREUUNG) : 1;
  let bestes: number = SUCHE.von;
  let hoechste = -Infinity;
  for (let elo: number = SUCHE.von; elo <= SUCHE.bis; elo += SUCHE.schritt) {
    let wert = -(((elo - anfang.start) / STREUUNG_START) ** 2) / 2;
    if (s) wert -= ((elo - s.mitte) / streuung) ** 2 / 2;
    for (const p of anfang.partien) {
      const w = erwartung(elo, p.gegner);
      wert += p.gewicht * (p.ergebnis * Math.log(w) + (1 - p.ergebnis) * Math.log(1 - w));
    }
    if (wert > hoechste) [hoechste, bestes] = [wert, elo];
  }
  return bestes;
}

/** Wohin A nach dem Urteil rückt (Regel im Dateikopf); gleich, wenn nichts zu tun ist. */
function geruecktesA(a: number, anfang: Anfangsrechnung): number {
  if (anfang.partien.length < URTEIL_AB) return a;
  const abstand = anfangsurteil(anfang) - a;
  const richtung = Math.sign(abstand);
  const mehrAlsErwartet = anfang.partien.reduce(
    (summe, p) => summe + p.gewicht * (p.ergebnis - erwartung(a, p.gegner)),
    0,
  );
  if (Math.abs(abstand) <= URTEIL_ABSTAND || Math.sign(mehrAlsErwartet) !== richtung) return a;
  return Math.round(a + richtung * Math.min(URTEIL_HOECHSTENS, Math.abs(abstand) - URTEIL_ABSTAND));
}

/**
 * Holt fertige Auswertungen in den Stand und fällt das Urteil über die letzte Partie, sobald ihre
 * Züge feststehen. Solange E läuft, folgt es A (R3).
 * Eingaben: Stand, Zugquelle der App. Ausgabe: derselbe Stand (gleiches Objekt), wenn nichts neu ist.
 * Sonderfälle: laufende Partie → nichts (A rückt nie mitten in einer Partie); nach dem Urteil über
 * die zehnte Partie fällt das Feld weg.
 */
export function mitAnfangsurteil(stand: Abenteuerstand, quelle: Zugquelle): Abenteuerstand {
  const alt = stand.anfang;
  if (!alt || stand.laufendePartie !== null) return stand;
  const geschaetzt = new Map<string, number>();
  const partien = alt.partien.map((p) => {
    if (p.zuege !== "offen") return p;
    const k = quelle(p.partieId);
    if (k === undefined) return p;
    const zuege = gemerkt(k);
    if (zuege) geschaetzt.set(p.partieId, schaetzung("rapid", zuege, 1).mitte);
    return { ...p, zuege };
  });
  const offen = partien.at(-1)?.zuege === "offen";
  const faellig = !offen && alt.geurteilt < partien.length;
  if (!faellig && partien.every((p, i) => p === alt.partien[i])) return stand;
  const anfang = { ...alt, partien, geurteilt: faellig ? partien.length : alt.geurteilt };
  const wertung = faellig ? geruecktesA(stand.wertung, anfang) : stand.wertung;
  const neu = {
    ...stand,
    anfang,
    wertung,
    eingangswertung: wertung === stand.wertung ? stand.eingangswertung : wertung,
    protokoll: mitSchaetzung(stand.protokoll, geschaetzt),
  };
  return faellig && partien.length >= ANFANG_PARTIEN ? ohneAnfang(neu) : neu;
}

/** Trägt die Schätzung aus den Zügen in das Protokoll ein (`geschaetzteStaerke`). */
function mitSchaetzung(
  protokoll: Abenteuerstand["protokoll"],
  geschaetzt: ReadonlyMap<string, number>,
): Abenteuerstand["protokoll"] {
  if (geschaetzt.size === 0) return protokoll;
  return protokoll.map((e) => {
    const wert = geschaetzt.get(e.ergebnis.appPartieId);
    return wert === undefined ? e : { ...e, ergebnis: { ...e.ergebnis, geschaetzteStaerke: wert } };
  });
}
