/**
 * Ambrose am Brett (docs/spiel/29_Tischgespraech.md, Abschnitt 9): Worüber sagt er in einer Partie
 * von sich aus etwas, und wo sitzt er überhaupt daneben?
 *
 * Rolle im Gesamtbild: reine Regeln ohne React; sie rechnen nichts. regeln/tischgespraech.ts baut seine
 * Kommentare in den Plan des Tischs ein (Höchstzahl, Abstand, fester Zufall), anbindung/
 * Tischgespraech.tsx zeigt sie; regeln/coachblick.ts fragt hier, ob er zu sehen ist.
 * Leitsatz: Kein Satz darf ein Tipp sein. Deshalb zählt nur, was schon sichtbar auf dem Brett
 * geschehen ist und Bestand hat; auch die Auslöser mit Bewertung (regeln/ambrosewertung.ts) blicken nur zurück. Der Zufall gilt auch dann, damit sein Schweigen nichts verrät.
 * Buchbezug: Kapitel 1, Faustwerte der Figuren; Kapitel 11, Welche Phase, welches Werkzeug?
 * Abhängigkeiten: regeln/partiemomente.ts, regeln/tischereignisse.ts, regeln/abwesenheit.ts,
 * regeln/schutzengel.ts, regeln/zeithinweis.ts.
 */
import type { Phase } from "../../schach/phase";
import { gegner } from "../../schach/stellung";
import type { Begegnungsdaten } from "../daten/laden";
import type { Gegnerrolle } from "../schnittstelle/gegnerprofil";
import type { Partiekarten, Abenteuerstand } from "../schnittstelle/spielstand";
import { ambroseSpieltSelbst, ambroseSprichtJetzt } from "./abwesenheit";
import { bilanzen, stellungspaar, unterschiedHaelt, type Partieverlauf } from "./partiemomente";
import { WERTUNGSAUSLOESER, type Wertungsausloeser } from "./ambrosewertung";
import { schutzengelGesperrt, schutzengelWacht } from "./schutzengel";
import { trifftZu } from "./tischereignisse";
import { ambroseSchweigtAmBrett } from "./zeithinweis";

/** Auslöser eines Halbzugs, nach Wichtigkeit: Das erste zutreffende zählt. */
export const BRETTAUSLOESER = [
  "siegInSicht",
  "hinten",
  "vorne",
  "umwandlung",
  "damentausch",
  "spaeteRochade",
  "rochade",
  "endspiel",
  "mittelspiel",
  "eroeffnung",
  "langePartie",
] as const;

type Brettausloeser = (typeof BRETTAUSLOESER)[number] | Wertungsausloeser;

/** Alle Auslöser; die Zeitnot kommt von der Uhr, nicht von einem Halbzug. */
export type Ambroseausloeser = Brettausloeser | "zeitnot";
export const AMBROSEAUSLOESER: readonly Ambroseausloeser[] = [
  ...BRETTAUSLOESER,
  ...WERTUNGSAUSLOESER,
  "zeitnot",
];

/** Häufigkeit und Schwellen (Startwerte, Stellungnahme vom 27.12.2026). */
export const AMBROSEREGELN = {
  /** Höchstens so viele Kommentare je Partie. */
  hoechstens: 2,
  /** So viele Halbzüge liegen mindestens zwischen zweien. */
  abstandHalbzuege: 10,
  /** Vorher schweigt er, außer zum Namen der Eröffnung. */
  abHalbzug: 8,
  /** Im Endspiel zählt die Ruhe: halb so oft. */
  faktorEndspiel: 0.5,
  /** Eine Phase zählt, wenn sie so viele Halbzüge gehalten hat. */
  phasenbestand: 6,
  /** „Sieg in Sicht“: so viel sichtbarer Vorsprung (ein Turm), so viele Halbzüge lang. */
  siegvorsprung: 5,
  siegbestand: 4,
  /** Eine Rochade ab diesem eigenen Zug ist spät. */
  spaeteRochade: 15,
  /** „Lange Partie“: einmal, nach dem 50. Zug. */
  langePartie: 100,
} as const;

/** Wahrscheinlichkeit je Auslöser: ein Phasenwechsel etwas öfter als das Übrige. */
const CHANCE = 0.25;
const CHANCE_PHASE = 0.3;

/** Was die Regeln außer dem Verlauf brauchen. */
export interface Ambroselage {
  /** Phase je Stellung (Startstellung bis jetzt), wie phaseVon sie liest. */
  readonly phasen: readonly (Phase | null)[];
  /** Halbzug, mit dem die Partie die Theorie verließ, wenn die Eröffnung einen Namen hat. */
  readonly theorieende: number | null;
  /** Gewöhnliches Schach? In Varianten bedeuten Material und Phase etwas anderes. */
  readonly gewoehnlich: boolean;
  /**
   * Auslöser aus der Bewertung je Halbzug (regeln/ambrosewertung.ts), so wie sie beim Halbzug
   * feststanden; fehlt: keine.
   */
  readonly wertung?: ReadonlyMap<number, Wertungsausloeser>;
}

