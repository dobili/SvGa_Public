/**
 * Hilfskarten (Joker) des Abenteuers: Sammelobjekt, Deck und Wirkung in der Partie.
 *
 * Rolle im Gesamtbild: Ambrose vergibt Karten als Lernbelohnung (Konzept, Abschnitt Hilfskarten).
 * Vor einer Partie wählt der Leser bis zu fünf Karten ins Deck; in der Partie spielt die
 * Kartenleiste (Erweiterungspunkt der Partieansicht, Entscheidung A4) sie aus. Jede gespielte
 * Karte wird im Partieergebnis vermerkt und bestimmt die Clubnadel (Gold ohne Karten).
 * Grundsatz: Karten ändern Informationen, Züge oder die Startstellung, nie die Zugregeln.
 * Hier nur Typen; die Kartendaten liegen als JSON im Zusatzpaket (Schritt 4), die Wirkung ist Code
 * in der Kartenleiste.
 * Abhängigkeiten: keine.
 * Buchbezug: „Gefahrenradar“ zeigt, was der Gegner mit Gewinn schlagen könnte (Kapitel 1, Angreifer
 * und Verteidiger zählen; bis 25.11.2026 die Warnsignale aus Kapitel 4), „Fingerzeig“
 * nutzt die Kandidatenfrage aus Kapitel 12 („Welche Figur sollte ziehen?“).
 */

/** Stufe einer Karte; bestimmt Seltenheit und die Clubnadel: leicht ×2 → Silber, mittel oder stark → Bronze. */
export type Kartenstufe = "leicht" | "mittel" | "stark";

/**
 * Dauerhafte Karten bleiben im Besitz und sind einmal je Partie spielbar; Verbrauchskarten
 * verschwinden nach dem Spielen (Dokument 02, Vorschlag 3.4).
 */
export type Kartenart = "dauerhaft" | "verbrauch";

/** Wirkung einer Karte; die Kartenleiste kennt für jede Art genau einen Ablauf. */
export type Kartenwirkung =
  /** Markiert die Figur, die ziehen sollte (bester Zug der Engine, nur das Startfeld). */
  | { readonly art: "fingerzeig" }
  /** Zeigt die eigenen bedrohten Figuren (Warnsignale W1–W7, ohne Lösung). */
  | { readonly art: "gefahrenradar" }
  /** Einen eigenen Zug zurücknehmen (nimmZurueck der Partie). */
  | { readonly art: "zweiteChance" }
  /** Zeigt die drei besten Kandidatenzüge als Pfeile (Engine mit drei Varianten). */
  | { readonly art: "fluestern"; readonly kandidaten: number }
  /** Ambrose zieht für den Leser den Engine-Zug (in Akt 3 gesperrt, im Finale freiwillig). */
  | { readonly art: "mentorzug" }
  /**
   * Schutzengel (K4): Für die nächsten `zuege` eigenen Züge hält Ambrose einen groben Fehler einmal
   * auf (regeln/schutzengel.ts); der Held zieht neu.
   */
  | { readonly art: "schutzengel"; readonly zuege: number }
  /**
   * Vorgabe vor Partiebeginn: der Gegner startet ohne die Figur auf diesem Feld. Das Feld gilt aus
   * Sicht eines weißen Gegners („f2“, „g1“); spielt der Gegner Schwarz, wird die Reihe gespiegelt
   * (Regelwerk R26: f2 → f7, g1 → g8).
   */
  | { readonly art: "vorgabe"; readonly feld: string }
  /**
   * Bedenkzeit verschieben (Schritt 13, docs/spiel/10, S2): „leser“ bekommt Sekunden dazu
   * („Kühler Kopf“), „gegner“ verliert sie („Grübelfalle“, ein Spruch). Nur in Partien mit Uhr.
   */
  | { readonly art: "zeit"; readonly wer: "leser" | "gegner"; readonly sekunden: number }
  /**
   * Gefühlte Zeitnot (S3, „Großes Maul“): der Gegner spielt so viele eigene Züge, als hätte er
   * kaum noch Zeit. Die echte Uhr bleibt unberührt; wirkt auch ohne Uhr.
   */
  | { readonly art: "zeitnot"; readonly zuege: number }
  /**
   * Ein Werkzeug des Buches auf die Stellung (docs/spiel/11, K2, K6), etwa „k5-bauern“. Mit
   * `auswahl` wählt der Spieler je Einsatz eines der Werkzeuge (Wunsch des Autors, 7.12.2026:
   * Bauernkompass mit „Schwache Felder“, Endspielfibel aus Turmregel, Opposition und
   * Schlüsselfeldern); `werkzeug` ist dann das erste der Auswahl.
   */
  | {
      readonly art: "werkzeug";
      readonly werkzeug: string;
      readonly auswahl?: readonly string[];
    }
  /**
   * Was droht? (K1), Waage (K3), Remisangebot (K5), Schmeichelei vor der Partie (S7), Farbwahl
   * (Idee des Autors, 8.11.2026: die eigene Farbe wählen, wo die Geschichte keine festlegt).
   */
  | { readonly art: "drohung" | "waage" | "remis" | "schmeichelei" | "farbwahl" }
  /** Wiedereinstieg am Kipppunkt ohne Abzug bei der Clubnadel (Post-Game, Entscheidung B2). */
  | { readonly art: "sanduhr" }
  /**
   * Refresh (Wunsch des Autors, 6.12.2026, Regelwerk R24a): Alle in dieser Partie schon gespielten
   * Karten des Decks sind noch einmal spielbar; einmal je Partie (regeln/karten.ts, erneuerbare).
   */
  | { readonly art: "erneuerung" };

