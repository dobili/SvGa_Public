// Bots der App zählen für die App-Wertung (Entscheidung A2 seit 8.12.2026), Hinweise der
// Ergebniskarte (regeln/wertungshinweis.ts).
import { describe, expect, it } from "vitest";
import type { Gegnerprofil } from "../schnittstelle/gegnerprofil";
import type { Kartenspiel } from "../schnittstelle/karten";
import type { Partieauftrag } from "../schnittstelle/partie";
import type { Abenteuerstand, Protokolleintrag } from "../schnittstelle/spielstand";
import { appWertungsklasse, zaehltFuerAppWertung, zaehltNurUeberApp } from "./appwertung";
import { kartenLassenWertung } from "./herausforderer";
import { wertungshinweise } from "./wertungshinweis";

const PROFIL = {
  kennung: "herausforderer.tom",
  name: "figur.botTom.name",
  rolle: "strasse",
  staerke: { art: "bot", bot: "tom" },
} as unknown as Gegnerprofil;

const TOM: Pick<
  Partieauftrag,
  "profil" | "format" | "startstellung" | "zaehltFuerApp" | "variante" | "uhr"
> = {
  profil: PROFIL,
  format: { art: "partie" },
  startstellung: { art: "grundstellung" },
  zaehltFuerApp: true,
  uhr: { sekunden: 600, zuschlag: 0 },
};
const FREI: Kartenspiel = { kennung: "fingerzeig", stufe: "leicht", halbzug: 0, frei: true };
const LEICHT: Kartenspiel = { kennung: "fingerzeig", stufe: "leicht", halbzug: 4 };
const MITTEL: Kartenspiel = { kennung: "fluestern", stufe: "mittel", halbzug: 6 };

describe("App-Wertung im Abenteuer", () => {
  it("zählt Bots der App aus der Grundstellung in der Zeitklasse der Uhr", () => {
    expect(appWertungsklasse(TOM)).toBe("rapid");
    expect(appWertungsklasse({ ...TOM, uhr: { sekunden: 180, zuschlag: 2 } })).toBe("blitz");
    expect(appWertungsklasse({ ...TOM, uhr: null })).toBe("rapid");
    expect(appWertungsklasse(TOM, [FREI])).toBe("rapid");
  });

  it("zählt Story-Gegner, Stellungen, Kurzformen und mittlere oder starke Karten nicht", () => {
    const story = { ...PROFIL, staerke: { art: "aktuell", versatz: 0 } } as Gegnerprofil;
    expect(appWertungsklasse({ ...TOM, profil: story })).toBeNull();
    expect(appWertungsklasse({ ...TOM, startstellung: { art: "fen", fen: "8/8/8/8" } })).toBeNull();
    expect(appWertungsklasse({ ...TOM, format: { art: "wiedereinstieg" } } as never)).toBeNull();
    expect(appWertungsklasse({ ...TOM, zaehltFuerApp: false })).toBeNull();
    expect(appWertungsklasse(TOM, [MITTEL])).toBeNull();
    // Leichte Karten lassen die Wertung (R38, Entscheidung des Autors 8.12.2026).
    expect(appWertungsklasse(TOM, [LEICHT])).toBe("rapid");
  });

  it("A rechnet nur nicht selbst, wenn die App in Schnellschach wertet", () => {
    const rapid = { laufendeWertung: laufend("rapid") };
    expect(zaehltNurUeberApp(rapid, { gespielteKarten: [], ruecknahmen: 0 })).toBe(true);
    expect(zaehltNurUeberApp(rapid, { gespielteKarten: [FREI], ruecknahmen: 0 })).toBe(true);
    expect(zaehltNurUeberApp(rapid, { gespielteKarten: [LEICHT], ruecknahmen: 0 })).toBe(true);
    expect(zaehltNurUeberApp(rapid, { gespielteKarten: [MITTEL], ruecknahmen: 0 })).toBe(false);
    expect(zaehltNurUeberApp(rapid, { gespielteKarten: [], ruecknahmen: 1 })).toBe(false);
    const blitz = { laufendeWertung: laufend("blitz") };
    expect(zaehltNurUeberApp(blitz, { gespielteKarten: [], ruecknahmen: 0 })).toBe(false);
    expect(zaehltFuerAppWertung("blitz", [], 0)).toBe(true);
    expect(zaehltFuerAppWertung(undefined, [], 0)).toBe(false);
  });

  it("nach genutzter Zeit herabgestuft: A rechnet wieder selbst", () => {
    const rapid = { laufendeWertung: laufend("rapid") };
    const zehnMinuten = { grundzeitMs: 600_000, zuschlagMs: 0, eigeneZuege: 30, begann: true };
    // 30 Züge in 1 Minute: auf 40 Züge gerechnet Bullet, die App wertet nicht mehr in Schnellschach.
    const eilig = { ...zehnMinuten, restMs: 540_000 };
    expect(
      zaehltNurUeberApp(rapid, { gespielteKarten: [], ruecknahmen: 0, uhrbilanz: eilig }),
    ).toBe(false);
    // 30 Züge in 9 Minuten: bleibt Schnellschach, zählt nur über die App.
    const ruhig = { ...zehnMinuten, restMs: 60_000 };
    expect(
      zaehltNurUeberApp(rapid, { gespielteKarten: [], ruecknahmen: 0, uhrbilanz: ruhig }),
    ).toBe(true);
  });
});

