/**
 * Messlauf: Stärke der Zufallszüge der Spaß-Bots, gleichverteilt gegen gewichtet
 * (engine/zufallszug.ts, Schlussrunde 8.12.2026).
 *
 * Rolle im Gesamtbild: Die Gewichtung (Königszug ohne Not selten, Entwicklung, Rochade und
 * Schlagen häufig) soll die Spaß-Bots glaubwürdiger machen, aber nicht stärker. Gemessen wird der
 * erwartete Verlust eines Zufallszugs in Bauern (Stockfish, feste Tiefe, alle Züge bewertet,
 * Verlust je Zug bei VERLUST_HOECHSTENS gekappt), über Stellungen aus zufälligen Partien der
 * ersten 40 Halbzüge.
 * Aufruf (im Ordner app/): npx vitest run --config vitest.messung.config.ts
 *   src/engine/zufallszug.messung.ts (ZUFALLSZUG_STELLUNGEN=60, ZUFALLSZUG_TIEFE=8).
 * Ergebnis auf der Konsole; Grenze für „etwa gleich“: ±25 % des gleichverteilten Verlusts.
 * Abhängigkeiten: engine/nodeEngine.testhilfe.ts, engine/spielbewerter.ts, engine/zufallszug.ts.
 */
import { Chess } from "chessops/chess";
import { makeFen, parseFen } from "chessops/fen";
import { makeUci, parseUci } from "chessops/util";
import { afterAll, describe, expect, it } from "vitest";
import { festeTiefe, nodeEngine } from "./nodeEngine.testhilfe";
import { wertFuer } from "./spielbewerter";
import { zufallszug, zuggewicht } from "./zufallszug";

const STELLUNGEN = Number(process.env.ZUFALLSZUG_STELLUNGEN ?? "60");
const TIEFE = Number(process.env.ZUFALLSZUG_TIEFE ?? "8");
/** Verlust je Zug höchstens so viele Bauern (ein Matt zählt wie zehn Bauern). */
const VERLUST_HOECHSTENS = 10;
/** Halbzüge der Partien, aus denen die Stellungen stammen. */
const HALBZUEGE = 40;
/** Erlaubte Abweichung des gewichteten Verlusts vom gleichverteilten. */
const ABWEICHUNG = 0.25;

/** Zufall mit festem Startwert (lineare Kongruenz wie in den Simulationen). */
function zufallMit(saat: number): () => number {
  let s = saat;
  return () => {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    return s / 2147483648;
  };
}

/** Stellungen aus Partien mit gewichteten Zufallszügen, je Partie eine zufällige Länge. */
function stellungen(anzahl: number): string[] {
  const zufall = zufallMit(11);
  const liste: string[] = [];
  while (liste.length < anzahl) {
    const pos = Chess.default();
    const ziel = 2 + Math.floor(zufall() * HALBZUEGE);
    for (let ply = 0; ply < ziel && !pos.isEnd(); ply += 1) {
      const zug = parseUci(zufallszug(makeFen(pos.toSetup()), zufall)?.uci ?? "");
      if (!zug) break;
      pos.play(zug);
    }
    if (!pos.isEnd()) liste.push(makeFen(pos.toSetup()));
  }
  return liste;
}

const dienst = nodeEngine();
afterAll(() => dienst.beendeEngine());

describe("Messlauf Zufallszug", () => {
  it("gewichtet verliert etwa so viel wie gleichverteilt", async () => {
    const bewerter = festeTiefe(dienst, TIEFE);
    let gleich = 0;
    let gewichtet = 0;
    let koenigGleich = 0;
    for (const fen of stellungen(STELLUNGEN)) {
      const pos = Chess.fromSetup(parseFen(fen).unwrap()).unwrap();
      const weiss = pos.turn === "white";
      const zuege = [...pos.allDests()].flatMap(([von, ziele]) =>
        [...ziele].map((nach) => ({ from: von, to: nach })),
      );
      const bewertung = await bewerter.bewerte(fen, 0, zuege.length);
      const werte = new Map(
        bewertung.varianten.map((v) => [v.zuege[0] ?? "", wertFuer(v.wert, weiss)]),
      );
      const bester = Math.max(...werte.values());
      let summe = 0;
      let summeGewichtet = 0;
      let gewichte = 0;
      for (const zug of zuege) {
        const uci = makeUci(zug);
        const wert = werte.get(uci) ?? werte.get(`${uci}q`) ?? bester - VERLUST_HOECHSTENS;
        const verlust = Math.min(VERLUST_HOECHSTENS, Math.max(0, bester - wert));
        const g = zuggewicht(pos, zug);
        summe += verlust;
        summeGewichtet += g * verlust;
        gewichte += g;
        if (pos.board.get(zug.from)?.role === "king") koenigGleich += 1 / zuege.length;
      }
      gleich += summe / zuege.length;
      gewichtet += summeGewichtet / gewichte;
    }
    const mittelGleich = gleich / STELLUNGEN;
    const mittelGewichtet = gewichtet / STELLUNGEN;
    console.log(
      `Zufallszug, ${STELLUNGEN} Stellungen, Tiefe ${TIEFE}: Verlust je Zufallszug gleichverteilt ` +
        `${mittelGleich.toFixed(2)} Bauern, gewichtet ${mittelGewichtet.toFixed(2)} Bauern ` +
        `(Königszüge gleichverteilt ${((100 * koenigGleich) / STELLUNGEN).toFixed(1)} %)`,
    );
    expect(Math.abs(mittelGewichtet - mittelGleich)).toBeLessThan(ABWEICHUNG * mittelGleich);
  });
});
