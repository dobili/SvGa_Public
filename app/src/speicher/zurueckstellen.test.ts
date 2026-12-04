/**
 * Tests: Zurückgestellte Partie der App (zurueckstellen.ts, Befund des Schach-App-Chats 4.12.2026).
 * Eine Abenteuerpartie verdrängt eine offene App-Partie nicht mehr; sie kommt mit angehaltener
 * Uhr zurück, sobald die Abenteuerpartie abgelegt oder abgebrochen ist, und übersteht das Neuladen.
 */
import { describe, expect, it } from "vitest";
import { gibAuf, leserzug, neuePartie, ziehe, type Partie } from "../spiel/partie";
import { neueUhr, starte } from "../spiel/uhr";
import { leereDaten } from "./format";
import { legeAb, mitLaufender, mitPartie, type Spielstand } from "./partien";
import { nachPartieende } from "./partieprotokoll";
import { spielstandAus } from "./partienLesen";
import { holeZurueck, kannWeichen, stelleZurueck } from "./zurueckstellen";

const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const JETZT = new Date("2026-12-04T10:00:00.000Z");
const MINUTE = 60_000;
const DREISSIG_SEKUNDEN = 30_000;

/** Eine Partie nach 1. e4; mit `abenteuer` als Begegnung des Spiels. */
function partie(id: string, abenteuer: boolean): Partie {
  const p = neuePartie(
    {
      startFen: GRUNDSTELLUNG,
      eigeneFarbe: "white",
      stufe: 2,
      uhr: null,
      ruecknahmeErlaubt: false,
      abbildung: null,
      eroeffnung: null,
      stufenJePhase: { eroeffnung: 2, mittelspiel: 2, endspiel: 2 },
      gegner: "engine",
      bot: "lotte",
      hilfen: { symbole: false, werkzeuge: false },
      gewertet: false,
      ...(abenteuer ? { abenteuer: { kennung: "probe" } } : {}),
    },
    id,
    JETZT.toISOString(),
  );
  const gezogen = p ? ziehe(p, leserzug("e4")) : null;
  if (!gezogen) throw new Error("Partie");
  return gezogen;
}

/** Spielstand mit der App-Partie als laufender Partie, Uhr 15 Minuten, Schwarz läuft seit JETZT. */
function mitAppPartie(): Spielstand {
  const uhr = starte(
    neueUhr({ grundzeitMs: 15 * MINUTE, zuschlagMs: 0 }),
    "black",
    JETZT.getTime(),
  );
  return { ...leereDaten(JETZT).spiel, laufend: { ...partie("app", false), uhr } };
}

describe("Zurückgestellte App-Partie", () => {
  it("weicht der Abenteuerpartie mit angehaltener Uhr", () => {
    const stand = stelleZurueck(mitAppPartie(), JETZT.getTime() + DREISSIG_SEKUNDEN);
    expect(stand.laufend).toBeNull();
    expect(stand.zurueckgestellt?.id).toBe("app");
    expect(stand.zurueckgestellt?.uhr?.laeuft).toBeNull();
    expect(stand.zurueckgestellt?.uhr?.restMs.black).toBe(15 * MINUTE - DREISSIG_SEKUNDEN);
  });

  it("kommt zurück, wenn die Abenteuerpartie abgelegt wird", () => {
    const abenteuer = partie("abenteuer", true);
    const waehrend = mitLaufender(stelleZurueck(mitAppPartie(), JETZT.getTime()), abenteuer);
    expect(waehrend.laufend?.id).toBe("abenteuer");
    const danach = legeAb(waehrend, gibAuf(abenteuer));
    expect(danach.laufend?.id).toBe("app");
    expect(danach.zurueckgestellt).toBeNull();
  });

  it("kommt zurück, wenn die Abenteuerpartie abgebrochen wird", () => {
    const waehrend = mitLaufender(
      stelleZurueck(mitAppPartie(), JETZT.getTime()),
      partie("abenteuer", true),
    );
    expect(mitLaufender(waehrend, null).laufend?.id).toBe("app");
  });

  it("übersteht das Neuladen und kommt beim Lesen zurück, wenn nichts läuft", () => {
    const waehrend = mitLaufender(
      stelleZurueck(mitAppPartie(), JETZT.getTime()),
      partie("abenteuer", true),
    );
    const gelesen = spielstandAus(JSON.parse(JSON.stringify(waehrend)));
    expect(gelesen.laufend?.id).toBe("abenteuer");
    expect(gelesen.zurueckgestellt?.id).toBe("app");
    const frei = spielstandAus(JSON.parse(JSON.stringify({ ...waehrend, laufend: null })));
    expect(frei.laufend?.id).toBe("app");
  });

  it("lässt Abenteuerpartien und eine schon zurückgestellte Partie, wie sie sind", () => {
    const abenteuer = { ...leereDaten(JETZT).spiel, laufend: partie("alt", true) };
    expect(stelleZurueck(abenteuer, JETZT.getTime())).toBe(abenteuer);
    const doppelt = { ...mitAppPartie(), zurueckgestellt: partie("aelter", false) };
    expect(stelleZurueck(doppelt, JETZT.getTime())).toBe(doppelt);
    expect(holeZurueck(doppelt)).toBe(doppelt);
  });

  it("verbietet das Weichen, wenn der Platz belegt ist und eine App-Partie läuft", () => {
    expect(kannWeichen(mitAppPartie())).toBe(true);
    expect(kannWeichen({ ...mitAppPartie(), zurueckgestellt: partie("aelter", false) })).toBe(
      false,
    );
    const abenteuer = { ...leereDaten(JETZT).spiel, laufend: partie("alt", true) };
    expect(kannWeichen({ ...abenteuer, zurueckgestellt: partie("aelter", false) })).toBe(true);
  });

  it("hält höchstens eine offene App-Partie: eine neue App-Partie verwirft die zurückgestellte", () => {
    const waehrend = mitLaufender(
      stelleZurueck(mitAppPartie(), JETZT.getTime()),
      partie("abenteuer", true),
    );
    const neu = mitPartie(waehrend, partie("neu", false));
    expect(neu.laufend?.id).toBe("neu");
    expect(neu.zurueckgestellt ?? null).toBeNull();
    // Ein Zug der Abenteuerpartie lässt die zurückgestellte stehen.
    expect(mitPartie(waehrend, partie("abenteuer", true)).zurueckgestellt?.id).toBe("app");
  });

  it("zählt die zurückgeholte App-Partie nach Aufgabe im Abenteuer nicht als beendet", () => {
    const daten = leereDaten(JETZT);
    const laufend = partie("abenteuer", true);
    const spiel = mitLaufender(
      stelleZurueck({ ...daten.spiel, laufend: partie("app", false) }, JETZT.getTime()),
      laufend,
    );
    const ende = {
      ...gibAuf(laufend),
      ende: { art: "aufgabe" as const, sieger: "black" as const },
    };
    const mit = { ...daten, spiel: mitPartie(spiel, ende) };
    const nachher = nachPartieende(mit, ende, false, JETZT);
    expect(nachher.spiel.laufend?.id).toBe("app");
    expect(nachher.spiel.laufend?.ende).toBeNull();
    expect(nachher.spiel.partien.map((e) => e.partie.id)).toEqual(["abenteuer"]);
  });
});
