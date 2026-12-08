/**
 * Zweiter Durchlauf nach dem Abspann (Erweiterung L, „Neues Spiel+“; Regelwerk R10, Dokument 34):
 * Die Geschichte beginnt von vorn, die Gegner spielen stärker, Fundstücke und Karten bleiben.
 *
 * Warum eine eigene Datei: Was beim neuen Durchlauf bleibt und was neu beginnt, ist eine
 * Entscheidung je Feld des Spielstands (Liste in docs/spiel/ENTSCHEIDUNGEN.md, 5.12.2026). Sie
 * steht hier an einer Stelle und als reine Funktion, damit Tests sie ohne Oberfläche prüfen.
 *
 * Rolle im Gesamtbild: anbindung/NeuesSpielPlus.tsx fragt `neuesSpielPlusMoeglich` und legt mit
 * `naechsterDurchlauf` einen neuen Speicherplatz an (der alte bleibt in der Ladeliste);
 * oberwelt/kern.ts und oberwelt/dialogwirkungen.ts schicken geschenkte Karten durch
 * `geschenkImDurchlauf`; oberwelt/auftraege.ts rechnet mit `aufschlagImDurchlauf` den Aufschlag
 * R10. Seit 6.12.2026 wählt der Leser beim Start Figur, Rivale oder Rivalin und eine Kartenregel
 * (`Spielpluswahl`, regeln/kartenregel.ts); Ambrose bemerkt den neuen Durchlauf einmal
 * (Dialogvariable `durchlauf`, maple-falls-dachboden.ink).
 * Abhängigkeiten: regeln/spielstand.ts (leerer Stand), regeln/dialogvariablen.ts (Fundvariablen),
 * regeln/rivalform.ts (Wahl der Rivalin), regeln/quests.ts (Typ der Wirkung),
 * regeln/gegnerstaerke.ts (Aufschlag R10).
 */
import type { Kartensorte } from "../schnittstelle/karten";
import type { Abenteuerstand, Heldfigur, Kartenregel } from "../schnittstelle/spielstand";
import { variablenNachFund } from "./dialogvariablen";
import { POST_GAME_AUFSCHLAG } from "./gegnerstaerke";
import type { Questwirkung } from "./quests";
import { RIVALIN } from "./rivalform";
import { leererAbenteuerstand } from "./spielstand";

/** Dialogvariable am Ende des Abschieds (capital-arena-aussen.ink), gleich danach läuft der Abspann. */
export const ABSCHIED_GESEHEN = "abschiedGesehen";

/** Ab diesem Durchlauf gilt der Aufschlag R10 und der Kartenersatz unten. */
export const ZWEITER_DURCHLAUF = 2;

/**
 * Münzen statt einer geschenkten dauerhaften Karte, die der Held schon besitzt (zweiter
 * Durchlauf). Warum 25: etwa der Preis der billigsten dauerhaften Karten im Laden (Fingerzeig 15,
 * Röntgenblick 30, Gefahrenradar 35) und die Hälfte einer ersten Clubnadel (MUENZEN.ersteNadel
 * 50); spürbar, ohne die Wirtschaft des neuen Durchlaufs zu sprengen, der bei 0 Münzen beginnt.
 */
export const KARTENERSATZ_MUENZEN = 25;

/**
 * Dialogvariable mit der Zahl des Durchlaufs (Ink: `VAR durchlauf = 1`); Ambrose sagt im zweiten
 * Durchlauf bei der ersten Begegnung einen Satz dazu (maple-falls-dachboden.ink, ambrose_erwacht).
 */
export const DURCHLAUF_VARIABLE = "durchlauf";

/**
 * Höchster Aufschlag R10, ab dem dritten Durchlauf. Warum zwei Stufen und nicht mehr: Ein
 * Clubchef 8 bei E 1100 läge schon bei 2340 Elo (Stufe 8 von 10); mehr wäre für die Zielgruppe des
 * Buchs (bis etwa 2000 Elo) nicht mehr zu schlagen.
 */
export const HOECHSTER_AUFSCHLAG = 2 * POST_GAME_AUFSCHLAG;

/** Was der Leser beim „Neuen Spiel+“ wählt (anbindung/NeuesSpielPlus.tsx). */
export interface Spielpluswahl {
  readonly figur: Heldfigur;
  /** true: Rivalin Victoria, false: Rivale Victor. */
  readonly rivalin: boolean;
  readonly kartenregel: Kartenregel;
}

