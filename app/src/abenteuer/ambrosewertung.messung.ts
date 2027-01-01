/**
 * Messlauf Ambrose Stufe B (regeln/ambrosewertung.ts, 1.1.2027): Wie oft lösen die fünf Auslöser mit
 * Bewertung aus, stimmen sie bei gründlicher Rechnung noch, und wie oft spricht Ambrose insgesamt?
 *
 * Rolle im Gesamtbild: Kein Test der Prüfkette (vitest.messung.config.ts). Partien liest es aus
 * AMBROSE_PARTIEN (Ordner mit Ergebnissen von vorratspartien.messung.ts: App-Bots gegeneinander),
 * jede aus beider Sicht. Erst mit der Tiefe der App (12), dann prüft Tiefe 18 jeden Treffer.
 * Aufruf (im Ordner app/): AMBROSE_PARTIEN=ORDNER AMBROSE_ZIEL=DATEI.json [AMBROSE_TEIL=1/4] npx vitest run \
 *   --config vitest.messung.config.ts src/abenteuer/ambrosewertung.messung.ts
 * Ergebnis: Zahlen auf der Konsole, jeder Treffer mit Stellung und Zügen in AMBROSE_ZIEL (nur lokal).
 * Abhängigkeiten: engine/nodeEngine.testhilfe.ts, engine/spielbewerter.ts, regeln/tischgespraech.ts.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, it } from "vitest";
import { nodeEngine } from "../engine/nodeEngine.testhilfe";
import { wertFuer } from "../engine/spielbewerter";
import { phaseVon } from "../spiel/phasen";
import { gewinnwahrscheinlichkeit } from "../spiel/zuggenauigkeit";
import { fenNach } from "../spiel/zuege";
import {
  wertungsausloeser,
  type Stellungsurteil,
  type Wertungsausloeser,
} from "./regeln/ambrosewertung";
import type { Partieverlauf } from "./regeln/partiemomente";
import { tischplan } from "./regeln/tischgespraech";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const ORDNER = process.env.AMBROSE_PARTIEN ?? "";
const ZIEL = process.env.AMBROSE_ZIEL ?? "/tmp/ambrosewertung.json";
/** Teil der Partien, etwa „2/4“, damit mehrere Läufe nebeneinander rechnen. */
const [TEIL = 1, TEILE = 1] = (process.env.AMBROSE_TEIL ?? "1/1").split("/").map(Number);
/** Nur diesen Auslöser nachprüfen (AMBROSE_NUR=starkerZug), die Häufigkeit zählt trotzdem alle. */
const NUR = process.env.AMBROSE_NUR;
const TIEFE = 12;
const PRUEFTIEFE = 18;
const FRIST_MS = 60_000;
/** So viele Startwerte des Zufalls je Partie und Seite. */
const WUERFE = 20;
const HUNDERT = 100;

interface Roh {
  readonly wert: number;
  readonly bester: string;
  readonly abstand: number;
}

const engine = nodeEngine();
afterAll(() => engine.beendeEngine());
const gerechnet = new Map<string, Roh>();

async function bewerte(fen: string, tiefe: number): Promise<Roh> {
  const schluessel = `${tiefe} ${fen}`;
  const bekannt = gerechnet.get(schluessel);
  if (bekannt) return bekannt;
  const b = await engine.bewerte(fen, FRIST_MS, 2, { art: "tiefe", tiefe });
  const [eins, zwei] = b.varianten;
  const weiss = fen.split(" ")[1] !== "b";
  const abstand = eins && zwei ? wertFuer(eins.wert, weiss) - wertFuer(zwei.wert, weiss) : 0;
  const roh = {
    wert: eins ? wertFuer(eins.wert, true) : 0,
    bester: b.besterZug ?? "",
    abstand: Math.max(0, abstand),
  };
  gerechnet.set(schluessel, roh);
  return roh;
}

function urteil(roh: Roh, held: "white" | "black"): Stellungsurteil {
  const weiss = gewinnwahrscheinlichkeit(roh.wert);
  return { ...roh, chance: held === "white" ? weiss : HUNDERT - weiss };
}

function liesPartien(): readonly (readonly string[])[] {
  return readdirSync(ORDNER)
    .filter((d) => /^band\d.*\.json$/.test(d))
    .flatMap(
      (d) =>
        (JSON.parse(readFileSync(join(ORDNER, d), "utf8")) as { partien: { zuege: string[] }[] })
          .partien,
    )
    .map((p) => p.zuege)
    .filter((_, i) => i % TEILE === TEIL - 1);
}

describe.skipIf(!ORDNER)("Messlauf Ambrose mit Bewertung", () => {
  it("zählt Treffer, prüft sie nach und misst die Häufigkeit", async () => {
    const treffer: object[] = [];
    const zahl: Record<string, { treffer: number; bestaetigt: number }> = {};
    const jePartie = { ohne: [0, 0, 0], mit: [0, 0, 0] };
    for (const [nr, sans] of liesPartien().entries()) {
      const fens = [START];
      for (const san of sans) fens.push(fenNach(fens.at(-1) ?? "", san) ?? "");
      const flach = [];
      for (const fen of fens.slice(0, -1)) flach.push(await bewerte(fen, TIEFE));
      const phasen = fens.map((f) => phaseVon(f));
      for (const held of ["white", "black"] as const) {
        const vomHelden = sans.map((_, i) => (i % 2 === 0) === (held === "white"));
        const verlauf: Partieverlauf = { fens, vomHelden, held };
        const urteile = flach.map((r) => urteil(r, held));
        const wertung = new Map<number, Wertungsausloeser>();
        for (let h = 1; h < sans.length; h++) {
          const a = wertungsausloeser(verlauf, h, urteile);
          if (!a) continue;
          wertung.set(h, a);
          if (NUR && a !== NUR) continue;
          const ab = Math.max(0, h - 16);
          const genau: (Stellungsurteil | null)[] = fens.map(() => null);
          for (let i = ab; i < h; i++)
            genau[i] = urteil(await bewerte(fens[i] ?? "", PRUEFTIEFE), held);
          const bestaetigt = wertungsausloeser(verlauf, h, genau) === a;
          const z = (zahl[a] ??= { treffer: 0, bestaetigt: 0 });
          z.treffer++;
          if (bestaetigt) z.bestaetigt++;
          treffer.push({
            ausloeser: a,
            bestaetigt,
            partie: nr,
            held,
            halbzug: h,
            vor: fens[Math.max(0, h - 5)],
            zuege: sans.slice(Math.max(0, h - 5), h).join(" "),
            chancen: urteile.slice(Math.max(0, h - 5), h).map((u) => Math.round(u.chance)),
          });
        }
        for (const [art, w] of [
          ["ohne", undefined],
          ["mit", wertung],
        ] as const)
          for (let k = 0; k < WUERFE; k++) {
            const lage = { phasen, theorieende: null, gewoehnlich: true, wertung: w };
            const seine = tischplan(verlauf, `p${nr}-${held}-${k}`, { ambrose: lage }).filter(
              (x) => x.sprecher === "ambrose",
            );
            jePartie[art][seine.length] = (jePartie[art][seine.length] ?? 0) + 1;
          }
      }
      writeFileSync(ZIEL, JSON.stringify({ zahl, jePartie, treffer }, null, 1));
    }
    console.log(JSON.stringify({ zahl, jePartie }, null, 1));
  });
});
