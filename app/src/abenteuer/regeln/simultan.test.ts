/** Tests für simultan.ts: mehrere Duelle hintereinander mit Gesamtwertung (Runde 6). */
import { describe, expect, it } from "vitest";
import daten from "../../../../inhalte/abenteuer/begegnungen.json";
import formen from "../../../../inhalte/abenteuer/partieformen.json";
import { abenteuerstandAus } from "../../speicher/abenteuerstandLesen";
import { leererAbenteuerstand } from "./spielstand";
import { laufendesSimultan, nachSimultanpartie, starteSimultan } from "./simultan";

const TAFEL = {
  kennung: "wegGhostCapital.simultan",
  begegnungen: ["wegGhostCapital.brett1", "wegGhostCapital.brett2", "wegGhostCapital.brett3"],
  mindestens: 2,
};

describe("Simultan", () => {
  it("führt Brett für Brett und wertet am Ende", () => {
    let v = starteSimultan({}, TAFEL);
    expect(laufendesSimultan(v)).toBe(TAFEL.kennung);
    const eins = nachSimultanpartie(v, TAFEL, "wegGhostCapital.brett1", "sieg");
    expect(eins.naechste).toBe("wegGhostCapital.brett2");
    v = eins.variablen;
    const zwei = nachSimultanpartie(v, TAFEL, "wegGhostCapital.brett2", "remis");
    expect(zwei.naechste).toBe("wegGhostCapital.brett3");
    const drei = nachSimultanpartie(zwei.variablen, TAFEL, "wegGhostCapital.brett3", "sieg");
    expect(drei.naechste).toBeNull();
    expect(drei.ende).toEqual({ punkte: 2.5, bestanden: true });
    expect(drei.variablen.simultanBestanden).toBe(true);
    expect(drei.variablen.simultanPunkte).toBe(2.5);
    expect(laufendesSimultan(drei.variablen)).toBeNull();
  });

  it("besteht nicht unter der Mindestzahl und ignoriert fremde Partien", () => {
    let v = starteSimultan({}, TAFEL);
    expect(nachSimultanpartie(v, TAFEL, "anders.partie", "sieg").variablen).toBe(v);
    for (const b of TAFEL.begegnungen) {
      const schritt = nachSimultanpartie(v, TAFEL, b, "niederlage");
      v = schritt.variablen;
      if (schritt.ende) expect(schritt.ende).toEqual({ punkte: 0, bestanden: false });
    }
    expect(v.simultanBestanden).toBeUndefined();
  });

  it("Benefiz in Port Delacroix: drei Uhren, zählt nach dem ersten Durchgang immer als gespielt", () => {
    const eintrag = formen.simultan.find((s) => s.kennung === "portDelacroix.simultan");
    if (!eintrag) throw new Error("portDelacroix.simultan");
    const zeiten = eintrag.begegnungen.map((k) => {
      const b = daten.begegnungen.find((x) => x.kennung === k) as { zeit?: { sekunden: number } };
      return b.zeit?.sekunden;
    });
    expect(zeiten).toEqual([900, 480, 180]);
    let v = starteSimultan({}, eintrag);
    for (const [i, ausgang] of ["niederlage", "sieg", "niederlage"].entries())
      v = nachSimultanpartie(v, eintrag, eintrag.begegnungen[i] ?? "", ausgang).variablen;
    expect(v).toMatchObject({
      portDelacroixSimultanBestanden: true,
      portDelacroixSimultanPunkte: 1,
      simultanPunkte: 1,
    });
    expect(v.portDelacroixSimultanFehlerfrei).toBeUndefined();
  });

  it("trägt in alten Ständen die Punkte des Benefiz-Simultans mit Ort nach", () => {
    const stand = leererAbenteuerstand(new Date("2026-12-25T10:00:00Z"), "Kim", null, false);
    const geladen = (dialogvariablen: Record<string, number | boolean>) =>
      abenteuerstandAus({ ...stand, dialogvariablen })?.dialogvariablen.portDelacroixSimultanPunkte;
    const alt = { portDelacroixSimultanBestanden: true, simultanPunkte: 2.5 };
    expect(geladen(alt)).toBe(2.5);
    expect(geladen({ ...alt, portDelacroixSimultanPunkte: 0 })).toBe(2.5);
    // Schon gedankt, nie bestanden oder neu mit null Punkten: nichts zu tun.
    expect(geladen({ ...alt, simultanGedankt: true })).toBeUndefined();
    expect(geladen({ simultanPunkte: 1 })).toBeUndefined();
    expect(geladen({ ...alt, simultanPunkte: 0, portDelacroixSimultanPunkte: 0 })).toBe(0);
  });
});
