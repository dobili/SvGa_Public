// Gegnergalerie (6.12.2026): Bilanz, eine Karte je Person (Rivale über alle Begegnungen),
// Schattenriss für Ungetroffene, Revanche nur für gespielte und nicht ausgenommene Profile.
import { describe, expect, it } from "vitest";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { bilanzAus, gegnergalerie } from "./gegnergalerie";
import { partieGegen } from "./erfolge.testhilfe";
import { leererStand, SPIELDATEN } from "./sammlung.testhilfe";

const RIVALE = "figur.victor.name";

/** Der Eintrag mit diesem Schlüssel. */
function eintragFuer(stand: Abenteuerstand, schluessel: string) {
  const e = gegnergalerie(stand, SPIELDATEN).find((x) => x.schluessel === schluessel);
  if (!e) throw new Error(`kein Eintrag ${schluessel}`);
  return e;
}

describe("bilanzAus", () => {
  it("zählt Siege, Remis und Niederlagen, Abbrüche nicht", () => {
    const a = ["sieg", "sieg", "remis", "abgebrochen", "niederlage"] as const;
    expect(bilanzAus(a.map((ausgang) => ({ ausgang })))).toEqual({
      siege: 2,
      remis: 1,
      niederlagen: 1,
    });
  });
});

describe("gegnergalerie", () => {
  it("zeigt im neuen Stand alle als Schattenriss, Geschichte vor den Herausforderern", () => {
    const alle = gegnergalerie(leererStand(), SPIELDATEN);
    expect(alle.every((e) => !e.getroffen && e.revanche === null)).toBe(true);
    const erster = alle.findIndex((e) => e.bereich === "herausforderer");
    expect(alle.slice(erster).every((e) => e.bereich === "herausforderer")).toBe(true);
    expect(alle.filter((e) => e.schluessel === RIVALE)).toHaveLength(1);
  });

  it("bündelt den Rivalen über alle Begegnungen und bietet die zuletzt gespielte an", () => {
    const stand: Abenteuerstand = {
      ...leererStand(),
      protokoll: [
        partieGegen("mapleFalls.victor", "niederlage"),
        partieGegen("summitCity.victor", "sieg"),
        partieGegen("ghostTown.victor", "abgebrochen"),
      ],
      revanchen: [{ gegner: "summitCity.victor", ausgang: "remis", beendet: "2026-12-06" }],
    };
    const e = eintragFuer(stand, RIVALE);
    expect(e.getroffen).toBe(true);
    expect(e.bilanz).toEqual({ siege: 1, remis: 1, niederlagen: 1 });
    expect(e.revanche).toBe("summitCity.victor");
    expect(e.gegner).toContain("capitalArena.victor");
  });

  it("bietet keine Revanche gegen Ambrose (sein Reisebrett), zählt die Partie aber", () => {
    const stand = { ...leererStand(), protokoll: [partieGegen("mapleFalls.ambrose", "sieg")] };
    const e = gegnergalerie(stand, SPIELDATEN).find((x) => x.gegner.includes("mapleFalls.ambrose"));
    expect(e?.getroffen).toBe(true);
    expect(e?.bilanz.siege).toBe(1);
    expect(e?.revanche).toBeNull();
  });

  it("führt einen gespielten Herausforderer mit Bilanz und Revanche", () => {
    const stand = { ...leererStand(), protokoll: [partieGegen("herausforderer.tom", "sieg")] };
    const e = eintragFuer(stand, "herausforderer.tom");
    expect(e.bereich).toBe("herausforderer");
    expect(e.bilanz.siege).toBe(1);
    expect(e.revanche).toBe("herausforderer.tom");
  });
});
