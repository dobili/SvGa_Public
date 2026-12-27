/** Tests des Duellbilds: vor jeder ganzen Partie aus der Grundstellung, sonst nie. */
import { describe, expect, it } from "vitest";
import begegnungen from "../../../../inhalte/abenteuer/begegnungen.json";
import gegner from "../../../../inhalte/abenteuer/gegner.json";
import type { Partie } from "../../spiel/partie";
import { GRUNDSTELLUNG, partieeinstellungAus } from "../anbindung/partiestart";
import type { Spieldaten } from "../daten/laden";
import { auftragFuer } from "../oberwelt/auftraege";
import type { Startstellung } from "../schnittstelle/partie";
import { zeigtDuellbild } from "./duellbild";
import { leererAbenteuerstand } from "./spielstand";

const DATEN = { ...begegnungen, ...gegner, quests: [] } as unknown as Spieldaten;
const STAND = leererAbenteuerstand(new Date("2026-12-26T11:00:00Z"), "Kim", null, false);
/** Stellungen aus Buch, Vorrat und Meisterpartien löst die Oberwelt vorher in eine FEN auf. */
const BUCHSTELLUNG = "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3";
const AUFGELOEST: readonly Startstellung["art"][] = ["abbildung", "vorrat", "meisterpartie"];

/** Die Partie einer Begegnung vor dem ersten Zug, wie die Oberwelt sie beginnt. */
function partieZu(kennung: string, startstellung?: Startstellung): Partie {
  const auftrag = auftragFuer(kennung, DATEN, STAND);
  if (!auftrag) throw new Error(`Begegnung ${kennung} fehlt`);
  const eigene = AUFGELOEST.includes(auftrag.startstellung.art)
    ? ({ art: "fen", fen: BUCHSTELLUNG } as const)
    : auftrag.startstellung;
  const einstellung = partieeinstellungAus(
    { ...auftrag, startstellung: startstellung ?? eigene },
    false,
  );
  return { id: "p", einstellung, zuege: [], ende: null } as unknown as Partie;
}

describe("Duellbild", () => {
  it("alle Begegnungen: genau die ganzen Partien aus der Grundstellung", () => {
    const erwartet = begegnungen.begegnungen
      .filter((b) => b.format.art === "partie" && b.startstellung.art === "grundstellung")
      .map((b) => b.kennung);
    const gezeigt = begegnungen.begegnungen
      .map((b) => b.kennung)
      .filter((k) => zeigtDuellbild(partieZu(k)));
    expect(gezeigt).toEqual(erwartet);
    expect(gezeigt.length).toBeGreaterThan(100);
  });

  it("bleibt bei einer Vorgabe aus dem Deck, nicht bei anderen Stellungen", () => {
    const bauer = GRUNDSTELLUNG.replace("PPPPPPPP", "PPPPP1PP");
    const zu = (fen: string) => partieZu("mapleFalls.clubkampf", { art: "fen", fen });
    expect(zeigtDuellbild(zu(bauer))).toBe(true);
    expect(zeigtDuellbild(zu(BUCHSTELLUNG))).toBe(false);
    expect(zeigtDuellbild(zu("8/8/8/4k3/8/8/4P3/4K3 w - - 0 1"))).toBe(false);
  });

  it("schweigt nach dem ersten Zug, nach dem Ende und in Partien der App", () => {
    const p = partieZu("mapleFalls.clubkampf");
    const zug = { san: "e4" } as Partie["zuege"][number];
    expect(zeigtDuellbild(p)).toBe(true);
    expect(zeigtDuellbild({ ...p, zuege: [zug] })).toBe(false);
    expect(
      zeigtDuellbild({ ...p, ende: { art: "remisangebot" } as unknown as Partie["ende"] }),
    ).toBe(false);
    const ohne = { ...p.einstellung, abenteuer: undefined } as unknown as Partie["einstellung"];
    expect(zeigtDuellbild({ ...p, einstellung: ohne })).toBe(false);
  });
});
