/**
 * Messlauf „Ansage gegen Spiel“: Spielt ein Gegner so, wie er es im Dialog ankündigt?
 *
 * Warum: Spieltest Akt 1 und 2 (Bündel 9 und E, 8.12.2026): Clara „Im zweiten Zug geht sie los“
 * zog die Dame nie früh, Jakob kündigte Tauschen an und tauschte nie, Henry „Schach, Schach,
 * Schach“ gab kein Schach, Mama „Damengambit“ spielte kein c4, Holger „grundsolide“ verlor früh
 * die Dame. inhalte/abenteuer/ansagen.json hält je Gegner fest, was er ankündigt, als zählbares
 * Merkmal mit Grenze (regeln/ansagemerkmale.ts); pipeline/abenteuer/ansage.py prüft ohne Partien,
 * dass jede Ankündigung im Dialog dort steht. Dieser Lauf spielt die Partien und vergleicht.
 *
 * Rolle im Gesamtbild: Kein Test der Prüfkette (vitest.messung.config.ts; je Gegner einige
 * Minuten). Der Gegner entsteht wie in der App: Begegnung und Profil aus den Spieldaten,
 * Einstellung über anbindung/partiestart.ts mit Maia (begegnungsmessung.testhilfe.ts), Eröffnung
 * wie ui/komponenten/partie/botzug.ts (feste Linie, dann Praxisbuch bis zur Buchtiefe), Profil der
 * Zugwahl wie profilDerPartie (Bot der App: Gewichte aus seiner Persönlichkeit). Der Leser ist ein
 * Bot der App nahe der Lesestärke E, mit Praxisbuch und Maia. Gezählt werden nur die ersten
 * MERKMAL_HALBZUEGE Halbzüge: Dort spielen die Ankündigungen, und der Lauf bleibt kurz.
 *
 * Aufruf (im Ordner app/, nie zwei Läufe zugleich):
 *   ANSAGE=herausforderer.clara ANSAGE_PARTIEN=12 npx vitest run \
 *     --config vitest.messung.config.ts src/abenteuer/ansagen.messung.ts
 * ANSAGE=alle misst jeden Gegner aus ansagen.json. ANSAGE_ZUSATZ=kennung,… misst dazu Gegner ohne
 * Ansage und gibt nur ihre Merkmale aus (Schlussrunde 8.12.2026: Königszüge der Spaß-Bots,
 * Einsteller der Clubchefs), etwa „Dame verloren 0,30, König früh 0,10“. Weitere Umgebung: ANSAGE_E (800, 1200, 1600;
 * Vorgabe 800, das Kind im Spieltest spielte etwa 600), ANSAGE_ZIEL (Ordner, sonst
 * buch/arbeit/ansagen, nur lokal). Ergebnis: je Gegner eine JSON-Datei mit Partien und
 * Merkmalen, auf der Konsole je Ankündigung „erfüllt“ oder „VERFEHLT“.
 * Abhängigkeiten: begegnungsmessung.testhilfe.ts, regeln/ansagemerkmale.ts,
 * engine/messung/messbuch.testhilfe.ts, engine/praxisbuch.ts.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Color } from "chessops";
import { afterAll, describe, expect, it } from "vitest";
import { gegnerVon } from "../engine/gegner";
import { faktorenAus } from "../engine/gegnerbau";
import { tagesform } from "../engine/menschlich";
import { buchzug } from "../engine/messung/messbuch.testhilfe";
import { maiaNode } from "../engine/messung/maia-node.testhilfe";
import { spieler, type Spieler } from "../engine/messung/messspieler.testhilfe";
import { nodeEngine } from "../engine/nodeEngine.testhilfe";
import { wertungDerPersoenlichkeit } from "../engine/persoenlichkeitswertung";
import { BUCHTIEFE, linienzug, praxisbuchAus, praxislinie, systemzug } from "../engine/praxisbuch";
import { eroeffnungsbaenderAus, praxisbuchMitBaendern } from "../spiel/eroeffnungsbaender";
import { naechsteStufe, stufe, type Stufennummer } from "../engine/stufen";
import { BUCHTREUE, type Gegnerprofil as Zugprofil } from "../engine/zugwahl";
import { wahltempo } from "../engine/wahlmodell";
import type { EngineDienst } from "../engine/engineDienst";
import { engineZugMitLage } from "../spiel/enginezug";
import { PRAXIS_VORSILBE, type Partieeinstellung } from "../spiel/partie";
import { phaseVon } from "../spiel/phasen";
import { fenNach, sanZuUci } from "../spiel/zuege";
import { GRUNDSTELLUNG } from "./anbindung/partiestart";
import {
  einstellungDer,
  LESER,
  lies,
  WURZEL,
  zugprofil,
  zufallsquelle,
} from "./begegnungsmessung.testhilfe";
import {
  MERKMAL_HALBZUEGE,
  DAME_FRUEH_BIS,
  partiemerkmale,
  systemtreu,
  type Partiemerkmale,
} from "./regeln/ansagemerkmale";

/** Eine Ankündigung aus ansagen.json. */
export interface Ansage {
  readonly gegner: string;
  readonly merkmal: Merkmalname;
  readonly mindestens?: number;
  readonly hoechstens?: number;
  readonly stichwort: string;
  readonly grund: string;
}

