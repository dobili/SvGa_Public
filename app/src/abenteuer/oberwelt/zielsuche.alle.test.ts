/**
 * Dauertest Pfeilziele aller Quests (Befund des Autors, 10.12.2026: „Erinnerung: London, 1851“ im
 * Tagebuch gewählt, kein Pfeil): Für jeden Schritt jeder Quest, Haupt- wie Nebenquest, und für
 * jeden seiner Umwege ergibt die Zielsuche der App (zielsuche.ts: Schrittziel, sonst Einstieg der
 * Quest) ein Ziel auf einer Karte, die der Held zu Fuß oder mit Bus und Zug erreicht (Ausgänge wie
 * zielwege.ts, ohne Bedingungen), und das Objekt steht auf dieser Karte. Erwartet: 0 Befunde.
 * Die Lage im Spiel (verfolgte Quest, Kartenwechsel) prüft zielsuche.test.ts.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Questdaten, Spieldaten } from "../daten/laden";
import { kartenbildAus, questeinstieg, zielangabe, zielkarte, type Kartenbild } from "./zielsuche";
import type { Zielangabe } from "./zielsuche";
import { ausgangsziel } from "./zielwege";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const lies = <T>(pfad: string): T => JSON.parse(readFileSync(new URL(pfad, INHALTE), "utf8")) as T;

const daten = {
  quests: lies<{ quests: Spieldaten["quests"] }>("quests.json").quests,
  orte: lies<{ orte: Spieldaten["orte"] }>("orte.json").orte,
  runden: lies<{ runden: Spieldaten["runden"] }>("runden.json").runden,
  begegnungen: lies<{ begegnungen: Spieldaten["begegnungen"] }>("begegnungen.json").begegnungen,
} as unknown as Spieldaten;

/** Hier beginnt ein neues Spiel (Einleitung vor dem Haus, dann das Zimmer). */
const SPIELBEGINN = "mapleFalls.zimmer";

/** Die Kartenbilder aller Orte aus den Dateien (alle Fassungen). */
function alleKartenbilder(): Kartenbild[] {
  return daten.orte.flatMap((ort) =>
    ort.karten.map((k) => {
      const pfade = [k.datei, ...Object.values(k.zustaende ?? {})];
      return kartenbildAus(
        k.kennung,
        pfade.map((p) => lies<object>(p)),
        (name) => ausgangsziel(daten, ort, k.kennung, name),
      );
    }),
  );
}

/** Alle Karten, die vom Spielbeginn über Ausgänge erreichbar sind. */
function erreichbar(bilder: readonly Kartenbild[]): ReadonlySet<string> {
  const gesehen = new Set([SPIELBEGINN]);
  const offen = [SPIELBEGINN];
  for (let i = 0; i < offen.length; i++) {
    const hier = bilder.find((b) => b.kennung === offen[i]);
    for (const a of hier?.ausgaenge ?? []) {
      if (gesehen.has(a.nach)) continue;
      gesehen.add(a.nach);
      offen.push(a.nach);
    }
  }
  return gesehen;
}

/** Ziele eines Schritts, wie der Pfeil sie versucht: je Umweg und ohne Umweg, dann der Einstieg. */
function varianten(quest: Questdaten, i: number): { name: string; ziele: Zielangabe[] }[] {
  const schritt = quest.schritte[i];
  if (!schritt) return [];
  const einstieg = questeinstieg(quest, daten);
  const ohne = zielangabe(schritt, daten);
  const umwege = (schritt.umwege ?? []).map((u, k) => ({ name: `umweg${k + 1}`, ziel: u.ziel }));
  return [{ name: "", ziel: ohne }, ...umwege].map((v) => ({
    name: v.name,
    ziele: [v.ziel, einstieg].filter((z): z is Zielangabe => z !== null),
  }));
}

describe("Pfeilziele aller Quests", () => {
  const bilder = alleKartenbilder();
  const zuFuss = erreichbar(bilder);
  /** Trifft der Pfeil mit diesem Ziel etwas: erreichbare Karte, Objekt darauf (falls genannt)? */
  const trifft = (z: Zielangabe): boolean => {
    const karte = zielkarte(z, bilder);
    if (!karte || !zuFuss.has(karte)) return false;
    return !z.objekt || (bilder.find((b) => b.kennung === karte)?.objekte.has(z.objekt) ?? false);
  };

  it("Spielbeginn erreicht die Orte der Welt", () => {
    expect(zuFuss.size).toBeGreaterThan(100);
  });

  it("jeder Schritt jeder Quest ergibt ein Pfeilziel auf einer erreichbaren Karte", () => {
    const befunde = daten.quests.flatMap((q) =>
      q.schritte.flatMap((_, i) =>
        varianten(q, i)
          .filter((v) => !v.ziele.some(trifft))
          .map(
            (v) =>
              `${q.kennung} Schritt ${i + 1}${v.name ? ` ${v.name}` : ""}: ${JSON.stringify(v.ziele)}`,
          ),
      ),
    );
    expect(befunde).toEqual([]);
  });

  it("Erinnerung London: Schrittziel unerreichbar, der Pfeil zeigt auf die große Uhr", () => {
    const q = daten.quests.find((x) => x.kennung === "riverton.flashbackLondon");
    const ziele = q ? (varianten(q, 0)[0]?.ziele ?? []) : [];
    // Einstieg seit 13.12.2026 der Glockenschlag (uhr_schlag), sein Auslöser ist die große Uhr.
    expect(ziele).toContainEqual(
      expect.objectContaining({ karte: "riverton.bahnhofshalle", objekt: "grosseUhr" }),
    );
  });
});
