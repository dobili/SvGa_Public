/**
 * Messlauf Flaggen (Bully-Modus, Entscheidung des Autors 10.12.2026): Lohnt sich das Spielen auf
 * Zeit für den Bully, und ab welcher Bewertung und welcher Uhr?
 *
 * Ablauf je Saat: Zwei Leser-Bots der Stärke E spielen ohne Uhr aus der Grundstellung, bis eine
 * Seite ab Halbzug STELLUNG_AB im gewünschten Band schlechter steht (Bänder reihum). Diese Seite
 * übernimmt der Bully (ein dritter Bot der Stärke E), die andere der Leser. Ab da laufen Uhren
 * (Leser L Sekunden, Bully B Sekunden, ohne Zuschlag) mit simulierter Bedenkzeit wie in der App
 * (engine/bedenkzeit.ts; der Leser greift in Zeitnot daneben wie Menschen, engine/menschenprofil.ts).
 * Dieselbe Stellung wird dreimal zu Ende gespielt: „normal“ (der Bully spielt wie jeder Bot),
 * „regel“ (er flaggt nach spiel/flaggen.ts) und „immer“ (er flaggt, sobald die Uhr reicht, ohne
 * Bewertungsschwelle). Aus „immer“ gegen „normal“ je Band folgt FLAGGEN_AB_BAUERN, aus den Uhren
 * FLAGGEN_LESER_UNTER_MS.
 *
 * Rolle im Gesamtbild: Kein Test der Prüfkette (vitest.messung.config.ts).
 * Aufruf (im Ordner app/, nie zwei Läufe zugleich):
 *   FLAGGEN_E=800 FLAGGEN_PARTIEN=12 FLAGGEN_UHR=30:75,60:150 \
 *     npx vitest run --config vitest.messung.config.ts src/spiel/flaggen.messung.ts
 * Ergebnis nach buch/arbeit/flaggen/ (nur lokal), dazu eine Zeile je Band, Uhr und Art.
 * Abhängigkeiten: spiel/flaggen.ts, abenteuer/begegnungsmessung.testhilfe.ts,
 * engine/nodeEngine.testhilfe.ts, engine/messung/messspieler.testhilfe.ts.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Color } from "chessops/types";
import { afterAll, describe, expect, it } from "vitest";
import {
  bewerte,
  einstellungDer,
  LESER,
  WURZEL,
  zufallsquelle,
} from "../abenteuer/begegnungsmessung.testhilfe";
import { bedenkzeitMs } from "../engine/bedenkzeit";
import type { EngineDienst } from "../engine/engineDienst";
import { spieler, type Spieler } from "../engine/messung/messspieler.testhilfe";
import { nodeEngine } from "../engine/nodeEngine.testhilfe";
import { wertFuer } from "../engine/spielbewerter";
import { stufe } from "../engine/stufen";
import { BUCHTREUE } from "../engine/zugwahl";
import { zuglage } from "./botzeit";
import { engineZugMitLage } from "./enginezug";
import { flaggBedenkzeit, flaggt, flaggzug, uhrZumFlaggen } from "./flaggen";
import { amZug, neuePartie, stellungen, ziehe, type Partie } from "./partie";
import { phaseVon } from "./phasen";
import { uciZuSan } from "./zuege";

type Art = "normal" | "regel" | "immer";
const ARTEN: readonly Art[] = ["normal", "regel", "immer"];
/** Bänder der Startbewertung aus Sicht des Bullys (Bauern hinten, von bis). */
const BAENDER: readonly (readonly [number, number])[] = [
  [1, 2],
  [2, 3.5],
  [3.5, 6],
];
const STELLUNG_AB = 16;
const STELLUNG_BIS = 90;
const HALBZUEGE_HOECHSTENS = 160;
const ENTSCHIEDEN = 3;
const KANDIDATEN = 6;
const FLAGGTIEFE = 10;
const MS = 1000;

const lesestaerke = Number(process.env.FLAGGEN_E ?? 800);
const partienZahl = Number(process.env.FLAGGEN_PARTIEN ?? 9);
const uhren = (process.env.FLAGGEN_UHR ?? "30:75,60:150").split(",").map((u) => {
  const [l, b] = u.split(":").map(Number);
  return { leser: (l ?? 30) * MS, bully: (b ?? 75) * MS };
});
const ordner = process.env.FLAGGEN_ZIEL ?? join(WURZEL, "buch", "arbeit", "flaggen");

interface Lauf {
  readonly saat: number;
  readonly band: string;
  readonly start: number;
  readonly uhr: string;
  readonly art: Art;
  readonly ausgang: "sieg" | "remis" | "niederlage";
  readonly zeit: boolean;
  readonly flaggzuege: number;
  readonly halbzuege: number;
}

