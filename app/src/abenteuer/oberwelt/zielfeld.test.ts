/**
 * Tests für oberwelt/zielfeld.ts mit den echten Karten: Schläft die Zielfigur, führt
 * der Pfeil nicht zum Einstieg der Quest zurück (N77, 25.12.2026: Port Delacroix, 22 Uhr, Pfeil von
 * der Werkstatt in die Turnhalle und wieder zurück).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import orte from "../../../../inhalte/abenteuer/orte.json";
import quests from "../../../../inhalte/abenteuer/quests.json";
import type { Spieldaten } from "../daten/laden";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { zielfeld } from "./zielfeld";
import type { Weltdaten } from "./weltdaten";

const INHALTE = join(import.meta.dirname, "../../../../inhalte/abenteuer");
const lies = (datei: string) => JSON.parse(readFileSync(join(INHALTE, datei), "utf8")) as object;
vi.mock("../paket/paketlader", () => ({
  liesPaketJson: (datei: string) => Promise.resolve(lies(datei)),
}));

const QUEST = "portDelacroix.wiederaufbau";
const WERKSTATT = "portDelacroix.werkstatt";
const TURNHALLE = "portDelacroix.turnhalle";
const MINUTEN = 60;

/** Die Musikhaus-Quest, deren zweiter Schritt zu Céleste führt; angenommen bei Miss Odile. */
const daten = {
  ...orte,
  runden: [],
  begegnungen: [],
  quests: quests.quests.map((q) =>
    q.kennung === QUEST
      ? {
          ...q,
          schritte: q.schritte.map((s) => ({
            ...s,
            umwege: [],
            ziel: { karte: WERKSTATT, objekt: "celeste" },
          })),
        }
      : q,
  ),
} as unknown as Spieldaten;

/** Die Karte ohne die Schlafenden, wie sie nach Uhr und Geschichte aufgestellt ist. */
function ohne(karte: object, name: string | null): object {
  const { layers } = karte as { layers: { objects?: { name: string }[] }[] };
  return {
    ...karte,
    layers: layers.map((e) =>
      e.objects ? { ...e, objects: e.objects.filter((o) => o.name !== name) } : e,
    ),
  };
}

function pfeil(kennung: string, stunde: number, schlaeft: string | null) {
  const ort = daten.orte.find((o) => o.kennung === "portDelacroix");
  const datei = ort?.karten.find((k) => k.kennung === kennung)?.datei ?? "";
  const welt = { daten, ort, kennung, karte: ohne(lies(datei), schlaeft) };
  const stand = {
    dialogvariablen: {},
    quests: [{ kennung: QUEST, schritt: 1, angenommen: "", erledigt: null }],
    verfolgteQuest: QUEST,
    spieluhr: stunde * MINUTEN,
  };
  return zielfeld(welt as unknown as Weltdaten, stand as unknown as Abenteuerstand);
}

describe("zielfeld", () => {
  it("zeigt tags auf Céleste und aus der Turnhalle zu ihr", async () => {
    expect(await pfeil(WERKSTATT, 12, null)).not.toBeNull();
    expect(await pfeil(TURNHALLE, 12, null)).not.toBeNull();
  });

  it("zeigt nachts in der Werkstatt nirgends hin statt zurück zu Miss Odile", async () => {
    expect(await pfeil(WERKSTATT, 23, "celeste")).toBeNull();
  });
});
