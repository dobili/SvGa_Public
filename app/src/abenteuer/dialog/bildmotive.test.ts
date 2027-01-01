/**
 * Dauerprüfung der Erzählbilder (Befund des Autors, 1.1.2027): Jedes `#szenenbild` der Dialoge hat eine
 * Motivangabe, und hochkant liegt sein Motiv nicht unter dem Textkasten.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { bildhub, BILDMOTIVE } from "./bildmotive";
import { szenenbildpfad } from "./szenenbild";

const DIALOGE = join(__dirname, "../../../../inhalte/abenteuer/dialoge");
/** Handy hochkant; der Kasten mit vier Zeilen und „Weiter“ beginnt bei gut 70 % der Höhe. */
const HANDY = { breite: 390, hoehe: 844, kasten: 595 };

/** Motive, die höher sind als der Platz über dem Kasten: Grund. Der Schalter zeigt das ganze Bild. */
const ZU_HOCH: Readonly<Record<string, string>> = {
  "bruecke-lagerfeuer-sterne": "Sternbild oben und die Runde am Feuer unten",
};

const pfade = new Set(
  ["de", "en"]
    .flatMap((s) => readdirSync(join(DIALOGE, s)).map((d) => join(DIALOGE, s, d)))
    .filter((d) => d.endsWith(".ink"))
    .flatMap((d) => [...readFileSync(d, "utf8").matchAll(/#szenenbild:(\w+)/g)])
    .map((m) => szenenbildpfad({ szenenbild: m[1] ?? "" }))
    .filter((p) => p !== null),
);

describe("Hauptmotiv der Erzählbilder", () => {
  it("jedes Bild der Dialoge hat eine Angabe, keine ist übrig", () => {
    const mit = Object.keys(BILDMOTIVE).map((n) => `bilder/${n}.webp`);
    expect([...pfade].filter((p) => !mit.includes(p))).toEqual([]);
    expect(mit.filter((p) => !pfade.has(p))).toEqual([]);
  });

  it("hochkant steht das Motiv ganz über dem Textkasten und ganz im Bild", () => {
    const verdeckt = Object.entries(BILDMOTIVE).filter(([name, [oben, unten]]) => {
      const hub = bildhub(`bilder/${name}.webp`, HANDY);
      const y = (p: number) => (HANDY.hoehe * p) / 100 - hub;
      return !ZU_HOCH[name] && (y(unten) > HANDY.kasten || y(oben) < 0);
    });
    expect(verdeckt.map(([name]) => name)).toEqual([]);
  });

  it("rückt nur, wenn es nötig ist, und nie das Gesicht hinaus", () => {
    const pool = "bilder/motel-pool-nacht.webp";
    expect(bildhub(pool, HANDY)).toBeGreaterThan(200);
    expect(bildhub(pool, { ...HANDY, kasten: 840 })).toBe(0);
    expect(bildhub("bilder/diner-weg.webp", HANDY)).toBe(0);
    expect(bildhub("bilder/buchpreis.webp", { ...HANDY, kasten: 300 })).toBe(60);
    expect(bildhub("bilder/unbekannt.webp", HANDY)).toBe(0);
  });
});