type Merkmalname =
  | "dameFrueh"
  | "schach"
  | "abtausch"
  | "damentauschSelbst"
  | "dameVerloren"
  | "koenigFrueh"
  | "rochade"
  | "gabel"
  | "linie";

/** Eine gemessene Partie (nur der Anfang). */
interface Ansagepartie {
  readonly saat: number;
  readonly leser: string;
  readonly gegnerFarbe: Color;
  readonly eroeffnung: string | null;
  /** Die Begegnung gibt die Eröffnung als Startstellung vor (Mama: d4 d5 c4). */
  readonly vorgegeben: boolean;
  /** Systemeröffnung (gegner.json `system`): gezählt werden nur die eigenen Züge der Linie. */
  readonly system: boolean;
  readonly zuege: readonly string[];
  readonly merkmale: Partiemerkmale;
}

const STANDARD_PARTIEN = 12;
const lesestaerke = Number(process.env.ANSAGE_E ?? 800);
const partienZahl = Number(process.env.ANSAGE_PARTIEN ?? STANDARD_PARTIEN);
const ordner = process.env.ANSAGE_ZIEL ?? join(WURZEL, "buch", "arbeit", "ansagen");
const ANSAGEN = lies<{ ansagen: Ansage[] }>("inhalte/abenteuer/ansagen.json").ansagen;
/** Das Praxisbuch wie in der App: mit den Eröffnungen nach Spielstärke (Bird, Halloween …). */
const PRAXISBUCH = (() => {
  const daten = (datei: string): unknown =>
    JSON.parse(readFileSync(join(process.cwd(), "public", "daten", datei), "utf8"));
  const buch = praxisbuchAus(daten("praxisbuch.json"));
  const baender = eroeffnungsbaenderAus(daten("eroeffnungsbaender.json"));
  return buch && baender ? praxisbuchMitBaendern(buch, baender) : buch;
})();

/** Die Begegnung, in der der Gegner spielt: gleiche Kennung zuerst, sonst die erste mit ihm. */
function begegnungZu(gegner: string): string {
  const alle = lies<{ begegnungen: { kennung: string; gegner: string }[] }>(
    "inhalte/abenteuer/begegnungen.json",
  ).begegnungen;
  const treffer = alle.find((b) => b.kennung === gegner) ?? alle.find((b) => b.gegner === gegner);
  if (!treffer) throw new Error(`Keine Begegnung mit ${gegner}`);
  return treffer.kennung;
}

/** Profil der Zugwahl wie profilDerPartie: Bot der App mit Gewichten seiner Persönlichkeit. */
function profilDes(e: Partieeinstellung, saat: number): Zugprofil {
  const maia = e.maia ? { laufzeit: maiaNode() } : undefined;
  const bot = gegnerVon(e.bot);
  if (!bot) return zugprofil(e, maia, saat);
  return {
    fehlerarten: bot.fehlerarten,
    stil: bot.stil,
    blindeFlecken: bot.blindeFlecken,
    verlauf: { tagesform: tagesform(`ansage-${saat}`) },
    gewichte: faktorenAus(bot.persoenlichkeit, wertungDerPersoenlichkeit(bot)),
    stilname: bot.stilname,
    haeufigkeit: bot.haeufigkeit,
    zufallszuege: bot.zufallszuege,
    restMs: null,
    tempo: wahltempo(e.uhr),
    ...(maia ? { maia } : {}),
  };
}

