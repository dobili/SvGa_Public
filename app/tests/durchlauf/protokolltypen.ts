/**
 * Datentypen und reine Hilfen des Spielprotokolls (Auftrag Spieltest P1, 7.12.2026).
 *
 * Warum: Der Spieler-Durchlauf schreibt mit DURCHLAUF_PROTOKOLL=ORDNER je Ereignis eine Zeile in
 * `ereignisse.jsonl` (ein JSON-Objekt je Zeile). Das Werkzeug `szenenkarten` liest sie wieder.
 * Beide teilen diese Typen; hier steht nichts, was einen Browser braucht, damit Vitest alles prüft.
 * Abhängigkeiten: keine.
 * Beispiel: { art: "zeile", nr: 12, sprecher: "Mae", text: "Hallo!", karte: "mapleFalls.diner" … }.
 */

/** Eine Figur im Kameraausschnitt (aus `data-protokoll-figuren`, oberwelt/protokollhaken.ts). */
export interface Protokollfigur {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  /** oben, unten, links, rechts oder leer. */
  readonly blick: string;
}

/** Zustand der Welt zu einem Zeitpunkt. */
export interface Weltzustand {
  readonly akt: number;
  /** Kennung der Karte, etwa „mapleFalls.diner“. */
  readonly karte: string;
  /** Kartenfassung (data-fassung der Welt, „grund“ ohne Zustand). */
  readonly fassung: string;
  /** Spielstunde 0 bis 23 und Tagesphase (morgen, tag, abend, nacht). */
  readonly stunde: number;
  readonly licht: string;
  /** Angenommene, nicht erledigte Quests als „kennung:schritt“. */
  readonly quests: readonly string[];
  readonly figuren: readonly Protokollfigur[];
}

/** Eine gelesene Dialogzeile mit Foto. */
export interface Zeilenereignis extends Weltzustand {
  readonly art: "zeile";
  /** Laufende Nummer im Protokoll (ab 1). */
  readonly nr: number;
  readonly sprecher: string;
  readonly text: string;
  /** Angebotene Antworten (leer: nur „Weiter“). */
  readonly wahlen: readonly string[];
  /** Zeitpunkt der Zeile (ms seit 1970): Pausen trennen Gespräche (szenenkarten.mjs). */
  readonly zeit: number;
  /** Dateiname des Fotos im Ordner `fotos/`. */
  readonly foto: string;
  /** Held-Kachel „x,y“. */
  readonly held: string;
  /** Der Text stand beim Foto noch nicht (Kameraschwenk länger als die Frist, protokoll.ts). */
  readonly textVerdeckt?: boolean;
}

/** Gewählte Antwort auf die Zeile `zeile`. */
export interface Antwortereignis {
  readonly art: "antwort";
  readonly zeile: number;
  readonly antwort: string;
}

/** Eine beendete (oder abgebrochene) Partie. */
export interface Partieereignis {
  readonly art: "partie";
  readonly nr: number;
  readonly kennung: string;
  readonly karte: string;
  readonly akt: number;
  readonly startFen: string;
  /** Züge in der Schreibweise des Speichers der App (UCI). */
  readonly zuege: readonly string[];
  readonly eigeneFarbe: string;
  /** Ausgang aus Sicht des Spielers: sieg, remis, niederlage, offen. */
  readonly ausgang: string;
  readonly ende: string | null;
  readonly halbzuege: number;
  readonly ms: number;
}

/** Ein Kartenwechsel mit der Zeit, die er brauchte (vom letzten Bild der alten Karte). */
export interface Kartenereignis {
  readonly art: "karte";
  readonly nr: number;
  readonly von: string;
  readonly nach: string;
  readonly akt: number;
  readonly dauerMs: number;
}

/**
 * Der Spieler spricht ein Ding an (Aktionsknopf). `mal` zählt, wie oft er dieses Ding auf dieser
 * Karte im Lauf schon angesprochen hat (der Planer fasst ein Ding bis zu zweimal an, planer.ts
 * VERSUCHE_UMSEHEN; ohne diese Zeile lagen beide Gespräche in einer Karte, Spieltest P6).
 */
export interface Ansprechereignis {
  readonly art: "ansprechen";
  readonly karte: string;
  readonly ding: string;
  /** Warum der Planer hinging (Hinweis, Umsehen, Quest). */
  readonly grund: string;
  readonly mal: number;
  readonly zeit: number;
}

/**
 * Ein Tipp in einem Fenster außerhalb des Dialogs: Warten, Schlafen, Laden, Kaufen, Meldungen.
 * Warum: Sonst wirkten springende Uhren und wechselnde Münzen in den Karten wie Spielfehler (P6).
 */
export interface Handlungsereignis {
  readonly art: "handlung";
  /** data-testid des Fensters, etwa „abenteuer-laden“. */
  readonly fenster: string;
  /** Text des Fensters (gekürzt) und Aufschrift des getippten Knopfs. */
  readonly text: string;
  readonly knopf: string;
  readonly karte: string;
  /** Spielstunde und Münzen im Moment des Tipps (die nächste Zeile zeigt den Stand danach). */
  readonly stunde: number;
  readonly muenzen: number;
  readonly zeit: number;
}

export type Ereignis =
  | Zeilenereignis
  | Antwortereignis
  | Partieereignis
  | Kartenereignis
  | Ansprechereignis
  | Handlungsereignis;

/** Alle Arten, die das Protokoll schreibt. */
export const EREIGNISARTEN: readonly string[] = [
  "zeile",
  "antwort",
  "partie",
  "karte",
  "ansprechen",
  "handlung",
];

/** Liest eine Zeile von `ereignisse.jsonl`; leere und kaputte Zeilen ergeben null. */
export function liesEreignis(zeile: string): Ereignis | null {
  if (!zeile.trim()) return null;
  try {
    const wert = JSON.parse(zeile) as { art?: string };
    return EREIGNISARTEN.includes(wert.art ?? "") ? (wert as Ereignis) : null;
  } catch {
    return null;
  }
}