/** Auslöser, die auch in Varianten stimmen: Sie nennen nur den Zug oder die Länge der Partie. */
const IN_VARIANTEN: ReadonlySet<Ambroseausloeser> = new Set([
  "umwandlung",
  "damentausch",
  "spaeteRochade",
  "rochade",
  "langePartie",
  "zeitnot",
]);

/** Fielen beide Damen direkt nacheinander, mit den letzten zwei Halbzügen? */
function damentausch(verlauf: Partieverlauf, h: number): boolean {
  const jetzt = stellungspaar(verlauf, h);
  const davor = stellungspaar(verlauf, h - 1);
  if (!jetzt || !davor) return false;
  const damen = [davor.vor, jetzt.vor, jetzt.nach].map((s) => s.brett.queen.size());
  return damen[0] === 2 && damen[1] === 1 && damen[2] === 0;
}

/** Ist Halbzug `h` mindestens der 15. Zug des Helden? */
function istSpaet(verlauf: Partieverlauf, h: number): boolean {
  return verlauf.vomHelden.slice(0, h).filter(Boolean).length >= AMBROSEREGELN.spaeteRochade;
}

const RANG: Readonly<Record<Phase, number>> = { eroeffnung: 0, mittelspiel: 1, endspiel: 2 };

/**
 * Hält die Partie mit Halbzug `h` zum ersten Mal seit sechs Halbzügen diese Phase (oder eine
 * spätere)? Warum warten: Ohne Bestand sprang das Mittelspiel in 6 von 17 Testpartien zurück.
 */
function phaseHaelt(phasen: Ambroselage["phasen"], h: number, phase: Phase): boolean {
  const da = (i: number) => {
    const p = phasen[i];
    return p !== null && p !== undefined && RANG[p] >= RANG[phase];
  };
  const seit = (i: number) => {
    let n = 0;
    while (i - n >= 0 && da(i - n)) n++;
    return n - 1;
  };
  if (phasen[h] !== phase || seit(h) !== AMBROSEREGELN.phasenbestand) return false;
  for (let i = 0; i < h; i++) if (seit(i) >= AMBROSEREGELN.phasenbestand) return false;
  return true;
}

/** Liegt der Held zum ersten Mal lange genug mindestens einen Turm vorn? */
function siegInSicht(verlauf: Partieverlauf, h: number): boolean {
  const angaben = {
    ab: AMBROSEREGELN.siegvorsprung,
    richtung: 1,
    bestand: AMBROSEREGELN.siegbestand,
  } as const;
  if ((bilanzen(verlauf)[0] ?? 0) >= angaben.ab || !unterschiedHaelt(verlauf, h, angaben))
    return false;
  for (let i = 1; i < h; i++) if (unterschiedHaelt(verlauf, i, angaben)) return false;
  return true;
}

/**
 * Wie viele Steine (ohne König) hat der Held nach Halbzug `h` mehr als der Gegner?
 * Warum: Ambroses Sätze zählen Köpfe („Drüben sind es mehr.“), die Regel Bauerneinheiten. Bei Dame
 * gegen Turm und Bauer widersprächen sie sich.
 */
function mehrSteine(verlauf: Partieverlauf, h: number): number {
  const brett = stellungspaar(verlauf, h)?.nach.brett;
  if (!brett) return 0;
  const steine = (farbe: "white" | "black") => brett[farbe].diff(brett.king).size();
  return steine(verlauf.held) - steine(gegner(verlauf.held));
}

/** Trifft der Auslöser auf Halbzug `h` zu? */
export function ausgeloest(
  ausloeser: (typeof BRETTAUSLOESER)[number],
  verlauf: Partieverlauf,
  h: number,
  lage: Ambroselage,
): boolean {
  if (!lage.gewoehnlich && !IN_VARIANTEN.has(ausloeser)) return false;
  switch (ausloeser) {
    case "hinten":
      return trifftZu(ausloeser, verlauf, h) && mehrSteine(verlauf, h) < 0;
    case "vorne":
      return trifftZu(ausloeser, verlauf, h) && mehrSteine(verlauf, h) > 0;
    case "spaeteRochade":
    case "rochade":
      return trifftZu("rochade", verlauf, h) && (ausloeser === "rochade" || istSpaet(verlauf, h));
    case "umwandlung":
      return verlauf.vomHelden[h - 1] === true && trifftZu(ausloeser, verlauf, h);
    case "damentausch":
      return damentausch(verlauf, h);
    case "mittelspiel":
    case "endspiel":
      return phaseHaelt(lage.phasen, h, ausloeser);
    case "eroeffnung":
      return lage.theorieende === h;
    case "siegInSicht":
      return siegInSicht(verlauf, h);
    case "langePartie":
      return h === AMBROSEREGELN.langePartie;
  }
}

/**
 * Der wichtigste Auslöser des Halbzugs oder null. Beispiel: Der Held rochiert → „rochade“.
 * Was die Bewertung genauer weiß (Patzer, Opfer), geht vor, nur nicht vor „siegInSicht“.
 */
