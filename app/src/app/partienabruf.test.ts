/**
 * Tests zum Holen der Partien (Funktion E) mit nachgestelltem Netz: Adressen und Anfrageart,
 * Fehlerfälle (ungültiger Name, offline, 404, 429, Netzfehler, keine Partien), Chess.com mit
 * vorletztem Archiv und der gemerkte Name. Kein echtes Netz, keine echten Spielernamen.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  gemerkterZugang,
  gueltigerName,
  holePartien,
  merkeZugang,
  vergissZugang,
} from "./partienabruf";

const JETZT = new Date("2026-12-05T12:00:00.000Z");
const PGN = `[White "testerin"]\n[Black "gegner"]\n[GameId "aaaa1111"]\n[Variant "Standard"]\n[Result "1-0"]\n\n1. e4 e5 1-0`;

/** Eine Antwort wie fetch sie liefert. */
function antwort(status: number, text: string): Response {
  return new Response(text, { status });
}

let anfragen: { adresse: string; einstellungen: RequestInit | undefined }[] = [];

/** Stellt fetch nach: je Adresse eine Antwort (Funktion) und navigator.onLine. */
function netz(antworten: (adresse: string) => Response, online = true): void {
  anfragen = [];
  vi.stubGlobal("navigator", { onLine: online });
  vi.stubGlobal(
    "fetch",
    vi.fn((adresse: string, einstellungen?: RequestInit) => {
      anfragen.push({ adresse, einstellungen });
      return Promise.resolve(antworten(adresse));
    }),
  );
}

beforeEach(() => vi.spyOn(console, "warn").mockImplementation(() => undefined));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("gueltigerName", () => {
  it("lässt nur mögliche Benutzernamen durch", () => {
    expect(gueltigerName(" anna_2010 ")).toBe(true);
    expect(gueltigerName("anna maria")).toBe(false);
    expect(gueltigerName("../x")).toBe(false);
    expect(gueltigerName("a")).toBe(false);
  });
});

describe("holePartien Lichess", () => {
  it("fragt genau eine Adresse, ohne Cookies, Herkunft und Zwischenspeicher", async () => {
    netz(() => antwort(200, PGN));
    const ergebnis = await holePartien("lichess", "testerin", JETZT);
    expect(ergebnis.ok && ergebnis.liste.partien.map((p) => p.id)).toEqual(["i-lichess-aaaa1111"]);
    expect(anfragen).toHaveLength(1);
    const [erste] = anfragen;
    expect(erste?.adresse).toBe(
      "https://lichess.org/api/games/user/testerin?max=20&pgnInJson=false&clocks=false&evals=false&opening=false",
    );
    expect(erste?.einstellungen).toMatchObject({
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      headers: { Accept: "application/x-chess-pgn" },
    });
  });

  it("meldet 404, 429, fremde Antworten, Netzfehler und leere Listen", async () => {
    netz(() => antwort(404, "<html>"));
    expect(await holePartien("lichess", "testerin", JETZT)).toEqual({
      ok: false,
      fehler: "unbekannt",
    });
    netz(() => antwort(429, ""));
    expect(await holePartien("lichess", "testerin", JETZT)).toMatchObject({ fehler: "zuViele" });
    netz(() => antwort(500, ""));
    expect(await holePartien("lichess", "testerin", JETZT)).toMatchObject({ fehler: "antwort" });
    netz(() => antwort(200, ""));
    expect(await holePartien("lichess", "testerin", JETZT)).toMatchObject({
      fehler: "keinePartien",
    });
    netz(() => {
      throw new TypeError("Failed to fetch");
    });
    expect(await holePartien("lichess", "testerin", JETZT)).toMatchObject({ fehler: "netz" });
  });

  it("fragt nicht bei ungültigem Namen und ohne Netz", async () => {
    netz(() => antwort(200, PGN));
    expect(await holePartien("lichess", "an na", JETZT)).toMatchObject({ fehler: "ungueltig" });
    netz(() => antwort(200, PGN), false);
    expect(await holePartien("lichess", "testerin", JETZT)).toMatchObject({ fehler: "offline" });
    expect(anfragen).toHaveLength(0);
  });

  it("nur Varianten: keine Partien, aber die Zählung bleibt", async () => {
    netz(() => antwort(200, PGN.replace("Standard", "Atomic")));
    expect(await holePartien("lichess", "testerin", JETZT)).toMatchObject({
      ok: false,
      fehler: "keinePartien",
      liste: { uebersprungen: { varianten: 1, sonstige: 0 } },
    });
  });
});

describe("holePartien Chess.com", () => {
  const ARCHIVE = "https://api.chess.com/pub/player/testerin/games/archives";
  const MONAT = (m: string) => `https://api.chess.com/pub/player/testerin/games/2026/${m}`;
  const spiel = (n: number) => ({ uuid: `u${n}`, rules: "chess", pgn: PGN });

  it("liest das neueste Archiv und bei wenigen Partien das vorletzte; Name klein", async () => {
    netz((adresse) => {
      if (adresse === ARCHIVE)
        return antwort(200, JSON.stringify({ archives: [MONAT("10"), MONAT("11"), MONAT("12")] }));
      if (adresse === MONAT("12")) return antwort(200, JSON.stringify({ games: [spiel(3)] }));
      if (adresse === MONAT("11"))
        return antwort(200, JSON.stringify({ games: [spiel(1), spiel(2)] }));
      return antwort(500, "");
    });
    const ergebnis = await holePartien("chesscom", "Testerin", JETZT);
    expect(anfragen.map((a) => a.adresse)).toEqual([ARCHIVE, MONAT("12"), MONAT("11")]);
    expect(ergebnis.ok && ergebnis.liste.partien.map((p) => p.id)).toEqual([
      "i-chesscom-u3",
      "i-chesscom-u2",
      "i-chesscom-u1",
    ]);
  });

  it("folgt keiner Archivadresse auf einem fremden Server; ohne Archive keine Partien", async () => {
    netz((adresse) =>
      adresse === ARCHIVE
        ? antwort(200, JSON.stringify({ archives: ["https://fremd.example/games/2026/12"] }))
        : antwort(500, ""),
    );
    expect(await holePartien("chesscom", "testerin", JETZT)).toMatchObject({
      fehler: "keinePartien",
    });
    expect(anfragen).toHaveLength(1);
  });

  it("404 der Archivliste heißt: Name unbekannt", async () => {
    netz(() => antwort(404, JSON.stringify({ code: 0, message: "not found" })));
    expect(await holePartien("chesscom", "testerin", JETZT)).toMatchObject({ fehler: "unbekannt" });
  });
});

describe("gemerkter Zugang", () => {
  it("merkt Plattform und Namen und vergisst sie wieder", () => {
    const speicher = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (k: string) => speicher.get(k) ?? null,
        setItem: (k: string, v: string) => speicher.set(k, v),
        removeItem: (k: string) => speicher.delete(k),
      },
    });
    expect(gemerkterZugang()).toBeNull();
    merkeZugang("chesscom", " testerin ");
    expect(gemerkterZugang()).toEqual({ plattform: "chesscom", name: "testerin" });
    vergissZugang();
    expect(gemerkterZugang()).toBeNull();
  });
});
