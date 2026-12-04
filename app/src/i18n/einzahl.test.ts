/**
 * Test gegen Pluralfehler wie „1 results“ oder „Matt in höchstens 1 Zügen“.
 *
 * Warum: In der Prüfung rv2 (12/2026) setzten 26 Aufrufe eine Zahl mit `t` in einen Text mit
 * Mehrzahl, ohne Einzahl. Die Einzahl kommt über `tZahl` und einen Schlüssel „…Eins“
 * (i18n/sprache.ts). Dieser Test meldet jeden Aufruf `t("…", { anzahl … })`, dessen deutscher Text
 * eine Zahl vor ein Wort setzt, und prüft, dass jede Einzahl in beiden Sprachen da ist.
 * Ausnahme: eine Zahl, die nie 1 ist oder kein Zählwort hat, steht in AUSNAHMEN mit Grund.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import de from "./de.json";
import en from "./en.json";
import { ladeSprache, setzeSprache, tZahl, type Textschluessel } from "./sprache";

const SRC = resolve(__dirname, "..");
const deutsch: Readonly<Record<string, string>> = de;
const englisch: Readonly<Record<string, string>> = en;
/**
 * Ein Platzhalter mit einer Anzahl vor einem Wort, das sich mit der Zahl beugt. Wörter, die
 * gleich bleiben („von“, „richtig“, „fällig“, „Min“), zählen nicht: „1 von 3 gefunden“ stimmt.
 */
const ZAHL_VOR_WORT =
  /\{(anzahl|n|sekunden|minuten|tage|stunden)\}\s+(?!(von|bis|im|in|aus|richtig|fällig|ausgewählt|weitere|gefunden|Min)\b)\p{L}/u;
/** Aufrufe von `t` mit einem Schlüssel in Anführungszeichen. */
const AUFRUF = /\bt\(\s*"([\w.-]+)"\s*,\s*\{/g;
/** Schlüssel, die mit `t` bleiben dürfen, mit Grund. */
const AUSNAHMEN: Readonly<Record<string, string>> = {
  "faktoren.figuren": "Aufrufer wählen bei 1 schon „faktoren.figur“",
  "faktoren.ziele": "Aufrufer wählen bei 1 schon „faktoren.ziel“",
  "faktoren.drohungen": "Aufrufer wählen bei 1 schon „faktoren.drohung“",
  "todsuenden.fazit.gefunden": "Aufrufer wählt bei 1 schon „todsuenden.fazit.eine“",
  "bauern.inseln": "Aufrufer wählt bei 1 schon „bauern.insel“",
  "text.zuege": "zugzahl wählt bei 1 schon „text.einZug“",
  "text.punkte": "punktzahl wählt bei 1 schon „text.einPunkt“",
  "text.linien": "linienzahl wählt bei 1 schon „text.eineLinie“",
  "rueckblick.lerntageWenige": "nur für 2 bis WENIGE_LERNTAGE, sonst tZahl(„rueckblick.lerntage“)",
  "spielenneu.zuletzt.vorTagen": "erst ab 2 Tagen; 0 und 1 haben „heute“ und „gestern“",
};
/** Alle .ts- und .tsx-Dateien unter src/ außer Tests und dem Schach-Abenteuer. */
function quelldateien(ordner: string): string[] {
  return readdirSync(ordner).flatMap((name) => {
    const pfad = join(ordner, name);
    if (statSync(pfad).isDirectory()) return name === "abenteuer" ? [] : quelldateien(pfad);
    return /\.tsx?$/.test(name) && !/\.(test|messung)\.ts$/.test(name) ? [pfad] : [];
  });
}

describe("Einzahl", () => {
  it("kein Aufruf setzt eine Zahl mit `t` in einen Text mit Mehrzahl", () => {
    const funde = quelldateien(SRC).flatMap((datei) =>
      [...readFileSync(datei, "utf8").matchAll(AUFRUF)]
        .map((treffer) => treffer[1] ?? "")
        .filter((k) => ZAHL_VOR_WORT.test(deutsch[k] ?? "") && !(k in AUSNAHMEN))
        .filter((k) => !(`${k}Eins` in deutsch))
        .map((k) => `${datei.slice(SRC.length + 1)}: ${k}`),
    );
    expect(funde).toEqual([]);
  });

  it("jede Einzahl steht in beiden Sprachen", () => {
    const einzahlen = Object.keys(deutsch).filter((k) => k.endsWith("Eins"));
    const fehlend = einzahlen.filter((k) => !(k in englisch));
    expect(fehlend).toEqual([]);
  });

  it("Beispiele aus der Prüfung: Matt in 1, 1 Treffer, 1 result, 1 draw", async () => {
    expect(tZahl("endspiel.mattIn", 1, { zuege: 1 })).toBe("Matt in 1");
    expect(tZahl("endspiel.mattIn", 3, { zuege: 3 })).toBe("Matt in höchstens 3 Zügen");
    expect(tZahl("nachschlagenneu.glossar.treffer", 1, { anzahl: 1 })).toBe("1 Treffer");
    await ladeSprache("en");
    setzeSprache("en");
    try {
      const schluessel: Textschluessel = "nachschlagenneu.glossar.treffer";
      expect(tZahl(schluessel, 1, { anzahl: 1 })).toBe("1 result");
      expect(tZahl("endspiel.mattIn", 1, { zuege: 1 })).toBe("Mate in 1");
      expect(tZahl("rivale.bilanzRemis", 1, { n: 1 })).toBe("(1 draw)");
      expect(tZahl("rivale.bilanzRemis", 2, { n: 2 })).toBe("(2 draws)");
    } finally {
      setzeSprache("de");
    }
  });
});
