/**
 * Tests für selbsteinschaetzung.ts (R2a, Wunsch des Autors 7.12.2026, neu 8.12.2026): Punkte →
 * Startstärke für die Spielertypen des Autors, höchstens 1000 ohne gelöste Aufgabe, Vorrang der
 * App-Wertung und gezählter Partien, und der Dialog auf dem Dachboden (maple-falls-dachboden.ink,
 * ambrose_fragt mit Probe am Brett) meldet die Summe in beiden Sprachen.
 */
import { readFileSync } from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
import { CompilerOptions } from "inkjs/compiler/CompilerOptions";
import { describe, expect, it } from "vitest";
import { Geschichte, type Dialogvariablen, type Wirkungen } from "../dialog/geschichte";
import {
  EINSTEIGER_STAERKE,
  mitEinsteiger,
  mitSelbsteinschaetzung,
  OHNE_AUFGABE_HOECHSTENS,
  PUNKTE_JE_AUFGABE,
  SELBSTEINSCHAETZUNG_HOECHSTENS,
  staerkeFuerEinsteiger,
  staerkeNachSelbsteinschaetzung,
} from "./selbsteinschaetzung";
import { leererAbenteuerstand } from "./spielstand";
import { mitAppWertung } from "./wertung";

const JETZT = new Date("2026-12-07T09:00:00Z");
/** Höchstens so viele Schritte, bis die erste Partie beginnt (mit Regelerklärung länger). */
const MAX_SCHRITTE = 200;
/** Erste Antwort auf „Kennst du die Regeln?“ (16.12.2026): „Ja.“ führt zu den alten Fragen. */
const REGELN_JA = ["„Ja.“", "“Yes.”"];

/** Startstärke aus den drei Teilen (en passant 0/1, Gegner 0 bis 3, gelöste Aufgaben 0 bis 2). */
function staerkeFuer(enPassant: number, gegner: number, aufgaben: number): number {
  return staerkeNachSelbsteinschaetzung(enPassant + gegner + aufgaben * PUNKTE_JE_AUFGABE);
}

describe("Selbsteinschätzung: Punkte und Startstärke", () => {
  it("ordnet 0 bis 8 Punkte 600 bis 1500 zu, 9 bis 13 die genannte Wertung, und begrenzt Ausreißer", () => {
    const staerken = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(staerkeNachSelbsteinschaetzung);
    expect(staerken).toEqual([600, 600, 700, 800, 900, 1000, 1100, 1300, 1500]);
    expect(SELBSTEINSCHAETZUNG_HOECHSTENS).toBe(8);
    expect(staerkeNachSelbsteinschaetzung(-1)).toBe(600);
    expect([9, 10, 11, 12, 13].map(staerkeNachSelbsteinschaetzung)).toEqual([
      1400, 1550, 1600, 1800, 2000,
    ]);
    expect(staerkeNachSelbsteinschaetzung(40)).toBe(2000);
    expect(staerkeNachSelbsteinschaetzung(Number.NaN)).toBe(600);
  });

  // Die Spielertypen des Autors (8.12.2026), Antworten en passant/Gegner/gelöste Aufgaben.
  it("passt zu den Spielertypen des Autors", () => {
    // Kind, 8 bis 10, spielt mit dem Opa: 0/1/0.
    expect(staerkeFuer(0, 1, 0)).toBe(600);
    // Kind, 8 bis 10, Schach-AG: 0 oder 1/1/eine Aufgabe → um 800.
    expect(staerkeFuer(0, 1, 1)).toBe(800);
    expect(staerkeFuer(1, 1, 1)).toBe(900);
    // Kind, 10 bis 14, online: 1/2/eine Aufgabe → 1000 bis 1100.
    expect(staerkeFuer(1, 2, 1)).toBeGreaterThanOrEqual(1000);
    expect(staerkeFuer(1, 2, 1)).toBeLessThanOrEqual(1100);
    // Jugend im Verein (1400 bis 1500) und Erwachsene im Verein (1500 bis 1600): 1/3/beide.
    expect(staerkeFuer(1, 3, 2)).toBe(1500);
  });

  it("gibt ohne gelöste Aufgabe höchstens 1000", () => {
    for (const enPassant of [0, 1])
      for (const gegner of [0, 1, 2, 3])
        expect(staerkeFuer(enPassant, gegner, 0)).toBeLessThanOrEqual(OHNE_AUFGABE_HOECHSTENS);
  });

  it("steigt nie mit weniger Punkten", () => {
    for (let p = 1; p <= SELBSTEINSCHAETZUNG_HOECHSTENS; p++)
      expect(staerkeNachSelbsteinschaetzung(p)).toBeGreaterThanOrEqual(
        staerkeNachSelbsteinschaetzung(p - 1),
      );
  });

  it("setzt A und E bei einem neuen Stand ohne App-Wertung", () => {
    const neu = leererAbenteuerstand(JETZT, "Kim", null, false);
    const geschaetzt = mitSelbsteinschaetzung(neu, 5);
    expect(geschaetzt.wertung).toBe(1000);
    expect(geschaetzt.eingangswertung).toBe(1000);
    // Bei 0 Punkten bleibt der Stand derselbe.
    expect(mitSelbsteinschaetzung(neu, 0)).toBe(neu);
  });

  it("ändert nichts, wenn die App-Wertung schon gilt oder eine Partie für A zählte", () => {
    const mitApp = leererAbenteuerstand(JETZT, "Kim", 900, false);
    expect(mitSelbsteinschaetzung(mitApp, 8)).toBe(mitApp);
    const gespielt = { ...leererAbenteuerstand(JETZT, "Kim", null, false), wertungPartien: 1 };
    expect(mitSelbsteinschaetzung(gespielt, 8)).toBe(gespielt);
  });

  it("weicht einer später erstmals gelesenen App-Wertung", () => {
    const geschaetzt = mitSelbsteinschaetzung(leererAbenteuerstand(JETZT, "Kim", null, false), 8);
    expect(mitAppWertung(geschaetzt, 750).wertung).toBe(750);
  });
});

