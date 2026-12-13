/**
 * Pläne der Variantenprobe (variantenprobe.spec.ts): je Variante des Varianten-Tischs in Crossroads
 * die Antwort im Dialog, der Name bei Fairy-Stockfish und welche Züge eine Extraregel auslösen.
 *
 * Warum: Die Probe soll gezielt die Züge spielen, bei denen die Variante anders ist als Schach
 * (Befund des Autors 13.12.2026: „Drache“ gewählt, kein Drache erschienen), und genau dort
 * fotografieren. Der Name bei Fairy-Stockfish ist derselbe wie in der App
 * (spiel/varianten/standardvarianten.ts, maerchenfiguren.ts).
 * Abhängigkeiten: keine (reine Daten); die Spielschleife steht in variantenspiel.ts.
 */

/** Karte des Varianten-Tischs (Raststätte von Darlene, Akt 4). */
export const TISCH_KARTE = "crossroads.raststaette";

/** Alle Varianten gelernt, Ambrose noch da, keine Partie offen (crossroads-raststaette.ink). */
export const TISCH_VARIABLEN: Readonly<Record<string, unknown>> = {
  varianteBlindschachGelernt: true,
  varianteSchach960Gelernt: true,
  varianteDreischachGelernt: true,
  varianteAtomschachGelernt: true,
  varianteKoenigDerHuegelGelernt: true,
  varianteKoenigsrennenGelernt: true,
  varianteRaeuberschachGelernt: true,
  varianteNebelschachGelernt: true,
  varianteEntenschachGelernt: true,
  varianteFalkeUndBisonGelernt: true,
  varianteDracheGelernt: true,
  varianteTandemGelernt: true,
  abschiedGesehen: false,
  raststaetteBetreten: true,
  tischPartie: "",
};

/**
 * Welche Extraregel ein Zug auslöst: einsetzen (Märchenfigur aus der Tasche, „g1f3d“), schlagen
 * (Atomschach: Explosion; Räuberschach: Schlagzwang), schach (Drei-Schach zählt), koenig (König
 * zur Mitte oder nach vorn), rochade (Schach960), keine (nur Bedienung prüfen: Blind, Nebel, Ente).
 */
export type Extraregel = "einsetzen" | "schlagen" | "schach" | "koenig" | "rochade" | "keine";

/** Ort einer Variante abseits des Tischs: Karte, Auslöser oder Figur, Dialogvariablen. */
export interface Variantenort {
  readonly karte: string;
  readonly ding: string;
  readonly variablen: Readonly<Record<string, unknown>>;
}

/** Wie die Probe eine Variante spielt. */
export interface Variantenplan {
  readonly kennung: string;
  /** Antwort am Tisch (crossroads-raststaette.ink, varianten_tisch); null: Dialog startet selbst. */
  readonly angebot: RegExp | null;
  /** Ort abseits des Tischs (Funkschach am Diner); ohne Angabe der Varianten-Tisch. */
  readonly ort?: Variantenort;
  /** Name bei Fairy-Stockfish, null: eigene Brettkomponente (Nebel, Ente, Tandem). */
  readonly uci: string | null;
  /** Schach960: Fairy-Stockfish rechnet die Rochade als König schlägt Turm. */
  readonly chess960?: boolean;
  readonly regel: Extraregel;
  /** So viele Extrazüge fotografiert die Probe, danach spielt sie zum Ende oder gibt auf. */
  readonly extrazuege: number;
}

/** Die zwölf Varianten des Tischs und Funkschach (gehoer), das es nur am Weg nach Summit City gibt. */
export const VARIANTENPLAENE: readonly Variantenplan[] = [
  {
    kennung: "drache",
    angebot: /Drachen gegen Ambrose/,
    uci: "drache",
    regel: "einsetzen",
    extrazuege: 2,
  },
  {
    kennung: "falkeUndBison",
    angebot: /Falke und Bison gegen/,
    uci: "seirawan",
    regel: "einsetzen",
    extrazuege: 4,
  },
  {
    kennung: "atomschach",
    angebot: /Atomschach gegen/,
    uci: "atomic",
    regel: "schlagen",
    extrazuege: 3,
  },
  {
    kennung: "dreischach",
    angebot: /Drei-Schach gegen/,
    uci: "3check",
    regel: "schach",
    extrazuege: 3,
  },
  {
    kennung: "koenigDerHuegel",
    angebot: /König der Hügel gegen/,
    uci: "kingofthehill",
    regel: "koenig",
    extrazuege: 3,
  },
  {
    kennung: "koenigsrennen",
    angebot: /Königsrennen gegen/,
    uci: "racingkings",
    regel: "koenig",
    extrazuege: 8,
  },
  {
    kennung: "raeuberschach",
    angebot: /Räuberschach gegen/,
    uci: "antichess",
    regel: "schlagen",
    extrazuege: 3,
  },
  {
    kennung: "schach960",
    angebot: /Schach960 gegen/,
    uci: "chess",
    chess960: true,
    regel: "rochade",
    extrazuege: 1,
  },
  { kennung: "blind", angebot: /Blindschach gegen/, uci: "chess", regel: "keine", extrazuege: 2 },
  { kennung: "nebel", angebot: /Nebelschach gegen/, uci: null, regel: "keine", extrazuege: 2 },
  { kennung: "ente", angebot: /Entenschach gegen/, uci: null, regel: "keine", extrazuege: 2 },
  {
    kennung: "tandem",
    angebot: /Tandem mit Ambrose/,
    uci: null,
    regel: "einsetzen",
    extrazuege: 2,
  },
  {
    kennung: "gehoer",
    angebot: null,
    // Ereignis am Diner (weg-desert-summit.ink, ereignis_funkschach): Mama Bear sagt ihre Züge an.
    ort: {
      karte: "wegDesertSummit.diner",
      ding: "ereignisFunkschach",
      variablen: {
        funkschachFertig: false,
        funkschachBegonnen: false,
        ausgangWegDesertSummitFunkschach: "",
      },
    },
    uci: "chess",
    regel: "keine",
    extrazuege: 2,
  },
];
