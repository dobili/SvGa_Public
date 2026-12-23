/** Tests zu oberwelt/statistenzeiten.ts mit der echten Karte des Gasthauses in Lockport. */
import { describe, expect, it } from "vitest";
import gasthaus from "../../../../inhalte/abenteuer/karten/lockport-gasthaus.json";
import { statistenUm, statistenzeiten } from "./statistenzeiten";

describe("statistenUm", () => {
  it("kennt Henrik am Tresen von 6 bis 22 Uhr, nachts nicht", () => {
    expect(statistenzeiten(gasthaus).get("henrik")).toBe("tag");
    expect(statistenUm(gasthaus, 21)).toContain("henrik");
    for (const h of [22, 3, 5]) expect(statistenUm(gasthaus, h)).not.toContain("henrik");
  });
});
