/**
 * Dauertest: Die Zielfigur jedes offenen Questschritts steht zu jeder Stunde an ihrem Platz (Befund
 * des Autors, 25.12.2026, Werkstatt in Port Delacroix: mittags war Henri am Gebäckstand, der Pfeil
 * zeigte zur Tür, und niemand sagte, wann er wiederkommt).
 *
 * Geprüft wird mit den echten Daten und der Regel der App (tagesaufstellung.ts, Regel 1): je Schritt
 * jeder Quest, Haupt- wie Nebenquest, sein Ziel und das Ziel jedes Umwegs, zu 24 Stunden. Nachts
 * dürfen Leute schlafen (regeln/nachtsheim.ts), deshalb zählen die Stunden von TAG_AB bis TAG_BIS.
 * Grenze: Wen der Schritt braucht, aber nicht als Ziel nennt, sieht dieser Test nicht; das meldet
 * pipeline/abenteuer/pfeilneben.cjs (das Gespräch am Ziel bringt den Schritt nicht voran).
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Ortdaten, Questdaten, Spieldaten } from "../daten/laden";
import type { Tagesablaeufe } from "../regeln/tagesablauf";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { geschichtslage } from "./tagesaufstellung";
import { zielangabe, type Zielangabe } from "./zielsuche";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const lies = (datei: string): object =>
  JSON.parse(readFileSync(new URL(datei, INHALTE), "utf8")) as object;
const daten = {
  ...lies("quests.json"),
  ...lies("orte.json"),
  ...lies("runden.json"),
  ...lies("begegnungen.json"),
} as unknown as Spieldaten;
const ablaeufe = lies("tagesablaeufe.json") as unknown as Tagesablaeufe;

const TAG_AB = 7;
const TAG_BIS = 21;
/** Stand nach dem Beitritt zum Schachteam: vorher wartet Juno an festen Orten (fest_auf). */
const IM_CLUB = { junoGetroffen: true, clubBeigetreten: true };
/** Schritte, zu denen der Stand der Geschichte mehr verlangt: Kennung des Falls → Variablen. */
const DAZU: Readonly<Record<string, Readonly<Record<string, boolean>>>> = {
  // Juno wartet nach dem Verbot mit dem Rad draußen; der Aufbruch nach Riverton ist da vorbei.
  "ironwood.turnier Schritt 2, Ziel 2: juno": { aufbruchGesehen: true, verbotGesehen: true },
};

type Schritt = Questdaten["schritte"][number];

/** Die Stunden am Tag, zu denen die Figur dieses Ziels nicht an ihrem Platz festgehalten ist. */
function luecken(name: string, quest: Questdaten, i: number, ziel: Zielangabe): number[] {
  const schritt = quest.schritte[i];
  const variablen = { ...IM_CLUB, ...DAZU[name] };
  const kennung = ziel.ort ?? ziel.karte?.split(".")[0];
  const ort = daten.orte.find((o) => o.kennung === kennung);
  const figur = ort?.figuren.find((f) => f.kennung === `${ort.kennung}.${ziel.objekt ?? ""}`);
  if (!ort || !figur) return [];
  const nur = { ...schritt, ziel, umwege: [] } as unknown as Schritt;
  const schritte = quest.schritte.map((s, n) => (n === i ? nur : s));
  const welt = { ...daten, quests: [{ ...quest, schritte }] } as unknown as Spieldaten;
  const laufend = { kennung: quest.kennung, schritt: i, angenommen: "", erledigt: null };
  const stand = { dialogvariablen: variablen, quests: [laufend] } as unknown as Abenteuerstand;
  // Ohne Karte am Ziel (Steller einer Runde): irgendeine Karte des Orts, an der sie steht.
  const karten = ziel.karte ? [ziel.karte] : ort.karten.map((k) => k.kennung);
  const steht = (karte: string, stunde: number): boolean => {
    const lage = geschichtslage(karte, ort as Ortdaten, stand, welt, variablen, ablaeufe, stunde);
    const person = lage.zuordnung.get(ziel.objekt ?? "");
    return person === undefined || lage.fest.has(person);
  };
  return Array.from({ length: TAG_BIS - TAG_AB }, (_, n) => TAG_AB + n).filter(
    (stunde) => !karten.some((karte) => steht(karte, stunde)),
  );
}

const faelle = daten.quests.flatMap((q) =>
  q.schritte.flatMap((s, i) => {
    const eigenes = zielangabe({ ...s, umwege: [] } as unknown as Schritt, daten);
    const ziele = [eigenes, ...(s.umwege ?? []).map((u) => u.ziel as Zielangabe)];
    return ziele.flatMap((z, n) =>
      z?.objekt ? [[`${q.kennung} Schritt ${i + 1}, Ziel ${n + 1}: ${z.objekt}`, q, i, z]] : [],
    );
  }),
) as [string, Questdaten, number, Zielangabe][];

describe("Zielfiguren zu jeder Stunde des Tages", () => {
  it("alle an ihrem Platz", () => {
    const befunde = faelle.flatMap(([name, q, i, z]) => {
      const fehlt = luecken(name, q, i, z);
      return fehlt.length > 0 ? [`${name} fehlt um ${fehlt.join(", ")} Uhr`] : [];
    });
    expect(befunde).toEqual([]);
  });

  it("prüft auch wirklich Figuren mit Tagesablauf (Henri als Umweg)", () => {
    const henri = faelle.find(([name]) => name.includes("henri"));
    expect(henri?.[0]).toContain("portDelacroix.wiederaufbau");
  });
});
