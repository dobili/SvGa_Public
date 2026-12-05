/**
 * Partien aus den Antworten von Lichess und Chess.com lesen (Funktion E, freigegeben vom Autor am
 * 5.12.2026: „eigene Partien per Benutzername holen“, nur auf Knopfdruck).
 *
 * Rolle im Gesamtbild: app/partienabruf.ts holt die Antworten aus dem Netz; diese Datei macht
 * daraus die Liste, die der Leser sieht (Gegner, Ergebnis, Datum, Bedenkzeit, Farbe). Jede Partie
 * läuft dabei schon einmal durch den PGN-Import (spiel/pgnimport.ts): In der Liste steht nur, was
 * sich auch übernehmen lässt. Varianten wie Chess960 werden übersprungen und gezählt, ebenso
 * unfertige oder unlesbare Partien. Die eigene Farbe ergibt sich aus dem Benutzernamen in den
 * Kopfzeilen White und Black. Reine Funktionen, ohne Netz.
 * Abhängigkeiten: spiel/pgnimport.ts, spiel/partie.ts, chessops (Farben).
 */
import type { Color } from "chessops/types";
import type { Partie } from "./partie";
import { partieAusPgn } from "./pgnimport";

/** Die beiden Plattformen, von denen die App Partien holen kann. */
export type Plattform = "lichess" | "chesscom";

/** Höchstens so viele Partien zeigt die Liste (Wunsch des Autors: „die letzten Partien“). */
export const HOECHSTZAHL = 20;

/** Ergebnis aus Sicht des Lesers. */
export type Abrufergebnisart = "sieg" | "remis" | "niederlage";

/** Bedenkzeit einer Partie: Grundzeit und Zuschlag in Sekunden, oder Fernschach (Tage je Zug). */
export type Bedenkzeit =
  | { readonly art: "uhr"; readonly grundSekunden: number; readonly zuschlagSekunden: number }
  | { readonly art: "fern" };

/** Eine Zeile der Liste: die fertig eingelesene Partie und was der Leser vorher sehen soll. */
export interface Abrufpartie {
  /** Stabile Kennung aus der Plattform („i-lichess-L07dBpjM“): zweimal holen legt nicht doppelt ab. */
  readonly id: string;
  readonly partie: Partie;
  readonly gegner: string;
  readonly eigeneFarbe: Color;
  readonly ergebnis: Abrufergebnisart;
  readonly bedenkzeit: Bedenkzeit | null;
}

/** Was nicht in die Liste kam: Varianten (Chess960 …) und sonstige (unfertig, unlesbar, fremd). */
export interface Uebersprungen {
  readonly varianten: number;
  readonly sonstige: number;
}

/** Die gelesene Liste, neueste Partie zuerst. */
export interface Abrufliste {
  readonly partien: readonly Abrufpartie[];
  readonly uebersprungen: Uebersprungen;
}

/** Eine Partie aus der Antwort, noch als PGN; `variante`: die Plattform nennt sie selbst Variante. */
export interface Rohpartie {
  readonly pgn: string;
  readonly kennung: string | null;
  readonly variante: boolean;
}

