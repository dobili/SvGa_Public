/**
 * Rätsel wiederholen sich nicht (Befund des Autors, 10.12.2026): Simulation über alle Runden der
 * Geschichte (runden.json in ihrer Reihenfolge) mit den echten Trainerdaten der App und einer
 * Wertung, die von 600 auf 1700 steigt. Geprüft wird die Regel aus regeln/aufgabengedaechtnis.ts:
 * Eine Aufgabe kommt nur wieder, wenn im Band ihrer Runde (gleiches Thema, Schwierigkeit höchstens
 * eine Stufe von der Zielstufe) keine ungesehene mehr übrig war. Buchübungen sind fest (R31) und
 * zählen nicht. Zum Vergleich zählt der Test, wie oft sich Aufgaben ohne Gedächtnis wiederholten.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type {
  Endspielaufgabe,
  Fallenaufgabe,
  Strukturaufgabe,
  Taktikaufgabe,
} from "../../daten/trainerdaten";
import { alsZusatzaufgabe, zusatzeintraegeAus } from "../../training/zusatzaufgaben";
import type { Spieldaten } from "../daten/laden";
import { auftragFuerRunde } from "../oberwelt/auftraege";
import { mitGesehen, STAERKEBAND, type Aufgabengedaechtnis } from "../regeln/aufgabengedaechtnis";
import { leererAbenteuerstand } from "../regeln/spielstand";
import type { Aufgabenauftrag } from "../schnittstelle/aufgaben";
import {
  kennungDerAufgabe,
  rundenaufgaben,
  zufallDerRunde,
  type Rundenaufgabe,
  type Weitere,
} from "./rundenaufgaben";

const APP = join(__dirname, "..", "..", "..");
const lies = <T>(pfad: string): T => JSON.parse(readFileSync(join(APP, pfad), "utf8")) as T;
const aufgabenAus = <T>(datei: string) =>
  lies<{ aufgaben: T[] }>(`public/daten/de/trainer/${datei}`).aufgaben;

const TAKTIK = aufgabenAus<Taktikaufgabe>("taktik.json");
const ZUSAETZE = (zusatzeintraegeAus(lies("public/daten/zusatzaufgaben.json")) ?? []).flatMap(
  (e) => alsZusatzaufgabe(e) ?? [],
);
const WEITERE: Weitere = {
  fallen: aufgabenAus<Fallenaufgabe>("falle.json"),
  strukturen: aufgabenAus<Strukturaufgabe>("struktur.json"),
  endspiele: aufgabenAus<Endspielaufgabe>("endspiel.json"),
};
const INHALTE = join(APP, "..", "inhalte", "abenteuer");
const DATEN = {
  runden: JSON.parse(readFileSync(join(INHALTE, "runden.json"), "utf8")).runden,
  orte: JSON.parse(readFileSync(join(INHALTE, "orte.json"), "utf8")).orte,
} as unknown as Spieldaten;
const WERTUNG_VON = 600;
const WERTUNG_BIS = 1700;
const STUNDE_MS = 3_600_000;
/** So viele Aufgaben fasst „alle Kandidaten“ einer Runde sicher. */
const ALLE = 100_000;

/** Schwierigkeit einer Aufgabe der Runde. */
function schwierigkeit(r: Rundenaufgabe): number {
  return r.art === "zusatz" ? r.aufgabe.aufgabe.schwierigkeit : r.aufgabe.schwierigkeit;
}

/** Die Buchübungen der Runde (fest, R31): zählen nicht als Wiederholung. */
function istBuchuebung(r: Rundenaufgabe, auftrag: Aufgabenauftrag): boolean {
  if (r.art !== "taktik" || r.aufgabe.herkunft.quelle !== "buch") return false;
  return auftrag.buchuebungen.includes(r.aufgabe.herkunft.uebung ?? "");
}

/** Alle Kandidaten der Runde im Band (ohne Gedächtnis, ohne Buchübungen). */
function kandidatenImBand(auftrag: Aufgabenauftrag): string[] {
  const alle = rundenaufgaben(
    { ...auftrag, anzahl: ALLE, buchuebungen: [] },
    TAKTIK,
    ZUSAETZE,
    zufallDerRunde(auftrag.kennung),
    WEITERE,
  );
  return alle
    .filter((r) => Math.abs(schwierigkeit(r) - auftrag.schwierigkeit) <= STAERKEBAND)
    .map(kennungDerAufgabe);
}

/** Spielt alle Runden der Reihe nach; Ausgabe: Wiederholungen und Verstöße gegen die Regel. */
function simuliere(mitGedaechtnis: boolean): { wiederholt: number; verstoesse: string[] } {
  let gesehen: Aufgabengedaechtnis = {};
  let wiederholt = 0;
  const verstoesse: string[] = [];
  const runden = DATEN.runden.filter((r) => !r.erinnerung && !r.buchraetsel);
  runden.forEach((runde, i) => {
    const wertung = WERTUNG_VON + ((WERTUNG_BIS - WERTUNG_VON) * i) / runden.length;
    const stand = { ...leererAbenteuerstand(new Date(0), "Kim", wertung, false), wertung };
    const auftrag = auftragFuerRunde(runde.kennung, DATEN, stand);
    if (!auftrag) return;
    const zufall = zufallDerRunde(`${auftrag.runde}#${i}`);
    const gedaechtnis = mitGedaechtnis ? gesehen : {};
    const aufgaben = rundenaufgaben(auftrag, TAKTIK, ZUSAETZE, zufall, WEITERE, gedaechtnis);
    const gewaehlt = new Set(aufgaben.map(kennungDerAufgabe));
    const frei = kandidatenImBand(auftrag).filter((k) => !(k in gesehen) && !gewaehlt.has(k));
    for (const a of aufgaben) {
      const id = kennungDerAufgabe(a);
      if (istBuchuebung(a, auftrag) || !(id in gesehen)) continue;
      wiederholt += 1;
      if (frei.length > 0) verstoesse.push(`${runde.kennung}: ${id}, frei wären ${frei[0]}`);
    }
    gesehen = mitGesehen(gesehen, [...gewaehlt], i * STUNDE_MS);
  });
  return { wiederholt, verstoesse };
}

describe("Aufgabengedächtnis über die ganze Geschichte", () => {
  it("keine Wiederholung, solange das Band ungesehene Aufgaben hat", () => {
    const mit = simuliere(true);
    const ohne = simuliere(false);
    expect(mit.verstoesse).toEqual([]);
    expect(mit.wiederholt).toBeLessThan(ohne.wiederholt);
  });
});
