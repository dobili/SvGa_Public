/**
 * Dauertest „Ankunft vor der Tür“ (Befund des Autors 9.12.2026, Sammlung Nr. 30): Beim Verlassen
 * der Bibliothek in Cedar Creek stand die Heldin neben dem Gebäude auf dem Streifen zum Waschsalon
 * statt auf der Zugangstreppe. ankunft.ts wählt das freie Nachbarfeld mit dem meisten Platz; neben
 * einer schmalen Treppe ist das oft die Seite.
 *
 * Regel: Auf jeder Karte gilt für jeden Übergang in einer Fassade oder Nordwand (über allen
 * Auslöserfeldern ist gesperrt): Die Ankunft liegt vor der Tür, also unter ihr (1 bis
 * `HOECHSTENS_VOR` Felder) und in den Spalten der Tür. Behebung: `ankunft` und `blick` am Auslöser
 * (Karteneditor, ankunftsfeld.py). Liegt direkt unter der Tür keine freie Kachel (Weg an der Fassade
 * entlang, Schule Maple Falls), zählt die Seite als davor. Ausnahmen mit Grund in `GEPRUEFT` („Datei Auslöser“).
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { liesAusloeser } from "./ausloeserebene";
import { ankunftsort } from "./ankunft";
import { begehbar, sperrkacheln, type Sperrangabe, type Tiledkarte } from "./begehbar";

const KACHEL = 16;
/** So viele Felder unter der Tür darf die Ankunft liegen (Treppe vor einem Haus). */
const HOECHSTENS_VOR = 2;
const ZEITGRENZE_MS = 60000;
const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
/** „Datei Auslöser“ → Grund. Nur nach Ansicht am Bild. */
const GEPRUEFT: Readonly<Record<string, string>> = {};

function lies<T>(pfad: string): T {
  return JSON.parse(readFileSync(new URL(pfad, INHALTE), "utf8")) as T;
}

function moebelliste(): Record<string, Sperrangabe> {
  const alle: Record<string, Sperrangabe> = {};
  for (const datei of readdirSync(new URL("moebel/", INHALTE))) {
    if (datei.endsWith(".json")) {
      Object.assign(alle, lies<{ moebel: Record<string, Sperrangabe> }>(`moebel/${datei}`).moebel);
    }
  }
  return alle;
}

interface Ortseintrag {
  readonly karten: readonly {
    readonly datei: string;
    readonly zustaende?: Record<string, string>;
  }[];
  readonly ausloeser?: readonly { readonly name: string; readonly art: string }[];
}

/** Befunde einer Kartendatei: Übergänge in einer Fassade, deren Ankunft nicht davor liegt. */
function pruefeKarte(
  datei: string,
  uebergaenge: ReadonlySet<string>,
  moebel: Record<string, Sperrangabe>,
) {
  const karte = lies<Tiledkarte>(datei);
  const alle = liesAusloeser(
    karte.layers.flatMap((e) => e.objects ?? []),
    KACHEL,
  ).filter((a) => a.typ === "ausloeser" && uebergaenge.has(a.name));
  const frei = begehbar(karte, sperrkacheln(karte, moebel, KACHEL));
  const befunde: string[] = [];
  for (const name of new Set(alle.map((a) => a.name))) {
    const felder = alle.filter((a) => a.name === name);
    const fassade = felder.every((f) => f.y > 0 && !frei(f.x, f.y - 1));
    // Ist unter der Tür alles gesperrt (Weg an der Fassade entlang), geht es nur seitlich.
    const davorFrei = felder.some((f) => frei(f.x, f.y + 1));
    const ankunft = ankunftsort(karte, moebel, name, KACHEL);
    if (!fassade || !davorFrei || !ankunft || GEPRUEFT[`${datei} ${name}`]) continue;
    const unten = Math.max(...felder.map((f) => f.y));
    const spalten = felder.map((f) => f.x);
    const vor = ankunft.y - unten;
    const inSpalte = ankunft.x >= Math.min(...spalten) && ankunft.x <= Math.max(...spalten);
    if (vor < 1 || vor > HOECHSTENS_VOR || !inSpalte) {
      befunde.push(
        `${datei} ${name}: Ankunft (${ankunft.x}, ${ankunft.y}) liegt nicht vor der Tür`,
      );
    }
  }
  return befunde;
}

describe("Ankunft vor der Tür", () => {
  it(
    "die Ankunft liegt an einem Übergang in einer Fassade direkt vor der Tür",
    () => {
      const moebel = moebelliste();
      const befunde: string[] = [];
      for (const ort of lies<{ orte: Ortseintrag[] }>("orte.json").orte) {
        const uebergaenge = new Set(
          (ort.ausloeser ?? []).filter((a) => a.art === "uebergang").map((a) => a.name),
        );
        for (const k of ort.karten) {
          for (const d of [k.datei, ...Object.values(k.zustaende ?? {})]) {
            befunde.push(...pruefeKarte(d, uebergaenge, moebel));
          }
        }
      }
      expect(befunde).toEqual([]);
    },
    ZEITGRENZE_MS,
  );
});
