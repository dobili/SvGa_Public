/** Tests für die Werte hinter Ambroses Auslösern: gemerkt je Stellung, nie der beste Zug des Helden. */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { neuePartie, stellungen, ziehe, type Partie } from "../../spiel/partie";
import { GRUNDSTELLUNG } from "./partiestart";

const bekannt = vi.hoisted(() => new Map<string, number>());
vi.mock("../../ui/komponenten/auswertung/useAuswertung", () => ({
  bekanntesErgebnis: (_id: string, fen: string) => {
    const wert = bekannt.get(fen);
    return wert === undefined ? null : { fen, wert, bester: "a2a3", abstand: 3, variante: [] };
  },
}));
const { wertungenZur } = await import("./ambrosewerte");

const ZUEGE = ["e4", "e5", "Nf3", "Nc6", "Nxe5", "Nxe5", "d4", "Ng6"];
/** Wert je Stellung (Sicht von Weiß): Mit dem fünften Halbzug stellt der Held den Springer ein. */
const WERTE = [0.3, 0.3, 0.3, 0.3, 0.3, -4, -4, -4, -4];

/** Die Partie nach `n` Halbzügen; der Held spielt Weiß. */
function partieNach(n: number, id: string): Partie {
  const einstellung = { startFen: GRUNDSTELLUNG, eigeneFarbe: "white" } as Partie["einstellung"];
  const beginn = neuePartie(einstellung, id, "2027-01-01T10:00:00.000Z");
  return ZUEGE.slice(0, n).reduce<Partie>(
    (partie, san, i) => {
      const naechste = ziehe(partie, { san, von: i % 2 === 0 ? "leser" : "engine" } as never);
      if (!naechste) throw new Error(san);
      return naechste;
    },
    beginn ?? (null as never),
  );
}

/** Trägt die Werte der ersten `n` Stellungen ein. */
function rechne(partie: Partie, n: number): void {
  stellungen(partie)
    .slice(0, n)
    .forEach((fen, i) => bekannt.set(fen, WERTE[i] ?? 0));
}

describe("wertungenZur", () => {
  beforeEach(() => bekannt.clear());

  it("findet den Patzer mit den Werten, die beim Zug da waren", () => {
    const partie = partieNach(7, "a");
    rechne(partie, 7);
    expect([...wertungenZur(partie)]).toEqual([[7, "patzer"]]);
  });

  it("holt nichts nach, wenn die Werte erst später kommen", () => {
    const partie = partieNach(7, "b");
    expect(wertungenZur(partie).size).toBe(0);
    rechne(partie, 7);
    expect(wertungenZur(partie).size).toBe(0);
    expect(wertungenZur(partieNach(8, "b")).size).toBe(0);
  });

  it("vergisst zurückgenommene Züge und beginnt je Partie neu", () => {
    const partie = partieNach(7, "c");
    rechne(partie, 7);
    expect(wertungenZur(partie).size).toBe(1);
    expect(wertungenZur(partieNach(5, "c")).size).toBe(0);
    expect(wertungenZur(partieNach(6, "d")).size).toBe(0);
  });
});