/** Ein Zug eines Messspielers mit seiner Stufe der Phase, Restzeit und Zeitklasse Blitz. */
async function botzug(
  engine: EngineDienst,
  lauf: Partie,
  wer: Spieler,
  restMs: number | null,
  zufall: () => number,
) {
  const fen = stellungen(lauf).at(-1) ?? "";
  const nummer = wer.stufen[phaseVon(fen) ?? "mittelspiel"];
  const profil = { ...wer.profil, restMs, tempo: "blitz" as const };
  return engineZugMitLage(engine, fen, stufe(nummer), [], zufall, BUCHTREUE, profil);
}

/** Bewertung aus Sicht einer Farbe. */
async function wertAus(engine: EngineDienst, lauf: Partie, farbe: Color): Promise<number> {
  return bewerte(engine, stellungen(lauf).at(-1) ?? "", farbe);
}

/**
 * Spielt ohne Uhr bis zur ersten Stellung, in der die Seite am Zug mindestens die Untergrenze
 * des Bandes hinten steht (Leser-Bots kippen schnell; das Band der Auswertung folgt dem echten
 * Startwert, bandVon). Gibt Partie, schlechtere Seite und Wert.
 */
async function startstellung(
  engine: EngineDienst,
  saat: number,
  band: readonly [number, number],
  a: Spieler,
): Promise<{ lauf: Partie; bully: Color; wert: number } | null> {
  const { einstellung } = einstellungDer("mapleFalls.clubkampf", lesestaerke, saat, {});
  let lauf = neuePartie({ ...einstellung, uhr: null }, `flaggen-${saat}`, "2026-12-10T00:00:00Z");
  const zufall = zufallsquelle(saat);
  while (lauf && !lauf.ende && lauf.zuege.length < STELLUNG_BIS) {
    if (lauf.zuege.length >= STELLUNG_AB) {
      const amZugWert = await wertAus(engine, lauf, amZug(lauf));
      const hinten = -amZugWert;
      if (hinten >= band[0]) return { lauf, bully: amZug(lauf), wert: hinten };
    }
    const e = await botzug(engine, lauf, a, null, zufall);
    lauf = e ? ziehe(lauf, { ...e.zug, von: "engine" }) : null;
  }
  return null;
}

/** Der Flaggzug des Bullys oder null (dann zieht er normal). */
async function flaggWahl(
  engine: EngineDienst,
  fen: string,
  farbe: Color,
  rest: { bully: number; leser: number },
  art: Art,
  zufall: () => number,
): Promise<string | null> {
  if (art === "normal" || !uhrZumFlaggen(rest.bully, rest.leser)) return null;
  const b = await engine.bewerte(fen, 500, KANDIDATEN, { art: "tiefe", tiefe: FLAGGTIEFE });
  const kandidaten = b.varianten.flatMap((v) =>
    v.zuege[0] ? [{ uci: v.zuege[0], wert: wertFuer(v.wert, farbe === "white") }] : [],
  );
  const bester = Math.max(...kandidaten.map((k) => k.wert));
  if (art === "regel" && !flaggt(rest.bully, rest.leser, bester)) return null;
  return flaggzug(fen, kandidaten, zufall)?.uci ?? null;
}

/** Spielt eine Stellung mit Uhren zu Ende. */
async function mitUhr(
  engine: EngineDienst,
  start: { lauf: Partie; bully: Color },
  spielerVon: { leser: Spieler; bully: Spieler },
  uhr: { leser: number; bully: number },
  art: Art,
  saat: number,
): Promise<Omit<Lauf, "saat" | "band" | "start" | "uhr" | "art">> {
  const rest = { ...uhr };
  const zufall = zufallsquelle(saat * 7 + 1);
  let lauf: Partie | null = start.lauf;
  let flaggzuege = 0;
  const beginn = start.lauf.zuege.length;
  while (lauf && !lauf.ende && lauf.zuege.length - beginn < HALBZUEGE_HOECHSTENS) {
    const fen = stellungen(lauf).at(-1) ?? "";
    const istBully = amZug(lauf) === start.bully;
    const seite = istBully ? "bully" : "leser";
    const flagg = istBully ? await flaggWahl(engine, fen, start.bully, rest, art, zufall) : null;
    const e = flagg ? null : await botzug(engine, lauf, spielerVon[seite], rest[seite], zufall);
    const uci = flagg ?? e?.uci;
    if (!uci) break;
    const lage = zuglage(lauf, uci, e?.breite);
    const zugnummer = Math.floor(lauf.zuege.length / 2) + 1;
    const zeitlage = { wertung: lesestaerke, tempo: "blitz" as const, zugnummer, lage };
    const bedenk = flagg
      ? flaggBedenkzeit(zufall)
      : bedenkzeitMs({ ...zeitlage, restMs: rest[seite], buchzug: false }, zufall);
    if (flagg) flaggzuege += 1;
    rest[seite] -= bedenk;
    if (rest[seite] <= 0) {
      const ausgang = istBully ? "sieg" : "niederlage";
      return { ausgang, zeit: true, flaggzuege, halbzuege: lauf.zuege.length - beginn };
    }
    const san = uciZuSan(fen, uci);
    lauf = san
      ? ziehe(lauf, { san, von: "engine", quelle: "engine", fehler: null, verlust: 0 })
      : null;
  }
  const halbzuege = (lauf?.zuege.length ?? beginn) - beginn;
  return { ...(await schluss(engine, lauf, start)), zeit: false, flaggzuege, halbzuege };
}

