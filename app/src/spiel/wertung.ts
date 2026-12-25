/**
 * Wertung des Lesers aus den gewerteten Partien: ein Elo-System gegen die Stärke des Gegners
 * (Wunsch des Autors, 17.10.2026), je Zeitklasse eine eigene Kette.
 *
 * Rolle im Gesamtbild: Die Spielstärke je Partie (spiel/genauigkeit.ts) misst nur die Genauigkeit
 * der Züge einer Partie. Die Wertung verbindet alle gewerteten Partien zu einer Zahl, die mit
 * Siegen steigt und mit Niederlagen fällt, wie eine Elo-Zahl im Verein. In den ersten zehn
 * Partien einer Zeitklasse (und nach mehr als sechs Monaten Pause wieder) rechnet sie sich nach
 * jeder Partie neu aus den Zügen und Ergebnissen dieser Partien (spiel/wertungsanfang.ts, seit
 * 18.12.2026); danach zählt jede Partie wie eine gegen einen Spieler mit der festen Zahl des
 * Gegners aus der Gegnerwahl (engine/botstaerke.ts, Rückfrage S23), K-Faktor 20 (wie beim
 * Weltschachbund für Spieler unter 2400). Jeder Punkt des Verlaufs merkt sich Zeit, Gegner
 * und Ergebnis, damit die Kurve in den Einstellungen nach Partien oder nach Zeitraum zeigen kann;
 * dazu die Schätzung der Engine für den Leser je Phase dieser Partie (Wunsch des Autors: die Kurve
 * nach Eröffnung, Mittelspiel und Endspiel umschalten, um zu sehen, wo das Üben am meisten
 * bringt).
 * Gewertet werden nur beendete Partien gegen die Engine aus der Grundstellung (Wunsch des
 * Autors: nichts aus Abbildungen oder aufgebauten Stellungen) ohne Rücknahme mit Haken
 * „gewertete Partie“ und fertiger Auswertung; Partien mit zu wenigen Zügen für eine Schätzung zählen nicht.
 * Die Wertung läuft je Zeitklasse (Blitz, Schnellschach, Klassisch) als eigene Elo-Kette wie bei
 * Lichess (Empfehlung, vom Autor am 24.10.2026 angenommen); ältere Punkte ohne Zeitklasse zählen
 * als Schnellschach. Die Kurve je Phase kommt aus der Schätzung über die letzten zehn Partien
 * (phasenverlauf).
 * Abhängigkeiten: spiel/wertungsanfang.ts, spiel/genauigkeit.ts, spiel/auswertung.ts, spiel/partie.ts, spiel/zuege.ts,
 * speicher/partieeintrag.ts (Partieeintrag).
 */
import { gegnerstaerke } from "../engine/botstaerke";
import type { Partieeintrag } from "../speicher/partieeintrag";
import { zugurteile } from "./auswertung";
import {
  HOECHSTENS_PARTIEN,
  istSchmal,
  kennzahlenMittel,
  schaetzung,
  WERTUNGSTEMPI,
  type Partiekennzahlen,
  type Wertungsschaetzung,
  type Wertungstempo,
} from "./elomodell";
import { spielstaerke, type Spielstaerke } from "./genauigkeit";
import { tempoDerPartie } from "./genutztezeit";
import { stellungen, type Partie } from "./partie";
import type { Phase } from "./phasen";
import { sanZuUci } from "./zuege";
import {
  abschnitte,
  ANFANGSPARTIEN,
  naechsteWertung,
  type Kennzahlenquelle,
} from "./wertungsanfang";

// Anfang, Neuanfang und Elo-Formel stehen seit 18.12.2026 in spiel/wertungsanfang.ts.
export {
  abschnittSeitPause,
  ANFANGSPARTIEN,
  erwartung,
  istVorlaeufig,
  K_ANFANG,
  K_DANACH,
  NEUANFANG_NACH_TAGEN,
} from "./wertungsanfang";

/** Die Grundstellung ohne Zähler (Felder, Seite am Zug, Rochade, En passant). */
const GRUNDSTELLUNG_KERN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -";
const FEN_KERNFELDER = 4;