/** Der Durchlauf eines Stands, mindestens 1 (ältere oder kaputte Stände ohne Zahl zählen als 1). */
export function durchlaufDes(stand: Pick<Abenteuerstand, "handlung">): number {
  const zahl = stand.handlung.durchlauf;
  return Number.isInteger(zahl) && zahl >= 1 ? zahl : 1;
}

/** Ist dieser Stand schon im zweiten oder einem späteren Durchlauf? */
export function imZweitenDurchlauf(stand: Pick<Abenteuerstand, "handlung">): boolean {
  return durchlaufDes(stand) >= ZWEITER_DURCHLAUF;
}

/**
 * Aufschlag auf die Zielstärke jedes Gegners (R10): je Durchlauf nach dem ersten eine Stufe
 * (+300), höchstens zwei (HOECHSTER_AUFSCHLAG). Beispiel: Durchlauf 1 → 0, 2 → 300, 3 und
 * später → 600.
 */
export function aufschlagImDurchlauf(stand: Pick<Abenteuerstand, "handlung">): number {
  const stufen = durchlaufDes(stand) - 1;
  return Math.min(HOECHSTER_AUFSCHLAG, stufen * POST_GAME_AUFSCHLAG);
}

/**
 * Die Vorgabe der Wahl: Figur und Rivale wie im alten Stand, Karten mitnehmen.
 * Beispiel: Heldin mit Rivalin → { figur: "heldin-0", rivalin: true, kartenregel: "mitnehmen" }.
 */
export function vorgabeDerWahl(alt: Abenteuerstand): Spielpluswahl {
  return {
    figur: alt.held.figur,
    rivalin: alt.dialogvariablen[RIVALIN] === true,
    kartenregel: "mitnehmen",
  };
}

/**
 * Darf aus diesem Stand ein neuer Durchlauf beginnen? Erst nach dem Abschied von Ambrose und dem
 * Abspann (Dialogvariable `abschiedGesehen`), vorher wäre es ein Neustart mitten in der Geschichte.
 * Beispiel: { abschiedGesehen: true } → true; ein Stand in Akt 3 → false.
 */
export function neuesSpielPlusMoeglich(stand: Abenteuerstand | null): boolean {
  return stand?.dialogvariablen[ABSCHIED_GESEHEN] === true;
}

/**
 * Die Dialogvariablen, die in den neuen Durchlauf mitgehen: die neu getroffene Wahl der Rivalin
 * (Ink, Bilder und Texte lesen sie, sie gilt für den ganzen Durchlauf), die Zahl des Durchlaufs
 * und je behaltenem Fund `gefunden<Fund>`. Warum
 * die Fundvariablen: Dialoge fragen sie ab („not gefundenSchluessel: -> fund_schluessel“); ohne
 * sie böten sie einen Fund erneut an, den `mitFund` dann nicht mehr gibt, und Albescus Schuppen in
 * Riverton bliebe zu. Alles andere ist Handlung und beginnt neu.
 */
function mitgenommeneVariablen(
  alt: Abenteuerstand,
  rivalin: boolean,
): Abenteuerstand["dialogvariablen"] {
  const variablen: Record<string, number | string | boolean> = {
    [RIVALIN]: rivalin,
    [DURCHLAUF_VARIABLE]: durchlaufDes(alt) + 1,
  };
  for (const fund of alt.funde) Object.assign(variablen, variablenNachFund(fund.kennung));
  return variablen;
}

