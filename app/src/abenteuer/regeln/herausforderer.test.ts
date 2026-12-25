// Herausforderungen: Bots der App als Figuren der Welt (docs/spiel/33_Botbegegnungen.md).
import { tSpiel } from "../texte/texte";
import { describe, expect, it } from "vitest";
import { GEGNER } from "../../engine/gegner";
import { BOT_STAERKE } from "../../engine/botstaerke-daten";
import { partieeinstellungAus } from "../anbindung/partiestart";
import type { Partieauftrag } from "../schnittstelle/partie";
import { zielElo } from "./gegnerstaerke";
import {
  alleHerausforderer,
  begegnungDesBots,
  bildDesBots,
  botDerBegegnung,
  botDerFigur,
  einschaetzung,
  figurDesBots,
  grob,
  gruppeDesHerausforderers,
  herausfordererMuenzen,
  herausfordererVariablen,
  herausforderungen,
  staerkeDesHerausforderers,
  variablenstamm,
} from "./herausforderer";

describe("Namen", () => {
  it("führt Bot, Figur, Bild und Begegnung ineinander über", () => {
    expect(figurDesBots("oma-erna")).toBe("botOmaErna");
    expect(bildDesBots("oma-erna")).toBe("bot-oma-erna");
    expect(begegnungDesBots("frau-prof-reich")).toBe("herausforderer.frauProfReich");
    expect(botDerFigur("botOmaErna")?.kennung).toBe("oma-erna");
    expect(botDerBegegnung("herausforderer.frauProfReich")?.kennung).toBe("frau-prof-reich");
    expect(variablenstamm("oma-erna")).toBe("HerausfordererOmaErna");
  });

  it("findet keinen Bot hinter anderen Namen", () => {
    expect(botDerFigur("botanikerin")).toBeNull();
    expect(botDerFigur("sam")).toBeNull();
    expect(botDerFigur("botNiemand")).toBeNull();
    expect(botDerBegegnung("mapleFalls.skaterJo")).toBeNull();
  });

  it("geht für alle Bots hin und zurück", () => {
    for (const g of GEGNER) {
      expect(botDerFigur(figurDesBots(g.kennung))?.kennung).toBe(g.kennung);
      expect(botDerBegegnung(begegnungDesBots(g.kennung))?.kennung).toBe(g.kennung);
      // Kennungen wie in gegner.json (Schema: Ort.Figur in camelCase) und gültige Ink-Namen.
      expect(begegnungDesBots(g.kennung)).toMatch(/^[a-z][a-zA-Z0-9]*\.[a-z][a-zA-Z0-9]*$/);
    }
  });
});

describe("Einschätzung", () => {
  it("stuft nach dem Abstand Bot minus Leser", () => {
    expect(einschaetzung(1000, 500)).toBe("leicht");
    expect(einschaetzung(600, 332)).toBe("machbar");
    expect(einschaetzung(600, 702)).toBe("ebenbuertig");
    expect(einschaetzung(600, 800)).toBe("schwer");
    expect(einschaetzung(600, 1100)).toBe("sehrSchwer");
    expect(einschaetzung(600, 1300)).toBe("aussichtslos");
  });

  it("fasst grob zusammen", () => {
    expect(grob("machbar")).toBe("leichter");
    expect(grob("ebenbuertig")).toBe("gleich");
    expect(grob("aussichtslos")).toBe("staerker");
  });

  it("setzt die Variablen nur für Bots", () => {
    expect(herausfordererVariablen("botTom", 600)).toEqual({
      einschaetzung: "machbar",
      einschaetzungGrob: "leichter",
    });
    expect(herausfordererVariablen("sam", 600)).toEqual({});
  });
});

