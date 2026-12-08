/**
 * Tests der Wartesätze (besprechungswarten.ts, Wunsch des Autors 8.12.2026): Abschnitt nach
 * Fortschritt (gedrittelt, kurze Partien halbiert), Satz passt zum Abschnitt, Wechsel von
 * Abschnittssatz und Floskel, keine Wiederholung, solange es andere Sätze gibt.
 */
import { describe, expect, it } from "vitest";
import de from "../../../../inhalte/abenteuer/texte/de.json";
import en from "../../../../inhalte/abenteuer/texte/en.json";
import {
  naechsterWartesatz,
  warteabschnitt,
  type Warteabschnitt,
  type Wartezustand,
} from "./besprechungswarten";
import { varianten } from "./tischtexte";

const TEXTE: Record<string, string> = de;
const saetze = (gruppe: string) =>
  varianten(`besprechung.ambrose.wartet.${gruppe}`).map((s) => TEXTE[s]);

/** Spielt `n` Takte im Abschnitt `a` und gibt die Sätze zurück. */
function takte(a: Warteabschnitt, n: number, start: Wartezustand | null = null): Wartezustand[] {
  const folge: Wartezustand[] = [];
  let z = start;
  for (let i = 0; i < n; i++) {
    z = naechsterWartesatz(z, a, "partie-1");
    folge.push(z);
  }
  return folge;
}

describe("warteabschnitt", () => {
  it("drittelt lange Partien", () => {
    expect(warteabschnitt(10, 81, 80)).toBe("eroeffnung");
    expect(warteabschnitt(40, 81, 80)).toBe("mittelspiel");
    expect(warteabschnitt(60, 81, 80)).toBe("endspiel");
    expect(warteabschnitt(81, 81, 80)).toBe("endspiel");
  });

  it("halbiert kurze Partien ohne Endspiel", () => {
    expect(warteabschnitt(10, 31, 30)).toBe("eroeffnung");
    expect(warteabschnitt(25, 31, 30)).toBe("mittelspiel");
    expect(warteabschnitt(31, 31, 30)).toBe("mittelspiel");
    expect(warteabschnitt(0, 0, 0)).toBe("eroeffnung");
  });
});

describe("naechsterWartesatz", () => {
  it("hat je Abschnitt 6 Sätze und 8 Floskeln, deutsch und englisch", () => {
    for (const g of ["eroeffnung", "mittelspiel", "endspiel"]) expect(saetze(g)).toHaveLength(6);
    expect(saetze("floskel")).toHaveLength(8);
    const enTexte: Record<string, string> = en;
    for (const s of Object.keys(TEXTE).filter((k) => k.startsWith("besprechung.ambrose.wartet.")))
      expect(enTexte[s], s).toBeTruthy();
  });

  it("beginnt mit dem Satz des Abschnitts und wechselt mit Floskeln", () => {
    const folge = takte("eroeffnung", 4);
    expect(saetze("eroeffnung")).toContain(folge[0]?.satz);
    expect(saetze("floskel")).toContain(folge[1]?.satz);
    expect(saetze("eroeffnung")).toContain(folge[2]?.satz);
    expect(saetze("floskel")).toContain(folge[3]?.satz);
  });

  it("nimmt beim Wechsel des Abschnitts sofort dessen Satz", () => {
    const vorher = takte("eroeffnung", 2);
    const danach = takte("mittelspiel", 1, vorher.at(-1) ?? null)[0];
    expect(saetze("mittelspiel")).toContain(danach?.satz);
    expect(saetze("eroeffnung")).not.toContain(danach?.satz);
  });

  it("wiederholt nichts, solange es andere Sätze gibt", () => {
    const folge = takte("mittelspiel", 12);
    const abschnitt = folge.filter((z) => !z.floskel).map((z) => z.satz);
    const floskeln = folge.filter((z) => z.floskel).map((z) => z.satz);
    expect(new Set(abschnitt).size).toBe(6);
    expect(new Set(floskeln).size).toBe(6);
    const lang = takte("endspiel", 16)
      .filter((z) => z.floskel)
      .map((z) => z.satz);
    expect(new Set(lang).size).toBe(8);
  });

  it("nennt in Eröffnung und Mittelspiel kein Endspiel, in Floskeln keinen Abschnitt", () => {
    for (const s of [...saetze("eroeffnung"), ...saetze("mittelspiel")])
      expect(s).not.toMatch(/Endspiel/);
    for (const s of saetze("floskel")) expect(s).not.toMatch(/Eröffnung|Mittelspiel|Endspiel/);
  });
});