/**
 * Der neue Stand für den nächsten Durchlauf (Entscheidung je Feld in ENTSCHEIDUNGEN.md).
 *
 * Bleiben: Name, Fundstücke (mit ihren Fundvariablen), Karten (außer bei „neuSammeln“),
 * Wertungen (A, E und die Zahl der Partien; die App-Verknüpfung über appWertungZuletzt) und die
 * schon gespielten Vorratsstellungen. Neu: Beginn (neuer Speicherplatz), Handlung mit
 * `durchlauf` + 1, Position, Quests, Clubs, Figuren, Münzen, Gegenstände, Orte, Fragmente,
 * Protokoll, Runden, Tagebuchseiten, Spielzeit, Spieluhr und alles Laufende.
 * Warum keine Münzen: Mit dem Vermögen nach dem Finale wären alle Läden des neuen Durchlaufs
 * sofort leer gekauft; die Wirtschaft (docs/spiel/08) rechnet ab 0.
 * Warum keine Gegenstände: Fahrrad, Fahrkarte, Taschenlampe und Monatskarte öffnen Wege der
 * Geschichte; behalten, übersprängen sie Akt 1 bis 3.
 * Gewählt (Spielpluswahl, ohne Angabe wie bisher): Figur, Rivale oder Rivalin, Kartenregel. Bei
 * „neuSammeln“ beginnt der Kartenbesitz leer wie im ersten Durchlauf; die übrigen Regeln
 * begrenzen nur das Deck (regeln/kartenregel.ts).
 * Beispiel: Kim, Durchlauf 1, 30 Funde, 12 Karten, 740 Münzen → Durchlauf 2 vor dem Haus in Maple
 * Falls, 30 Funde, 12 Karten, 0 Münzen.
 */
export function naechsterDurchlauf(
  alt: Abenteuerstand,
  jetzt: Date,
  wahl: Spielpluswahl = vorgabeDerWahl(alt),
): Abenteuerstand {
  const leer = leererAbenteuerstand(jetzt, alt.held.name, alt.wertung, true, wahl.figur);
  return {
    ...leer,
    eingangswertung: alt.eingangswertung,
    eingangPartien: alt.eingangPartien,
    wertung: alt.wertung,
    appWertungZuletzt: alt.appWertungZuletzt,
    wertungPartien: alt.wertungPartien,
    // Aufholmodus (R2b) gehört zur Wertung und läuft weiter.
    ...(alt.letzteWertungspartie ? { letzteWertungspartie: alt.letzteWertungspartie } : {}),
    aufholserie: alt.aufholserie ?? 0,
    aufholPartien: alt.aufholPartien ?? 0,
    held: { name: alt.held.name, figur: wahl.figur },
    handlung: {
      ...leer.handlung,
      durchlauf: durchlaufDes(alt) + 1,
      kartenregel: wahl.kartenregel,
    },
    karten: wahl.kartenregel === "neuSammeln" ? [] : alt.karten,
    funde: alt.funde,
    ...(alt.vorratGenutzt ? { vorratGenutzt: alt.vorratGenutzt } : {}),
    dialogvariablen: mitgenommeneVariablen(alt, wahl.rivalin),
  };
}

/**
 * Eine geschenkte Karte im zweiten Durchlauf: Besitzt der Held die dauerhafte Karte schon, gibt es
 * stattdessen KARTENERSATZ_MUENZEN. Warum: Eine dauerhafte Karte wirkt einmal im Deck; ein zweites
 * Stück im Besitz änderte nichts und sähe im Album wie ein Fehler aus. Verbrauchskarten bleiben
 * Karten (sie werden gespielt und verbraucht, wie im ersten Durchlauf). Im ersten Durchlauf und für
 * alle anderen Wirkungen bleibt alles, wie es ist; Käufe im Laden sperrt ohnehin `kaufhindernis`.
 * Beispiel: Durchlauf 2, Fingerzeig im Besitz, Quest schenkt Fingerzeig → { art: "muenzen", 25 }.
 */
export function geschenkImDurchlauf(
  stand: Abenteuerstand,
  wirkung: Questwirkung,
  sorten: readonly Pick<Kartensorte, "kennung" | "art">[],
): Questwirkung {
  if (wirkung.art !== "karte" || !imZweitenDurchlauf(stand)) return wirkung;
  const dauerhaft = sorten.find((s) => s.kennung === wirkung.karte)?.art === "dauerhaft";
  const besessen = stand.karten.some((k) => k.kennung === wirkung.karte && k.anzahl > 0);
  return dauerhaft && besessen ? { art: "muenzen", anzahl: KARTENERSATZ_MUENZEN } : wirkung;
}

/** Alle Wirkungen einer Quest durch `geschenkImDurchlauf` (gleicher Stand für alle). */
export function geschenkeImDurchlauf(
  stand: Abenteuerstand,
  wirkungen: readonly Questwirkung[],
  sorten: readonly Pick<Kartensorte, "kennung" | "art">[],
): readonly Questwirkung[] {
  return wirkungen.map((w) => geschenkImDurchlauf(stand, w, sorten));
}
