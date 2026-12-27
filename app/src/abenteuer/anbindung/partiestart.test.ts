// Partieauftrag → Partieeinstellung (docs/spiel/04_Architektur.md, Abschnitt 3, Schritt 3).
import { describe, expect, it } from "vitest";
import type { Gegnerprofil } from "../schnittstelle/gegnerprofil";
import type { Partieauftrag } from "../schnittstelle/partie";
import { GRUNDSTELLUNG, eroeffnungAus, farbeAus, partieeinstellungAus } from "./partiestart";

const AMBROSE: Gegnerprofil = {
  kennung: "mapleFalls.ambrose",
  name: "figur.ambrose.name",
  rolle: "story",
  portraet: "portraets/ambrose.webp",
  staerke: { art: "aktuell", versatz: 0 },
  gewichte: { ungenau: 1.2 },
  stil: "angreifer",
  eroeffnung: {
    art: "fest",
    eroeffnungen: ["praxis:King's Gambit", "praxis:Italian Game"],
    abweichung: 30,
  },
  steckbrief: [],
};

/** Feste Eröffnungen mit eigener Liste für Schwarz (wie Clara in gegner.json). */
const FEST_MIT_SCHWARZ = {
  art: "fest",
  eroeffnungen: ["praxis:Weiß A", "praxis:Weiß B"],
  alsSchwarz: ["praxis:Schwarz A"],
  abweichung: 0,
} as const;

const AUFTRAG: Partieauftrag = {
  kennung: "mapleFalls.ersteLektion#1",
  begegnung: "mapleFalls.ersteLektion",
  profil: AMBROSE,
  zustand: { haeufigkeitsfaktor: 1, grund: null, analysiert: false, ueberheblich: 1 },
  staerke: {
    zielElo: 800,
    stufenJePhase: { eroeffnung: 3, mittelspiel: 3, endspiel: 3 },
    haeufigkeit: 1.17,
  },
  farbe: "white",
  format: { art: "partie" },
  startstellung: { art: "grundstellung" },
  deck: { karten: [] },
  kartenErlaubt: false,
  zaehltFuerApp: true,
  uhr: null,
};

describe("partieeinstellungAus", () => {
  it("spielt den Story-Gegner als eigene Stufe mit Stil, ohne Hilfen, ungewertet", () => {
    const e = partieeinstellungAus(AUFTRAG, true, () => 0);
    expect(e.startFen).toBe(GRUNDSTELLUNG);
    expect(e.bot).toBeNull();
    expect(e.botName).toBe("figur.ambrose.name");
    expect(e.stilname).toBe("angreifer");
    expect(e.stufenJePhase).toEqual({ eroeffnung: 3, mittelspiel: 3, endspiel: 3 });
    expect(e.haeufigkeit).toBe(1.17);
    expect(e.gewichte).toEqual({ ungenau: 1.2 });
    expect(e.eroeffnung).toBe("praxis:King's Gambit");
    expect(e.gewertet).toBe(false);
    expect(e.hilfen).toEqual({ symbole: false, werkzeuge: false });
    expect(e.ruecknahmeErlaubt).toBe(false);
    expect(e.maia).toBe(true);
    // Das Porträt reist mit, damit die Spielhülle den Gegner im Kopf zeigen kann (docs/spiel/18).
    expect(e.abenteuer).toEqual({
      kennung: "mapleFalls.ersteLektion#1",
      zaehltFuerApp: true,
      portraet: "portraets/ambrose.webp",
    });
  });

  it("Konzernspieler spielen ohne Maia, Stilmischungen nehmen den ersten Stil als Namen", () => {
    const zero: Gegnerprofil = {
      ...AMBROSE,
      menschlich: false,
      stil: { positionsspieler: 120, vereinfacher: 80 },
      eroeffnung: { art: "frei" },
    };
    const e = partieeinstellungAus({ ...AUFTRAG, profil: zero }, true);
    expect(e.maia).toBeUndefined();
    expect(e.stilname).toBe("positionsspieler");
    expect(e.stilmix).toEqual({ positionsspieler: 120, vereinfacher: 80 });
    expect(e.eroeffnung).toBeNull();
  });

  it("eine Vorgabestellung hat keine Eröffnung und bleibt die FEN", () => {
    const ohneSpringer = "rnbqkb1r/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    const e = partieeinstellungAus(
      { ...AUFTRAG, startstellung: { art: "fen", fen: ohneSpringer } },
      false,
    );
    expect(e.startFen).toBe(ohneSpringer);
    expect(e.eroeffnung).toBeNull();
  });

  it("wertet nur Aufträge mit appWertung aus der Grundstellung (A2 seit 8.12.2026)", () => {
    expect(partieeinstellungAus({ ...AUFTRAG, appWertung: true }, false).gewertet).toBe(true);
    const fen = "rnbqkb1r/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    const vorgabe = { ...AUFTRAG, appWertung: true, startstellung: { art: "fen" as const, fen } };
    expect(partieeinstellungAus(vorgabe, false).gewertet).toBe(false);
  });

  it("Uhr nur, wenn der Auftrag eine hat (Sekunden → Millisekunden)", () => {
    const e = partieeinstellungAus({ ...AUFTRAG, uhr: { sekunden: 300, zuschlag: 2 } }, false);
    expect(e.uhr).toEqual({ grundzeitMs: 300_000, zuschlagMs: 2000 });
  });
});