/** Ausgang aus Sicht des Lesers nach den Regeln oder nach der Bewertung. */
async function schluss(
  engine: EngineDienst,
  lauf: Partie | null,
  start: { lauf: Partie; bully: Color },
): Promise<{ ausgang: Lauf["ausgang"] }> {
  if (!lauf) return { ausgang: "remis" };
  const leser: Color = start.bully === "white" ? "black" : "white";
  if (lauf.ende && "sieger" in lauf.ende)
    return { ausgang: lauf.ende.sieger === leser ? "sieg" : "niederlage" };
  if (lauf.ende) return { ausgang: "remis" };
  const wert = await wertAus(engine, lauf, leser);
  return { ausgang: wert >= ENTSCHIEDEN ? "sieg" : wert <= -ENTSCHIEDEN ? "niederlage" : "remis" };
}

/** Das Band eines Startwerts (Bauern hinten), etwa „2-3.5“; über dem letzten „6+“. */
function bandVon(wert: number): string {
  const b = BAENDER.find(([von, bis]) => wert >= von && wert < bis);
  return b ? `${b[0]}-${b[1]}` : `${BAENDER.at(-1)?.[1] ?? 0}+`;
}

/** Zeile der Ausgabe: Punkte des Lesers in Prozent, Siege, Remis, Niederlagen (davon auf Zeit). */
function zeile(name: string, laeufe: readonly Lauf[]): string {
  const zahl = (a: Lauf["ausgang"]) => laeufe.filter((l) => l.ausgang === a).length;
  const punkte = (zahl("sieg") + zahl("remis") / 2) / Math.max(1, laeufe.length);
  const zeit = laeufe.filter((l) => l.zeit && l.ausgang === "niederlage").length;
  const flagg = laeufe.reduce((s, l) => s + l.flaggzuege, 0) / Math.max(1, laeufe.length);
  return (
    `${name}: Leser ${(punkte * 100).toFixed(0)} % (${zahl("sieg")}/${zahl("remis")}/` +
    `${zahl("niederlage")}, auf Zeit ${zeit}), Flaggzüge im Mittel ${flagg.toFixed(1)}`
  );
}

describe(`Flaggen gegen Lesestärke ${lesestaerke}`, () => {
  const bots = LESER[lesestaerke];
  if (!bots) throw new Error(`Unbekannte Lesestärke: E = ${lesestaerke}`);
  const engine = nodeEngine();
  afterAll(() => engine.beendeEngine());

  it(`${partienZahl} Stellungen je Uhr und Art`, async () => {
    const mit = (name: string) => spieler(`@${name}*`);
    const laeufe: Lauf[] = [];
    mkdirSync(ordner, { recursive: true });
    const datei = join(ordner, `flaggen-E${lesestaerke}.json`);
    for (let saat = 1; saat <= partienZahl; saat += 1) {
      const band = BAENDER[(saat - 1) % BAENDER.length] ?? [2, 3.5];
      const leser = mit(bots[(saat - 1) % bots.length] ?? "");
      const bully = mit(bots[saat % bots.length] ?? "");
      const start = await startstellung(engine, saat, band, leser);
      if (!start) continue;
      for (const uhr of uhren) {
        for (const art of ARTEN) {
          const ergebnis = await mitUhr(engine, start, { leser, bully }, uhr, art, saat);
          const name = {
            band: bandVon(start.wert),
            uhr: `${uhr.leser / MS}:${uhr.bully / MS}`,
          };
          laeufe.push({ saat, start: start.wert, art, ...name, ...ergebnis });
          writeFileSync(datei, JSON.stringify({ lesestaerke, laeufe }, null, 1));
        }
      }
    }
    for (const band of new Set(laeufe.map((l) => l.band))) {
      for (const uhr of new Set(laeufe.map((l) => l.uhr))) {
        for (const art of ARTEN) {
          const je = laeufe.filter((l) => l.band === band && l.uhr === uhr && l.art === art);
          console.log(zeile(`E=${lesestaerke} Band ${band} Uhr ${uhr} ${art}`, je));
        }
      }
    }
    expect(laeufe.length).toBeGreaterThan(0);
  });
});
