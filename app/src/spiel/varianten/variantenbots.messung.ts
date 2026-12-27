/**
 * Messlauf: Spielstärke der Variantenbots (Drei-Schach, Atom, Hügel, Räuber, Ente, seit 13.12.2026
 * Falke und Bison „seirawan“ und Drache „drache“) je Ziel-Elo.
 *
 * Warum: Die Staffel der Variantenbots war ungemessen (Skill Level aus einer groben Formel). Hier
 * spielen die Bots Partien gegeneinander und gegen einen Zufallsspieler, und ein Schiedsrichter
 * (Fairy-Stockfish, feste Tiefe) bewertet jeden Zug: mittlerer Verlust in Centipawns und
 * Patzerquote (Verlust ab 3 Bauern). Aus den Ergebnissen schätzt die Auswertung Elo-Zahlen
 * (Bradley-Terry), verankert am Zufallsspieler wie die Schachstufen (engine/stufen.ts: fast
 * zufällig ist dort etwa 390). Bericht: docs/MESSUNG_VARIANTENBOTS.md.
 *
 * Start (je Paarungsliste ein Lauf, mehrere Läufe nebeneinander gehen):
 *   MESSUNG_VARIANTE=atomic MESSUNG_PAARUNGEN="Z-N500,N500-N700" MESSUNG_PARTIEN=8 \
 *   MESSUNG_ORDNER=../buch/arbeit/variantenbots \
 *   npx vitest run --config vitest.messung.config.ts src/spiel/varianten/variantenbots.messung.ts
 * Auswertung: MESSUNG_AUSWERTUNG=1 MESSUNG_ORDNER=… (gleicher Befehl) schreibt tabelle.md.
 * Spieler: Z Zufall, A<elo> alte Formel (Skill Level, bis 0.3.97), N<stufe> Stufe der Grundleiter,
 * V<elo> neue Formel der App (Ziel-Elo der Variante),
 * L Lehrgegner der ersten Begegnung (lehrpartie.ts, 27.12.2026),
 * EA<elo> alter Entenbot, EN<elo> neuer Entenbot.
 * Abhängigkeiten: engine/fairyEngine.ts, fairyKnoten.testhilfe.ts, ffish-es6, variantenstaerke.ts,
 * abenteuer/varianten/botwahl.ts.
 */
import { appendFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import type { FairyStockfish } from "ffish-es6";
import { describe, it } from "vitest";
import { botstilFuer, waehle, type Botstil } from "../../abenteuer/varianten/botwahl";
import {
  entenFen,
  entenzuege,
  neueEntenpartie,
  type Entenpartie,
} from "../../abenteuer/varianten/ente";
import {
  anfaengerzug,
  entenbotZug,
  spieleBotzug,
  type Entenbotzug,
} from "../../abenteuer/varianten/entenbot";
import { fairyZugbewerter } from "../../abenteuer/varianten/zugbewerter";
import { ladeFairy, type Fairy } from "../../abenteuer/varianten/fairyKnoten.testhilfe";
import { FairyEngine, type Fairyworker } from "../../engine/fairyEngine";
import { DRACHE_INI } from "./maerchenfiguren";
import { LEHRSUCHE, waehleLehrzug } from "./lehrpartie";
import type { Engineangabe } from "./variante";
import { meldeVariantenengineAn, type Variantenkandidat } from "./variantenengine";
import {
  grundleiter,
  inBauern,
  variantengrundschicht,
  waehleVariantenzug,
} from "./variantenstaerke";

const VARIANTE = process.env.MESSUNG_VARIANTE ?? "3check";
/** Eigene Varianten brauchen ihren Abschnitt der variants.ini (Drache, 13.12.2026). */
const INI = VARIANTE === "drache" ? DRACHE_INI : null;
const ORDNER = process.env.MESSUNG_ORDNER ?? "../buch/arbeit/variantenbots";
const PARTIEN = Number(process.env.MESSUNG_PARTIEN ?? 8);
const SCHIEDSTIEFE = Number(process.env.MESSUNG_SCHIEDSTIEFE ?? 8);
/** Rechenzeit der alten Bots wie in der App (variantenbotzug.ts, zugbewerter.ts). */
const ALT_MS = 600;
const ENTE_ALT_MS = 400;
/** Rechenzeit der neuen Bots (Notanker; die Tiefe begrenzt die Suche). */
const NEU_MS = 1500;
/** Längste Partie in Halbzügen, danach Remis. */
const MAX_HALBZUEGE = 300;
/** Bewertungen werden für den Verlust auf ±10 Bauern begrenzt; ein Patzer verliert ab 3. */
const KAPPE_CP = 1000;
const PATZER_CP = 300;
const CP_JE_BAUER = 100;
/** Anker der Elo-Skala: der Zufallsspieler (Schachstufe 1x100, fast zufällig: etwa 390). */
const ANKER_ZUFALL = 380;
const ELO_SKALA = 400;
const ITERATIONEN = 2000;

/** Alte Formel (variantenbotzug.ts bis 0.3.97): Skill Level und Tiefe aus der Elo. */
function altStaerke(elo: number): { skill: number; tiefe: number } {
  const ueber = elo - 600;
  const skill = Math.max(-20, Math.min(20, Math.round(ueber / (ueber < 0 ? 20 : 70)))) || 0;
  const tiefe = elo < 600 ? 1 : elo < 1100 ? 2 : elo < 1600 ? 5 : 9;
  return { skill, tiefe };
}

/** Alter Stil der Sonderformen (botwahl.ts bis 0.3.97): 4 Varianten, Spielraum 250 bis 15 cp. */
function altEntenstil(elo: number): Botstil {
  const anteil = Math.min(1, Math.max(0, (elo - 600) / 1400));
  return { varianten: 4, spielraumCp: Math.round(250 - anteil * 235), zufall: Math.random };
}

/** Node-Worker für die Anbindung der App: dieselbe WebAssembly, Zeilen als Nachrichten. */
function knotenworker(): Fairyworker {
  const warten: string[] = [];
  let sf: Fairy | null = null;
  const w: Fairyworker = {
    onmessage: null,
    postMessage(n) {
      if (typeof n !== "string") return;
      if (sf) sf.postMessage(n);
      else warten.push(n);
    },
  };
  void ladeFairy().then((m) => {
    sf = m;
    m.addMessageListener((z) => w.onmessage?.({ data: z }));
    for (const b of warten) m.postMessage(b);
  });
  return w;
}

interface Spieler {
  readonly name: string;
  zug(fen: string, legal: readonly string[], halbzug: number): Promise<string>;
}

const zufallsZug = (legal: readonly string[]): string =>
  legal[Math.floor(Math.random() * legal.length)] as string;

/** Baut einen Spieler aus seiner Kurzbezeichnung (siehe Dateikopf). */
function spieler(name: string, engine: FairyEngine, angabe: Engineangabe): Spieler {
  const elo = Number(name.replace(/^[A-Z]+/, ""));
  const nimm = (zug: string | undefined, legal: readonly string[]) =>
    zug && legal.includes(zug) ? zug : zufallsZug(legal);
  if (name === "Z") return { name, zug: (_, legal) => Promise.resolve(zufallsZug(legal)) };
  if (name === "L") {
    return {
      name,
      async zug(fen, legal, halbzug) {
        const k = await engine.analysiere({
          fen,
          engine: angabe,
          ms: NEU_MS,
          kandidaten: LEHRSUCHE.breite,
          staerke: { tiefe: LEHRSUCHE.tiefe },
        });
        return nimm(waehleLehrzug(k, halbzug, Math.random) ?? undefined, legal);
      },
    };
  }
  if (name.startsWith("EA")) {
    const stil = botstilFuer(elo);
    return {
      name,
      async zug(fen, legal) {
        const k = await engine.analysiere({ fen, engine: angabe, ms: ENTE_ALT_MS, kandidaten: 4 });
        const liste = k.map((x) => ({ zug: x.zug, wert: Math.round(inBauern(x) * CP_JE_BAUER) }));
        return nimm(liste.length > 0 ? liste[waehle(liste, stil)]?.zug : undefined, legal);
      },
    };
  }
  if (name.startsWith("A")) {
    return {
      name,
      async zug(fen, legal) {
        const staerke = altStaerke(elo);
        const k = await engine.analysiere({
          fen,
          engine: angabe,
          ms: ALT_MS,
          kandidaten: 1,
          staerke,
        });
        return nimm(k[0]?.zug, legal);
      },
    };
  }
  return {
    name,
    async zug(fen, legal) {
      const g = name.startsWith("V") ? variantengrundschicht(elo, VARIANTE) : grundleiter(elo);
      const staerke = { tiefe: g.tiefe };
      const k = await engine.analysiere({
        fen,
        engine: angabe,
        ms: NEU_MS,
        kandidaten: g.breite,
        staerke,
      });
      return nimm(waehleVariantenzug(k, g, Math.random) ?? undefined, legal);
    },
  };
}

/** Wert der Stellung für die Seite am Zug in cp (Schiedsrichter, begrenzt). */
async function schiedswert(
  engine: FairyEngine,
  angabe: Engineangabe,
  fen: string,
): Promise<number> {
  const k: readonly Variantenkandidat[] = await engine.analysiere({
    fen,
    engine: angabe,
    ms: 30000,
    kandidaten: 1,
    staerke: { tiefe: SCHIEDSTIEFE },
  });
  const wert = k[0] ? inBauern(k[0]) * CP_JE_BAUER : 0;
  return Math.max(-KAPPE_CP, Math.min(KAPPE_CP, wert));
}

interface Zugbilanz {
  verlust: number;
  zuege: number;
  patzer: number;
  ms: number;
}

/** Eine Partie; Ergebnis aus Sicht von Weiß (1, 0,5, 0) und die Bilanz je Seite. */
async function partie(
  ff: FairyStockfish,
  weiss: Spieler,
  schwarz: Spieler,
  schied: FairyEngine,
  angabe: Engineangabe,
) {
  const brett = new ff.Board(VARIANTE);
  const bilanz = [weiss, schwarz].map(() => ({ verlust: 0, zuege: 0, patzer: 0, ms: 0 }));
  let vorher = await schiedswert(schied, angabe, brett.fen());
  let halbzug = 0;
  for (; halbzug < MAX_HALBZUEGE && !brett.isGameOver(true); halbzug++) {
    const seite = halbzug % 2;
    const legal = brett.legalMoves().split(" ").filter(Boolean);
    const start = Date.now();
    const zug = await (seite === 0 ? weiss : schwarz).zug(brett.fen(), legal, halbzug);
    const b = bilanz[seite] as Zugbilanz;
    b.ms += Date.now() - start;
    brett.push(zug);
    if (brett.isGameOver(true)) break;
    const danach = await schiedswert(schied, angabe, brett.fen());
    const verlust = Math.max(0, vorher + danach);
    b.verlust += verlust;
    b.zuege += 1;
    if (verlust >= PATZER_CP) b.patzer += 1;
    vorher = danach;
  }
  const r = brett.isGameOver(true) ? brett.result(true) : "1/2-1/2";
  brett.delete();
  const ergebnis = r === "1-0" ? 1 : r === "0-1" ? 0 : 0.5;
  return { ergebnis, halbzuege: halbzug + 1, bilanz };
}

interface Entenspieler {
  readonly name: string;
  zug(p: Entenpartie): Promise<Entenbotzug>;
}

/**
 * Anker im Entenschach: Zufall, aber ein König, der zu schlagen ist, wird geschlagen (wie der
 * Entenbot und wie jedes Kind). Reiner Zufall (ZR) lässt den König fast immer stehen und verliert
 * gegen jeden, der schlägt; er taugt nicht als Anker.
 */
const ANFAENGER: Botstil = { varianten: 1, spielraumCp: 0, zufallsanteil: 1, zufall: Math.random };

/** Entenspieler: Z Zufall mit Königsschlag, ZR reiner Zufall, EA alter Stil, EN neuer Stil (echter Entenbot der App). */
function entenspieler(name: string): Entenspieler {
  if (name === "ZR") {
    const zufall: Botstil = { varianten: 1, spielraumCp: 0, zufall: Math.random };
    return { name, zug: (p) => Promise.resolve(anfaengerzug(p, zufall)) };
  }
  const elo = Number(name.replace(/^[A-Z]+/, ""));
  const bewerter = fairyZugbewerter({ engine: "fairy", uciVariante: "duck" });
  const stil =
    name === "Z" ? ANFAENGER : name.startsWith("EA") ? altEntenstil(elo) : botstilFuer(elo);
  return { name, zug: (p) => entenbotZug(p, bewerter, stil) };
}

/** Eine Entenpartie mit den Regeln der App (ente.ts); Bilanz wie bei partie(). */
async function entenpartie(weiss: Entenspieler, schwarz: Entenspieler, schied: FairyEngine) {
  const angabe: Engineangabe = { engine: "fairy", uciVariante: "duck" };
  let p = neueEntenpartie();
  const bilanz = [weiss, schwarz].map(() => ({ verlust: 0, zuege: 0, patzer: 0, ms: 0 }));
  let vorher = await schiedswert(schied, angabe, entenFen(p));
  let halbzug = 0;
  for (; halbzug < MAX_HALBZUEGE && !p.ende && entenzuege(p).length > 0; halbzug++) {
    const seite = halbzug % 2;
    const start = Date.now();
    const zug = await (seite === 0 ? weiss : schwarz).zug(p);
    const b = bilanz[seite] as Zugbilanz;
    b.ms += Date.now() - start;
    p = spieleBotzug(p, zug);
    if (p.ende) break;
    const danach = await schiedswert(schied, angabe, entenFen(p));
    const verlust = Math.max(0, vorher + danach);
    b.verlust += verlust;
    b.zuege += 1;
    if (verlust >= PATZER_CP) b.patzer += 1;
    vorher = danach;
  }
  const sieger = p.ende?.sieger ?? null;
  const ergebnis = sieger === "white" ? 1 : sieger === "black" ? 0 : 0.5;
  return { ergebnis, halbzuege: halbzug + 1, bilanz };
}

async function ladeRegeln(): Promise<FairyStockfish> {
  const { default: Module } = await import("ffish-es6");
  const wasm = createRequire(import.meta.url).resolve("ffish-es6/ffish.wasm");
  const ff = await Module({ wasmBinary: readFileSync(wasm) } as never);
  if (INI) ff.loadVariantConfig(INI);
  return ff;
}

/** Die Partien aller Paarungen (Farben im Wechsel), je Partie eine Zeile JSON. */
async function messe(): Promise<void> {
  mkdirSync(ORDNER, { recursive: true });
  const ff = await ladeRegeln();
  const angabe: Engineangabe = INI
    ? { engine: "fairy", uciVariante: VARIANTE, ini: INI }
    : { engine: "fairy", uciVariante: VARIANTE };
  const bot = new FairyEngine(knotenworker);
  meldeVariantenengineAn(bot);
  const schied = new FairyEngine(knotenworker);
  const paare = (process.env.MESSUNG_PAARUNGEN ?? "Z-N500").split(",");
  const ente = VARIANTE === "duck";
  for (const paar of paare) {
    const namen = paar.split("-") as [string, string];
    const [a, b] = namen.map((n) => spieler(n, bot, angabe)) as [Spieler, Spieler];
    const [ea, eb] = namen.map(entenspieler) as [Entenspieler, Entenspieler];
    for (let i = 0; i < PARTIEN; i++) {
      const [w, s] = i % 2 === 0 ? [a, b] : [b, a];
      const p = ente
        ? await entenpartie(i % 2 === 0 ? ea : eb, i % 2 === 0 ? eb : ea, schied)
        : await partie(ff, w, s, schied, angabe);
      const zeile = { variante: VARIANTE, weiss: w.name, schwarz: s.name, ...p };
      appendFileSync(`${ORDNER}/${VARIANTE}.jsonl`, `${JSON.stringify(zeile)}\n`);
      console.log(paar, i, p.ergebnis, p.halbzuege);
    }
  }
}

interface Partiezeile {
  readonly weiss: string;
  readonly schwarz: string;
  readonly ergebnis: number;
  readonly bilanz: readonly Zugbilanz[];
}

/** Elo je Spieler (Bradley-Terry, je Paarung ein virtuelles Remis gegen Ausreißer). */
function eloSchaetzung(partien: readonly Partiezeile[]): Map<string, number> {
  const namen = [...new Set(partien.flatMap((p) => [p.weiss, p.schwarz]))];
  const elo = new Map(namen.map((n) => [n, 0]));
  const paare = new Set(partien.map((p) => [p.weiss, p.schwarz].sort().join("|")));
  const spiele = [
    ...partien.map((p) => [p.weiss, p.schwarz, p.ergebnis] as const),
    ...[...paare].map((s) => [...(s.split("|") as [string, string]), 0.5] as const),
  ];
  for (let it = 0; it < ITERATIONEN; it++) {
    const grad = new Map(namen.map((n) => [n, 0]));
    for (const [w, s, e] of spiele) {
      const erwartet = 1 / (1 + 10 ** (((elo.get(s) ?? 0) - (elo.get(w) ?? 0)) / ELO_SKALA));
      grad.set(w, (grad.get(w) ?? 0) + e - erwartet);
      grad.set(s, (grad.get(s) ?? 0) - (e - erwartet));
    }
    for (const n of namen) elo.set(n, (elo.get(n) ?? 0) + 4 * (grad.get(n) ?? 0));
  }
  const anker = ANKER_ZUFALL - (elo.get("Z") ?? 0);
  return new Map([...elo].map(([n, e]) => [n, Math.round(e + anker)]));
}

/** Tabelle je Variante: Elo, Partien, mittlerer Verlust, Patzer je 100 Züge, ms je Zug. */
function auswerten(): void {
  const teile: string[] = [];
  for (const datei of readdirSync(ORDNER).filter((d) => d.endsWith(".jsonl"))) {
    const partien = readFileSync(`${ORDNER}/${datei}`, "utf8")
      .split("\n")
      .filter(Boolean)
      .map((z) => JSON.parse(z) as Partiezeile);
    const elo = eloSchaetzung(partien);
    const summe = new Map<string, Zugbilanz & { partien: number }>();
    for (const p of partien) {
      [p.weiss, p.schwarz].forEach((n, i) => {
        const s = summe.get(n) ?? { verlust: 0, zuege: 0, patzer: 0, ms: 0, partien: 0 };
        const b = p.bilanz[i] as Zugbilanz;
        summe.set(n, {
          verlust: s.verlust + b.verlust,
          zuege: s.zuege + b.zuege,
          patzer: s.patzer + b.patzer,
          ms: s.ms + b.ms,
          partien: s.partien + 1,
        });
      });
    }
    const zeilen = [...elo]
      .sort((a, b) => a[1] - b[1])
      .map(([n, e]) => {
        const s = summe.get(n);
        const z = Math.max(1, s?.zuege ?? 1);
        const acpl = Math.round((s?.verlust ?? 0) / z);
        const patzer = (((s?.patzer ?? 0) * 100) / z).toFixed(1);
        return `| ${n} | ${e} | ${s?.partien ?? 0} | ${acpl} | ${patzer} | ${Math.round((s?.ms ?? 0) / z)} |`;
      });
    teile.push(
      `## ${datei.replace(".jsonl", "")}\n\n| Spieler | Elo | Partien | Verlust cp | Patzer/100 | ms/Zug |\n|---|---|---|---|---|---|\n${zeilen.join("\n")}\n`,
    );
  }
  writeFileSync(`${ORDNER}/tabelle.md`, teile.join("\n"));
  console.log(teile.join("\n"));
}

describe("Messung Variantenbots", () => {
  it("spielt die Paarungen oder wertet aus", async () => {
    if (process.env.MESSUNG_AUSWERTUNG) auswerten();
    else await messe();
  });
});
