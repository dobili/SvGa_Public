/**
 * Dauertest Weidetiere und Tiere am Boden über alle Karten (Befund des Autors, 29.11.2026: „Kühe
 * außerhalb des Gatters und auf dem Zaun“).
 *
 * Rechnet die Plätze jeder Schar wie die App (scharwahl.ts, scharplaetze, mit der Weite aus
 * tierarten.json wie belebungsschicht.ts) gegen die begehbaren Felder der Karte (begehbar.ts):
 * 1. Weidetiere (Kuh und Rind, Pferd, Schaf, Ziege, Esel, Schwein): Jedes Tier der Herde hat ein
 *    freies Startfeld und einen ganz freien Laufweg (kein Zaun, keine Mauer, kein Möbel mit
 *    Kollision), alle stehen diesseits des Zauns beim ersten Tier, und keins fällt weg (die Herde
 *    passt ins Gatter). Ziel und Stand: 0 Befunde.
 * 2. Alle übrigen Tiere am Boden: Das erste Tier steht auf einem freien Feld (0 Befunde). Wege mit
 *    Hindernis (das Tier kehrt davor um, tierweg.ts, versperrt) und weggefallene Tiere einer Schar
 *    zählt WEGE_MIT_HINDERNIS_HOECHSTENS (29.11.2026 noch 23, am selben Abend alle 23 Wege in den
 *    Szenen freigelegt: Stand 0, bleibt 0).
 * Abhilfe: Feld, `von` und `bis` des Objekts in der Szene (inhalte/abenteuer/szenen/) verlegen,
 * dann Kartenbau.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { begehbar, sperrkacheln, type Sperrangabe, type Tiledkarte } from "./begehbar";
import { liesBelebung, type Belebung } from "./belebung";
import { betreteneFelder, scharplaetze, type Freiabfrage } from "./scharwahl";
import { scharGroesse, tierartVon, TIERBILDER } from "./tiere";
import { amBoden } from "./tierweg";

const KACHEL = 16;
const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
/** Arten, die auf der Weide stehen und hinter einem Zaun bleiben müssen. */
const WEIDETIERE = ["kuh", "pferd", "schaf", "ziege", "esel", "schwein"];
/** Wegfelder mit Hindernis und weggefallene Tiere (Stand 29.11.2026 abends: 0, bleibt 0). */
const WEGE_MIT_HINDERNIS_HOECHSTENS = 0;

const katalog: Record<string, Sperrangabe> = {};
for (const datei of readdirSync(new URL("moebel/", INHALTE))) {
  if (!datei.endsWith(".json")) continue;
  const inhalt = readFileSync(new URL(`moebel/${datei}`, INHALTE), "utf8");
  Object.assign(katalog, (JSON.parse(inhalt) as { moebel: Record<string, Sperrangabe> }).moebel);
}

/** Alle Karten mit ihren Tieren am Boden und der Abfrage „frei“. */
function karten(): { datei: string; frei: Freiabfrage; tiere: Belebung[] }[] {
  return readdirSync(new URL("karten/", INHALTE))
    .filter((d) => d.endsWith(".json"))
    .map((datei) => {
      const karte = JSON.parse(
        readFileSync(new URL(`karten/${datei}`, INHALTE), "utf8"),
      ) as Tiledkarte;
      const frei = begehbar(karte, sperrkacheln(karte, katalog, KACHEL));
      return { datei, frei, tiere: liesBelebung(karte).filter(amBoden) };
    });
}

/** Die Plätze der Schar wie in der App (Weite wie belebungsschicht.ts). */
function plaetzeVon(v: Belebung, frei: Freiabfrage): { art: string | null; plaetze: Belebung[] } {
  const art = tierartVon(v.name, v.bild);
  const bild = art ? TIERBILDER[art] : undefined;
  const weite = bild ? Math.ceil((bild.breite * bild.massstab) / KACHEL) : 1;
  return { art, plaetze: scharplaetze(v, scharGroesse(v.name), weite, frei) };
}

/** Die gesperrten Felder, die ein Tier betritt, als Text „(x, y)“. */
function gesperrt(v: Belebung, frei: Freiabfrage): string[] {
  return betreteneFelder(v)
    .filter((f) => !frei(f.x, f.y))
    .map((f) => `(${f.x}, ${f.y})`);
}

describe("Weidetiere bleiben im Gatter (29.11.2026: Kühe auf dem Zaun)", () => {
  it("jedes Weidetier steht und geht nur auf freien Feldern, die ganze Herde passt", () => {
    const befunde: string[] = [];
    for (const { datei, frei, tiere } of karten()) {
      for (const v of tiere) {
        const { art, plaetze } = plaetzeVon(v, frei);
        if (!art || !WEIDETIERE.includes(art)) continue;
        if (plaetze.length < scharGroesse(v.name))
          befunde.push(`${datei}: ${v.name} nur ${plaetze.length} von ${scharGroesse(v.name)}`);
        for (const [i, p] of plaetze.entries()) {
          const zu = gesperrt(p, frei);
          if (zu.length) befunde.push(`${datei}: ${v.name} Nr. ${i + 1} auf ${zu.join(" ")}`);
        }
      }
    }
    expect(befunde).toEqual([]);
  });

  it("jedes Tier am Boden beginnt auf einem freien Feld, Wege mit Hindernis werden weniger", () => {
    const start: string[] = [];
    const hindernis: string[] = [];
    for (const { datei, frei, tiere } of karten()) {
      for (const v of tiere) {
        if (!frei(v.feld.x, v.feld.y))
          start.push(`${datei}: ${v.name} auf (${v.feld.x}, ${v.feld.y})`);
        const { plaetze } = plaetzeVon(v, frei);
        const zu = gesperrt(v, frei);
        if (zu.length) hindernis.push(`${datei}: ${v.name} Weg über ${zu.join(" ")}`);
        if (plaetze.length < scharGroesse(v.name))
          hindernis.push(`${datei}: ${v.name} nur ${plaetze.length} von ${scharGroesse(v.name)}`);
      }
    }
    expect(start).toEqual([]);
    expect(hindernis.length, hindernis.join("\n")).toBeLessThanOrEqual(
      WEGE_MIT_HINDERNIS_HOECHSTENS,
    );
  });
});
