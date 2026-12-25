/**
 * Tests für kartenfazit.ts und die Karten, die es nutzen (Kartenprobe 25.12.2026): „Hier nicht“ wie
 * in der App, Plan des Erkennungsbilds, Regeln des Endspielkompasses, Zahl der Pfeile je
 * Flüsterkarte, Schweigen des freien Mentor-Zugs.
 */
import { describe, expect, it } from "vitest";
import kartendatei from "../../../../inhalte/abenteuer/karten.json";
import type { Bewerter } from "../../engine/ruhe";
import { abbildung } from "../../schach/buchabbildungen.testhilfe";
import type { Kartensorte } from "../schnittstelle/karten";
import type { Partie } from "../../spiel/partie";
import type { Partiekarten } from "../schnittstelle/spielstand";
import { mentoranzeige } from "./kartenablauf";
import { stimmenDerKarte } from "./kartenstimme";
import { fluestern } from "./kartenwirken";
import { drohung, werkzeugkarte } from "./kartenwirkungen";

const SORTEN = kartendatei.karten as unknown as Kartensorte[];
const GRUND = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
/** Bauernendspiel ohne Freibauer, beide Könige im Lager. */
const BAUERN = "6k1/5ppp/8/8/8/8/5PPP/6K1 w - - 0 40";

describe("Hier nicht: Die Karte bleibt in der Hand", () => {
  it.each([
    ["k2-zielbilanz", BAUERN, "Hier nicht: Es ist Endspiel."],
    ["k1-angriffsregel", BAUERN, "Hier nicht: Es ist Endspiel."],
    ["k8-regeln", GRUND, "Hier nicht: Es ist Eröffnung."],
    ["k8-opposition", GRUND, "Hier nicht:"],
    ["k5-figuren", BAUERN, "Hier nicht:"],
    ["k9-turmbegriffe", BAUERN, "hier fehlt der Turm oder der Freibauer"],
    ["k8-elementarmatt", GRUND, "Kein Elementarmatt"],
    ["k9-erkennungsbilder", GRUND, "Kein Bild der Tabelle passt"],
  ])("%s", (werkzeug, fen, grund) => {
    const anzeige = werkzeugkarte(fen, werkzeug, "white");
    expect(anzeige.gilt).toBe(false);
    expect(anzeige.markierungen).toEqual([]);
    expect(anzeige.text).toContain(grund);
  });

  it("„Was droht?“ im Schach rechnet nichts und bleibt in der Hand", async () => {
    const nie: Bewerter = { bewerte: () => Promise.reject(new Error("nicht rechnen")) };
    const anzeige = await drohung("4k3/8/8/8/8/8/4r3/4K3 w - - 0 1", nie);
    expect(anzeige.gilt).toBe(false);
    expect(anzeige.text).toContain("Du stehst im Schach");
  });

  it("eine echte Auskunft kostet: kein Warnsignal, alle vier Faktoren gleich", () => {
    const signale = werkzeugkarte(
      "8/5pk1/6p1/8/4P3/5PK1/8/8 w - - 0 40",
      "k7-warnsignale",
      "white",
    );
    expect(signale.gilt).toBeUndefined();
    expect(signale.text).toContain("Es steht keines auf dem Brett");
    const faktoren = werkzeugkarte(GRUND, "k3-faktorenbilanz", "white");
    expect(faktoren.gilt).toBeUndefined();
    expect(faktoren.text).toContain("Alle vier Faktoren");
  });
});

describe("Sätze, die mehr sagen als das Fazit", () => {
  it("Erkennungsbild nennt den Plan (Abb. 9.8, Lucena: Brückenbau)", () => {
    const text = werkzeugkarte(abbildung("9.8").fen, "k9-erkennungsbilder", "white").text;
    expect(text).toContain("Lucena-Stellung");
    expect(text).toContain("Brückenbau");
  });

  it("Endspielkompass nennt die Regeln, zu denen etwas zu sehen ist, sonst sagt er es", () => {
    const freibauer = "6k1/5ppp/8/8/P7/8/5PPP/6K1 w - - 0 40";
    const text = werkzeugkarte(freibauer, "k8-regeln", "white").text;
    expect(text).toContain("Regel 4 (Tausche klug)");
    expect(text).toContain("Regel 6 (Rechne bis zur Umwandlung)");
    expect(text).not.toContain("an dieser Stellung geprüft");
    expect(text).not.toContain("Regel 2");
  });

  it("kein Endspiel des Buches bekommt den leeren Satz „Sechs Regeln … geprüft“", () => {
    for (const nummer of ["8.2", "8.19", "9.3", "9.8", "9.15"])
      expect(werkzeugkarte(abbildung(nummer).fen, "k8-regeln", "white").text, nummer).not.toContain(
        "an dieser Stellung geprüft",
      );
  });
});

describe("Flüstern und Klares Flüstern", () => {
  it.each([
    ["fluestern", 3],
    ["klaresFluestern", 2],
  ])("%s fragt die Engine nach so vielen Zügen, wie karten.json sagt: %i", async (kennung, n) => {
    const wirkung = SORTEN.find((s) => s.kennung === kennung)?.wirkung;
    if (wirkung?.art !== "fluestern") throw new Error(kennung);
    let gefragt = 0;
    const zaehler: Bewerter = {
      bewerte: (_fen, _zeit, varianten) => {
        gefragt = varianten;
        return Promise.reject(new Error("genug"));
      },
    };
    await fluestern(GRUND, wirkung.kandidaten, zaehler).catch(() => undefined);
    expect(gefragt).toBe(n);
  });
});

describe("Mentor-Zug", () => {
  const sorte = SORTEN.find((s) => s.kennung === "mentorzug") as Kartensorte;
  const lage = {
    sorte,
    partie: "capitalArena.halbfinale#1",
    spruch: null,
    gegner: { sprecher: null, name: "" },
    ambroseDa: true,
    ersterSpruch: false,
  };

  it("steht nach dem Neuladen wieder da, bis der Spieler selbst zieht", () => {
    const zug = (san: string, von: "leser" | "engine") => ({ san, von });
    const partie = (zuege: object[]) =>
      ({ einstellung: { startFen: GRUND }, zuege }) as unknown as Partie;
    const karten = (dazu: object = {}) =>
      ({
        deck: ["mentorzug"],
        gespielt: [{ kennung: "mentorzug", stufe: "mittel", halbzug: 2, ...dazu }],
      }) as unknown as Partiekarten;
    const bisher = [zug("e4", "leser"), zug("e5", "engine"), zug("Nf3", "leser")];
    const antwort = [...bisher, zug("Nc6", "engine")];
    for (const zuege of [bisher, antwort]) {
      const bild = mentoranzeige(partie(zuege), karten());
      expect(bild?.markierungen).toEqual([{ typ: "pfeil", farbe: "gold", von: "g1", nach: "f3" }]);
      expect(bild?.text).toBe("Ich spiele Sf3.");
    }
    expect(mentoranzeige(partie([...antwort, zug("Bb5", "leser")]), karten())).toBeNull();
    expect(mentoranzeige(partie(antwort), karten({ frei: true }))).toBeNull();
  });

  it("frei im Halbfinale (R29) spricht Ambrose keine Zugzeile, sonst eine", () => {
    expect(stimmenDerKarte({ ...lage, frei: true })).toEqual([]);
    expect(stimmenDerKarte({ ...lage, frei: false })).toHaveLength(1);
  });
});
