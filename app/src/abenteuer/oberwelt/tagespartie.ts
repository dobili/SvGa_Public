/**
 * Partieauftrag gegen den Gegner des Tages (Auftrag G, 5.12.2026; Regeln in regeln/tagesgegner.ts).
 *
 * Rolle im Gesamtbild: Die Ink-Funktion `beginneTagespartie()` (dialoge/de/gegner-des-tages.ink)
 * ruft über oberwelt/dialogwirkungen.ts diese Funktion; die Oberwelt startet den Auftrag nach dem
 * Dialog wie jede andere Partie (Deckwahl mit Karten und Bedenkzeit). Es gibt keine Begegnung in
 * begegnungen.json: Die Kennung „tagesgegner.<gegner>“ sagt regeln/rueckweg.ts, dass Ausgang und
 * Preis nach regeln/tagesgegner.ts gehen.
 * Abhängigkeiten: regeln/tagesgegner.ts, anbindung/partiestart.ts, daten/laden.ts.
 */
import { ausgleichsfarbe } from "../regeln/farbausgleich";
import type { Spieldaten } from "../daten/laden";
import {
  TAGESVARIABLEN,
  begegnungDesTages,
  gegnerDesTages,
  staerkeDesTages,
  tagDesGeraets,
} from "../regeln/tagesgegner";
import type { Gegnerprofil } from "../schnittstelle/gegnerprofil";
import type { Partieauftrag } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/** Basis der Wiederholungsmarke hinter „#“ (wie oberwelt/auftraege.ts). */
const MARKENBASIS = 36;

/**
 * Der Tag der Herausforderung: der Tag, an dem der Leser den Gegner angesprochen hat (Variable
 * `tagesgegnerHeute`), sonst heute. Warum: Wer um 23:59 Uhr annimmt, spielt gegen denselben Gegner.
 */
function tagDerHerausforderung(stand: Abenteuerstand, jetzt: Date): string {
  const gemerkt = stand.dialogvariablen[TAGESVARIABLEN.heute];
  return typeof gemerkt === "string" && gemerkt !== "" ? gemerkt : tagDesGeraets(jetzt);
}

/**
 * Die Partie gegen den Gegner des Tages: ganze Partie aus der Grundstellung, Farbe gelost (die
 * Karte Farbwahl darf sie bestimmen), Karten erlaubt, Bedenkzeit nach Wahl, zählt für App und
 * Abenteuerwertung. Stärke nach regeln/tagesgegner.ts (Geschichte + 300, höchstens A + 200), ohne
 * Zustand. Null, wenn der Gegner in den Spieldaten fehlt.
 * Beispiel: am Tag von Coach Delgado → Begegnung „tagesgegner.mapleFalls.coachDelgado“.
 */
export function auftragDesTages(
  daten: Pick<Spieldaten, "gegner">,
  stand: Abenteuerstand,
  jetzt: Date,
  zufall: () => number = Math.random,
): Partieauftrag | null {
  const gegner = gegnerDesTages(tagDerHerausforderung(stand, jetzt));
  const eintrag = daten.gegner.find((g) => g.kennung === gegner);
  if (!eintrag) return null;
  // Die Formen stimmen, das Schema hat sie geprüft (wie profilAus in oberwelt/auftraege.ts).
  const profil = eintrag as unknown as Gegnerprofil;
  const begegnung = begegnungDesTages(gegner);
  return {
    kennung: `${begegnung}#${jetzt.getTime().toString(MARKENBASIS)}`,
    begegnung,
    profil,
    zustand: { haeufigkeitsfaktor: 1, grund: null, analysiert: false, ueberheblich: 1 },
    staerke: staerkeDesTages(profil, { aktuell: stand.wertung, eingang: stand.eingangswertung }),
    farbe: ausgleichsfarbe(stand.farbbilanz ?? 0, zufall), // regeln/farbausgleich.ts
    format: { art: "partie" },
    startstellung: { art: "grundstellung" },
    deck: { karten: [] },
    kartenErlaubt: true,
    zaehltFuerApp: true,
    uhr: null,
    zeitwahl: true,
    farbeFrei: true,
  };
}
