/**
 * Tests für regeln/anfangsurteil.ts (Startwertung, Regelwerk R2c): starke und zu hoch eingestufte
 * Leser rücken ab der dritten Partie, richtig eingestufte kaum, alte Spielstände gar nicht.
 */
import { describe, expect, it } from "vitest";
import { kennzahlenAus, schaetzung, type Partiekennzahlen } from "../../spiel/elomodell";
import { abenteuerstandAus } from "../../speicher/abenteuerstandLesen";
import type { Kartenspiel } from "../schnittstelle/karten";
import type { Ausgang, Partieergebnis } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import {
  ANFANG_PARTIEN,
  anfangsurteil,
  mitAnfangspartie,
  mitAnfangsurteil,
  URTEIL_HOECHSTENS,
} from "./anfangsurteil";
import { leererAbenteuerstand } from "./spielstand";
import { mitAppWertung, nachStoryPartie } from "./wertung";

/** Kennzahlen aus gleichen Zügen: Verlust je Zug in Bauern, Genauigkeit in Prozent. */
function zuege(verlust: number, genauigkeit: number, anzahl = 30): Partiekennzahlen {
  const zug = { verlust, genauigkeit, nachher: 0, phase: "mittelspiel" as const };
  const k = kennzahlenAus(
    Array.from({ length: anzahl }, () => zug),
    genauigkeit,
  );
  if (!k) throw new Error("keine Kennzahlen");
  return k;
}
const STARK = zuege(0.05, 97);
const SCHWACH = zuege(1.4, 55);

function neuerStand(start: number, mehr: Partial<Abenteuerstand> = {}): Abenteuerstand {
  const leer = leererAbenteuerstand(new Date("2026-12-25T10:00:00Z"), "Kim", null, false);
  return { ...leer, wertung: start, eingangswertung: start, ...mehr };
}

function ergebnis(nr: number, ausgang: Ausgang, mehr: Partial<Partieergebnis> = {}) {
  const grund = { appPartieId: `p${nr}`, ausgang, gespielteKarten: [], ruecknahmen: 0 };
  return { ...grund, ...mehr } as unknown as Partieergebnis;
}

/** Eine gezählte Partie gegen einen Gegner wie A; danach fragt das Spiel nach den Zügen. */
function partie(
  stand: Abenteuerstand,
  ausgang: Ausgang,
  k: Partiekennzahlen | null | undefined,
  mehr: Partial<Partieergebnis> = {},
): Abenteuerstand {
  const e = ergebnis(stand.wertungPartien, ausgang, mehr);
  const nachher = nachStoryPartie(stand, stand.wertung, ausgang, e.gespielteKarten);
  return mitAnfangsurteil(mitAnfangspartie(stand, nachher, stand.wertung, e, null), () => k);
}

function folge(
  stand: Abenteuerstand,
  anzahl: number,
  ausgang: Ausgang,
  k: Partiekennzahlen | null | undefined,
): Abenteuerstand {
  let s = stand;
  for (let i = 0; i < anzahl; i++) s = partie(s, ausgang, k);
  return s;
}

describe("anfangsurteil", () => {
  it("bleibt ohne Partien beim Startwert und steigt mit Siegen", () => {
    expect(anfangsurteil({ start: 1500, partien: [] })).toBe(1500);
    const sieg = { partieId: "a", gegner: 1500, ergebnis: 1, gewicht: 1, zuege: null };
    const urteil = anfangsurteil({ start: 1500, partien: [sieg, sieg, sieg] });
    expect(urteil).toBeGreaterThan(1600);
    expect(urteil).toBeLessThan(1800);
  });

  it("folgt den Zügen mit jeder Partie mehr", () => {
    const p = { partieId: "a", gegner: 1500, ergebnis: 0.5, gewicht: 1, zuege: STARK };
    const [drei, zehn] = [3, 10].map((n) =>
      anfangsurteil({ start: 1500, partien: Array.from({ length: n }, () => p) }),
    );
    expect(schaetzung("rapid", STARK, 3).mitte).toBeGreaterThan(1900);
    expect(zehn).toBeGreaterThan((drei ?? 0) - 100);
    expect(drei).toBeGreaterThan(1500);
  });
});