describe("Einsteiger: Startstärke für Leser ohne Regelkenntnis", () => {
  it("gibt 400 für „kennt die Regeln nicht“ und 500 für „ein bisschen“", () => {
    expect(staerkeFuerEinsteiger(0)).toBe(400);
    expect(staerkeFuerEinsteiger(1)).toBe(500);
    expect(EINSTEIGER_STAERKE).toEqual([400, 500]);
  });

  it("begrenzt Unsinn auf die Stufen", () => {
    expect(staerkeFuerEinsteiger(-3)).toBe(400);
    expect(staerkeFuerEinsteiger(7)).toBe(500);
    expect(staerkeFuerEinsteiger(Number.NaN)).toBe(400);
  });

  it("liegt unter dem schwächsten Ergebnis der Selbsteinschätzung", () => {
    expect(staerkeFuerEinsteiger(1)).toBeLessThan(staerkeNachSelbsteinschaetzung(1));
  });

  it("setzt A und E bei einem neuen Stand und weicht App-Wertung und gezählten Partien", () => {
    const neu = leererAbenteuerstand(JETZT, "Kim", null, false);
    const geschaetzt = mitEinsteiger(neu, 0);
    expect(geschaetzt.wertung).toBe(400);
    expect(geschaetzt.eingangswertung).toBe(400);
    const mitApp = leererAbenteuerstand(JETZT, "Kim", 900, false);
    expect(mitEinsteiger(mitApp, 0)).toBe(mitApp);
    const gespielt = { ...neu, wertungPartien: 1 };
    expect(mitEinsteiger(gespielt, 0)).toBe(gespielt);
  });
});

/** Fünfte Antwort auf „Wie hoch ist deine Wertung ungefähr?“. */
const WEISS_ICH_NICHT = 4;

/** Die übersetzte Dachboden-Geschichte einer Sprache. */
function dachboden(sprache: "de" | "en"): string {
  const datei = new URL(
    `../../../../inhalte/abenteuer/dialoge/${sprache}/maple-falls-dachboden.ink`,
    import.meta.url,
  );
  return (
    new Compiler(readFileSync(datei, "utf8"), new CompilerOptions(null, [], true))
      .Compile()
      .ToJson() ?? ""
  );
}

