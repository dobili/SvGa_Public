/**
 * Der Engine-Dienst mit Ersatzengine (1.1.2027): unmögliche Stellungen an die echte
 * Fairy-Stockfish, alles andere an Stockfish, in beliebigem Wechsel.
 */
import { afterAll, describe, expect, it } from "vitest";
import { ladeFairy, type Fairy } from "../abenteuer/varianten/fairyKnoten.testhilfe";
import { legaleZiele } from "../schach/weiterspielen";
import { AuftragAbgebrochen, EngineDienst, type Kanal } from "./engineDienst";
import { nodeKanal } from "./nodeEngine.testhilfe";

/** Acht schwarze Damen und mehr neben sechs Bauern (Bildschirmfoto des Autors). */
const DAMEN = "qqqqkqqq/qpppqppq/8/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1";
const GRUND = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const MS = 200;
const FRIST_MS = 60_000;

const fairy: Fairy = await ladeFairy();
const gefragt: string[] = [];

/** Kanal zur echten Fairy-Stockfish in Node; merkt sich die Befehle. */
function fairyKanalImKnoten(): Kanal {
  return {
    senden: (befehl) => {
      gefragt.push(befehl);
      fairy.postMessage(befehl);
    },
    beiZeile: (empfaenger) => fairy.addMessageListener(empfaenger),
    beenden: () => undefined,
  };
}

const erlaubt = (fen: string, zug: string | null) =>
  zug !== null && legaleZiele(fen, zug.slice(0, 2)).includes(zug.slice(2, 4));

describe("Engine-Dienst mit Ersatzengine", () => {
  const dienst = new EngineDienst(nodeKanal, fairyKanalImKnoten);
  afterAll(() => dienst.beendeEngine());

  it(
    "rechnet die Damenstellung mit der Ersatzengine, auch begrenzt, und danach wieder mit Stockfish",
    async () => {
      const voll = await dienst.bewerte(DAMEN, MS, 3);
      expect(voll.varianten).toHaveLength(3);
      expect(erlaubt(DAMEN, voll.besterZug)).toBe(true);
      const schwach = await dienst.bewerte(DAMEN, MS, 1, { art: "skill", stufe: 0 });
      expect(erlaubt(DAMEN, schwach.besterZug)).toBe(true);
      const flach = await dienst.bewerte(DAMEN, MS, 1, { art: "tiefe", tiefe: 2 });
      expect(flach.tiefe).toBeLessThanOrEqual(2);
      const nur = await dienst.bewerte(DAMEN, MS, 1, { art: "voll" }, ["a2a3"]);
      expect(nur.besterZug).toBe("a2a3");
      const anzahl = gefragt.length;
      expect(erlaubt(GRUND, (await dienst.bewerte(GRUND, MS, 1)).besterZug)).toBe(true);
      expect(gefragt).toHaveLength(anzahl);
    },
    FRIST_MS,
  );

  it(
    "ein neuer Auftrag an Stockfish bricht den der Ersatzengine ab",
    async () => {
      const alt = dienst.bewerte(DAMEN, MS, 1);
      const neu = dienst.bewerte(GRUND, MS, 1);
      await expect(alt).rejects.toBeInstanceOf(AuftragAbgebrochen);
      expect((await neu).besterZug).not.toBeNull();
      expect(dienst.beschaeftigt()).toBe(false);
    },
    FRIST_MS,
  );
});