/**
 * Wie lange eine Karte nach dem Ausspielen wirkt (Wünsche des Autors, 7.12.2026). Ohne Angabe wirkt
 * sie einmal, in der Stellung, in der sie gespielt wurde (regeln/kartendauer.ts).
 * - `zuege`: Die Anzeige gilt für so viele eigene Züge; mit `schalter` lässt sie sich solange per
 *   Tipp aus- und einblenden (Röntgenblick, Sieben Warnsignale, Fingerzeig, Gefahrenradar).
 * - `partie`: aktiv bis zum Ende der Partie (Abzählen: zählt für die Figur, die der Spieler antippt);
 *   mit `schalter` ebenso per Tipp aus- und einzuschalten (Wunsch des Autors, 7.12.2026).
 * - `einsaetze`: liegt aktiv, der Spieler löst die Wirkung so oft aus, wie es Einsätze gibt; das
 *   Ausspielen ist der erste. Mit `jeWerkzeug` gelten die Einsätze je Werkzeug der Auswahl.
 */
export type Kartendauer =
  | { readonly art: "zuege"; readonly zuege: number; readonly schalter?: boolean }
  | { readonly art: "partie"; readonly schalter?: boolean }
  | { readonly art: "einsaetze"; readonly einsaetze: number; readonly jeWerkzeug?: boolean };

/** Ein Einsatz einer aktiven Karte: im Halbzug, bei Auswahl mit dem gewählten Werkzeug. */
export interface Karteneinsatz {
  readonly halbzug: number;
  readonly werkzeug?: string;
}