/** Was ein Stück Dialog auslöst: gemeldete Punkte, Einsteigerstufen, Runden, Variablen am Ende. */
interface Verlauf {
  readonly punkte: number[];
  readonly einsteiger: number[];
  readonly runden: string[];
  readonly variablen: Dialogvariablen;
}

/** Wahl je Schritt: fester Index (gekappt) oder eine Regel über die angebotenen Texte. */
type Wahl = number | ((wahlen: readonly string[]) => number);

/** Die richtigen Antworten auf Ambroses Wissensfragen (de, en): Bauer, Rochade, en passant. */
const RICHTIG = [
  [/^„Schräg nach vorn/, /^“Diagonally forward/],
  [/^„König und Turm ziehen/, /^“King and rook move/],
  [/eben zwei Felder zog/, /just moved two squares/],
] as const;
const EN_PASSANT = 2;

/** Index der richtigen Antwort, wenn die Wahl eine Wissensfrage ist: [Frage, Index], sonst null. */
function wissensfrage(wahlen: readonly string[]): readonly [number, number] | null {
  for (const [frage, muster] of RICHTIG.entries()) {
    const index = wahlen.findIndex((w) => muster.some((m) => m.test(w)));
    if (index >= 0) return [frage, index];
  }
  return null;
}

/**
 * Fester Index für die Gegnerfrage, dazu „Ja.“ auf die Frage nach den Regeln und richtige Antworten auf
 * die Wissensfragen; en passant nur mit `wahl` ab 1 richtig, sonst „Weiß ich nicht.“ (letzte Antwort).
 */
function mitRegeln(wahl: number): Wahl {
  return (wahlen) => {
    if (REGELN_JA.includes(wahlen[0] ?? "")) return 0;
    const frage = wissensfrage(wahlen);
    if (frage) return frage[0] === EN_PASSANT && wahl === 0 ? wahlen.length - 1 : frage[1];
    return Math.min(wahl, wahlen.length - 1);
  };
}

/** Spielt einen Knoten mit fester Wahl (Index, gekappt) oder einer Wahlregel ab. */
function spiele(
  json: string,
  knoten: string,
  wahl: Wahl,
  variablen: Dialogvariablen = { durchlauf: 1 },
): Verlauf {
  const punkte: number[] = [];
  const einsteiger: number[] = [];
  const runden: string[] = [];
  const wirkungen = new Proxy<Wirkungen>({} as Wirkungen, {
    get: (_ziel, name) =>
      name === "schaetzeStaerke"
        ? (p: number) => punkte.push(p)
        : name === "schaetzeEinsteiger"
          ? (stufe: number) => einsteiger.push(stufe)
          : name === "beginneAufgaben"
            ? (r: string) => runden.push(r)
            : () => undefined,
  });
  const geschichte = new Geschichte(json, wirkungen, variablen, "Kim");
  geschichte.starte(knoten);
  for (let i = 0; i < MAX_SCHRITTE; i++) {
    const schritt = geschichte.weiter();
    if (schritt.art === "ende") break;
    if (schritt.art !== "wahl") continue;
    const index = typeof wahl === "number" ? wahl : wahl(schritt.wahlen);
    geschichte.waehle(Math.min(index, schritt.wahlen.length - 1));
  }
  return { punkte, einsteiger, runden, variablen: geschichte.variablen() };
}

/**
 * Das ganze Gespräch: Fragen mit Wahl `wahl`, dann die Probe mit `geloest` gelösten Aufgaben
 * (die Hülle setzt nach jeder Runde die Variablen wie regeln/dialogvariablen.ts). Gibt die
 * gemeldeten Punkte und die begonnenen Runden zurück.
 */
