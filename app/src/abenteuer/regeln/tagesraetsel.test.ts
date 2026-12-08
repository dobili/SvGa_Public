/**
 * Tests zum Tagesrätsel (regeln/tagesraetsel.ts, 6.12.2026): feste Wahl aus dem Datum (Kennung ohne
 * Zeitstempel, Thema reihum), frei ab der ersten bestandenen Clubrunde, ein gewerteter Versuch je
 * Tag, Serie über Monats-, Jahreswechsel und Schalttag, Münzen mit Zuschlag am siebten Tag, und
 * ein Rückschritt der Uhr bringt nichts.
 * Regel: Kapitel 12, Trainingsmethodik (jeden Tag ein wenig Taktik).
 */
import { describe, expect, it } from "vitest";
import { leererAbenteuerstand } from "./spielstand";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import {
  SERIENZUSCHLAG,
  TAGESRAETSEL,
  TAGESRAETSEL_MUENZEN,
  TAGESRAETSELVARIABLEN,
  THEMEN_DES_TAGES,
  auftragDesTagesraetsels,
  serieHeute,
  standNachTagesraetsel,
  tagDesAuftrags,
  tagesraetselFrei,
  tagesraetselMuenzen,
  tagesraetselOffen,
  themaDesTages,
  vortag,
} from "./tagesraetsel";

/** Ein Stand mit Variablen des Tagesrätsels. */
function stand(variablen: Record<string, string | number | boolean> = {}): Abenteuerstand {
  const leer = leererAbenteuerstand(new Date(2026, 11, 1), "Alex", 1000, false);
  return { ...leer, dialogvariablen: { ...leer.dialogvariablen, ...variablen } };
}

/** Variablen: zuletzt gespielt am Tag, Serie. */
function gespielt(am: string, serie: number) {
  return { [TAGESRAETSELVARIABLEN.am]: am, [TAGESRAETSELVARIABLEN.serie]: serie };
}

describe("Wahl aus dem Datum", () => {
  it("derselbe Tag gibt denselben Auftrag, ohne Zeitstempel in der Kennung", () => {
    const a = auftragDesTagesraetsels("2026-12-06", 2);
    const b = auftragDesTagesraetsels("2026-12-06", 2);
    expect(a).toEqual(b);
    expect(a.kennung).toBe("tagesraetsel#2026-12-06");
    expect(a.runde).toBe(TAGESRAETSEL);
    expect(a.anzahl).toBe(1);
    expect(a.themen).toEqual([themaDesTages("2026-12-06")]);
    expect(tagDesAuftrags(a.kennung)).toBe("2026-12-06");
    expect(tagDesAuftrags("mapleFalls.reiheSam#k3")).toBeNull();
  });

  it("das Thema wechselt täglich reihum, auch über den Jahreswechsel", () => {
    expect(themaDesTages("1970-01-01")).toBe(THEMEN_DES_TAGES[0]);
    const tage = ["2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"];
    const themen = tage.map(themaDesTages);
    for (let i = 1; i < themen.length; i++) {
      const vorher = THEMEN_DES_TAGES.indexOf(themen[i - 1] ?? "");
      expect(themen[i]).toBe(THEMEN_DES_TAGES[(vorher + 1) % THEMEN_DES_TAGES.length]);
    }
  });
});