/** Begann die Partie in der Grundstellung? */
export function ausGrundstellung(partie: Partie): boolean {
  const kern = partie.einstellung.startFen.trim().split(/\s+/).slice(0, FEN_KERNFELDER).join(" ");
  return kern === GRUNDSTELLUNG_KERN;
}

/** Ergebnis aus Sicht des Lesers: Sieg 1, Remis ½, Niederlage 0. */
export type Punktwert = 0 | 0.5 | 1;

/** Ein Punkt des Wertungsverlaufs: die Wertung nach dieser Partie. */
export interface Wertungspunkt {
  readonly partieId: string;
  /** Beginn der Partie als ISO-Zeit. */
  readonly zeit: string;
  /** Engine-Schätzung des Gegners in dieser Partie. */
  readonly gegner: number;
  readonly ergebnis: Punktwert;
  /** Die Wertung des Lesers nach der Partie, gerundet. */
  readonly wertung: number;
  /**
   * Schätzung je Phase dieser Partie aus älteren Punkten (vor 0.2.125). Neue Punkte tragen hier
   * null: Eine Zahl je Phase gibt es nur noch über mehrere Partien (phasenverlauf).
   */
  readonly phasen: Readonly<Record<Phase, number | null>>;
  /**
   * Zeitklasse der Partie (Wertung je Zeitklasse wie bei Lichess). Punkte ohne
   * Angabe stammen aus der Zeit mit einer Wertung für alles und zählen als Schnellschach.
   */
  readonly tempo?: Wertungstempo;
}

/** Die Zeitklasse eines Punktes; ältere Punkte ohne Angabe zählen als Schnellschach. */
export function tempoDesPunkts(punkt: Wertungspunkt): Wertungstempo {
  return punkt.tempo ?? "rapid";
}

/** Der Verlauf einer Zeitklasse (Elo-Kette je Zeitklasse). */
export function verlaufDerZeitklasse(
  punkte: readonly Wertungspunkt[],
  tempo: Wertungstempo,
): Wertungspunkt[] {
  return punkte.filter((p) => tempoDesPunkts(p) === tempo);
}

/** Die Zeitklassen mit mindestens einem Punkt, in fester Reihenfolge (Blitz, Schnell, Klassisch). */
export function zeitklassenMitWertung(punkte: readonly Wertungspunkt[]): Wertungstempo[] {
  return WERTUNGSTEMPI.filter((tempo) => punkte.some((p) => tempoDesPunkts(p) === tempo));
}

/** Ohne Schätzung je Phase (ältere Punkte). */
export const OHNE_PHASEN: Readonly<Record<Phase, number | null>> = {
  eroeffnung: null,
  mittelspiel: null,
  endspiel: null,
};

/** Höchstens so viele Punkte bleiben im Verlauf (die ältesten fallen weg). */
export const MAX_WERTUNGSPUNKTE = 1000;

/**
 * Schon gerechnete Partien: Einträge ändern sich nie, eine geänderte Partie ist ein neues Objekt. In
 * den ersten zehn Partien rechnet die Wertung nach jeder alle früheren mit (wertungsanfang.ts), jede
 * kostet einige zehn Millisekunden (24.12.2026).
 */
const gerechnet = new WeakMap<Partieeintrag, Spielstaerke>();

/** Die Spielstärke beider Seiten einer ausgewerteten Partie; null ohne Auswertung. */
export function staerkeDerPartie(eintrag: Partieeintrag): Spielstaerke | null {
  if (eintrag.werte.length === 0) return null;
  const bekannt = gerechnet.get(eintrag) ?? rechneStaerke(eintrag);
  gerechnet.set(eintrag, bekannt);
  return bekannt;
}

function rechneStaerke(eintrag: Partieeintrag): Spielstaerke {
  const p = eintrag.partie;
  const urteile = zugurteile(p, eintrag.werte, eintrag.beste, eintrag.abstaende);
  const alle = stellungen(p);
  const gespielte = p.zuege.map((zug, index) => sanZuUci(alle[index] ?? "", zug.san));
  const tempo = tempoDerPartie(p);
  return spielstaerke(p, eintrag.werte, urteile, eintrag.beste, gespielte, tempo);
}

/** Die Schätzung über mehrere Partien: gesamt und je Phase (null, wo die Spanne zu breit ist). */
export interface Spielerschaetzung extends Wertungsschaetzung {
  readonly phasen: Readonly<Record<Phase, Wertungsschaetzung | null>>;
}