describe("mitAnfangsurteil", () => {
  it("hebt den starken Leser ab der dritten Partie, höchstens 300, E geht mit", () => {
    const zwei = folge(neuerStand(1500), 2, "sieg", STARK);
    expect(zwei.wertung).toBeLessThan(1540);
    const drei = partie(zwei, "sieg", STARK);
    const nurElo = folge(neuerStand(1500), 3, "sieg", undefined).wertung;
    expect(drei.wertung).toBeGreaterThan(nurElo + 100);
    expect(drei.wertung).toBeLessThanOrEqual(nurElo + URTEIL_HOECHSTENS);
    expect(drei.eingangswertung).toBe(drei.wertung);
  });

  it("senkt, wer zu hoch begann und verliert", () => {
    const alt = folge(neuerStand(1500), 5, "niederlage", undefined).wertung;
    expect(folge(neuerStand(1500), 5, "niederlage", SCHWACH).wertung).toBeLessThan(alt - 200);
  });

  it("rückt nie gegen die Richtung der Ergebnisse", () => {
    const verlust = folge(neuerStand(1500), 3, "niederlage", STARK).wertung;
    expect(verlust).toBe(folge(neuerStand(1500), 3, "niederlage", undefined).wertung);
  });

  it("wartet auf die Auswertung und nie mitten in einer Partie", () => {
    const offen = folge(neuerStand(1500), 3, "sieg", undefined);
    expect(mitAnfangsurteil(offen, () => undefined)).toBe(offen);
    const laeuft = { ...offen, laufendePartie: "x#1" };
    expect(mitAnfangsurteil(laeuft, () => STARK)).toBe(laeuft);
    const fertig = mitAnfangsurteil(offen, () => STARK);
    expect(fertig.wertung).toBeGreaterThan(offen.wertung);
    // Ein zweites Urteil über dieselbe Partie gibt es nicht.
    expect(mitAnfangsurteil(fertig, () => STARK)).toBe(fertig);
  });

  it("nimmt Züge mit Karte in der Partie, Rücknahme oder unter 15 Zügen nicht", () => {
    const karte = { kennung: "fingerzeig", stufe: "leicht", halbzug: 12 } as Kartenspiel;
    const zug = (mehr: Partial<Partieergebnis>, k = STARK) =>
      partie(neuerStand(1500), "sieg", k, mehr).anfang?.partien[0]?.zuege;
    expect(zug({})).not.toBeNull();
    expect(zug({ gespielteKarten: [{ ...karte, halbzug: 0 }] })).not.toBeNull();
    expect(zug({ gespielteKarten: [karte] })).toBeNull();
    expect(zug({ ruecknahmen: 1 })).toBeNull();
    expect(zug({}, zuege(0.05, 97, 14))).toBeNull();
  });

  it("endet nach zehn Partien, danach steht nichts mehr im Spielstand", () => {
    const neun = folge(neuerStand(1500), ANFANG_PARTIEN - 1, "sieg", STARK);
    expect(neun.anfang?.partien).toHaveLength(ANFANG_PARTIEN - 1);
    expect(partie(neun, "sieg", STARK).anfang).toBeUndefined();
  });

  it("trägt die Schätzung aus den Zügen in das Protokoll ein", () => {
    const e = ergebnis(0, "sieg", { geschaetzteStaerke: null });
    const offen = {
      ...folge(neuerStand(1500), 1, "sieg", undefined),
      protokoll: [{ ergebnis: e, ort: "a", gegner: "b", wiedereinstieg: false }],
    };
    const wert = mitAnfangsurteil(offen, () => STARK).protokoll[0]?.ergebnis.geschaetzteStaerke;
    expect(wert).toBe(schaetzung("rapid", STARK, 1).mitte);
    // Zu wenige Züge sagen nichts: keine Schätzung im Protokoll (Hinweis des App-Chats).
    const kurz = mitAnfangsurteil(offen, () => zuege(0.05, 97, 9)).protokoll[0]?.ergebnis;
    expect(kurz?.geschaetzteStaerke).toBeNull();
  });
});

describe("alte Spielstände", () => {
  /** Speichern und Laden wie die App. */
  const geladen = (s: Abenteuerstand) => abenteuerstandAus(JSON.parse(JSON.stringify(s)));

  it("ändert beim Laden weder A noch E (0, 4 und 40 gezählte Partien)", () => {
    for (const wertungPartien of [0, 4, 40]) {
      const alt = neuerStand(1234, { wertungPartien, eingangswertung: 1200 });
      const neu = geladen(alt);
      expect(neu).toMatchObject({ wertung: 1234, eingangswertung: 1200, wertungPartien });
      expect(neu).not.toHaveProperty("anfang");
      if (neu) expect(mitAnfangsurteil(neu, () => STARK)).toBe(neu);
    }
  });

  it("spielt angefangene Stände und solche mit App-Wertung nach der alten Regel", () => {
    for (const mehr of [{ wertungPartien: 4 }, { appWertungZuletzt: 1500 }]) {
      const danach = folge(neuerStand(1500, mehr), 4, "sieg", STARK);
      expect(danach.anfang).toBeUndefined();
      expect(danach.wertung).toBeLessThan(1570);
    }
  });

  it("nimmt eine Änderung der App-Wertung im Anfang in den Startwert mit", () => {
    const erste = mitAppWertung(folge(neuerStand(1500), 3, "sieg", null), 1400);
    // Beim ersten Lesen nach gezählten Partien ändert sich A nicht, der Startwert auch nicht.
    expect(erste.anfang?.start).toBe(1500);
    const danach = mitAppWertung(erste, 1650);
    expect(danach.wertung).toBe(erste.wertung + 250);
    expect(danach.anfang?.start).toBe(1750);
    expect(anfangsurteil(danach.anfang ?? { start: 0, partien: [] })).toBeGreaterThan(1750);
  });

  it("behält die laufende Rechnung über Speichern und Laden", () => {
    const mitte = folge(neuerStand(1500), 2, "sieg", STARK);
    expect(geladen(mitte)?.anfang).toEqual(mitte.anfang);
    expect(geladen({ ...mitte, anfang: "kaputt" } as unknown as Abenteuerstand)?.anfang).toBe(
      undefined,
    );
  });
});
