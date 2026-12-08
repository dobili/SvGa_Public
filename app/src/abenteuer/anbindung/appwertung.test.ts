// Eine mittlere oder starke Karte nimmt der Partie gegen einen Bot der App die Wertung der App (A2, 8.12.2026).
import { describe, expect, it } from "vitest";
import { LEERER_SPIELSTAND } from "../../speicher/partien";
import { neuePartie, type Partieeinstellung } from "../../spiel/partie";
import { partieeinstellungAus } from "./partiestart";
import { nachKarteInDerPartie } from "./appwertung";
import type { Partieauftrag } from "../schnittstelle/partie";

const AUFTRAG = {
  kennung: "herausforderer.tom#1",
  begegnung: "herausforderer.tom",
  profil: {
    kennung: "herausforderer.tom",
    name: "figur.botTom.name",
    rolle: "strasse",
    staerke: { art: "bot", bot: "tom" },
    gewichte: {},
    stil: "universell",
    eroeffnung: { art: "praxis" },
    steckbrief: [],
  },
  zustand: { haeufigkeitsfaktor: 1, grund: null, analysiert: false, ueberheblich: 1 },
  staerke: {
    zielElo: 600,
    stufenJePhase: { eroeffnung: 1, mittelspiel: 1, endspiel: 1 },
    haeufigkeit: 1,
  },
  farbe: "white",
  format: { art: "partie" },
  startstellung: { art: "grundstellung" },
  deck: { karten: [] },
  kartenErlaubt: true,
  zaehltFuerApp: true,
  uhr: { sekunden: 600, zuschlag: 0 },
  appWertung: true,
} as unknown as Partieauftrag;

describe("nachKarteInDerPartie", () => {
  it("mittlere/starke Karte: ungewertet; freie oder leichte Karte, fremde Partie: unverändert", () => {
    const einstellung: Partieeinstellung = partieeinstellungAus(AUFTRAG, false);
    expect(einstellung.gewertet).toBe(true);
    const partie = neuePartie(einstellung, "p1", "2026-12-08T10:00:00Z");
    if (!partie) throw new Error("Partie fehlt");
    const spiel = { ...LEERER_SPIELSTAND, laufend: partie };
    expect(nachKarteInDerPartie(spiel, "p1", true)).toBe(spiel);
    expect(nachKarteInDerPartie(spiel, "p2", false)).toBe(spiel);
    expect(nachKarteInDerPartie(spiel, "p1", false).laufend?.einstellung.gewertet).toBe(false);
    // Schon abgelegt (Karte in derselben Runde wie das Ende): auch dort.
    const abgelegt = { ...LEERER_SPIELSTAND, partien: [{ partie, werte: [], beste: [] }] };
    const danach = nachKarteInDerPartie(abgelegt as never, "p1", false);
    expect(danach.partien[0]?.partie.einstellung.gewertet).toBe(false);
  });
});
