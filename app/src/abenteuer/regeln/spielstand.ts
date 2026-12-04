/**
 * Spielstand des Abenteuers lesen und leer anlegen: das Feld `abenteuer` der Nutzerdaten
 * (Format 11, Entscheidung A3).
 *
 * Rolle im Gesamtbild: speicher/format.ts ruft `abenteuerstandAus` beim Lesen der Nutzerdaten
 * auf (seit 4.12.2026 in speicher/abenteuerstandLesen.ts, hier weitergereicht, damit die
 * Buch-Fassung beim Start keinen Spielcode lädt; Startposition und Startwertung stehen seitdem in
 * schnittstelle/spielstand.ts); alles Unlesbare wird null (kein Spielstand), damit ein kaputtes Spielfeld nie die übrigen
 * Daten des Lesers blockiert. Der Stand hat seine eigene Version (ABENTEUER_VERSION); steigt sie,
 * kommt hier die Umwandlung dazu, ohne dass die App ihr Format erhöht.
 * Im Prototyp (Schritt 5) werden die Felder nur grob geprüft (Typ und Version); die genaue
 * Prüfung je Feld kommt mit den Spielsystemen (Schritt 8).
 * Abhängigkeiten: schnittstelle/spielstand.ts (Typ).
 */
import {
  ABENTEUER_VERSION,
  A_START,
  ERSATZFIGUR,
  STARTPOSITION,
  type Abenteuerstand,
  type Heldfigur,
} from "../schnittstelle/spielstand";

export { A_START, STARTPOSITION } from "../schnittstelle/spielstand";
export { abenteuerstandAus } from "../../speicher/abenteuerstandLesen";

/**
 * Ein neuer Spielstand beim ersten Start des Abenteuers.
 *
 * Eingaben: Zeitpunkt (für Tests fest), Name des Helden, Eingangswertung (Wertung der App oder
 * null, dann 0 bis zur ersten Partie), ob sie schon fest ist (10 gewertete Partien in der App)
 * und die gewählte Figur (Held oder Heldin, ohne Wahl der Held).
 * Beispiel: leererAbenteuerstand(jetzt, "Kim", 850, true) → Akt 1, Szene „akt1.start“, keine
 * Clubs, keine Karten, Position vor dem Haus.
 */
export function leererAbenteuerstand(
  jetzt: Date,
  heldname: string,
  wertung: number | null,
  wertungFest: boolean,
  figur: Heldfigur = ERSATZFIGUR,
): Abenteuerstand {
  return {
    version: ABENTEUER_VERSION,
    begonnen: jetzt.toISOString(),
    eingangswertung: wertung ?? A_START,
    eingangPartien: wertungFest ? EINGANG_PARTIEN : 0,
    wertung: wertung ?? A_START,
    appWertungZuletzt: wertung,
    wertungPartien: 0,
    laufendeWertung: null,
    held: { name: heldname, figur },
    handlung: { akt: 1, szene: "akt1.start", liga: null, durchlauf: 1 },
    position: STARTPOSITION,
    clubs: [],
    quests: [],
    figuren: [],
    karten: [],
    muenzen: 0,
    gegenstaende: [],
    funde: [],
    besuchteOrte: [],
    fragmente: { gefunden: [] },
    protokoll: [],
    laufendePartie: null,
    partiekarten: null,
    laufendeAufgaben: null,
    aufgabenergebnis: null,
    runden: [],
    dialogvariablen: {},
    spielzeitSekunden: 0,
    spielzeitJeOrt: {},
  };
}

/** Nach so vielen gewerteten Partien ist die Eingangswertung fest (Architektur, Abschnitt 4). */
export const EINGANG_PARTIEN = 10;