describe("eroeffnungAus und farbeAus", () => {
  it("wählt mit dem Zufall eine der festen Eröffnungen", () => {
    expect(eroeffnungAus(AMBROSE, GRUNDSTELLUNG, () => 0.99)).toBe("praxis:Italian Game");
    expect(
      eroeffnungAus({ ...AMBROSE, eroeffnung: { art: "praxis" } }, GRUNDSTELLUNG, () => 0),
    ).toBe("praxis");
  });

  it("nimmt mit Schwarz die Eröffnungen „alsSchwarz“, sonst die Liste für Weiß", () => {
    // Spieltest Akt 1 (Bündel 9): Clara kündigt die frühe Dame an, auch wenn sie Schwarz hat.
    const clara: Gegnerprofil = {
      ...AMBROSE,
      eroeffnung: { ...FEST_MIT_SCHWARZ },
    };
    expect(eroeffnungAus(clara, GRUNDSTELLUNG, () => 0, "black")).toBe("praxis:Schwarz A");
    expect(eroeffnungAus(clara, GRUNDSTELLUNG, () => 0, "white")).toBe("praxis:Weiß A");
  });

  it("gibt einem Bot der App seine feste Eröffnung aus dem Profil", () => {
    const profil: Gegnerprofil = {
      ...AMBROSE,
      staerke: { art: "bot", bot: "clara" },
      eroeffnung: { ...FEST_MIT_SCHWARZ },
    };
    const e = partieeinstellungAus({ ...AUFTRAG, profil }, false, () => 0);
    expect(e.bot).toBe("clara");
    expect(e.eroeffnung).toBe("praxis:Schwarz A");
    expect(e.eroeffnungSystem).toBeUndefined();
    const system = { ...profil, eroeffnung: { ...FEST_MIT_SCHWARZ, system: true } };
    expect(
      partieeinstellungAus({ ...AUFTRAG, profil: system }, false, () => 0).eroeffnungSystem,
    ).toBe(true);
  });

  it("würfelt die Farbe nur bei „zufall“", () => {
    expect(farbeAus("black", () => 0)).toBe("black");
    expect(farbeAus("zufall", () => 0.2)).toBe("white");
    expect(farbeAus("zufall", () => 0.7)).toBe("black");
  });
});

describe("Varianten und Stärkewechsel (Akt 4)", () => {
  it("geben Variante und Stärkewechsel an die Partie weiter", () => {
    const e = partieeinstellungAus(
      { ...AUFTRAG, variante: "blind", abgelenktAb: { halbzug: 40, faktor: 1.5 } },
      false,
    );
    expect(e.abenteuer?.variante).toBe("blind");
    expect(e.abenteuer?.abgelenktAb).toEqual({ halbzug: 40, faktor: 1.5 });
  });
});

describe("Partieformen der Runde 6", () => {
  it("geben Kandidaten, Buch und Bruch, Gehör und Kulisse an die Partie weiter", () => {
    const e = partieeinstellungAus(
      {
        ...AUFTRAG,
        variante: "gehoer",
        lehrpartie: true,
        kandidaten: ["e5", "f6", "Nf6"],
        buchbruch: { linie: ["e4", "e5"], stufe: 2 },
        kulisse: "wegCrossroadsPinewood.riesenbaeume",
      },
      false,
    );
    expect(e.abenteuer).toMatchObject({
      variante: "gehoer",
      lehrpartie: true,
      kandidaten: ["e5", "f6", "Nf6"],
      buchbruch: { linie: ["e4", "e5"], stufe: 2 },
      kulisse: "wegCrossroadsPinewood.riesenbaeume",
    });
  });
});
