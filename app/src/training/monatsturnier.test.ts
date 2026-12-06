/**
 * Tests des Monatsturniers: Auslosung, Farben, ausgerechnete Botpartien, Tabelle mit
 * Sonneborn-Berger, Ergebnis nach dem Partieende, Abbruch, Ehrung, Monatswechsel und Lesen aus
 * Rohdaten.
 */
import { describe, expect, it } from "vitest";
import { GEGNER } from "../engine/gegner";
import { leereDaten, type Nutzerdaten } from "../speicher/format";
import { mitPartie } from "../speicher/partien";
import { turnierstandAus } from "../speicher/turnierLesen";
import {
  BERGER_SECHS,
  botergebnis,
  farbeGegen,
  LESER,
  losBots,
  monatsschluessel,
  neuesTurnier,
  offeneGegner,
  type Monatsturnier,
} from "./monatsturnier";
import { partieGegen, testquelle } from "./rivalen.testhilfe";
import { meldeAn, mitTurnierstart, turnierAbgleich, turnierNachPartie } from "./turnierfolge";
import { paarungen, turniertabelle } from "./turniertabelle";

const DEZEMBER = new Date(2026, 11, 6, 12);
const JANUAR = new Date(2027, 0, 2, 12);

/** Zwölf echte Bots mit festen Zahlen 900 bis 1450 (Abstand 50). */
const KENNUNGEN = GEGNER.slice(0, 12).map((g) => g.kennung);
const ZAHLEN = Object.fromEntries(KENNUNGEN.map((k, i) => [k, 900 + i * 50]));
const QUELLE = testquelle([KENNUNGEN], ZAHLEN);

function angemeldet(jetzt = DEZEMBER): Nutzerdaten {
  return meldeAn(leereDaten(jetzt), "rapid", 1200, jetzt, QUELLE);
}

function turnier(d: Nutzerdaten): Monatsturnier {
  const t = d.turnier.aktuell;
  if (!t) throw new Error("kein Turnier");
  return t;
}

/** Beginnt und beendet eine Turnierpartie gegen den Bot mit dem Ergebnis. */
function spiele(d: Nutzerdaten, bot: string, ergebnis: "gewonnen" | "remis" | "verloren") {
  const id = `t-${bot}`;
  const begonnen = mitTurnierstart(d, bot, id, DEZEMBER);
  const partie = partieGegen(bot, ergebnis, true, id);
  const abgelegt = { ...begonnen, spiel: mitPartie(begonnen.spiel, partie) };
  return turnierNachPartie(abgelegt, partie, DEZEMBER);
}

describe("Auslosung", () => {
  it("fünf verschiedene Bots nahe der Wertung, gleich bei gleichem Monat", () => {
    const los = losBots("2026-12", 1200, "rapid", QUELLE);
    expect(los?.bots).toHaveLength(5);
    expect(new Set(los?.bots).size).toBe(5);
    for (const zahl of los?.staerken ?? []) expect(Math.abs(zahl - 1200)).toBeLessThanOrEqual(250);
    expect(losBots("2026-12", 1200, "rapid", QUELLE)).toEqual(los);
  });

  it("die echten Bots liefern ein Feld; zu wenige Bots → kein Turnier", () => {
    expect(losBots("2026-12", 1500, "blitz")?.bots).toHaveLength(5);
    const klein = testquelle([KENNUNGEN.slice(0, 3)], ZAHLEN);
    expect(neuesTurnier(DEZEMBER, "rapid", 1200, klein)).toBeNull();
  });

  it("der Leser wechselt die Farbe von Runde zu Runde (Berger-Tafel)", () => {
    const t = turnier(angemeldet());
    const farben = offeneGegner(t).map((bot) => farbeGegen(t, bot));
    expect(farben).toEqual(["black", "white", "black", "white", "black"]);
  });

  it("jede Paarung kommt in der Berger-Tafel genau einmal vor", () => {
    const paare = BERGER_SECHS.flat().map(([w, s]) => [w, s].sort().join("-"));
    expect(new Set(paare).size).toBe(15);
  });
});

describe("Botpartien", () => {
  it("gleiches Ergebnis bei gleichem Monat und gleicher Paarung", () => {
    const a = { kennung: "a", zahl: 1200 };
    const b = { kennung: "b", zahl: 1250 };
    expect(botergebnis("2026-12", a, b)).toBe(botergebnis("2026-12", a, b));
  });

  it("folgen der Elo-Erwartung und kennen Remis", () => {
    let starkerPunkte = 0;
    let remis = 0;
    const runden = 400;
    for (let i = 0; i < runden; i += 1) {
      const p = botergebnis(`m${i}`, { kennung: "stark", zahl: 1600 }, { kennung: "x", zahl: 1200 });
      starkerPunkte += p;
      if (p === 0.5) remis += 1;
    }
    expect(starkerPunkte / runden).toBeGreaterThan(0.8);
    expect(remis).toBeGreaterThan(0);
  });
});

