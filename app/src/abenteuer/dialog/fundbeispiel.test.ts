/**
 * Tests für fundbeispiel.ts, die Fundmarke in brettmarke.ts und die Stilquelle der Dialogbretter
 * (dialogbrettstil.ts; Paket „Buchseiten“, 19.12.2026): `#brett:fund.seite03` zeigt die Stellung der
 * losen Seite aus funde.json, auf Papier (Sepia), ohne Konzept und ohne Buchverweis.
 */
import { describe, expect, it } from "vitest";
import { waehleBrettstil } from "../brett/stilwahl";
import { pfadZurKennung } from "./grossbild";
import { brettmarke } from "./brettmarke";
import { dialogbrettquelle } from "./dialogbrettstil";
import { beispielAusFund, istFundmarke } from "./fundbeispiel";

const FEN = "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3";
const FUNDE = [
  { kennung: "seite03", brett: { fen: FEN, abbildung: "4.12" } },
  { kennung: "kompass" },
];
const DATEN = { orte: [{ kennung: "ironwood", brett: "stahl" }], begegnungen: [], runden: [] };

describe("Fundmarke", () => {
  it("liest #brett:fund.seite03 und unterscheidet sie von gewöhnlichen Marken", () => {
    expect(brettmarke({ brett: "fund.seite03" })).toEqual({ kennung: "fund.seite03", bild: 0 });
    expect(brettmarke({ brett: "mamaspiess.2" })).toEqual({ kennung: "mamaspiess", bild: 2 });
    expect(istFundmarke("fund.seite03")).toBe(true);
    expect(istFundmarke("springergabel")).toBe(false);
  });

  it("baut aus funde.json ein Bild ohne Konzept, Züge und Buchverweis", () => {
    const beispiel = beispielAusFund("fund.seite03", FUNDE);
    expect(beispiel?.fen).toBe(FEN);
    expect(beispiel?.konzept).toBe("");
    expect(beispiel?.buch).toBeUndefined();
    expect(beispiel?.bilder).toEqual([{ nach: 0, pfeile: [], felder: [] }]);
    expect(beispielAusFund("fund.kompass", FUNDE)).toBeNull();
    expect(beispielAusFund("fund.fehlt", FUNDE)).toBeNull();
    expect(beispielAusFund("seite03", FUNDE)).toBeNull();
  });
});

describe("Stil der Dialogbretter", () => {
  it("lose Seite auf Papier (Sepia), sonst der Ort des Helden", () => {
    expect(waehleBrettstil(dialogbrettquelle("fund.seite03", "ironwood.aussen"), DATEN)).toBe(
      "sepia",
    );
    expect(waehleBrettstil(dialogbrettquelle("springergabel", "ironwood.aussen"), DATEN)).toBe(
      "stahl",
    );
    expect(dialogbrettquelle("springergabel", null)).toBeNull();
  });
});

describe("Szenenbilder des Pakets", () => {
  it("sammlungWanderer und altesLehrbuch finden ihre Bilddatei", () => {
    expect(pfadZurKennung("sammlungWanderer")).toBe("bilder/sammlung-wanderer.webp");
    expect(pfadZurKennung("altesLehrbuch")).toBe("bilder/altes-lehrbuch.webp");
  });
});
