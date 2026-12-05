/**
 * Testhilfe der Sammlung (Erweiterung K): die echten Spieldaten aus inhalte/abenteuer und ein
 * Beispielstand, gemeinsam für regeln/sammlung.test.ts und oberwelt/SammlungSeite.test.tsx.
 * Warum die echten Daten: Die Tests sollen merken, wenn ein neuer Fund, Club oder eine neue
 * Variante dazukommt (Zählung „alle Funde erfasst“).
 */
import { readFileSync } from "node:fs";
import type { Spieldaten } from "../daten/laden";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { leererAbenteuerstand } from "./spielstand";

const INHALTE = new URL("../../../../inhalte/abenteuer/", import.meta.url);
const lies = <T>(pfad: string): T => JSON.parse(readFileSync(new URL(pfad, INHALTE), "utf8")) as T;

/** Alle Spieldaten, die die Sammlung liest (Läden braucht sie nicht). */
export const SPIELDATEN: Spieldaten = {
  gegner: lies<{ gegner: Spieldaten["gegner"] }>("gegner.json").gegner,
  karten: lies<{ karten: Spieldaten["karten"] }>("karten.json").karten,
  quests: lies<{ quests: Spieldaten["quests"] }>("quests.json").quests,
  orte: lies<{ orte: Spieldaten["orte"] }>("orte.json").orte,
  begegnungen: lies<{ begegnungen: Spieldaten["begegnungen"] }>("begegnungen.json").begegnungen,
  runden: lies<{ runden: Spieldaten["runden"] }>("runden.json").runden,
  funde: lies<{ funde: Spieldaten["funde"] }>("funde.json").funde,
  laeden: [],
};

const JETZT = new Date("2026-12-05T10:00:00.000Z");
const ZEIT = JETZT.toISOString();

/** Ein leerer Stand (Beginn des Spiels). */
export function leererStand(): Abenteuerstand {
  return leererAbenteuerstand(JETZT, "Kim", null, false);
}

/**
 * Der Beispielstand mitten in Akt 2: drei Funde in Maple Falls und auf der Landstraße (einer davon
 * doppelt gespeichert), eine Finch-Figur, zwei Nadeln (eine Gold), Skater Jo besiegt (zweimal,
 * zählt einmal), gegen Gus verloren, Atomschach gespielt, ein abgebrochenes Entenschach, zwei
 * dauerhafte und eine Verbrauchskarte, eine Runde bestanden und eine nicht, drei Orte besucht
 * (dazu die Erinnerung an London), eine Quest erledigt und eine offen.
 */
export function beispielstand(): Abenteuerstand {
  const fund = (kennung: string) => ({ kennung, gefunden: ZEIT });
  const sieg = (gegner: string, ausgang = "sieg") => ({
    ergebnis: { ausgang } as Abenteuerstand["protokoll"][number]["ergebnis"],
    ort: "mapleFalls",
    gegner,
  });
  const runde = (kennung: string, bestanden: boolean) => ({
    kennung,
    bestanden,
    versuche: 1,
    punkte: 0,
    moeglich: 0,
  });
  const quest = (kennung: string, erledigt: boolean) => ({
    kennung,
    schritt: 0,
    erledigt,
    angenommen: ZEIT,
    erledigtAm: erledigt ? ZEIT : null,
  });
  return {
    ...leererStand(),
    funde: [fund("initialen1952"), fund("formular1857"), fund("formular1857"), fund("finchBauerA")],
    clubs: [
      { kennung: "mapleFalls", nadel: "gold", aufgabenreihe: true, versuche: 1 },
      { kennung: "cedarCreek", nadel: "bronze", aufgabenreihe: false, versuche: 2 },
      { kennung: "riverton", nadel: null, aufgabenreihe: false, versuche: 1 },
    ],
    protokoll: [
      sieg("mapleFalls.skaterJo"),
      sieg("mapleFalls.skaterJo"),
      sieg("ironwood.gus", "niederlage"),
    ],
    dialogvariablen: {
      ausgangCrossroadsAtomschach: "niederlage",
      ausgangCrossroadsEntenschach: "abgebrochen",
    },
    karten: [
      { kennung: "fingerzeig", anzahl: 1, erhalten: ZEIT },
      { kennung: "wasDroht", anzahl: 1, erhalten: ZEIT },
      { kennung: "zweiteChance", anzahl: 3, erhalten: ZEIT },
    ],
    runden: [runde("mapleFalls.reiheSam", true), runde("mapleFalls.reiheJuno", false)],
    besuchteOrte: ["mapleFalls", "wegMapleCedar", "cedarCreek", "erinnerungLondon"],
    quests: [quest("mapleFalls.einzug", true), quest("mapleFalls.dasBrett", false)],
  };
}