/**
 * Die Spielstärke des Lesers in einer Zeitklasse über seine letzten zehn ausgewerteten gewerteten
 * Partien gegen die Engine (seit R32 nur gewertete; seit 0.2.125 je Zeitklasse mit dem Elo-Modell:
 * Kennzahlen über die Partien gemittelt, Spanne wird mit jeder Partie enger).
 * Es zählen nur Partien dieser Zeitklasse mit genug eigenen Zügen für eine Schätzung; die Liste
 * ist neueste zuerst. Ausgabe: Schätzung mit Spanne, Zahl der Partien und je Phase; null ohne
 * passende Partie.
 * Beispiel: drei Schnellschach-Partien mit 70, 80 und 75 % → etwa 1550 (1150 bis 1950), aus 3 Partien.
 */
export function staerkeLetzterPartien(
  partien: readonly Partieeintrag[],
  tempo: Wertungstempo = "rapid",
): Spielerschaetzung | null {
  const kennzahlen: Partiekennzahlen[] = [];
  for (const eintrag of partien) {
    if (kennzahlen.length >= HOECHSTENS_PARTIEN) break;
    // Nur gewertete Partien (R32, Wunsch des Autors 23.10.2026): Partien mit Rücknahme oder
    // Spielhilfen, aus Abbildungen oder eingelesene PGN spiegeln die eigene Stärke nicht.
    const { gegner, gewertet } = eintrag.partie.einstellung;
    if (gegner !== "engine" || !gewertet || tempoDerPartie(eintrag.partie) !== tempo) continue;
    const seite = staerkeDerPartie(eintrag)?.[eintrag.partie.einstellung.eigeneFarbe];
    if (seite?.schaetzung && seite.kennzahlen) kennzahlen.push(seite.kennzahlen);
  }
  if (kennzahlen.length === 0) return null;
  const mittel = kennzahlenMittel(kennzahlen);
  const jePhase = (ph: Phase) => {
    const s = schaetzung(tempo, mittel, kennzahlen.length, ph);
    return istSchmal(s) ? s : null;
  };
  return {
    ...schaetzung(tempo, mittel, kennzahlen.length),
    phasen: {
      eroeffnung: jePhase("eroeffnung"),
      mittelspiel: jePhase("mittelspiel"),
      endspiel: jePhase("endspiel"),
    },
  };
}

/** Das Ergebnis aus Sicht des Lesers; null, solange die Partie läuft. */
export function ergebnisFuer(partie: Partie): Punktwert | null {
  const ende = partie.ende;
  if (!ende) return null;
  if (!("sieger" in ende)) return 0.5;
  return ende.sieger === partie.einstellung.eigeneFarbe ? 1 : 0;
}

/** Die aktuelle Wertung: die des letzten Punktes; null ohne gewertete Partie. */
export function aktuelleWertung(punkte: readonly Wertungspunkt[]): number | null {
  return punkte.at(-1)?.wertung ?? null;
}

/** Die Kennzahlen der Züge des Lesers in einer ausgewerteten Partie; null ohne Schätzung. */
function kennzahlenDerPartie(eintrag: Partieeintrag): Partiekennzahlen | null {
  const seite = staerkeDerPartie(eintrag)?.[eintrag.partie.einstellung.eigeneFarbe];
  return seite?.schaetzung && seite.kennzahlen ? seite.kennzahlen : null;
}

/**
 * Kennzahlenquelle über gespeicherte Partien (rechnet jede Partie höchstens einmal aus).
 * Partien, die nicht mehr gespeichert sind, liefern null; ihr Ergebnis zählt trotzdem.
 */
export function kennzahlenquelle(partien: readonly Partieeintrag[]): Kennzahlenquelle {
  const zwischen = new Map<string, Partiekennzahlen | null>();
  return (id) => {
    if (!zwischen.has(id)) {
      const eintrag = partien.find((e) => e.partie.id === id);
      zwischen.set(id, eintrag ? kennzahlenDerPartie(eintrag) : null);
    }
    return zwischen.get(id) ?? null;
  };
}