function gespraech(
  sprache: "de" | "en",
  wahl: number,
  geloest: number,
  durchlauf = 1,
  angabe = WEISS_ICH_NICHT,
) {
  const json = dachboden(sprache);
  const fragen = spiele(json, "ambrose_erwacht", mitRegeln(wahl), { durchlauf });
  const runden = [...fragen.runden];
  if (runden.length === 0) return { punkte: fragen.punkte, runden };
  const nachMatt = spiele(json, "probe_matt_danach", 0, {
    ...fragen.variablen,
    mapleFallsAmbroseMattVersucht: true,
    mapleFallsAmbroseMattBestanden: geloest >= 1,
  });
  runden.push(...nachMatt.runden);
  if (nachMatt.runden.length === 0) return { punkte: nachMatt.punkte, runden };
  const nachZwei = spiele(json, "probe_grundreihe_danach", 0, {
    ...nachMatt.variablen,
    mapleFallsAmbroseGrundreiheVersucht: true,
    mapleFallsAmbroseGrundreiheBestanden: geloest >= 2,
  });
  runden.push(...nachZwei.runden);
  if (nachZwei.runden.length === 0) return { punkte: nachZwei.punkte, runden };
  // Mit Wertung oder Verein: die schwere dritte Aufgabe, dann die Frage nach der Wertung.
  const nachDrei = spiele(json, "probe_schwer_danach", angabe, {
    ...nachZwei.variablen,
    mapleFallsAmbroseSchwerVersucht: true,
    mapleFallsAmbroseSchwerBestanden: geloest >= 3,
  });
  return { punkte: nachDrei.punkte, runden };
}

const SCHWER = "mapleFalls.ambroseSchwer";
const MATT = "mapleFalls.ambroseMatt";
const GRUNDREIHE = "mapleFalls.ambroseGrundreihe";

