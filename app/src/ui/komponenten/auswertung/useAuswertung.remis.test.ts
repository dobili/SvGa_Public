/**
 * Tests der Auswertung bei Remis durch Wiederholung und 50 Züge (Prüfung RV2, Befund 1): Die
 * Engine sieht nur die FEN und kennt die Vorgeschichte nicht; die Endstellung einer so beendeten
 * Partie zählt deshalb 0. Engine und Speicher sind hier ersetzt.
 * Regel: Kapitel 0, Remisregeln (dreifache Wiederholung, 50 Züge).
 */
import { describe, expect, it, vi } from "vitest";

/** Ersatz-Engine: jede Stellung „+9 für Weiß“, wie Stockfish die Mehrdame ohne Vorgeschichte sieht. */
const { gespeicherteWerte } = vi.hoisted(() => ({ gespeicherteWerte: [] as number[][] }));

vi.mock(import("../../../engine/engineDienst"), async (original) => ({
  ...(await original()),
  auswertungsEngine: {
    bewerte: async () => ({
      besterZug: "a1a2",
      varianten: [{ nummer: 1, wert: { art: "bauern", bauern: 9 }, zuege: ["a1a2"] }],
    }),
    beschaeftigt: () => false,
  } as never,
}));
vi.mock(import("../../../speicher/speicher"), async (original) => ({
  ...(await original()),
  // Führt die Änderung auf einem Stand mit der Testpartie (noch ohne Werte) aus.
  aendere: vi.fn(async (aenderung: (d: never) => unknown) => {
    aenderung({ spiel: { partien: [{ partie: { id: "remis" }, werte: [] }] } } as never);
    return true;
  }),
}));
vi.mock(import("../../../speicher/partieprotokoll"), async (original) => ({
  ...(await original()),
  nachAuswertung: vi.fn((d: unknown) => d) as never,
}));
vi.mock(import("../../../speicher/partien"), async (original) => ({
  ...(await original()),
  mitWerten: vi.fn((stand: unknown, _id: string, werte: readonly number[]) => {
    gespeicherteWerte.push([...werte]);
    return stand;
  }) as never,
}));

const { mitRemisende, werteAus } = await import("./useAuswertung");
const { partieAusPgn } = await import("../../../spiel/pgnimport");

const JETZT = new Date("2026-12-04T12:00:00.000Z");

/** Weiß mit Mehrdame lässt dieselbe Stellung dreimal entstehen: remis durch Wiederholung. */
const WIEDERHOLUNG =
  '[FEN "k7/8/8/8/8/8/4Q3/K7 w - - 0 1"]\n[Result "1/2-1/2"]\n\n' +
  "1. Ka2 Kb8 2. Ka1 Ka8 3. Ka2 Kb8 4. Ka1 Ka8 1/2-1/2";

function eingelesen(pgn: string) {
  const e = partieAusPgn(pgn, "white", "remis", JETZT);
  if (!e.ok) throw new Error(`nicht eingelesen: ${JSON.stringify(e.fehler)}`);
  return e.partie;
}

describe("Endstellung bei Remis durch Zählung", () => {
  it("dreifache Wiederholung: die Endstellung zählt 0, nicht den Engine-Wert +9", async () => {
    const partie = eingelesen(WIEDERHOLUNG);
    expect(partie.ende).toEqual({ art: "wiederholung" });
    expect(await werteAus(partie, { nachher: true, laeuft: () => true })).toBe(true);
    const werte = gespeicherteWerte.at(-1) ?? [];
    expect(werte).toHaveLength(partie.zuege.length + 1);
    expect(werte.slice(0, -1).every((w) => w === 9)).toBe(true);
    expect(werte.at(-1)).toBe(0);
  });

  it("50 Züge ebenso; andere Enden behalten den Wert der Engine", () => {
    const wert = { fen: "x", wert: 9, bester: "a1a2", abstand: 1, variante: ["a1a2"] };
    const partie = eingelesen(WIEDERHOLUNG);
    const fuenfzig = { ...partie, ende: { art: "fuenfzigZuege" as const } };
    expect(mitRemisende(fuenfzig, [wert, wert]).at(-1)).toEqual({
      fen: "x",
      wert: 0,
      bester: "",
      abstand: 0,
      variante: [],
    });
    const aufgabe = { ...partie, ende: { art: "aufgabe" as const, sieger: "white" as const } };
    expect(mitRemisende(aufgabe, [wert, wert]).at(-1)).toEqual(wert);
  });
});