/**
 * Der Wertungspunkt zu einer Partie, oder null, wenn sie nicht zählt: nicht gewertet, gegen
 * einen Menschen, nicht aus der Grundstellung, mit Rücknahme, nicht beendet, ohne Auswertung oder
 * schon gezählt. Rücknahmen: Empfehlung S9, umgesetzt in 0.2.47 (wer einen Patzer zurücknimmt,
 * spielt stärker, als er ist). Die Gegnerzahl ist seit 0.2.85 fest (Bot oder Stufen); seit 0.2.105
 * zählt eine Partie auch ohne Schätzung des Gegners. Seit 18.12.2026 rechnet sich die Wertung in
 * den ersten zehn Partien einer Zeitklasse nach jeder Partie neu aus den Zügen aller Partien des
 * Anfangs und ihren Ergebnissen (spiel/wertungsanfang.ts); hat keine davon eine Schätzung (zu
 * wenige Züge vor der Entscheidung), zählt die Partie nicht.
 *
 * Eingaben: bisherige Punkte, die Partie, die gespeicherten Partien (für die Züge der früheren
 * Partien des Anfangs; ohne sie zählt im Anfang nur diese Partie).
 * Beispiel: erste Partie, Züge etwa 1400, Remis gegen 1400 → 1400; elfte Partie mit Wertung 1400,
 * Sieg gegen einen Bot mit 1600 → 1400 + 20 · (1 − 0,24) ≈ 1415.
 */
export function wertungspunktFuer(
  punkte: readonly Wertungspunkt[],
  eintrag: Partieeintrag,
  partien: readonly Partieeintrag[] = [],
): Wertungspunkt | null {
  const p = eintrag.partie;
  const ergebnis = ergebnisFuer(p);
  if (!p.einstellung.gewertet || p.einstellung.gegner !== "engine" || ergebnis === null) {
    return null;
  }
  if (!ausGrundstellung(p) || p.ruecknahmen > 0) return null;
  if (punkte.some((punkt) => punkt.partieId === p.id)) return null;
  if (!staerkeDerPartie(eintrag)) return null;
  const tempo = tempoDerPartie(p);
  const neu = { partieId: p.id, zeit: p.begonnen, gegner: gegnerstaerke(p.einstellung), ergebnis };
  const quelle = kennzahlenquelle([eintrag, ...partien]);
  const wert = naechsteWertung(verlaufDerZeitklasse(punkte, tempo), neu, quelle, tempo);
  if (wert === null) return null;
  return {
    ...neu,
    gegner: Math.round(neu.gegner),
    wertung: Math.round(wert),
    phasen: OHNE_PHASEN,
    tempo,
  };
}

/**
 * Der ganze Verlauf nach der geltenden Regel neu gerechnet (beim Laden, speicher/wertungLesen.ts).
 * Warum: Die vorläufige Wertung gilt seit 18.12.2026 anders; ältere Verläufe mit einer
 * glücklichen ersten Partie sollen sich sofort einpendeln (Befund des Autors, 18.12.2026).
 * Neu gerechnet wird nur ein Abschnitt (zwischen langen Pausen), in dessen ersten zehn Partien
 * mindestens eine gespeicherte Partie mit Schätzung liegt; die übrigen behalten ihre Zahlen,
 * denn ohne Züge gibt es nichts Besseres als die alte Rechnung.
 * Beispiel: Blitz 2800, 2790, 2770, alle drei Partien gespeichert (Züge etwa 1350) → etwa 1350.
 */
export function nachgerechnet(
  punkte: readonly Wertungspunkt[],
  partien: readonly Partieeintrag[],
): readonly Wertungspunkt[] {
  const quelle = kennzahlenquelle(partien);
  const neueWerte = new Map<string, number>();
  for (const tempo of WERTUNGSTEMPI) {
    for (const abschnitt of abschnitte(verlaufDerZeitklasse(punkte, tempo))) {
      const anfang = abschnitt.slice(0, ANFANGSPARTIEN);
      if (!anfang.some((p) => quelle(p.partieId) !== null)) continue;
      const kette: Wertungspunkt[] = [];
      for (const punkt of abschnitt) {
        const wert = naechsteWertung(kette, punkt, quelle, tempo);
        const neu = wert === null ? punkt : { ...punkt, wertung: Math.round(wert) };
        neueWerte.set(punkt.partieId, neu.wertung);
        kette.push(neu);
      }
    }
  }
  return punkte.map((p) => {
    const wert = neueWerte.get(p.partieId);
    return wert === undefined || wert === p.wertung ? p : { ...p, wertung: wert };
  });
}