describe("Hinweise der Ergebniskarte", () => {
  it("Karten nach R38 überall", () => {
    expect(kartenLassenWertung([LEICHT, FREI])).toBe(true);
    expect(kartenLassenWertung([MITTEL])).toBe(false);
    expect(kartenLassenWertung([{ ...MITTEL, frei: true }])).toBe(true);
  });

  it("Revanche ohne Münzen, die zählt, und Partie, die auch in der App zählt", () => {
    const vorher = { laufendeWertung: laufend("rapid"), muenzen: 20 };
    const nachher = { protokoll: [eintrag("tom", "sieg"), eintrag("tom", "sieg")], muenzen: 20 };
    const ergebnis = { kennung: "herausforderer.tom#2", ausgang: "sieg" as const };
    expect(
      wertungshinweise(vorher, nachher, { ...ergebnis, gespielteKarten: [], ruecknahmen: 0 }),
    ).toEqual(["revanche", "app"]);
    // Erster Sieg mit Münzen: kein Revanchehinweis.
    const erster = { protokoll: [eintrag("tom", "sieg")], muenzen: 35 };
    expect(
      wertungshinweise(vorher, erster, { ...ergebnis, gespielteKarten: [], ruecknahmen: 0 }),
    ).toEqual(["app"]);
  });

  it("Sieg mit Karte: zählt nicht; Niederlage ohne Hinweis", () => {
    const vorher = { laufendeWertung: { ...laufend(undefined) }, muenzen: 0 };
    const nachher = { protokoll: [eintrag("bigJoe", "sieg")], muenzen: 0 };
    const sieg = { kennung: "ironwood.clubkampf#1", ausgang: "sieg" as const, ruecknahmen: 0 };
    expect(wertungshinweise(vorher, nachher, { ...sieg, gespielteKarten: [MITTEL] })).toEqual([
      "karte",
    ]);
    expect(wertungshinweise(vorher, nachher, { ...sieg, gespielteKarten: [LEICHT] })).toEqual([]);
    const niederlage = { ...sieg, ausgang: "niederlage" as const, gespielteKarten: [MITTEL] };
    expect(wertungshinweise(vorher, nachher, niederlage)).toEqual([]);
  });
});

function laufend(
  appKlasse: "rapid" | "blitz" | undefined,
): NonNullable<Abenteuerstand["laufendeWertung"]> {
  return { zielElo: 800, zaehlt: true, zustand: null, ...(appKlasse ? { appKlasse } : {}) };
}

function eintrag(gegner: string, ausgang: "sieg" | "niederlage"): Protokolleintrag {
  return { gegner, ergebnis: { ausgang } } as unknown as Protokolleintrag;
}
