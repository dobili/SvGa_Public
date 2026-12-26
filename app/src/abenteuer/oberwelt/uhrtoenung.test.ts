/** Tests der Tönung nach der Spieluhr (uhrtoenung.ts): Uhr, Vorrang der Geschichte, innen. */
import { describe, expect, it } from "vitest";
import { MINUTEN_JE_TAG } from "../regeln/spieluhr";
import orte from "../../../../inhalte/abenteuer/orte.json";
import { lichtstaerke } from "./tageslicht";
import { lichtJetzt, toenungJetzt, type Toenungswelt } from "./uhrtoenung";

interface Ortsliste {
  readonly orte: readonly {
    readonly karten: readonly { kennung: string; innen: boolean; offen?: boolean }[];
  }[];
}

const um = (stunde: number) => MINUTEN_JE_TAG + stunde * 60;
const karte = (toenung?: string) =>
  toenung ? { properties: [{ name: "toenung", value: toenung }] } : {};
function welt(teil: Partial<Toenungswelt> = {}): Toenungswelt {
  return {
    karte: karte(),
    kennung: "mapleFalls.aussen",
    innen: false,
    erinnerung: false,
    ort: { karten: [{ kennung: "mapleFalls.aussen" }] },
    ...teil,
  };
}
const stand = (stunde: number, dialogvariablen: Record<string, string> = {}) => ({
  spieluhr: um(stunde),
  dialogvariablen,
});

describe("Tönung nach der Spieluhr", () => {
  it("draußen: Morgen, Mittag ohne, Nachmittag, Abend, Nacht", () => {
    expect([7, 12, 17, 19, 23].map((s) => toenungJetzt(welt(), stand(s)))).toEqual([
      "morgen",
      null,
      "nachmittag",
      "abend",
      "nacht",
    ]);
  });

  it("innen mittags ohne Tönung, abends dezent, nachts nur gedämpft", () => {
    expect(toenungJetzt(welt({ innen: true }), stand(12))).toBeNull();
    expect(toenungJetzt(welt({ innen: true }), stand(19))).toBe("innenabend");
    expect(toenungJetzt(welt({ innen: true }), stand(23))).toBe("innennacht");
  });

  it("die Uhr bringt das Licht der Viertelstunde mit, eine Tönung mit Namen ihren festen Schleier", () => {
    expect(lichtJetzt(welt(), stand(17)).schleier?.mischung).toBe("multiplizieren");
    const nebel = lichtJetzt(welt({ karte: karte("nebel") }), stand(17));
    expect(nebel).toEqual({ toenung: "nebel", schleier: { farbe: 0xd8dde0, deckkraft: 0.3 } });
  });

  it("Geschichte geht vor: Dialog, Szene, Licht aus orte.json", () => {
    expect(toenungJetzt(welt(), stand(23, { "toenung.mapleFalls.aussen": "keine" }))).toBeNull();
    expect(toenungJetzt(welt({ karte: karte("sepia") }), stand(23))).toBe("sepia");
    const ort = { karten: [{ kennung: "mapleFalls.aussen", licht: "dunst" }] };
    expect(toenungJetzt(welt({ ort }), stand(12))).toBe("dunst");
  });

  it("licht „tag“ aus orte.json lässt die Uhr gelten, Erinnerungen bleiben ohne Uhr", () => {
    const ort = { karten: [{ kennung: "mapleFalls.aussen", licht: "tag" }] };
    expect(toenungJetzt(welt({ ort, karte: karte("nebel") }), stand(23))).toBe("nacht");
    expect(toenungJetzt(welt({ erinnerung: true }), stand(23))).toBeNull();
  });

  // Befund 22.12.2026: Zedernpfad (orte.json) und Riesenbäume (Szene) waren nachts heller als mittags.
  it("Dunst nur bei Tag: abends und nachts gilt die Uhr, im Winter früher", () => {
    const zedern = welt({
      kennung: "wegMapleCedar.zedernpfad",
      ort: { karten: [{ kennung: "wegMapleCedar.zedernpfad", licht: "dunst" }] },
    });
    const riesen = welt({ karte: karte("dunst"), kennung: "wegCrossroadsPinewood.riesenbaeume" });
    for (const w of [zedern, riesen]) {
      const stunden = [7, 12, 17, 19, 22, 2];
      const erwartet = ["dunst", "dunst", "dunst", "abend", "nacht", "nacht"];
      expect(stunden.map((s) => toenungJetzt(w, stand(s)))).toEqual(erwartet);
      expect(lichtJetzt(w, stand(22))).toEqual(lichtJetzt(welt(), stand(22)));
      const winter = { spieluhr: um(19), dialogvariablen: { kaufGesehen: true } };
      expect(toenungJetzt(w, winter)).toBe("nacht");
    }
  });

  // Nachtblick 26.12.2026: Steinbruch und Bayou lagen um 22 Uhr taghell im Nebel.
  it("Nebel ist Wetter wie der Dunst: abends und nachts gilt die Uhr", () => {
    const bayou = welt({ karte: karte("nebel"), kennung: "bayou.steg" });
    expect([7, 12, 17, 19, 22].map((s) => toenungJetzt(bayou, stand(s)))).toEqual([
      "nebel",
      "nebel",
      "nebel",
      "abend",
      "nacht",
    ]);
    const erinnert = welt({ karte: karte("nebel"), erinnerung: true });
    expect(toenungJetzt(erinnert, stand(22))).toBe("nebel");
  });

  it("nur Dunst und Nebel weichen: anderes Licht, ein Dialog und Erinnerungen bleiben auch nachts", () => {
    for (const fest of ["sepia", "dunkel", "abend"])
      expect(toenungJetzt(welt({ karte: karte(fest) }), stand(22))).toBe(fest);
    const gesagt = stand(22, { "toenung.mapleFalls.aussen": "dunst" });
    expect(toenungJetzt(welt(), gesagt)).toBe("dunst");
    expect(toenungJetzt(welt({ karte: karte("dunst"), erinnerung: true }), stand(22))).toBe(
      "dunst",
    );
  });

  // Befund 22.12.2026: Der offene Pavillon von Riverton blieb nachts hell, vor ihm war es dunkel.
  it("offene Halle (orte.json `offen`): Licht der Uhr wie draußen, etwas heller", () => {
    const kennung = "riverton.pavillon";
    const pavillon = welt({ kennung, innen: true, ort: { karten: [{ kennung, offen: true }] } });
    const stunden = [7, 12, 17, 19, 23];
    const draussen = stunden.map((s) => toenungJetzt(welt(), stand(s)));
    expect(stunden.map((s) => toenungJetzt(pavillon, stand(s)))).toEqual(draussen);
    for (const s of [17, 19, 23]) {
      const [dach, frei] = [pavillon, welt()].map((w) =>
        lichtstaerke(lichtJetzt(w, stand(s)).schleier),
      );
      expect(dach).toBeLessThan(frei ?? 0);
      expect(dach).toBeGreaterThan((frei ?? 0) / 2);
    }
  });

  it("nur der Pavillon ist in orte.json offen", () => {
    const karten = (orte as Ortsliste).orte.flatMap((o) => o.karten);
    const offen = karten.filter((k) => k.offen);
    expect(offen.map((k) => [k.kennung, k.innen])).toEqual([["riverton.pavillon", true]]);
  });
});
