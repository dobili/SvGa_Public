/**
 * Eigene Partien von Lichess oder Chess.com holen (Funktion E, freigegeben vom Autor am
 * 5.12.2026, mit zwei Bedingungen: nur auf Knopfdruck, Datenschutzsatz in „Deine Daten“).
 *
 * Rolle im Gesamtbild: Die einzige Stelle der App, die einen fremden Server anfragt. Sie läuft nur,
 * wenn der Leser im Abschnitt „Von Lichess oder Chess.com holen“ (PartienAbruf.tsx) auf „Partien
 * holen“ tippt. Gesendet wird nur die Anfrage mit dem eingegebenen Benutzernamen, direkt vom
 * Gerät, ohne Anmeldung, ohne Cookies (credentials "omit"), ohne Herkunftsadresse
 * (referrerPolicy "no-referrer") und ohne Zwischenspeicher (cache "no-store"). Der Service Worker
 * beantwortet nur Anfragen an die eigene Adresse (sw.ts) und speichert diese Antworten nie. Die
 * Content Security Policy erlaubt genau diese beiden Server (startseite/csp.ts).
 * Lichess: `GET https://lichess.org/api/games/user/{name}` als PGN (höchstens 20 Partien).
 * Chess.com: `GET https://api.chess.com/pub/player/{name}/games/archives`, dann das neueste
 * Monatsarchiv und, wenn es weniger als 20 Partien hat, das vorletzte.
 * Den Namen merkt sich das Gerät (Merker, app/merker.ts) für das nächste Mal, mit „vergessen“.
 * Abhängigkeiten: spiel/abrufpartien.ts (Lesen der Antworten), app/merker.ts.
 */
import {
  archiveVonChesscom,
  HOECHSTZAHL,
  liesRohpartien,
  rohpartienVonChesscom,
  rohpartienVonLichess,
  type Abrufliste,
  type Plattform,
  type Rohpartie,
} from "../spiel/abrufpartien";
import { entferneMerker, liesMerker, schreibeMerker } from "./merker";

/** Die Server, die die App anfragen darf; dieselben stehen in der Content Security Policy. */
export const ABRUFSERVER: Readonly<Record<Plattform, string>> = {
  lichess: "https://lichess.org",
  chesscom: "https://api.chess.com",
};

/** Gründe, aus denen das Holen scheitert; die Oberfläche sagt sie dem Leser in Worten. */
export type Abruffehler =
  "ungueltig" | "offline" | "unbekannt" | "zuViele" | "keinePartien" | "netz" | "antwort";

export type Abrufantwort =
  | { readonly ok: true; readonly liste: Abrufliste }
  | { readonly ok: false; readonly fehler: Abruffehler; readonly liste?: Abrufliste };

/** Fehler beim Holen, mit Grund; wird in holePartien zur Antwort. */
class Abrufabbruch extends Error {
  constructor(readonly grund: Abruffehler) {
    super(grund);
  }
}

/** Benutzernamen beider Plattformen: Buchstaben, Ziffern, „_“ und „-“, 2 bis 30 Zeichen. */
const BENUTZERNAME = /^[A-Za-z0-9_-]{2,30}$/;
/** Nach so vielen Sekunden ohne Antwort gibt die App auf (langsames Netz unterwegs). */
const FRIST_MS = 20_000;
const NICHT_GEFUNDEN = 404;
const ZU_VIELE_ANFRAGEN = 429;
/** Ein neues Monatsarchiv mit weniger Partien als die Höchstzahl gilt als „fast leer“. */
const ARCHIVE_HOECHSTENS = 2;

/**
 * Ist das ein möglicher Benutzername? Warum: Ein Tippfehler mit Leerzeichen oder „/“ soll gar
 * nicht erst ans Netz gehen, und in die Adresse kommt nur, was ein Name sein kann.
 * Beispiel: "anna_2010" → true, "anna maria" → false, " anna " → true (Ränder zählen nicht).
 */
export function gueltigerName(name: string): boolean {
  return BENUTZERNAME.test(name.trim());
}

/** Eine Anfrage ohne Cookies, Herkunft und Zwischenspeicher, mit Frist; Fehler mit Grund. */
async function frage(adresse: string, annahme: string): Promise<Response> {
  const abbruch = new AbortController();
  const uhr = setTimeout(() => abbruch.abort(), FRIST_MS);
  try {
    const antwort = await fetch(adresse, {
      headers: { Accept: annahme },
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      signal: abbruch.signal,
    });
    if (antwort.status === NICHT_GEFUNDEN) throw new Abrufabbruch("unbekannt");
    if (antwort.status === ZU_VIELE_ANFRAGEN) throw new Abrufabbruch("zuViele");
    if (!antwort.ok) throw new Abrufabbruch("antwort");
    return antwort;
  } catch (fehler) {
    if (fehler instanceof Abrufabbruch) throw fehler;
    console.warn("Partien holen: keine Antwort von", new URL(adresse).host, fehler);
    throw new Abrufabbruch(navigator.onLine === false ? "offline" : "netz");
  } finally {
    clearTimeout(uhr);
  }
}