/** Die Kennzahlen des Lesers je Partie (nur ausgewertete), für den Phasenverlauf der Kurve. */
export function kennzahlenJePartie(
  partien: readonly Partieeintrag[],
  ids: ReadonlySet<string>,
): Map<string, Partiekennzahlen> {
  const ergebnis = new Map<string, Partiekennzahlen>();
  for (const eintrag of partien) {
    if (!ids.has(eintrag.partie.id)) continue;
    const seite = staerkeDerPartie(eintrag)?.[eintrag.partie.einstellung.eigeneFarbe];
    if (seite?.kennzahlen) ergebnis.set(eintrag.partie.id, seite.kennzahlen);
  }
  return ergebnis;
}

/** Ein Punkt des Phasenverlaufs: die Schätzung der Phase nach dieser Partie, falls schmal. */
export interface Phasenpunkt {
  readonly punkt: Wertungspunkt;
  readonly schaetzung: Wertungsschaetzung;
}

/**
 * Der Verlauf einer Phase über die Punkte einer Zeitklasse (Kurve „Eröffnung“, „Mittelspiel“,
 * „Endspiel“ in den Einstellungen): Nach jeder Partie die Schätzung des Teilmodells
 * aus den Kennzahlen der bis dahin letzten zehn Partien, nur wo die Spanne schmal ist (SCHMAL).
 * Warum: Aus einer Partie ist die Spanne einer Phase nie schmal; über mehrere Partien wird sie es.
 * Eingaben: Punkte einer Zeitklasse (ältester zuerst), Kennzahlen je Partie, Zeitklasse, Phase.
 * Beispiel: zwölf Schnellschach-Partien → ab etwa der sechsten eine Zahl für das Mittelspiel.
 */
export function phasenverlauf(
  punkte: readonly Wertungspunkt[],
  kennzahlen: ReadonlyMap<string, Partiekennzahlen>,
  tempo: Wertungstempo,
  phase: Phase,
): Phasenpunkt[] {
  const ergebnis: Phasenpunkt[] = [];
  const fenster: Partiekennzahlen[] = [];
  for (const punkt of punkte) {
    const k = kennzahlen.get(punkt.partieId);
    if (!k) continue;
    fenster.push(k);
    if (fenster.length > HOECHSTENS_PARTIEN) fenster.shift();
    const s = schaetzung(tempo, kennzahlenMittel(fenster), fenster.length, phase);
    if (istSchmal(s)) ergebnis.push({ punkt, schaetzung: s });
  }
  return ergebnis;
}

/** Der Verlauf mit dieser Partie, falls sie zählt; sonst unverändert. */
export function mitGewerteterPartie(
  punkte: readonly Wertungspunkt[],
  eintrag: Partieeintrag,
  partien: readonly Partieeintrag[] = [],
): readonly Wertungspunkt[] {
  const punkt = wertungspunktFuer(punkte, eintrag, partien);
  return punkt ? [...punkte, punkt].slice(-MAX_WERTUNGSPUNKTE) : punkte;
}

/** Ausschnitt der Kurve: die letzten N Partien oder ein Zeitraum bis jetzt. */
export type Wertungsbereich =
  | { readonly art: "partien"; readonly anzahl: number }
  | { readonly art: "zeit"; readonly tage: number };

const TAG_MS = 24 * 60 * 60 * 1000;

/**
 * Die Punkte im Bereich: die letzten N oder alle seit `jetzt` minus Tage. Beispiel: 30 Punkte,
 * Bereich „letzte 10“ → die letzten zehn; Bereich „1 Woche“ → alle mit Zeit in den letzten 7 Tagen.
 */
export function imBereich(
  punkte: readonly Wertungspunkt[],
  bereich: Wertungsbereich,
  jetzt: Date,
): readonly Wertungspunkt[] {
  if (bereich.art === "partien") return punkte.slice(-bereich.anzahl);
  const ab = jetzt.getTime() - bereich.tage * TAG_MS;
  return punkte.filter((p) => new Date(p.zeit).getTime() >= ab);
}
