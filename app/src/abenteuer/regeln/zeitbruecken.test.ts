/** Tests der Zeitbrücken (regeln/zeitbruecken.ts). */
import { describe, expect, it } from "vitest";
import {
  brueckentakt,
  faelligeBruecke,
  liesZeitbruecken,
  nachBruecke,
  type Zeitbruecke,
} from "./zeitbruecken";

const JOE: Zeitbruecke = {
  kennung: "joeRuftAn",
  wenn: "studientageGesehen und nicht joeAngerufen",
  dialog: "ironwood-aussen.joe_ruft_an",
  sekunden: 60,
  klang: null,
};
const WARD: Zeitbruecke = {
  kennung: "wardWoche",
  wenn: "brueckeWardGesehen und nicht victorKriseGesehen",
  dialog: "summit-city-huette.victor_krise",
  sekunden: 60,
  karte: "summitCity.huette",
};
const NACH_STUDIENTAGEN = { studientageGesehen: true };
const FREI = { karte: "ironwood.aussen", variablen: NACH_STUDIENTAGEN, frei: true };

describe("Zeitbrücken", () => {
  it("liest vollständige Einträge und lässt Unvollständiges weg", () => {
    const roh = { eintraege: [JOE, { kennung: "kaputt" }, { ...JOE, sekunden: 0 }] };
    expect(liesZeitbruecken(roh)).toEqual([JOE]);
    expect(liesZeitbruecken(null)).toEqual([]);
  });

  it("zählt nur freie Spielzeit, solange die Bedingung gilt", () => {
    let uhren = brueckentakt({}, [JOE], FREI, 250);
    expect(uhren).toEqual({ joeRuftAn: 250 });
    uhren = brueckentakt(uhren, [JOE], { ...FREI, frei: false }, 250);
    expect(uhren).toEqual({ joeRuftAn: 250 });
    uhren = brueckentakt(uhren, [JOE], { ...FREI, variablen: {} }, 250);
    expect(uhren).toEqual({ joeRuftAn: 250 });
  });

  it("löst nach der vollen Spanne aus, nicht vorher", () => {
    expect(
      faelligeBruecke({ joeRuftAn: 59_999 }, [JOE], "ironwood.aussen", NACH_STUDIENTAGEN),
    ).toBe(null);
    expect(
      faelligeBruecke({ joeRuftAn: 60_000 }, [JOE], "ironwood.aussen", NACH_STUDIENTAGEN),
    ).toBe(JOE);
  });

  it("endet, wenn der Dialog seine Variable gesetzt hat", () => {
    const danach = { ...NACH_STUDIENTAGEN, joeAngerufen: true };
    expect(faelligeBruecke({ joeRuftAn: 90_000 }, [JOE], "ironwood.aussen", danach)).toBe(null);
  });

  it("mit Karte: zählt und löst nur dort aus (Wunsch von S2)", () => {
    const vars = { brueckeWardGesehen: true };
    const draussen = { karte: "summitCity.aussen", variablen: vars, frei: true };
    expect(brueckentakt({ wardWoche: 1000 }, [WARD], draussen, 250)).toEqual({ wardWoche: 1000 });
    const drinnen = { ...draussen, karte: "summitCity.huette" };
    expect(brueckentakt({}, [WARD], drinnen, 250)).toEqual({ wardWoche: 250 });
    expect(faelligeBruecke({ wardWoche: 60_000 }, [WARD], "summitCity.aussen", vars)).toBe(null);
    expect(faelligeBruecke({ wardWoche: 60_000 }, [WARD], "summitCity.huette", vars)).toBe(WARD);
  });

  it("mit Orten: zählt und löst nur auf Karten dieser Orte aus (Befund 20.12.2026)", () => {
    const daheim: Zeitbruecke = { ...JOE, orte: ["mapleFalls"] };
    const imWerk = { ...FREI, karte: "ironwood.umkleide" };
    expect(brueckentakt({}, [daheim], imWerk, 250)).toEqual({});
    expect(brueckentakt({}, [daheim], { ...FREI, karte: "mapleFalls.park" }, 250)).toEqual({
      joeRuftAn: 250,
    });
    expect(
      faelligeBruecke({ joeRuftAn: 60_000 }, [daheim], "ironwood.aussen", NACH_STUDIENTAGEN),
    ).toBe(null);
    expect(
      faelligeBruecke({ joeRuftAn: 60_000 }, [daheim], "mapleFalls.aussen", NACH_STUDIENTAGEN),
    ).toBe(daheim);
    expect(liesZeitbruecken({ eintraege: [{ ...JOE, orte: [3] }] })).toEqual([]);
  });

  it("beginnt nach dem Auslösen von vorn", () => {
    expect(nachBruecke({ joeRuftAn: 60_000, andere: 5 }, "joeRuftAn")).toEqual({
      joeRuftAn: 0,
      andere: 5,
    });
  });
});
