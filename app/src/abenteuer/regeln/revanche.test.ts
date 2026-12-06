// Revanche aus der Gegnergalerie (6.12.2026): ohne Folgen für die Geschichte, nur die Bilanz zählt;
// der Partieauftrag spielt in der Stärke der Geschichte, ohne Karten.
import { describe, expect, it } from "vitest";
import { auftragDerRevanche } from "../oberwelt/revanchestart";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { begegnungDerRevanche, gegnerDerRevanche } from "./revanche";
import { standNachPartie } from "./rueckweg";
import { ergebnisMit } from "./erfolge.testhilfe";
import { leererStand, SPIELDATEN } from "./sammlung.testhilfe";

const JETZT = new Date("2026-12-06T12:00:00.000Z");

describe("Revanche", () => {
  it("liest den Gegner aus der Begegnung", () => {
    expect(begegnungDerRevanche("ironwood.bigJoe")).toBe("revanche.ironwood.bigJoe");
    expect(gegnerDerRevanche("revanche.ironwood.bigJoe")).toBe("ironwood.bigJoe");
    expect(gegnerDerRevanche("ironwood.clubkampf")).toBeNull();
  });

  it("ändert nach dem Sieg weder Münzen noch Wertung, Protokoll oder Variablen", () => {
    const vorher: Abenteuerstand = {
      ...leererStand(),
      muenzen: 40,
      laufendePartie: "revanche.ironwood.bigJoe#abc",
      laufendeWertung: { zielElo: 1300, zaehlt: true, zustand: null },
    };
    const r = standNachPartie(
      vorher,
      ergebnisMit("sieg", {}, "revanche.ironwood.bigJoe#abc"),
      SPIELDATEN,
    );
    expect(r.nadel).toBeNull();
    expect(r.stand.muenzen).toBe(40);
    expect(r.stand.wertung).toBe(vorher.wertung);
    expect(r.stand.protokoll).toEqual([]);
    expect(r.stand.dialogvariablen).toEqual(vorher.dialogvariablen);
    expect(r.stand.laufendePartie).toBeNull();
    expect(r.stand.laufendeWertung).toBeNull();
    expect(r.stand.revanchen).toEqual([
      {
        gegner: "ironwood.bigJoe",
        ausgang: "sieg",
        beendet: ergebnisMit("sieg").beendet,
        staerkevergleich: { gegner: 1300, held: vorher.wertung },
      },
    ]);
  });

  it("baut den Auftrag: ganze Partie ohne Karten, zählt für die App, Bedenkzeit nach Wahl", () => {
    const a = auftragDerRevanche("ironwood.bigJoe", SPIELDATEN, leererStand(), JETZT, () => 0);
    expect(a).toMatchObject({
      begegnung: "revanche.ironwood.bigJoe",
      kartenErlaubt: false,
      zaehltFuerApp: true,
      zeitwahl: true,
      format: { art: "partie" },
      startstellung: { art: "grundstellung" },
    });
    expect(a?.kennung.startsWith("revanche.ironwood.bigJoe#")).toBe(true);
  });

  it("bietet keine Revanche gegen ausgenommene oder unbekannte Gegner", () => {
    expect(auftragDerRevanche("mapleFalls.ambrose", SPIELDATEN, leererStand(), JETZT)).toBeNull();
    expect(auftragDerRevanche("gibtEsNicht", SPIELDATEN, leererStand(), JETZT)).toBeNull();
  });
});
