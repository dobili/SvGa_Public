/** Tests zu regeln/brauchtfigur.ts mit den echten Daten (orte.json): Dinge, die eine Person brauchen. */
import { describe, expect, it } from "vitest";
import daten from "../../../../inhalte/abenteuer/orte.json";
import { mitBraucht, NIEMAND_DA } from "./brauchtfigur";

interface Eintrag {
  name: string;
  dialog?: string;
  karte?: string;
  braucht?: string;
  braucht_wenn?: string;
}
const orte = daten.orte as unknown as {
  kennung: string;
  ausloeser: Eintrag[];
  figuren: { kennung: string }[];
}[];
const riverton = orte.find((o) => o.kennung === "riverton");

/** Statisten mit Uhrzeit, die ein Ding braucht (oberwelt/statistenzeiten.ts). */
const STATISTEN = ["henrik", "patel", "angler"];

/** Der Dialog am Fahrrad im Schuppen. */
function fahrrad(anwesend: string[], variablen: Record<string, unknown> = {}): string | undefined {
  if (!riverton) throw new Error("Riverton fehlt");
  const ort = mitBraucht(riverton, "riverton.schuppen", anwesend, variablen);
  return ort.ausloeser.find((a) => a.name === "fahrrad")?.dialog;
}

describe("mitBraucht", () => {
  it("spielt die Szene nur, wenn die Person da ist", () => {
    expect(fahrrad(["albescuSchuppen"])).toBe("riverton-schuppen.fahrrad");
    expect(fahrrad([])).toBe(NIEMAND_DA);
  });

  it("lässt den eigenen Text, wenn die Szene die Person nicht mehr braucht", () => {
    expect(fahrrad([], { fahrradErhalten: true })).toBe("riverton-schuppen.fahrrad");
  });

  it("nennt in den Daten nur Figuren, die es am Ort gibt", () => {
    for (const o of orte) {
      const namen = new Set([...STATISTEN, ...o.figuren.map((f) => f.kennung.split(".")[1])]);
      for (const a of o.ausloeser) if (a.braucht) expect(namen, a.name).toContain(a.braucht);
    }
  });
});
