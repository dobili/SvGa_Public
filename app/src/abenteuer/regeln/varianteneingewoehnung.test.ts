/**
 * Tests der Eingewöhnung in Varianten (varianteneingewoehnung.ts).
 */
import { describe, expect, it } from "vitest";
import type { Protokolleintrag } from "../schnittstelle/spielstand";
import { EINGEWOEHNUNG_ABSCHLAG, eingewoehnungsabschlag } from "./varianteneingewoehnung";

const VARIANTEN: Record<string, string> = {
  "summitCity.dracheEmmett": "drache",
  "hochebene.falkeJoss": "falkeUndBison",
};
const varianteDer = (k: string) => VARIANTEN[k] as never;

/** Ein Protokolleintrag zur Begegnung (nur die Kennung zählt). */
const eintrag = (begegnung: string): Protokolleintrag =>
  ({
    ergebnis: { kennung: `${begegnung}#x1` },
    ort: "",
    gegner: "",
  }) as unknown as Protokolleintrag;

describe("eingewoehnungsabschlag", () => {
  it("gilt in den ersten fünf Partien einer Märchenvariante", () => {
    const vier = Array.from({ length: 4 }, () => eintrag("summitCity.dracheEmmett"));
    expect(eingewoehnungsabschlag("drache", vier, varianteDer)).toBe(EINGEWOEHNUNG_ABSCHLAG);
    const fuenf = [...vier, eintrag("summitCity.dracheEmmett")];
    expect(eingewoehnungsabschlag("drache", fuenf, varianteDer)).toBe(0);
  });

  it("zählt je Variante getrennt", () => {
    const fuenf = Array.from({ length: 5 }, () => eintrag("summitCity.dracheEmmett"));
    expect(eingewoehnungsabschlag("falkeUndBison", fuenf, varianteDer)).toBe(
      EINGEWOEHNUNG_ABSCHLAG,
    );
  });

  it("gilt auch für die Regelvarianten, die man schon in Akt 1 trifft", () => {
    for (const v of ["koenigsrennen", "raeuberschach", "atomschach", "dreischach"] as const)
      expect(eingewoehnungsabschlag(v, [], varianteDer), v).toBe(EINGEWOEHNUNG_ABSCHLAG);
  });

  it("lässt Schach, Schach960, Blindschach und die Ente ohne Abschlag", () => {
    expect(eingewoehnungsabschlag(undefined, [], varianteDer)).toBe(0);
    for (const v of ["schach960", "blind", "ente"] as const)
      expect(eingewoehnungsabschlag(v, [], varianteDer), v).toBe(0);
  });
});