describe("Tabelle", () => {
  it("Runde für Runde sichtbar; mit allen Partien 15 Ergebnisse und 7½ Punkte je Runde summiert", () => {
    let d = angemeldet();
    expect(paarungen(turnier(d), DEZEMBER).filter((p) => p.weissPunkte !== null)).toHaveLength(0);
    const [erster] = offeneGegner(turnier(d));
    d = spiele(d, erster ?? "", "gewonnen");
    expect(paarungen(turnier(d), DEZEMBER).filter((p) => p.weissPunkte !== null)).toHaveLength(3);
    for (const bot of offeneGegner(turnier(d))) d = spiele(d, bot, "remis");
    const tabelle = turniertabelle(turnier(d), DEZEMBER);
    expect(tabelle.reduce((s, z) => s + z.punkte, 0)).toBe(15);
    expect(tabelle.every((z) => z.partien === 5)).toBe(true);
    expect(tabelle.find((z) => z.teilnehmer === LESER)?.punkte).toBe(3);
  });

  it("Sonneborn-Berger: Punkte der Besiegten plus halbe Punkte der Remisgegner", () => {
    let d = angemeldet();
    for (const bot of offeneGegner(turnier(d))) d = spiele(d, bot, "gewonnen");
    const tabelle = turniertabelle(turnier(d), DEZEMBER);
    const leser = tabelle.find((z) => z.teilnehmer === LESER);
    // Alle fünf besiegt: Feinwertung = Summe der Punkte aller Bots = 15 − 5.
    expect(leser).toMatchObject({ platz: 1, punkte: 5, feinwertung: 10 });
    for (const zeile of tabelle) {
      const besser = tabelle.filter((o) => o.punkte > zeile.punkte);
      expect(zeile.platz).toBeGreaterThan(besser.length);
    }
  });
});

describe("Ablauf", () => {
  it("Ehrung nach der fünften Partie; Neuanmeldung erst im nächsten Monat", () => {
    let d = angemeldet();
    for (const bot of offeneGegner(turnier(d))) d = spiele(d, bot, "gewonnen");
    expect(d.turnier.historie).toEqual([
      { monat: "2026-12", tempo: "rapid", platz: 1, punkte: 5, partien: 5 },
    ]);
    expect(meldeAn(d, "blitz", 1200, DEZEMBER, QUELLE)).toBe(d);
    const januar = meldeAn(d, "blitz", 1200, JANUAR, QUELLE);
    expect(turnier(januar).monat).toBe("2027-01");
    expect(januar.turnier.historie).toHaveLength(1);
  });

  it("eine andere Partie zählt nicht; Abbruch der Turnierpartie zählt als Niederlage", () => {
    const d = angemeldet();
    const [bot] = offeneGegner(turnier(d));
    const fremd = partieGegen(bot ?? "", "gewonnen", true, "fremd");
    expect(turnierNachPartie(d, fremd, DEZEMBER)).toBe(d);
    const begonnen = mitTurnierstart(d, bot ?? "", "weg", DEZEMBER);
    const abgebrochen = turnierAbgleich(begonnen, DEZEMBER);
    expect(turnier(abgebrochen).partien).toMatchObject([{ bot, punkte: 0, partieId: "weg" }]);
    expect(turnier(abgebrochen).laeuft).toBeNull();
  });

  it("eine laufende Turnierpartie bleibt offen", () => {
    const d = angemeldet();
    const [bot] = offeneGegner(turnier(d));
    const laufend = { ...partieGegen(bot ?? "", "gewonnen", true, "p1"), ende: null };
    const begonnen = mitTurnierstart(d, bot ?? "", "p1", DEZEMBER);
    const mitLaufender = { ...begonnen, spiel: { ...begonnen.spiel, laufend } };
    expect(turnierAbgleich(mitLaufender, DEZEMBER)).toBe(mitLaufender);
  });

  it("Monatswechsel: Endplatz fest, Ehrung mit den gespielten Partien, Turnier abgegeben", () => {
    let d = angemeldet();
    const [bot] = offeneGegner(turnier(d));
    d = spiele(d, bot ?? "", "verloren");
    const januar = turnierAbgleich(d, JANUAR);
    expect(januar.turnier.aktuell).toBeNull();
    expect(januar.turnier.historie[0]).toMatchObject({ monat: "2026-12", punkte: 0, partien: 1 });
    expect(turnierAbgleich(januar, JANUAR)).toBe(januar);
  });

  it("Monatsschlüssel in Ortszeit", () => {
    expect(monatsschluessel(DEZEMBER)).toBe("2026-12");
  });
});

describe("Lesen aus Rohdaten", () => {
  it("liest einen gespeicherten Stand unverändert zurück", () => {
    let d = angemeldet();
    const [bot] = offeneGegner(turnier(d));
    d = spiele(d, bot ?? "", "remis");
    const roh: unknown = JSON.parse(JSON.stringify(d.turnier));
    expect(turnierstandAus(roh)).toEqual(d.turnier);
  });

  it("fehlend oder kaputt → leer; Unpassendes fällt weg", () => {
    expect(turnierstandAus(undefined)).toEqual({ aktuell: null, historie: [] });
    const t = turnier(angemeldet());
    const roh = {
      aktuell: { ...t, partien: [{ bot: "unbekannt", punkte: 1 }, { bot: t.bots[0], punkte: 2 }] },
      historie: [{ monat: "2026-13", tempo: "rapid", platz: 1, punkte: 1, partien: 1 }, "x"],
    };
    expect(turnierstandAus(roh)).toEqual({ aktuell: { ...t, partien: [] }, historie: [] });
    expect(turnierstandAus({ aktuell: { ...t, bots: t.bots.slice(0, 4) } }).aktuell).toBeNull();
  });
});