describe("Stärke wie in der App", () => {
  it("nimmt die gemessene Zahl, die Stufen und die Häufigkeit des Bots", () => {
    const tom = GEGNER.find((g) => g.kennung === "tom");
    if (!tom) throw new Error("Tom fehlt");
    expect(staerkeDesHerausforderers(tom)).toEqual({
      zielElo: BOT_STAERKE.tom,
      stufenJePhase: { eroeffnung: 1, mittelspiel: 1, endspiel: 1 },
      haeufigkeit: tom.haeufigkeit,
    });
    // Gleich, welche Wertung der Leser hat: Der Bot passt sich nicht an.
    const wertung = { aktuell: 1800, eingang: 1500 };
    expect(zielElo({ art: "bot", bot: "tom" }, wertung)).toBe(BOT_STAERKE.tom);
  });

  it("jeder Bot heißt in den Spieltexten wie in der App (Liste im Tagebuch)", () => {
    for (const g of GEGNER) expect(tSpiel(`figur.${figurDesBots(g.kennung)}.name`)).toBe(g.name);
  });

  it("startet die Partie mit dem Bot der App statt einer eigenen Stufe", () => {
    const auftrag: Partieauftrag = {
      kennung: "herausforderer.yusuf#1",
      begegnung: "herausforderer.yusuf",
      profil: {
        kennung: "herausforderer.yusuf",
        name: "figur.botYusuf.name",
        rolle: "herausforderer",
        portraet: "portraets/bot-yusuf.svg",
        staerke: { art: "bot", bot: "yusuf" },
        gewichte: { ungenau: 2 },
        stil: "taktiker",
        eroeffnung: { art: "praxis" },
        steckbrief: [],
      },
      zustand: { haeufigkeitsfaktor: 1.4, grund: null, analysiert: false, ueberheblich: 1 },
      staerke: {
        zielElo: 702,
        stufenJePhase: { eroeffnung: 1, mittelspiel: 1, endspiel: 1 },
        haeufigkeit: 1,
      },
      farbe: "black",
      format: { art: "partie" },
      startstellung: { art: "grundstellung" },
      deck: { karten: [] },
      kartenErlaubt: false,
      zaehltFuerApp: true,
      uhr: null,
    };
    const e = partieeinstellungAus(auftrag, false, () => 0);
    expect(e.bot).toBe("yusuf");
    expect(e.stufenJePhase).toEqual({ eroeffnung: 1, mittelspiel: 1, endspiel: 1 });
    // Gewichte, Häufigkeit und Stil holt die Partie aus der Liste der App (botzug.ts).
    expect(e.gewichte).toBeUndefined();
    expect(e.haeufigkeit).toBeUndefined();
    expect(e.stilname).toBeUndefined();
    expect(e.abenteuer?.kennung).toBe("herausforderer.yusuf#1");
    expect(e.eigeneFarbe).toBe("black");
  });
});

describe("Münzen und Liste", () => {
  const sieg = { gegner: "herausforderer.yusuf", ergebnis: { ausgang: "sieg" } };

  it("zahlt nur den ersten Sieg, nach der Gruppe", () => {
    expect(herausfordererMuenzen([], "herausforderer.yusuf", "sieg")).toBe(15);
    expect(herausfordererMuenzen([sieg], "herausforderer.yusuf", "sieg")).toBe(0);
    expect(herausfordererMuenzen([], "herausforderer.yusuf", "niederlage")).toBe(0);
    expect(herausfordererMuenzen([], "mapleFalls.skaterJo", "sieg")).toBe(0);
  });

  it("zahlt in jeder Gruppe 5 Münzen je Gruppennummer, Spaß-Bots wie Gruppe 1", () => {
    // Bot-Welle 8 und 9 (2.12.2026): alle 84 Bots stehen in der Welt; Gruppe 10 bringt 50.
    expect(alleHerausforderer()).toBe(84);
    const jeGruppe = new Map<number, number>();
    for (const bot of GEGNER) {
      const gruppe = gruppeDesHerausforderers(bot);
      jeGruppe.set(gruppe, (jeGruppe.get(gruppe) ?? 0) + 1);
      const muenzen = herausfordererMuenzen([], begegnungDesBots(bot.kennung), "sieg");
      expect(muenzen).toBe(5 * gruppe);
    }
    expect([...jeGruppe.keys()].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(jeGruppe.get(1)).toBe(12);
    expect(herausfordererMuenzen([], "herausforderer.gmBerglund", "sieg")).toBe(50);
    expect(herausfordererMuenzen([], "herausforderer.kiki", "sieg")).toBe(5);
  });

  it("listet getroffene Bots mit Siegen, nach Stärke", () => {
    const liste = herausforderungen({
      getroffenBotYusuf: true,
      getroffenBotTom: true,
      siegeHerausfordererTom: 2,
      ausgangHerausfordererYusuf: "niederlage",
    });
    expect(liste.map((h) => [h.bot.kennung, h.siege, h.zuletzt])).toEqual([
      ["tom", 2, ""],
      ["yusuf", 0, "niederlage"],
    ]);
  });
});