export function brettausloeser(
  verlauf: Partieverlauf,
  h: number,
  lage: Ambroselage,
): Brettausloeser | null {
  const sichtbar = BRETTAUSLOESER.find((a) => ausgeloest(a, verlauf, h, lage)) ?? null;
  const genauer = lage.gewoehnlich ? lage.wertung?.get(h) : undefined;
  return genauer && sichtbar !== "siegInSicht" ? genauer : sichtbar;
}

/**
 * Wie wahrscheinlich spricht er dazu? Im Endspiel halb so oft, außer zu seinem Beginn.
 * Beispiel: Übergang ins Mittelspiel oder Endspiel → 0,3; Rochade → 0,25; Umwandlung im Endspiel →
 * 0,125.
 */
export function ambrosechance(ausloeser: Ambroseausloeser, phase: Phase | null): number {
  if (ausloeser === "mittelspiel" || ausloeser === "endspiel") return CHANCE_PHASE;
  return phase === "endspiel" ? CHANCE * AMBROSEREGELN.faktorEndspiel : CHANCE;
}

/** Was die Frage „Sitzt Ambrose daneben?“ braucht. */
export interface Brettlage {
  readonly variablen: Abenteuerstand["dialogvariablen"];
  /** Begegnung der Partie; null, solange sie lädt oder unbekannt ist. */
  readonly begegnung: Pick<Begegnungsdaten, "kennung" | "gegner" | "momente"> | null;
  /** Rolle des Gegners; null ohne Profil. */
  readonly rolle: Gegnerrolle | null;
  /** Stellungsduell, Vorteil oder Endspiel (R13 bis R13b)? */
  readonly kurzform: boolean;
}

/**
 * Sitzt Ambrose in dieser Partie daneben, ohne dass die Geschichte etwas anderes sagt?
 *
 * Nein, wo er nicht da ist (vor der ersten Lektion, Tiefpunkt, nach dem Abschied, Finale), im
 * Halbfinale (er verspricht zu schweigen), in seiner Erinnerung von 1858, gegen Clubchefs (die Prüfung gehört dem Helden), in
 * Begegnungen mit geschriebenen Momenten (die haben ihre eigene Stimme), in kurzen Partieformen
 * und wenn er selbst gegenübersitzt.
 * Beispiel: Partie gegen Skater Jo in Akt 1 → ja; Clubkampf gegen Coach Delgado → nein.
 */
export function ambroseSitztDaneben(lage: Brettlage): boolean {
  const { variablen, begegnung, rolle } = lage;
  if (!begegnung || rolle === null || rolle === "clubchef" || lage.kurzform) return false;
  if ((begegnung.momente?.length ?? 0) > 0 || ambroseSpieltSelbst(begegnung.gegner)) return false;
  return (
    ambroseSprichtJetzt(variablen) &&
    !schutzengelGesperrt(variablen, begegnung.kennung) &&
    !ambroseSchweigtAmBrett(begegnung.kennung)
  );
}

/** So viele Halbzüge nach einer gespielten Karte schweigt er: dieser und der letzte Zug. */
const KARTENRUHE_HALBZUEGE = 2;

/**
 * Gehen gerade Karten vor? Ja, solange der Schutzengel wacht (Ambroses Schweigen oder Reden dürfte
 * nicht mit ihm verwechselt werden) und kurz nach jeder gespielten Karte.
 * Beispiel: Fingerzeig bei Halbzug 12, jetzt 13 → ja; jetzt 15 → nein.
 */
export function kartenGehenVor(
  karten: Partiekarten | null,
  vomHelden: readonly boolean[],
): boolean {
  if (schutzengelWacht(karten, vomHelden)) return true;
  const letzte = karten?.letzterHalbzug ?? null;
  return letzte !== null && vomHelden.length - letzte <= KARTENRUHE_HALBZUEGE;
}

const AKTE = [1, 2, 3, 4] as const;
type Satzakt = (typeof AKTE)[number];
/** Orte nach der Versöhnung in Desert Springs: Ab dem ersten davon ist Ambrose wieder frech. */
const NACH_DESERT_SPRINGS: readonly string[] = ["ghostTown", "summitCity"];

/**
 * Aus welchem Akt seine Sätze kommen: zurückhaltend in Akt 1, stolz in Akt 4.
 * Sonderfall: Kurz nach der Versöhnung wäre die Frechheit aus Akt 3 zu früh; bis zum nächsten Ort
 * spricht er wie in Akt 2.
 * Beispiel: Akt 3 in Silicon Bay → 3; in Desert Springs nach der Versöhnung → 2; Summit City → 3
 * oder 4, je nach Handlung.
 */
export function satzakt(
  stand: Pick<Abenteuerstand, "handlung" | "besuchteOrte" | "dialogvariablen">,
): Satzakt {
  const akt = AKTE.find((a) => a === stand.handlung.akt) ?? 4;
  const versoehnt = stand.dialogvariablen.versoehnungGesehen === true;
  const weiter = NACH_DESERT_SPRINGS.some((ort) => stand.besuchteOrte.includes(ort));
  return akt === 3 && versoehnt && !weiter ? 2 : akt;
}
