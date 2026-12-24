/** Prüft: Eine Phase, die in keiner Partie vorkam, bekommt keine Zahl (Durchsicht 24.12.2026). */
import { expect, it, vi } from "vitest";
import { kennzahlenAus, type Kennzahlzug } from "../../../spiel/elomodell";
import type { Wertungspunkt } from "../../../spiel/wertung";
import { phaseneindruecke } from "./phaseneindruck";

const zug = (phase: Kennzahlzug["phase"]): Kennzahlzug => ({
  phase,
  verlust: 0.4,
  nachher: 0,
  genauigkeit: 80,
});

vi.mock(import("../../../spiel/wertung"), async (original) => ({
  ...(await original()),
  kennzahlenJePartie: () => {
    const k = kennzahlenAus([zug("eroeffnung"), zug("mittelspiel")], 80);
    return new Map(k ? [["a", k]] : []);
  },
}));

it("nach einer Partie ohne Endspiel steht beim Endspiel keine Schätzung", () => {
  const punkt: Wertungspunkt = {
    partieId: "a",
    zeit: "2026-12-24T10:00:00.000Z",
    gegner: 600,
    ergebnis: 0,
    wertung: 600,
    phasen: { eroeffnung: null, mittelspiel: null, endspiel: null },
    tempo: "rapid",
  };
  const mitte = Object.fromEntries(
    phaseneindruecke([punkt], [], "rapid").map((p) => [p.phase, p.mitte]),
  );
  expect(mitte.eroeffnung).not.toBeNull();
  expect(mitte.mittelspiel).not.toBeNull();
  expect(mitte.endspiel).toBeNull();
});