/** Leere Zählung, Ausgangspunkt beim Lesen. */
const NICHTS_UEBERSPRUNGEN: Uebersprungen = { varianten: 0, sonstige: 0 };
/** Zeichen, die nicht in eine Kennung gehören (Adressen, Schrägstriche). */
const ZEICHEN_DER_KENNUNG = /[^A-Za-z0-9-]/g;
/** Ein leerer Absatz vor einer Kopfzeile trennt zwei Partien in einer PGN-Datei. */
const PARTIEGRENZE = /\r?\n[ \t]*\r?\n(?=[ \t]*\[)/;
/** „180+2“ oder „180“: Grundzeit und Zuschlag in Sekunden. */
const UHRZEIT = /^(\d+)(?:\+(\d+))?$/;
/** „1/86400“: ein Zug in so vielen Sekunden (Fernschach auf Chess.com). */
const FERNSCHACH = /^\d+\/\d+$/;
/** Faktor der einfachen Prüfsumme (wie Javas hashCode), nur für Partien ohne eigene Kennung. */
const PRUEFSUMMENFAKTOR = 31;
const SEDEZIMAL = 16;
/** Lichess schreibt „-“ für Partien ohne Uhr (Fernschach, unbegrenzt). */
const OHNE_UHR = "-";

/**
 * Der Wert einer Kopfzeile einer PGN, etwa `[TimeControl "180+0"]` → "180+0".
 * Sonderfall: Fehlt die Kopfzeile, null.
 */
export function kopfzeile(pgn: string, name: string): string | null {
  const muster = new RegExp(`^\\s*\\[${name}\\s+"([^"]*)"\\]`, "m");
  return muster.exec(pgn)?.[1] ?? null;
}

/**
 * Teilt eine PGN mit mehreren Partien (Antwort von Lichess) in einzelne Partien.
 *
 * Warum: Der PGN-Import liest nur die erste Partie eines Textes; die Liste braucht jede einzeln.
 * Eingabe: der ganze Text. Ausgabe: je Partie ihr Text, ohne leere Stücke.
 * Beispiel: „[White "a"]\n\n1. e4 1-0\n\n\n[White "b"]\n\n1. d4 0-1“ → zwei Texte.
 * Sonderfall: Ein leerer Text (Spieler ohne Partien) ergibt eine leere Liste.
 */
export function teilePgn(text: string): string[] {
  return text
    .split(PARTIEGRENZE)
    .map((stueck) => stueck.trim())
    .filter((stueck) => stueck !== "");
}

/**
 * Die Bedenkzeit aus der Kopfzeile TimeControl.
 * Beispiel: "180+2" → 180 s und 2 s Zuschlag; "1/259200" (Chess.com, Tagespartie) und "-"
 * (Lichess ohne Uhr) → Fernschach; fehlt sie oder ist sie unbekannt → null.
 */
export function bedenkzeitAus(zeitkontrolle: string | null): Bedenkzeit | null {
  if (zeitkontrolle === null) return null;
  if (zeitkontrolle === OHNE_UHR || FERNSCHACH.test(zeitkontrolle)) return { art: "fern" };
  const treffer = UHRZEIT.exec(zeitkontrolle);
  if (!treffer) return null;
  return {
    art: "uhr",
    grundSekunden: Number(treffer[1]),
    zuschlagSekunden: Number(treffer[2] ?? 0),
  };
}

/**
 * Die Farbe des Lesers aus seinem Benutzernamen: die Seite, deren Kopfzeile White oder Black
 * genau so heißt (ohne Rücksicht auf Groß- und Kleinschreibung).
 *
 * Warum: Die Plattformen schreiben den Namen so, wie der Spieler ihn angelegt hat („Hikaru“),
 * der Leser tippt ihn oft klein. Beispiel: „anna“ mit [White "Ben"] [Black "Anna"] → Schwarz.
 * Sonderfall: Steht der Name auf keiner Seite (oder auf beiden), null; die Partie wird übersprungen.
 */
export function farbeAusNamen(pgn: string, benutzername: string): Color | null {
  const name = benutzername.trim().toLowerCase();
  const weiss = (kopfzeile(pgn, "White") ?? "").toLowerCase() === name;
  const schwarz = (kopfzeile(pgn, "Black") ?? "").toLowerCase() === name;
  if (weiss === schwarz) return null;
  return weiss ? "white" : "black";
}

/** Eine stabile Kennung aus der Kennung der Plattform; ohne sie eine Prüfsumme der PGN. */
function kennungAus(plattform: Plattform, roh: Rohpartie): string {
  const eigene = (roh.kennung ?? "").replace(ZEICHEN_DER_KENNUNG, "");
  if (eigene !== "") return `i-${plattform}-${eigene}`;
  let summe = 0;
  for (const zeichen of roh.pgn)
    summe = (summe * PRUEFSUMMENFAKTOR + (zeichen.codePointAt(0) ?? 0)) >>> 0;
  return `i-${plattform}-p${summe.toString(SEDEZIMAL)}`;
}

/** „2026.11.25“ und „19:54:01“ aus UTCDate und UTCTime. */
const UTC_DATUM = /^(\d{4})\.(\d{2})\.(\d{2})$/;
const UTC_ZEIT = /^\d{2}:\d{2}:\d{2}$/;

/**
 * Beginn auf die Sekunde aus UTCDate und UTCTime (beide Plattformen schreiben sie). Warum: Der
 * PGN-Import kennt nur den Tag (12 Uhr); mehrere Partien eines Abends ständen sonst gleichauf.
 * Sonderfall: Fehlt eine der beiden Kopfzeilen, null (dann bleibt der Tag).
 */
function beginnGenau(pgn: string): string | null {
  const datum = UTC_DATUM.exec(kopfzeile(pgn, "UTCDate") ?? "");
  const zeit = kopfzeile(pgn, "UTCTime") ?? "";
  if (!datum || !UTC_ZEIT.test(zeit)) return null;
  const beginn = new Date(`${datum[1]}-${datum[2]}-${datum[3]}T${zeit}.000Z`);
  return Number.isNaN(beginn.getTime()) ? null : beginn.toISOString();
}

/** Sieg, Remis oder Niederlage aus Sicht der eigenen Farbe. */
function ergebnisFuer(partie: Partie, farbe: Color): Abrufergebnisart {
  const ende = partie.ende;
  if (!ende || !("sieger" in ende)) return "remis";
  return ende.sieger === farbe ? "sieg" : "niederlage";
}

type Einzelergebnis =
  | { readonly art: "partie"; readonly partie: Abrufpartie }
  | { readonly art: "variante" }
  | { readonly art: "sonstige" };

/** Liest eine Rohpartie über den PGN-Import; Varianten und Fehler werden benannt, nicht verschluckt. */
function liesEine(
  plattform: Plattform,
  roh: Rohpartie,
  benutzername: string,
  jetzt: Date,
): Einzelergebnis {
  if (roh.variante) return { art: "variante" };
  const farbe = farbeAusNamen(roh.pgn, benutzername);
  if (!farbe) return { art: "sonstige" };
  const id = kennungAus(plattform, roh);
  const gelesen = partieAusPgn(roh.pgn, farbe, id, jetzt);
  if (!gelesen.ok) return { art: gelesen.fehler.art === "variante" ? "variante" : "sonstige" };
  const namen = gelesen.partie.einstellung.importiert;
  const gegner = (farbe === "white" ? namen?.schwarz : namen?.weiss) ?? "?";
  const partie: Abrufpartie = {
    id,
    partie: { ...gelesen.partie, begonnen: beginnGenau(roh.pgn) ?? gelesen.partie.begonnen },
    gegner,
    eigeneFarbe: farbe,
    ergebnis: ergebnisFuer(gelesen.partie, farbe),
    bedenkzeit: bedenkzeitAus(kopfzeile(roh.pgn, "TimeControl")),
  };
  return { art: "partie", partie };
}

/**
 * Macht aus den Rohpartien einer Plattform die Liste für den Leser.
 *
 * Eingaben: Plattform, Rohpartien (neueste zuerst), Benutzername des Lesers, jetzt (für Tests fest).
 * Ausgabe: höchstens HOECHSTZAHL lesbare Partien und die Zahl der übersprungenen.
 * Beispiel: 18 normale Partien, 2 Chess960 → 18 in der Liste, „2 Varianten übersprungen“.
 * Sonderfälle: Eine Kennung kommt nur einmal vor; Varianten zählen nicht zur Höchstzahl.
 */
export function liesRohpartien(
  plattform: Plattform,
  rohpartien: readonly Rohpartie[],
  benutzername: string,
  jetzt: Date,
): Abrufliste {
  const partien: Abrufpartie[] = [];
  let uebersprungen = NICHTS_UEBERSPRUNGEN;
  for (const roh of rohpartien) {
    if (partien.length >= HOECHSTZAHL) break;
    const gelesen = liesEine(plattform, roh, benutzername, jetzt);
    if (gelesen.art === "variante")
      uebersprungen = { ...uebersprungen, varianten: uebersprungen.varianten + 1 };
    else if (gelesen.art === "sonstige")
      uebersprungen = { ...uebersprungen, sonstige: uebersprungen.sonstige + 1 };
    else if (!partien.some((p) => p.id === gelesen.partie.id)) partien.push(gelesen.partie);
  }
  return { partien, uebersprungen };
}

/** Partien, die Lichess nicht als normales Schach führt (Kopfzeile Variant). */
const LICHESS_NORMAL = new Set(["", "standard", "from position"]);

/**
 * Die Rohpartien aus der Antwort von Lichess (PGN, mehrere Partien hintereinander, neueste zuerst).
 * Beispiel: zwei Partien, eine mit [Variant "Chess960"] → zwei Rohpartien, die zweite als Variante.
 * Sonderfall: [Variant "From Position"] ist normales Schach ab einer Stellung (Kopfzeile FEN).
 */
export function rohpartienVonLichess(text: string): Rohpartie[] {
  return teilePgn(text).map((pgn) => ({
    pgn,
    kennung: kopfzeile(pgn, "GameId") ?? (kopfzeile(pgn, "Site") ?? "").split("/").pop() ?? null,
    variante: !LICHESS_NORMAL.has((kopfzeile(pgn, "Variant") ?? "").toLowerCase()),
  }));
}

/** Ein Objekt mit beliebigen Feldern (JSON von Chess.com, vor der Prüfung). */
type Roh = Readonly<Record<string, unknown>>;

function istObjekt(wert: unknown): wert is Roh {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

/**
 * Die Adressen der Monatsarchive aus `GET /pub/player/{name}/games/archives` (älteste zuerst).
 * Beispiel: {"archives": [".../2026/11", ".../2026/12"]} → beide Adressen.
 * Sonderfall: Eine andere Form der Antwort ergibt null (die Oberfläche meldet eine fremde Antwort).
 */
export function archiveVonChesscom(json: unknown): string[] | null {
  if (!istObjekt(json) || !Array.isArray(json.archives)) return null;
  return json.archives.filter((a): a is string => typeof a === "string");
}

/**
 * Die Rohpartien eines Monatsarchivs von Chess.com (`{"games": [...]}`, älteste zuerst), hier
 * umgedreht: neueste zuerst.
 * Beispiel: eine Partie mit "rules": "chess960" → Rohpartie als Variante.
 * Sonderfälle: Partien ohne Feld `pgn` fallen weg; eine andere Form der Antwort ergibt null.
 */
export function rohpartienVonChesscom(json: unknown): Rohpartie[] | null {
  if (!istObjekt(json) || !Array.isArray(json.games)) return null;
  const partien: Rohpartie[] = [];
  for (const spiel of json.games) {
    if (!istObjekt(spiel) || typeof spiel.pgn !== "string") continue;
    const adresse = typeof spiel.url === "string" ? spiel.url.split("/").pop() : undefined;
    partien.push({
      pgn: spiel.pgn,
      kennung: typeof spiel.uuid === "string" ? spiel.uuid : (adresse ?? null),
      variante: spiel.rules !== "chess",
    });
  }
  return partien.reverse();
}
