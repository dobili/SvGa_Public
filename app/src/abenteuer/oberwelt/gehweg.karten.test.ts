/**
 * Dauertest und Messlauf geführte Wege (Befund des Autors, 7.12.2026, Spieltest P7): Jeder
 * `#gehe`-Moment aller Dialoge (gehmomente.json, pipeline/abenteuer/gehweg.py) wird auf allen
 * Fassungen seiner Karte mit der Wegfindung der App gerechnet (gehwegpruefung.ts). Befunde: haengt,
 * umweg, flackert, durch_moebel, ueberlappt. Ausnahmen mit Grund in GEPRUEFT; die Zahl der offenen
 * Befunde darf OBERGRENZE nicht übersteigen (Ziel 0, darf nur sinken).
 * Messlauf mit Liste, alt und neu: GEHWEG_ZEIGEN=1 npx vitest run src/abenteuer/oberwelt/gehweg.karten.test.ts
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Sperrangabe, Tiledkarte } from "./begehbar";
import {
  bereiteKarte,
  feldAus,
  rechneGang,
  ueberlappen,
  type Befund,
  type Gang,
  type Kartendaten,
  type Moment,
  type Verfahren,
} from "./gehwegpruefung";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const momente = JSON.parse(readFileSync(new URL("./gehmomente.json", import.meta.url), "utf8")) as {
  karten: Record<string, string[]>;
  momente: Moment[];
};

/** Befund (Schlüssel „Art:Datei:Zeile:wer>ziel“) → Grund, warum er bleiben darf. */
const GEPRUEFT: Readonly<Record<string, string>> = {};
/** Höchstens so viele offene Befunde (Verfahren „neu“); darf nur sinken. */
const OBERGRENZE = 1000;

const katalog: Record<string, Sperrangabe> = {};
for (const datei of readdirSync(new URL("moebel/", INHALTE))) {
  if (!datei.endsWith(".json")) continue;
  const inhalt = readFileSync(new URL(`moebel/${datei}`, INHALTE), "utf8");
  Object.assign(katalog, (JSON.parse(inhalt) as { moebel: Record<string, Sperrangabe> }).moebel);
}

const karten = new Map<string, Kartendaten>();
function karte(datei: string): Kartendaten {
  let k = karten.get(datei);
  if (!k) {
    const roh = JSON.parse(readFileSync(new URL(datei, INHALTE), "utf8")) as Tiledkarte;
    karten.set(datei, (k = bereiteKarte(datei, roh, katalog)));
  }
  return k;
}

/** Alle Gänge eines Moments: je Fassung, Startfeld des Helden und Lage des Helden. */
function gaenge(m: Moment, v: Verfahren): { gang: Gang; datei: string; held: string }[] {
  const ergebnis: { gang: Gang; datei: string; held: string }[] = [];
  for (const datei of momente.karten[m.karte] ?? []) {
    const k = karte(datei);
    for (const h of m.held) {
      const starts = m.wer === "held" ? [h] : (m.start.slice(0, 1) as (readonly number[])[]);
      for (const s of starts) {
        const gang = rechneGang(k, m, feldAus(s), feldAus(h), v);
        if (gang) ergebnis.push({ gang, datei, held: `${h[0]},${h[1]}` });
      }
    }
  }
  return ergebnis;
}

/** Alle Befunde eines Verfahrens, je Schlüssel einer (der erste). */
function befunde(v: Verfahren): Map<string, Befund> {
  const alle = new Map<string, Befund>();
  const zeilen = new Map<string, { m: Moment; g: ReturnType<typeof gaenge> }[]>();
  for (const m of momente.momente) {
    const g = gaenge(m, v);
    for (const { gang } of g)
      for (const b of gang.befunde) if (!alle.has(b.schluessel)) alle.set(b.schluessel, b);
    const zeile = `${m.datei}:${m.zeile}:${JSON.stringify(m.held)}:${JSON.stringify(m.lagen)}`;
    zeilen.set(zeile, [...(zeilen.get(zeile) ?? []), { m, g }]);
  }
  for (const wege of zeilen.values()) {
    for (let i = 0; i < wege.length; i++) {
      for (let j = i + 1; j < wege.length; j++) {
        const [a, b] = [wege[i], wege[j]];
        if (!a || !b || a.m.wer === b.m.wer) continue;
        for (const ga of a.g) {
          const gb = b.g.find((x) => x.datei === ga.datei && x.held === ga.held);
          if (!gb || !ueberlappen(ga.gang, gb.gang)) continue;
          const schluessel = `ueberlappt:${a.m.datei}:${a.m.zeile}:${a.m.wer}+${b.m.wer}`;
          alle.set(schluessel, {
            art: "ueberlappt",
            schluessel,
            text: `${ga.datei}, Held ${ga.held}`,
          });
          break;
        }
      }
    }
  }
  return alle;
}

describe("Geführte Wege (#gehe) auf den echten Karten", () => {
  it("haben höchstens OBERGRENZE offene Befunde (Ziel 0)", () => {
    const neu = befunde("neu");
    const offen = [...neu.values()].filter((b) => !GEPRUEFT[b.schluessel]);
    if (process.env.GEHWEG_ZEIGEN) {
      const alt = befunde("alt");
      const zahl = (m: Map<string, Befund>, art: string) =>
        [...m.values()].filter((b) => b.art === art).length;
      for (const art of ["haengt", "umweg", "flackert", "durch_moebel", "ueberlappt"])
        console.log(`${art}: alt ${zahl(alt, art)}, neu ${zahl(neu, art)}`);
      for (const b of alt.values()) console.log(`alt ${b.schluessel} – ${b.text}`);
      for (const b of offen) console.log(`neu ${b.schluessel} – ${b.text}`);
    }
    expect(offen.length).toBeLessThanOrEqual(OBERGRENZE);
  }, 120_000);
});