/** JSON einer Antwort; kein JSON gilt als fremde Antwort. */
async function alsJson(antwort: Response): Promise<unknown> {
  try {
    return (await antwort.json()) as unknown;
  } catch (fehler) {
    console.warn("Partien holen: Antwort ist kein JSON", fehler);
    throw new Abrufabbruch("antwort");
  }
}

/** Die Rohpartien von Lichess: eine Anfrage, PGN mit bis zu 20 Partien, neueste zuerst. */
async function vonLichess(name: string): Promise<Rohpartie[]> {
  const parameter = `max=${HOECHSTZAHL}&pgnInJson=false&clocks=false&evals=false&opening=false`;
  const adresse = `${ABRUFSERVER.lichess}/api/games/user/${encodeURIComponent(name)}?${parameter}`;
  const antwort = await frage(adresse, "application/x-chess-pgn");
  return rohpartienVonLichess(await antwort.text());
}

/** Nur Archive auf dem Server von Chess.com werden nachgeladen (keine fremde Adresse aus der Antwort). */
function vomChesscomServer(adresse: string): boolean {
  return adresse.startsWith(`${ABRUFSERVER.chesscom}/`);
}

/** Die Rohpartien von Chess.com: Liste der Monatsarchive, dann das neueste, wenn nötig das vorletzte. */
async function vonChesscom(name: string): Promise<Rohpartie[]> {
  const pfad = `/pub/player/${encodeURIComponent(name.toLowerCase())}/games/archives`;
  const archive = archiveVonChesscom(
    await alsJson(await frage(`${ABRUFSERVER.chesscom}${pfad}`, "application/json")),
  );
  if (archive === null) throw new Abrufabbruch("antwort");
  const neueste = archive.filter(vomChesscomServer).reverse().slice(0, ARCHIVE_HOECHSTENS);
  const partien: Rohpartie[] = [];
  for (const archiv of neueste) {
    const monat = rohpartienVonChesscom(await alsJson(await frage(archiv, "application/json")));
    if (monat === null) throw new Abrufabbruch("antwort");
    partien.push(...monat);
    if (partien.length >= HOECHSTZAHL) break;
  }
  return partien;
}

/**
 * Holt die letzten Partien eines Spielers von Lichess oder Chess.com und liest sie.
 *
 * Warum: Leser spielen online; ihre eigenen Partien sollen ohne Umweg über PGN-Kopieren in die
 * Auswertung (Funktion E). Nur auf Knopfdruck aufrufen.
 * Eingaben: Plattform, Benutzername, jetzt (für Tests fest).
 * Ausgabe: die Liste (höchstens 20, neueste zuerst, übersprungene gezählt) oder der Grund.
 * Beispiel: ("lichess", "anna") → 18 Partien, 2 Chess960 übersprungen.
 * Sonderfälle: ungültiger Name → „ungueltig“ ohne Anfrage; ohne Netz → „offline“ ohne Anfrage;
 * 404 → „unbekannt“; 429 → „zuViele“; keine lesbare Partie → „keinePartien“ mit der Liste, damit
 * die Oberfläche übersprungene Varianten trotzdem nennt.
 */
export async function holePartien(
  plattform: Plattform,
  name: string,
  jetzt: Date,
): Promise<Abrufantwort> {
  const sauber = name.trim();
  if (!gueltigerName(sauber)) return { ok: false, fehler: "ungueltig" };
  if (navigator.onLine === false) return { ok: false, fehler: "offline" };
  try {
    const roh = plattform === "lichess" ? await vonLichess(sauber) : await vonChesscom(sauber);
    const liste = liesRohpartien(plattform, roh, sauber, jetzt);
    if (liste.partien.length === 0) return { ok: false, fehler: "keinePartien", liste };
    return { ok: true, liste };
  } catch (fehler) {
    if (fehler instanceof Abrufabbruch) return { ok: false, fehler: fehler.grund };
    throw fehler;
  }
}

/** Name des Merkers: „lichess:anna“, nur auf diesem Gerät. */
const MERKER = "partienabruf.name";

/** Der zuletzt benutzte Zugang, oder null. Beispiel: „chesscom:anna“ → Chess.com, „anna“. */
export function gemerkterZugang(): { plattform: Plattform; name: string } | null {
  const wert = liesMerker(MERKER);
  const [plattform, name] = (wert ?? "").split(":");
  if ((plattform !== "lichess" && plattform !== "chesscom") || !name) return null;
  return { plattform, name };
}

/** Merkt Plattform und Namen für das nächste Mal (nur lokal, Merker der App). */
export function merkeZugang(plattform: Plattform, name: string): void {
  schreibeMerker(MERKER, `${plattform}:${name.trim()}`);
}

/** Vergisst den gemerkten Namen („vergessen“ im Abschnitt). */
export function vergissZugang(): void {
  entferneMerker(MERKER);
}