/** Die Linie der Eröffnung der Partie (leer ohne feste Linie). */
function linieDer(eroeffnung: string | null): readonly string[] {
  if (!eroeffnung?.startsWith(PRAXIS_VORSILBE) || !PRAXISBUCH) return [];
  return praxislinie(PRAXISBUCH, eroeffnung.slice(PRAXIS_VORSILBE.length));
}

/** Buchzug des Gegners wie praxisErgebnis in botzug.ts: Linie, dann Praxisbuch. */
function gegnerBuchzug(
  e: Partieeinstellung,
  verlauf: readonly string[],
  fen: string,
  wertung: number,
  zufall: () => number,
): string | null {
  if (e.startFen !== GRUNDSTELLUNG || e.eroeffnung === null) return null;
  const aus = linienzug(linieDer(e.eroeffnung), verlauf);
  if (aus && sanZuUci(fen, aus)) return aus;
  const system = e.eroeffnungSystem ? systemzug(linieDer(e.eroeffnung), verlauf) : null;
  if (system && sanZuUci(fen, system)) return system;
  const tiefe = gegnerVon(e.bot)?.buchtiefe ?? BUCHTIEFE.standard;
  return buchzug(tiefe, e.uhr, wertung, verlauf, fen, zufall)?.zug.san ?? null;
}

/** Ein Halbzug des Lesers: Praxisbuch wie ein Mensch, sonst sein Bot. */
async function leserzug(
  engine: EngineDienst,
  leser: Spieler,
  fen: string,
  verlauf: readonly string[],
  nummer: Stufennummer,
  zufall: () => number,
): Promise<string | null> {
  const ausBuch = buchzug(leser.buchtiefe, leser.uhr, stufe(nummer).wertung, verlauf, fen, zufall);
  if (ausBuch) return ausBuch.zug.san;
  const e = await engineZugMitLage(engine, fen, stufe(nummer), [], zufall, BUCHTREUE, leser.profil);
  return e?.zug.san ?? null;
}

/** Spielt den Anfang einer Partie der Begegnung und zählt die Merkmale des Gegners. */
async function spieleAnfang(
  engine: EngineDienst,
  gegner: string,
  saat: number,
): Promise<Ansagepartie> {
  const { einstellung: e } = einstellungDer(begegnungZu(gegner), lesestaerke, saat, {});
  const name = LESER[lesestaerke]?.[(saat - 1) % 3] ?? "mara";
  const leser = spieler(`@${name}*`);
  const profil = profilDes(e, saat);
  const zufall = zufallsquelle(saat);
  const gegnerFarbe: Color = e.eigeneFarbe === "white" ? "black" : "white";
  const zuege: string[] = [];
  let fen = e.startFen;
  const letzte: { leser: Stufennummer | null; gegner: Stufennummer | null } = {
    leser: null,
    gegner: null,
  };
  while (zuege.length < MERKMAL_HALBZUEGE) {
    const amZug: Color = fen.split(" ")[1] === "b" ? "black" : "white";
    const seite = amZug === gegnerFarbe ? "gegner" : "leser";
    const phase = phaseVon(fen) ?? "mittelspiel";
    const ziel = seite === "gegner" ? e.stufenJePhase[phase] : leser.stufen[phase];
    const vorher = letzte[seite];
    const nummer = vorher ? naechsteStufe(vorher, ziel) : ziel;
    letzte[seite] = nummer;
    const san =
      seite === "leser"
        ? await leserzug(engine, leser, fen, zuege, nummer, zufall)
        : (gegnerBuchzug(e, zuege, fen, stufe(nummer).wertung, zufall) ??
          (await engineZugMitLage(engine, fen, stufe(nummer), [], zufall, BUCHTREUE, profil))?.zug
            .san ??
          null);
    const naechste = san ? fenNach(fen, san) : null;
    if (!san || !naechste) break;
    zuege.push(san);
    fen = naechste;
  }
  const linie = linieDer(e.eroeffnung);
  const merkmale = partiemerkmale(e.startFen, zuege, gegnerFarbe, linie);
  const vorgegeben = e.startFen !== GRUNDSTELLUNG;
  const system = e.eroeffnungSystem === true;
  return {
    saat,
    leser: name,
    gegnerFarbe,
    eroeffnung: e.eroeffnung,
    vorgegeben,
    system,
    zuege,
    merkmale,
  };
}

