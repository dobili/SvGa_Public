/**
 * Tests der Aufgaben eines Arbeitsblattes (Funktion C) an echten Buch- und Trainerdaten:
 * Abbildungen mit und ohne Lösungsseite, Übungen, Taktikaufgaben und ihre Lösungen.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Kapitel, Textteil } from "../daten/laden";
import type { Taktikdaten } from "../daten/trainerdaten";
import {
  amZugAus,
  ausAbbildungen,
  ausTaktik,
  ausUebungen,
  druckteile,
  loesungMitNummern,
} from "./arbeitsblatt";
import { grundwahl, leseDruckwert } from "./druckwahl";

const BUCH = new URL("../../public/daten/de/a1/", import.meta.url);
const TRAINER = new URL("../../../inhalte/de/trainer/", import.meta.url);
const lies = <T>(ordner: URL, datei: string): T =>
  JSON.parse(readFileSync(new URL(datei, ordner), "utf8")) as T;
const kapitel5 = lies<Kapitel>(BUCH, "kap05.json");
const taktik = lies<Taktikdaten>(TRAINER, "taktik.json");

describe("Druckteile", () => {
  it("macht aus Verweisen Text, aus Absätzen Umbrüche und schreibt Züge um", () => {
    const teile: Textteil[] = [
      { art: "absatz", text: "" },
      { art: "text", text: "Siehe ", stil: "normal" },
      { art: "verweis", text: "Abb. 5.45", abbildung: "5.45" },
      { art: "absatz", text: "" },
      { art: "zug", text: "2... h6" },
      { art: "text", text: "", stil: "fett" },
      { art: "absatz", text: "" },
    ];
    expect(druckteile(teile, (zug) => `[${zug}]`)).toEqual([
      { art: "text", text: "Siehe ", stil: "normal" },
      { art: "text", text: "Abb. 5.45", stil: "normal" },
      { art: "umbruch" },
      { art: "text", text: "[2... h6]", stil: "normal" },
    ]);
  });

  it("liest die Seite am Zug aus der FEN", () => {
    expect(amZugAus("8/8/8/8/8/8/8/K6k b - - 0 1")).toBe("b");
    expect(amZugAus("8/8/8/8/8/8/8/K6k")).toBe("w");
  });
});

describe("Abbildungen und Übungen", () => {
  it("legt die Bildunterschrift mit Lösungsseite ans Ende, sonst unter das Diagramm", () => {
    const mit = ausAbbildungen(kapitel5, "5.2", true);
    const ohne = ausAbbildungen(kapitel5, "5.2", false);
    const abb54 = mit.find((a) => a.abbildung === "5.4");
    expect(abb54).toMatchObject({ amZug: "b", aufgabe: [], art: "abbildungen" });
    expect(abb54?.loesung.length).toBeGreaterThan(0);
    expect(abb54?.stellung?.pfeile).toEqual([{ farbe: "rot", von: "c5", nach: "d4" }]);
    expect(ohne.find((a) => a.abbildung === "5.4")?.loesung).toEqual([]);
    expect(mit.every((a) => a.abbildung?.startsWith("5."))).toBe(true);
    expect(ausAbbildungen(kapitel5, null, true)).toHaveLength(kapitel5.abbildungen.length);
  });

  it("übernimmt Übungen mit Diagramm, Aufgabe und Lösung", () => {
    const uebungen = ausUebungen(kapitel5);
    expect(uebungen).toHaveLength(kapitel5.uebungen.length);
    const erste = uebungen[0];
    expect(erste).toMatchObject({ uebung: 23, abbildung: "5.45", art: "uebungen" });
    expect(erste?.stellung).not.toBeNull();
    expect(erste?.aufgabe.length).toBeGreaterThan(0);
    expect(erste?.loesung.length).toBeGreaterThan(0);
  });
});

describe("Taktikaufgaben", () => {
  it("schreibt Lösungen mit Zugnummern in der Sprache", () => {
    const fen = "7r/6k1/8/8/8/8/8/R3K3 b - - 0 1";
    expect(loesungMitNummern(fen, ["Rh1+", "Kd2", "Rxa1"], "de")).toBe("1... Th1+ 2. Kd2 Txa1");
    expect(loesungMitNummern("8/8/8/8/8/8/8/K6k w - - 0 12", ["Qb6", "Kg1"], "en")).toBe(
      "12. Qb6 Kg1",
    );
  });

  it("wählt einen festen Satz zum Thema; eine neue Saat wählt anders", () => {
    const wahl = { ...leseDruckwert("taktik:spiess"), anzahl: 6 };
    const satz = ausTaktik(taktik.aufgaben, wahl, "de");
    expect(satz).toHaveLength(6);
    expect(satz.every((a) => a.motiv === "spiess" && a.art === "taktik")).toBe(true);
    expect(ausTaktik(taktik.aufgaben, wahl, "de").map((a) => a.kennung)).toEqual(
      satz.map((a) => a.kennung),
    );
    const gemischt = { ...grundwahl("taktik"), anzahl: 24 };
    const anders = ausTaktik(taktik.aufgaben, { ...gemischt, saat: 2 }, "de");
    expect(anders.map((a) => a.kennung)).not.toEqual(
      ausTaktik(taktik.aufgaben, gemischt, "de").map((a) => a.kennung),
    );
    const lichess = satz.find((a) => a.lichess);
    if (lichess) expect(lichess.abbildung).toBeNull();
  });
});
