/** Tests der Zeitklasse nach genutzter Bedenkzeit (Wunsch des Autors, 8.12.2026). */
import { describe, expect, it } from "vitest";
import {
  mitZeitklasse,
  tempoDerPartie,
  zeitbilanz,
  zeitklasseNachGenutzterZeit,
} from "./genutztezeit";
import { leserzug, neuePartie, type Partie } from "./partie";
import { LEERER_SPIELSTAND, mitPartie } from "../speicher/partien";
import type { Uhreinstellung } from "./uhr";

const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const MINUTE = 60_000;
const SEKUNDE = 1000;
const KLASSISCH: Uhreinstellung = { grundzeitMs: 30 * MINUTE, zuschlagMs: 20 * SEKUNDE };
const SCHNELL: Uhreinstellung = { grundzeitMs: 15 * MINUTE, zuschlagMs: 10 * SEKUNDE };
const BLITZ: Uhreinstellung = { grundzeitMs: 3 * MINUTE, zuschlagMs: 2 * SEKUNDE };

/**
 * Beendete gewertete Partie mit `eigene` Zügen des Lesers (Weiß) und gleich vielen des Bots;
 * der Leser hat am Ende `restMs` übrig.
 */
function beendet(uhr: Uhreinstellung | null, eigene: number, restMs: number, gewertet = true) {
  const neu = neuePartie(
    {
      startFen: GRUNDSTELLUNG,
      eigeneFarbe: "white",
      stufe: 1,
      uhr,
      ruecknahmeErlaubt: false,
      abbildung: null,
      eroeffnung: null,
      stufenJePhase: { eroeffnung: 1, mittelspiel: 1, endspiel: 1 },
      gegner: "engine",
      bot: null,
      hilfen: { symbole: false, werkzeuge: false },
      gewertet,
    },
    "p",
    "2026-12-08T08:00:00.000Z",
  );
  if (!neu) throw new Error("nicht spielbar");
  const zuege = Array.from({ length: 2 * eigene }, () => leserzug("e4"));
  const restBot = uhr?.grundzeitMs ?? 0;
  const partie: Partie = {
    ...neu,
    zuege,
    uhr: neu.uhr && { restMs: { white: restMs, black: restBot }, laeuft: null, seitMs: 0 },
    ende: { art: "aufgabe", sieger: "white" },
  };
  return partie;
}

/** Restzeit, wenn der Leser (Weiß, erster Zug ohne Zuschlag) zusammen `genutzt` ms brauchte. */
function rest(uhr: Uhreinstellung, eigene: number, genutzt: number): number {
  return uhr.grundzeitMs + (eigene - 1) * uhr.zuschlagMs - genutzt;
}

describe("zeitbilanz", () => {
  it("rechnet die genutzte Zeit mit Zuschlägen (Beispiel aus dem Dateikopf)", () => {
    const p = beendet(SCHNELL, 20, 16 * MINUTE + 50 * SEKUNDE);
    expect(zeitbilanz(p)).toEqual({ eigeneZuege: 20, genutztMs: 80 * SEKUNDE });
  });

  it("gibt ohne Uhr nichts", () => {
    expect(zeitbilanz(beendet(null, 30, 0))).toBeNull();
  });
});

describe("zeitklasseNachGenutzterZeit", () => {
  it("stuft Klassisch in 3 Minuten auf Blitz herab", () => {
    const p = beendet(KLASSISCH, 25, rest(KLASSISCH, 25, 3 * MINUTE));
    expect(zeitklasseNachGenutzterZeit(p)).toBe("blitz");
  });

  it("stuft Klassisch mit 25 Sekunden je Zug auf Schnellschach herab", () => {
    const p = beendet(KLASSISCH, 30, rest(KLASSISCH, 30, 30 * 25 * SEKUNDE));
    expect(zeitklasseNachGenutzterZeit(p)).toBe("rapid");
  });

  it("lässt eine bedachte Klassisch-Partie in Klassisch", () => {
    const p = beendet(KLASSISCH, 30, rest(KLASSISCH, 30, 25 * MINUTE));
    expect(zeitklasseNachGenutzterZeit(p)).toBe("classical");
  });

  it("hebt nie hinauf: Blitz in Zeitnot bleibt Blitz", () => {
    const p = beendet(BLITZ, 20, 0);
    expect(zeitklasseNachGenutzterZeit(p)).toBe("blitz");
  });

  it("wartet 20 eigene Züge ab", () => {
    const p = beendet(KLASSISCH, 19, rest(KLASSISCH, 19, MINUTE));
    expect(zeitklasseNachGenutzterZeit(p)).toBe("classical");
  });

  it("folgt mit „nach der Uhr“ immer der eingestellten Klasse", () => {
    const p = beendet(KLASSISCH, 25, rest(KLASSISCH, 25, 3 * MINUTE));
    expect(zeitklasseNachGenutzterZeit(p, true)).toBe("classical");
  });
});

describe("mitZeitklasse und tempoDerPartie", () => {
  it("vermerkt die Klasse an einer gewerteten Partie", () => {
    const p = mitZeitklasse(beendet(KLASSISCH, 25, rest(KLASSISCH, 25, 3 * MINUTE)), false);
    expect(p.zeitklasse).toBe("blitz");
    expect(tempoDerPartie(p)).toBe("blitz");
  });

  it("lässt ungewertete Partien und einen schon gesetzten Vermerk, wie sie sind", () => {
    const ungewertet = beendet(KLASSISCH, 25, rest(KLASSISCH, 25, 3 * MINUTE), false);
    expect(mitZeitklasse(ungewertet, false).zeitklasse).toBeUndefined();
    const vermerkt: Partie = {
      ...ungewertet,
      einstellung: { ...ungewertet.einstellung, gewertet: true },
      zeitklasse: "rapid",
    };
    expect(mitZeitklasse(vermerkt, false).zeitklasse).toBe("rapid");
  });

  it("nimmt ohne Vermerk die Klasse der Uhr", () => {
    expect(tempoDerPartie(beendet(BLITZ, 25, MINUTE))).toBe("blitz");
  });
});

describe("Ablage einer beendeten Partie (speicher/partien.ts)", () => {
  const schnell = beendet(KLASSISCH, 25, rest(KLASSISCH, 25, 3 * MINUTE));

  it("legt die Zeitklasse nach der genutzten Zeit fest (Vorgabe)", () => {
    const stand = mitPartie(LEERER_SPIELSTAND, schnell);
    expect(stand.partien[0]?.partie.zeitklasse).toBe("blitz");
  });

  it("folgt der Uhr, wenn der Leser das in den Einstellungen wählt", () => {
    const vorlieben = { ...LEERER_SPIELSTAND.vorlieben, zeitklasseNachUhr: true };
    const stand = mitPartie({ ...LEERER_SPIELSTAND, vorlieben }, schnell);
    expect(stand.partien[0]?.partie.zeitklasse).toBe("classical");
  });
});