/** Der gemessene Wert eines Merkmals über alle Partien (Anteil oder Mittel je Partie). */
export function wertVon(merkmal: Merkmalname, partien: readonly Ansagepartie[]): number {
  const anteil = (f: (m: Partiemerkmale, p: Ansagepartie) => boolean) =>
    partien.filter((p) => f(p.merkmale, p)).length / Math.max(1, partien.length);
  const mittel = (f: (m: Partiemerkmale) => number) =>
    partien.reduce((s, p) => s + f(p.merkmale), 0) / Math.max(1, partien.length);
  switch (merkmal) {
    case "dameFrueh":
      return anteil((m) => m.ersterDamenzug !== null && m.ersterDamenzug <= DAME_FRUEH_BIS);
    case "schach":
      return mittel((m) => m.schachs);
    case "abtausch":
      return mittel((m) => m.abtausche);
    case "damentauschSelbst":
      return anteil((m) => m.damentauschSelbst);
    case "dameVerloren":
      return anteil((m) => m.dameVerloren);
    case "koenigFrueh":
      return anteil((m) => m.koenigFrueh);
    case "rochade":
      return anteil((m) => m.rochiert);
    case "gabel":
      return anteil((m) => m.gabeln > 0);
    case "linie":
      return anteil(
        (m, p) =>
          p.vorgegeben ||
          (p.system
            ? systemtreu(p.zuege, linieDer(p.eroeffnung), p.gegnerFarbe === "white")
            : linieDer(p.eroeffnung).length > 0 &&
              m.linienlaenge === linieDer(p.eroeffnung).length),
      );
  }
}

/** Zeile je Ankündigung: Wert, Grenze, erfüllt oder VERFEHLT. */
function urteil(a: Ansage, partien: readonly Ansagepartie[]): { zeile: string; ok: boolean } {
  const wert = wertVon(a.merkmal, partien);
  const ok =
    (a.mindestens === undefined || wert >= a.mindestens) &&
    (a.hoechstens === undefined || wert <= a.hoechstens);
  const grenze = `${a.mindestens !== undefined ? `≥ ${a.mindestens}` : ""}${a.hoechstens !== undefined ? ` ≤ ${a.hoechstens}` : ""}`;
  return {
    zeile: `${a.gegner} ${a.merkmal} ${wert.toFixed(2)} (${grenze.trim()}) ${ok ? "erfüllt" : "VERFEHLT"}: ${a.grund}`,
    ok,
  };
}

const gewaehlt = process.env.ANSAGE ?? "alle";
const zusatz = (process.env.ANSAGE_ZUSATZ ?? "").split(",").filter(Boolean);
const gegnerListe = [
  ...new Set([
    ...[...new Set(ANSAGEN.map((a) => a.gegner))].filter(
      (g) => gewaehlt === "alle" || gewaehlt.split(",").includes(g),
    ),
    ...zusatz,
  ]),
];

/** Kurzbericht der Merkmale eines Gegners ohne Ansage (ANSAGE_ZUSATZ). */
function merkmalszeile(gegner: string, partien: readonly Ansagepartie[]): string {
  const anteil = (f: (p: Ansagepartie) => boolean) =>
    (partien.filter(f).length / Math.max(1, partien.length)).toFixed(2);
  return (
    `MERKMALE ${gegner}: Dame verloren ${anteil((p) => p.merkmale.dameVerloren)}, ` +
    `Figur eingestellt ${anteil((p) => p.merkmale.figurEingestellt)}, ` +
    `König früh ${anteil((p) => p.merkmale.koenigFrueh)}, Partien ${partien.length}`
  );
}

describe(`Ansage gegen Spiel, Lesestärke ${lesestaerke}`, () => {
  const engine = nodeEngine();
  afterAll(() => engine.beendeEngine());

  it.each(gegnerListe)("%s", async (gegner) => {
    const partien: Ansagepartie[] = [];
    for (let saat = 1; saat <= partienZahl; saat += 1)
      partien.push(await spieleAnfang(engine, gegner, saat));
    const urteile = ANSAGEN.filter((a) => a.gegner === gegner).map((a) => urteil(a, partien));
    mkdirSync(ordner, { recursive: true });
    writeFileSync(
      join(ordner, `${gegner}-E${lesestaerke}.json`),
      JSON.stringify({ gegner, urteile, partien }, null, 1),
    );
    for (const u of urteile) console.log(u.zeile);
    if (zusatz.includes(gegner)) console.log(merkmalszeile(gegner, partien));
    expect(partien.length).toBe(partienZahl);
  });
});