describe("Selbsteinschätzung im ersten Gespräch mit Ambrose", () => {
  for (const sprache of ["de", "en"] as const) {
    it(`meldet die Summe aus Fragen und Probe (${sprache})`, () => {
      // Erste Antworten, nichts gelöst: 0 Punkte, nur die erste Aufgabe.
      expect(gespraech(sprache, 0, 0)).toEqual({ punkte: [0], runden: [MATT] });
      // En passant ja, Freunde/Computer, erste gelöst: 1 + 1 + 2.
      expect(gespraech(sprache, 1, 1)).toEqual({ punkte: [4], runden: [MATT, GRUNDREIHE] });
      // Letzte Antworten (Verein), beide gelöst: 1 + 3 + 4.
      // „Weiß ich nicht“ auf die Frage nach der Wertung behält die Punkte.
      const alle = [MATT, GRUNDREIHE, SCHWER];
      expect(gespraech(sprache, 3, 2)).toEqual({ punkte: [8], runden: alle });
      expect(gespraech(sprache, 3, 3)).toEqual({ punkte: [8], runden: alle });
    });

    it(`startet nur mit gelöster dritter Aufgabe über 1600 (${sprache})`, () => {
      const start = (geloest: number, angabe: number) =>
        staerkeNachSelbsteinschaetzung(
          gespraech(sprache, 3, geloest, 1, angabe).punkte[0] ?? Number.NaN,
        );
      expect([0, 1, 2, 3].map((a) => start(3, a))).toEqual([1400, 1550, 1800, 2000]);
      expect([0, 1, 2, 3].map((a) => start(2, a))).toEqual([1400, 1550, 1600, 1600]);
    });

    it(`hebt mit „unter 1400“ niemanden über seine Punkte (${sprache}, Fund N82)`, () => {
      // En passant ja, online mit Wertung, beide gelöst: 1 + 2 + 4 → 1300, wie bei „Weiß ich nicht“.
      expect(gespraech(sprache, 2, 2, 1, 0).punkte).toEqual([7]);
      expect(gespraech(sprache, 2, 2).punkte).toEqual([7]);
    });

    it(`stellt die dritte Aufgabe nur mit Wertung und beiden Lösungen (${sprache})`, () => {
      // Freunde oder Computer: beide gelöst, trotzdem keine dritte; im Verein mit nur einer auch nicht.
      expect(gespraech(sprache, 1, 2).runden).not.toContain(SCHWER);
      expect(gespraech(sprache, 3, 1).runden).not.toContain(SCHWER);
    });

    it(`bietet eine abgebrochene Probe am Brett wieder an (${sprache})`, () => {
      const json = dachboden(sprache);
      const fragen = spiele(json, "ambrose_erwacht", mitRegeln(0));
      expect(fragen.variablen.probeOffen).toBe(true);
      const wieder = spiele(json, "ambrose", 0, {
        ...fragen.variablen,
        ambroseErwachtGesehen: true,
      });
      expect(wieder.runden).toEqual([MATT]);
    });

    it(`fragt im Neuen Spiel+ nicht (${sprache})`, () => {
      expect(gespraech(sprache, 3, 2, 2)).toEqual({ punkte: [], runden: [] });
    });

    // Regel-Neulinge (Wunsch des Autors, 16.12.2026): „Nein.“ oder „Ein bisschen.“ öffnen das
    // Regelmenü; „Das reicht“ und „Lieber gleich spielen“ melden die Einsteigerstufe statt Punkten.
    it(`meldet bei „Nein“ und „Ein bisschen“ die Einsteigerstufe (${sprache})`, () => {
      const json = dachboden(sprache);
      for (const stufe of [0, 1]) {
        const regel: Wahl = (wahlen) =>
          REGELN_JA.includes(wahlen[0] ?? "") ? 2 - stufe : wahlen.length - 1;
        const verlauf = spiele(json, "ambrose_erwacht", regel);
        expect(verlauf.einsteiger).toEqual([stufe]);
        expect(verlauf.punkte).toEqual([]);
        expect(verlauf.runden).toEqual([]);
      }
    });

    // Falsche Antworten (Wunsch des Autors, 26.12.2026): „Ja“ allein beweist nichts, falsch zählt nie.
    it(`bietet bei jeder Wissensfrage falsche Antworten, die richtige wechselt die Stelle (${sprache})`, () => {
      const gesehen: number[] = [];
      const stellen = new Set<number>();
      spiele(dachboden(sprache), "ambrose_erwacht", (wahlen) => {
        const frage = wissensfrage(wahlen);
        if (!frage) return 0;
        gesehen.push(frage[0]);
        expect(wahlen.length).toBeGreaterThanOrEqual(4);
        stellen.add(frage[1]);
        expect(frage[1]).toBeLessThan(2); // quer auf kleinen Handys sind nur zwei zu sehen (N101)
        return frage[1];
      });
      expect(gesehen).toEqual([0, 1, 2]);
      expect(stellen.size).toBe(2);
    });

    it(`glaubt „Ja“ nur mit richtiger Prüffrage, sonst Regelmenü und Einsteigerstufe (${sprache})`, () => {
      for (const falsch of [0, 2, 3]) {
        const verlauf = spiele(dachboden(sprache), "ambrose_erwacht", (wahlen) => {
          if (REGELN_JA.includes(wahlen[0] ?? "")) return 0;
          return wissensfrage(wahlen) ? falsch : wahlen.length - 1; // Menü: genug, dann gleich spielen
        });
        expect(verlauf.einsteiger).toEqual([1]);
        expect(verlauf.punkte).toEqual([]);
      }
    });

    it(`gibt für falsche Antworten zu Rochade und en passant keine Punkte (${sprache})`, () => {
      const json = dachboden(sprache);
      const punkte = (rochade: number, enPassant: number) =>
        spiele(json, "ambrose_erwacht", (wahlen) => {
          const frage = wissensfrage(wahlen);
          if (!frage) return 0;
          return [frage[1], rochade, enPassant][frage[0]] ?? 0;
        }).variablen.selbsteinschaetzung;
      for (const falsch of [0, 2, 3]) expect(punkte(0, falsch)).toBe(0);
      for (const falsch of [1, 2, 3]) expect(punkte(falsch, 1)).toBe(1);
    });

    it(`erklärt alle Figuren und bietet danach die Probe an (${sprache})`, () => {
      const json = dachboden(sprache);
      let menue = 0;
      const regel: Wahl = (wahlen) => {
        if (REGELN_JA.includes(wahlen[0] ?? "")) return 2;
        if (wahlen.length === 5) return menue++ === 0 ? 0 : 4; // Regelmenü: erst Figuren, dann genug
        if (wahlen.length === 8) return 0; // Figurenmenü: alle der Reihe nach
        return 0; // Probe: „Ja, zeig her.“
      };
      const verlauf = spiele(json, "ambrose_erwacht", regel);
      expect(verlauf.runden).toEqual([MATT]);
      expect(verlauf.variablen.regelnKenntnis).toBe(0);
    });
  }
});