describe("Kalender", () => {
  it("Vortag über Monats-, Jahreswechsel und Schalttag", () => {
    expect(vortag("2027-01-01")).toBe("2026-12-31");
    expect(vortag("2027-03-01")).toBe("2027-02-28");
    expect(vortag("2028-03-01")).toBe("2028-02-29");
  });

  it("frei erst nach der ersten bestandenen Clubrunde", () => {
    expect(tagesraetselFrei(stand())).toBe(false);
    const runde = {
      kennung: "mapleFalls.reiheSam",
      bestanden: true,
      versuche: 1,
      punkte: 3,
      moeglich: 3,
    };
    expect(tagesraetselFrei({ runden: [runde] })).toBe(true);
    expect(tagesraetselFrei({ runden: [{ ...runde, bestanden: false }] })).toBe(false);
    // Ambroses Probe auf dem Dachboden (Selbsteinschätzung) schaltet nichts frei.
    const probe = { ...runde, kennung: "mapleFalls.ambroseMatt", punkte: 1, moeglich: 1 };
    expect(tagesraetselFrei({ runden: [probe] })).toBe(false);
  });

  it("offen nur nach dem zuletzt gewerteten Tag; Uhr zurück zählt nicht", () => {
    const v = gespielt("2026-12-05", 1);
    expect(tagesraetselOffen({}, "2026-12-06")).toBe(true);
    expect(tagesraetselOffen(v, "2026-12-06")).toBe(true);
    expect(tagesraetselOffen(v, "2026-12-05")).toBe(false);
    expect(tagesraetselOffen(v, "2026-12-01")).toBe(false);
  });

  it("die Serie reißt nach einem ausgelassenen Tag ab", () => {
    const v = gespielt("2026-12-05", 4);
    expect(serieHeute(v, "2026-12-05")).toBe(4);
    expect(serieHeute(v, "2026-12-06")).toBe(4);
    expect(serieHeute(v, "2026-12-07")).toBe(0);
  });
});

describe("Wertung", () => {
  it("Münzen: gelöst 10, am siebten Tag mit Zuschlag, verfehlt nichts", () => {
    expect(tagesraetselMuenzen(true, 3)).toBe(TAGESRAETSEL_MUENZEN);
    expect(tagesraetselMuenzen(true, 7)).toBe(TAGESRAETSEL_MUENZEN + SERIENZUSCHLAG);
    expect(tagesraetselMuenzen(true, 14)).toBe(TAGESRAETSEL_MUENZEN + SERIENZUSCHLAG);
    expect(tagesraetselMuenzen(false, 7)).toBe(0);
  });

  it("gestern gespielt: Serie zählt weiter, Münzen kommen dazu", () => {
    const vorher = stand(gespielt("2026-12-31", 6));
    const { stand: nach, ergebnis } = standNachTagesraetsel(vorher, true, "2027-01-01");
    expect(ergebnis).toMatchObject({ geloest: true, gewertet: true, serie: 7, muenzen: 30 });
    expect(nach.muenzen).toBe(vorher.muenzen + 30);
    expect(nach.dialogvariablen[TAGESRAETSELVARIABLEN.am]).toBe("2027-01-01");
    expect(nach.dialogvariablen[TAGESRAETSELVARIABLEN.serie]).toBe(7);
  });

  it("verfehlt zählt für die Serie, bringt aber keine Münzen; Lücke beginnt neu", () => {
    const { ergebnis: verfehlt } = standNachTagesraetsel(
      stand(gespielt("2026-12-05", 2)),
      false,
      "2026-12-06",
    );
    expect(verfehlt).toMatchObject({ geloest: false, serie: 3, muenzen: 0, gewertet: true });
    const { ergebnis: neu } = standNachTagesraetsel(
      stand(gespielt("2026-12-01", 9)),
      true,
      "2026-12-06",
    );
    expect(neu.serie).toBe(1);
  });

  it("zweiter Versuch am selben Tag und Rückschritt der Uhr: nichts", () => {
    const vorher = stand(gespielt("2026-12-06", 3));
    const zweiter = standNachTagesraetsel(vorher, true, "2026-12-06");
    expect(zweiter.stand).toBe(vorher);
    expect(zweiter.ergebnis).toMatchObject({ gewertet: false, muenzen: 0, serie: 3 });
    const zurueck = standNachTagesraetsel(vorher, true, "2026-12-02");
    expect(zurueck.stand).toBe(vorher);
    expect(zurueck.ergebnis.gewertet).toBe(false);
  });

  it("der Satz kommt von Ambrose, nach dem Abschied von Abernathy", () => {
    const mit = standNachTagesraetsel(stand(), true, "2026-12-06").ergebnis;
    expect(mit.sprecher).toBe("ambrose");
    expect(mit.satz).toMatch(/^tagesraetsel\.satz\.ambrose\.geloest\.[123]$/);
    const ohne = standNachTagesraetsel(
      stand({ abschiedGesehen: true }),
      false,
      "2026-12-06",
    ).ergebnis;
    expect(ohne.sprecher).toBe("abernathy");
    expect(ohne.satz).toMatch(/^tagesraetsel\.satz\.abernathy\.verfehlt\.[123]$/);
  });
});
