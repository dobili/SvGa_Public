/** Tests der Bildkennungen: Sammlung, Bots als Belohnung, Freigabe nach Siegen. */
import { describe, expect, it } from "vitest";
import { KEINE_BESIEGTEN } from "../speicher/besiegt";
import { bildkennungAus, freieBotbilder, istBotbild } from "./bildkennung";
import { GEGNER } from "./gegner";

describe("bildkennungAus", () => {
  it("nimmt Sammlungsbilder, frühere Listenbilder und Bots, verwirft Fremdes", () => {
    expect(bildkennungAus("bild-007")).toBe("bild-007");
    expect(bildkennungAus("wahl-07")).toBe("bild-025");
    expect(bildkennungAus("ella")).toBe("ella");
    expect(bildkennungAus("lotta")).toBeNull();
    expect(bildkennungAus(7)).toBeNull();
  });
});

describe("istBotbild", () => {
  it("unterscheidet Bots von der Sammlung", () => {
    expect(istBotbild("ella")).toBe(true);
    expect(istBotbild("bild-001")).toBe(false);
  });
});

describe("freieBotbilder", () => {
  it("ohne Siege nichts frei", () => {
    expect(freieBotbilder(KEINE_BESIEGTEN)).toEqual([]);
  });

  it("ein Sieg in irgendeiner Zeitklasse genügt, Reihenfolge wie die Gegnerliste, ohne Doppelte", () => {
    const [b, , a] = GEGNER.slice(1, 4).map((g) => g.kennung);
    if (!a || !b) throw new Error("Gegnerliste zu kurz");
    const frei = freieBotbilder({ blitz: [a], rapid: [b, a], classical: ["unbekannt"] });
    expect(frei).toEqual([b, a]);
  });

  it("zu jedem Bot gibt es ein Porträt in der Gegnerliste", () => {
    for (const g of GEGNER) expect(bildkennungAus(g.kennung)).toBe(g.kennung);
  });
});
