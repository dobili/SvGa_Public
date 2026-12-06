/**
 * Tests der Kapiteltests im Speicher (6.12.2026): Lesen aus Rohdaten, alte Stände ohne Feld,
 * bestes Ergebnis und erstes Bestehen, Fehler als Wiederholungskarten.
 */
import { describe, expect, it } from "vitest";
import { leereDaten, wandleUm, type Nutzerdaten } from "./format";
import {
  bestandeneKapiteltests,
  fehlerAlsKarten,
  kapiteltestsAus,
  notiereKapiteltest,
} from "./kapiteltests";

const ERST = new Date("2026-12-06T08:00:00.000Z");
const DANN = new Date("2026-12-07T09:00:00.000Z");

describe("Kapiteltests im Speicher", () => {
  it("liest gültige Ergebnisse und verwirft Unpassendes", () => {
    const roh = {
      "7": {
        versuche: 2,
        besteRichtig: 12,
        besteGesamt: 10,
        bestanden: "2026-12-06",
        zuletzt: "x",
      },
      "8": "kaputt",
      x: { versuche: 1 },
    };
    expect(kapiteltestsAus(roh)).toEqual({
      "7": {
        versuche: 2,
        besteRichtig: 10,
        besteGesamt: 10,
        bestanden: "2026-12-06",
        zuletzt: "x",
      },
    });
    expect(kapiteltestsAus(undefined)).toEqual({});
    expect(kapiteltestsAus([1, 2])).toEqual({});
  });

  it("ein alter Stand ohne Feld lädt mit leerem Feld; ein neuer behält es", () => {
    const alt = JSON.parse(JSON.stringify(leereDaten(ERST))) as Record<string, unknown>;
    const fortschritt = alt.fortschritt as Record<string, unknown>;
    delete fortschritt.kapiteltests;
    const geladen = wandleUm(alt, ERST);
    expect(geladen.ok && geladen.daten.fortschritt.kapiteltests).toEqual({});
    const mit = notiereKapiteltest(leereDaten(ERST), { kapitel: 3, richtig: 9, gesamt: 10 }, ERST);
    const wieder = wandleUm(JSON.parse(JSON.stringify(mit)), DANN);
    expect(wieder.ok && wieder.daten.fortschritt.kapiteltests).toEqual(
      mit.fortschritt.kapiteltests,
    );
  });

  it("merkt das beste Ergebnis und das Datum des ersten Bestehens", () => {
    let daten: Nutzerdaten = leereDaten(ERST);
    daten = notiereKapiteltest(daten, { kapitel: 7, richtig: 6, gesamt: 10 }, ERST);
    expect(daten.fortschritt.kapiteltests["7"]?.bestanden).toBeNull();
    daten = notiereKapiteltest(daten, { kapitel: 7, richtig: 8, gesamt: 10 }, ERST);
    daten = notiereKapiteltest(daten, { kapitel: 7, richtig: 10, gesamt: 10 }, DANN);
    daten = notiereKapiteltest(daten, { kapitel: 7, richtig: 3, gesamt: 10 }, DANN);
    expect(daten.fortschritt.kapiteltests["7"]).toEqual({
      versuche: 4,
      besteRichtig: 10,
      besteGesamt: 10,
      bestanden: ERST.toISOString(),
      zuletzt: DANN.toISOString(),
    });
    expect(bestandeneKapiteltests(daten.fortschritt)).toEqual([7]);
  });

  it("weniger Aufgaben: 80 % gilt (5 von 6 besteht, 4 von 6 nicht)", () => {
    const knapp = notiereKapiteltest(
      leereDaten(ERST),
      { kapitel: 12, richtig: 4, gesamt: 6 },
      ERST,
    );
    expect(bestandeneKapiteltests(knapp.fortschritt)).toEqual([]);
    const genug = notiereKapiteltest(knapp, { kapitel: 12, richtig: 5, gesamt: 6 }, ERST);
    expect(bestandeneKapiteltests(genug.fortschritt)).toEqual([12]);
  });

  it("legt Fehler von Übungen und Taktik als Karten an, Fragen nicht, Übungsstand bleibt", () => {
    const daten = fehlerAlsKarten(
      leereDaten(ERST),
      [
        { art: "uebung", kennung: "ueb:taktik-rettung" },
        { art: "taktik", kennung: "taktik-b-7.6" },
        { art: "frage", kennung: "frage:7.1:0" },
      ],
      ERST,
    );
    expect(Object.keys(daten.karten).sort()).toEqual([
      "taktik:taktik-b-7.6",
      "uebung:ueb:taktik-rettung",
    ]);
    expect(daten.karten["taktik:taktik-b-7.6"]?.kasten).toBe(1);
    expect(daten.fortschritt.uebungen).toEqual({});
  });
});
