/**
 * Messlauf Zielstärke (Regelwerk R6a, Auftrag vom 25.12.2026): Spielt ein Gegner des Abenteuers so
 * stark, wie seine Zielstärke sagt? Ganze Partien mit Maia gegen Bots der App, deren Stärke
 * gemessen ist; aus den Punkten folgt die Stärke des Gegners nach der Elo-Formel.
 *
 * Warum: R6a nimmt zwischen zwei gemessenen Stufen einen gleichmäßigen Verlauf an. Dieser Lauf prüft
 * das auf den Stufen und dazwischen.
 * Rolle im Gesamtbild: kein Test der Prüfkette. Der Gegner ist Big Joe (Ironwood) ohne Versatz je
 * Phase, mit der Zielstärke des Laufs. Aufruf (im Ordner app/, nie zwei Läufe zugleich):
 *   ZIELSTAERKE=1500,1650,1800 ZIELSTAERKE_PARTIEN=24 npx vitest run --silent=false \
 *     --disable-console-intercept --config vitest.messung.config.ts src/abenteuer/zielstaerke.messung.ts
 * Anderer Gegner: ZIELSTAERKE_BEGEGNUNG=desertSprings.clubkampf (ohne Versatz je Phase).
 * Ergebnis nach buch/arbeit/zielstaerke/ (nur lokal), dazu eine Zeile je Zielstärke.
 * Abhängigkeiten: begegnungsmessung.testhilfe.ts, engine/botstaerke.ts, regeln/gegnerstaerke.ts.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { staerkeDesBots } from "../engine/botstaerke";
import { GEGNER } from "../engine/gegnerliste";
import { maiaNode } from "../engine/messung/maia-node.testhilfe";
import { nodeEngine } from "../engine/nodeEngine.testhilfe";
import { erwartung } from "../spiel/wertung";
import { einstellungDer, spiele, WURZEL, type Messpartie } from "./begegnungsmessung.testhilfe";

const BEGEGNUNG = process.env.ZIELSTAERKE_BEGEGNUNG ?? "ironwood.clubkampf";
/** E des Laufs: unter 1400, damit der Vorsprung (R4a) nicht gesenkt wird. */
const EINGANG = 1000;
const LESER_JE_ZIEL = 4;
const PUNKTE = { sieg: 0, remis: 0.5, niederlage: 1 } as const;
const ziele = (process.env.ZIELSTAERKE ?? "1500,1650,1800,2000,2200").split(",").map(Number);
const partienZahl = Number(process.env.ZIELSTAERKE_PARTIEN ?? 24);
const ordner = process.env.ZIELSTAERKE_ZIEL ?? join(WURZEL, "buch", "arbeit", "zielstaerke");

/** Die Bots, deren gemessene Stärke der Zielstärke am nächsten liegt. */
function leserZu(ziel: number): { kennung: string; elo: number }[] {
  return GEGNER.flatMap((g) => {
    const elo = staerkeDesBots(g.kennung, "rapid", true);
    return elo === null || g.zufallszuege ? [] : [{ kennung: g.kennung, elo }];
  })
    .sort((a, b) => Math.abs(a.elo - ziel) - Math.abs(b.elo - ziel))
    .slice(0, LESER_JE_ZIEL);
}

/** Die Stärke, bei der der Gegner genau diese Punkte erwartet (Suche in Schritten von 5). */
function staerkeAus(partien: readonly { gegen: number; punkte: number }[], punkte: number): number {
  const summe = (elo: number) => partien.reduce((s, p) => s + erwartung(elo, p.gegen), 0);
  let elo = 0;
  while (elo < 3500 && summe(elo) < punkte) elo += 5;
  return elo;
}

describe("Zielstärke", () => {
  const engine = nodeEngine();
  afterAll(() => engine.beendeEngine());

  it(`${partienZahl} Partien je Zielstärke`, async () => {
    const maia = { laufzeit: maiaNode() };
    mkdirSync(ordner, { recursive: true });
    for (const ziel of ziele) {
      const leser = leserZu(ziel);
      const partien: (Messpartie & { gegen: number; punkte: number })[] = [];
      for (let n = 1; n <= partienZahl; n += 1) {
        const l = leser[(n - 1) % leser.length];
        if (!l) throw new Error("Kein Leser");
        const vorgabe = einstellungDer(BEGEGNUNG, EINGANG, n, { versatz: ziel - EINGANG });
        const p = await spiele(engine, vorgabe, null, l.kennung, maia, n * 101 + ziel);
        partien.push({ ...p, gegen: l.elo, punkte: PUNKTE[p.ausgang] });
        writeFileSync(join(ordner, `${ziel}.json`), JSON.stringify(partien, null, 1));
      }
      const summe = partien.reduce((s, p) => s + p.punkte, 0);
      const fehler = Math.sqrt(partien.length) / 2;
      const [unten, mitte, oben] = [summe - fehler, summe, summe + fehler].map((s) =>
        staerkeAus(partien, s),
      );
      console.log(
        `Ziel ${ziel}: ${summe} aus ${partien.length} gegen ${leser.map((l) => `${l.kennung} ${l.elo}`).join(", ")} → etwa ${mitte} (${unten} bis ${oben})`,
      );
    }
    expect(ziele.length).toBeGreaterThan(0);
  });
});