/** Eine Kartensorte, wie sie in den Spieldaten steht (inhalte/karten.json). */
export interface Kartensorte {
  /** Kennung, zum Beispiel „fingerzeig“, „springervorgabe“. */
  readonly kennung: string;
  /** Textschlüssel für Name und Ambroses Spruch auf der Karte. */
  readonly name: string;
  readonly spruch: string;
  /** Bild im Zusatzpaket, relativ zum Paketordner. */
  readonly bild: string;
  readonly stufe: Kartenstufe;
  readonly art: Kartenart;
  readonly wirkung: Kartenwirkung;
  /**
   * Vor Partiebeginn (Vorgaben), während der Partie, oder nachher (Sanduhr beim Angebot
   * des Wiedereinstiegs, Regelwerk R25).
   */
  readonly zeitpunkt: "vorher" | "waehrend" | "nachher";
  /**
   * Die Karte ist ein Spruch (Sticheleien statt Geistertrick, docs/spiel/10, S1): nur gegen
   * Straßengegner spielbar, nie im Clubkampf oder Turnier, und manche Gegner sind immun.
   */
  readonly spruch_art?: boolean;
  /** Wirkdauer nach dem Ausspielen (Kartendauer); fehlt: einmal, in dieser Stellung. */
  readonly dauer?: Kartendauer;
}

/** Besitz einer Kartensorte im Spielstand: dauerhafte Karten zählen 1, Verbrauchskarten die Anzahl. */
export interface Kartenbesitz {
  readonly kennung: string;
  readonly anzahl: number;
  /** Wann die erste Karte dieser Sorte kam (ISO), für das Album. */
  readonly erhalten: string;
}

/**
 * Die Karten, die der Leser in eine Partie mitnimmt: höchstens DECKGROESSE, eine Verbrauchskarte
 * für die Partie bis zu HOECHSTKOPIEN-mal, alle anderen Sorten einmal (Regelwerk R24).
 */
export interface Deck {
  readonly karten: readonly string[];
}

/**
 * Höchstens so viele Karten je Partie (Wunsch des Autors, 6.12.2026: „insgesamt 5“; vorher 3,
 * mit der Kartentasche 4).
 */
export const DECKGROESSE = 5;

/** Dieselbe Verbrauchskarte höchstens so oft im Deck (Wunsch des Autors, 6.12.2026). */
export const HOECHSTKOPIEN = 3;

/** Eine in der Partie gespielte Karte; steht im Partieergebnis und bestimmt die Clubnadel. */
export interface Kartenspiel {
  readonly kennung: string;
  readonly stufe: Kartenstufe;
  /** Halbzug der Partie, bei dem die Karte gespielt wurde; 0 für Karten vor Partiebeginn. */
  readonly halbzug: number;
  /**
   * Freie Karte der Begegnung (R29: Mentor-Zug im Halbfinale): nicht aus dem Besitz, nicht
   * verbraucht, zählt nicht für Nadel und Wertung.
   */
  readonly frei?: boolean;
  /** Nur Schutzengel (K4): Ambrose hat schon einen Zug aufgehalten; die Karte wacht nicht mehr. */
  readonly ausgeloest?: boolean;
  /**
   * Durch den Refresh erneuerte Kopie (R24a): kommt nicht noch einmal aus dem Besitz, zählt aber
   * für Nadel und Wertung wie jede gespielte Karte.
   */
  readonly erneuert?: boolean;
  /** Karte mit Dauer in Zügen: eigene Züge der Partie beim Ausspielen (zum Abzählen der Dauer). */
  readonly eigeneZuege?: number;
  /** Karte mit Einsätzen: jeder Einsatz, das Ausspielen als erster. */
  readonly einsaetze?: readonly Karteneinsatz[];
  /** Karte mit Schalter: Die Anzeige ist gerade ausgeblendet. */
  readonly aus?: boolean;
}

/**
 * Zusammengelegte Karten (Wünsche des Autors, 7.12.2026): alte Kennung → neue. „Schwache Felder“
 * steckt jetzt im Bauernkompass; Turmregel, Opposition und Schlüsselfelder sind die Endspielfibel.
 * Der Speicher schreibt gespeicherte Stände beim Laden um (speicher/kartenzusammenlegung.ts).
 */
export const KARTEN_ZUSAMMENGELEGT: Readonly<Record<string, string>> = {
  schwacheFelder: "bauernkompass",
  turmregel: "endspielfibel",
  opposition: "endspielfibel",
  schluesselfelder: "endspielfibel",
};
