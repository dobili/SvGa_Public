/**
 * Messung: Wie stark spielen die Stufen in den ersten zehn Halbzügen einer Partie aus einer
 * Abbildung, mit der alten Regel (Maia vor Halbzug 10 immer aus) und der neuen
 * (engine/maia.ts, vorMaiaBereich: aus nur mit mindestens 28 Steinen)?
 *
 * Rolle im Gesamtbild: Die Zahlensätze der Bots (engine/botstaerke-maia-daten.ts) sind mit
 * Partien ab der Grundstellung geeicht; dort greift die neue Regel fast nie. Partien aus
 * Abbildungen (Stellungsduell, Endspiel) beginnen mit Zugnummer 1 und spielen seit dem Befund
 * vom 18.11.2026 (Abb. 8.2) ab dem ersten Zug mit Maia. Diese Messung prüft, ob die Stärke je
 * Stufe dadurch abweicht (Bericht docs/MESSUNG_MAIA_FRUEH.md). Kein Test der Prüfkette.
 * Vorgehen: je Startstellung und Stufe eine kurze Partie (beide Seiten dieselbe Stufe mit
 * Zusatzfehlern und Maia, „Nm*“), einmal je Regel mit derselben Zufallssaat; die
 * Engine-Analysen der Zugwahl werden zwischengespeichert, damit beide Regeln dieselben
 * Kandidaten sehen (gepaarter Vergleich). Jeden gespielten Zug bewertet eine zweite Engine mit
 * fester Tiefe (Verlust in Bauern aus Sicht des Ziehenden).
 * Die alte Regel entsteht ohne Eingriff in die App: Die Maia-Laufzeit wirft vor Halbzug 10 einen
 * Fehler, und maiaabfrage wählt dann wie in der App ohne Maia.
 * Umgebung: MESSUNG_ENGINE_PFAD (native Engine, Pflicht), MESSUNG_ZIEL (Ordner, nur lokal),
 * MESSUNG_STUFEN („2,4,6,8“), MESSUNG_HALBZUEGE (10), MESSUNG_TEIL („0/4“: jede vierte
 * Stellung ab der ersten, für parallele Läufe), MESSUNG_TIEFE_BEWERTUNG (14),
 * MESSUNG_ABBILDUNGEN (höchstens so viele Abbildungen, gleichmäßig über alle verteilt),
 * MESSUNG_SAAT_AB (Verschiebung der Zufallssaat für eine zweite Stichprobe).
 * Aufruf: npx vitest run --config vitest.messung.config.ts src/engine/maia-frueh.messung.ts
 * Abhängigkeiten: engine/maia.ts, engine/messung/, spiel/enginezug.ts, spiel/zuege.ts.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import type { Bewertung, EngineDienst, Staerke } from "./engineDienst";
import { halbzugAus, MAIA_AB_HALBZUG, vorMaiaBereich, type Maialaufzeit } from "./maia";
import { maiaNode } from "./messung/maia-node.testhilfe";
import { spieler } from "./messung/messspieler.testhilfe";
import { nativeEngine } from "./messung/nativeEngine.testhilfe";
import { wertFuer, type Spielbewerter } from "./spielbewerter";
import { stufe, type Stufennummer } from "./stufen";
import type { Gegnerprofil } from "./zugwahl";
import { engineZugMitLage } from "../spiel/enginezug";
import { fenNach, regelstellung, uciZuSan } from "../spiel/zuege";

type Regel = "alt" | "neu";
const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
/** Grundstellungs-Partien: dieselben Anfänge wie die Stufenmessung (engine/stufen.messung.ts). */
const ANFAENGE = ["e4 e5", "d4 d5", "e4 c5", "d4 Nf6", "e4 e6", "c4 e5", "e4 c6", "Nf3 d5"];
/** Bewertungen jenseits von zehn Bauern zählen als zehn (Matt, klar gewonnen). */
const KAPPE = 10;
const DATEN = join(import.meta.dirname, "../../public/daten/de/a1");
const umgebung = process.env;
const STUFEN = (umgebung.MESSUNG_STUFEN ?? "2,4,6,8").split(",").map(Number) as Stufennummer[];
const HALBZUEGE = Number(umgebung.MESSUNG_HALBZUEGE ?? MAIA_AB_HALBZUG);
const TIEFE_BEWERTUNG = Number(umgebung.MESSUNG_TIEFE_BEWERTUNG ?? "14");
const [TEIL, TEILE] = (umgebung.MESSUNG_TEIL ?? "0/1").split("/").map(Number) as [number, number];
const HOECHSTENS = Number(umgebung.MESSUNG_ABBILDUNGEN ?? "1000");
/** Verschiebung der Zufallssaat (zweite Stichprobe derselben Stellungen). */
const SAAT_AB = Number(umgebung.MESSUNG_SAAT_AB ?? "0");
const ZIEL = umgebung.MESSUNG_ZIEL ?? join(process.cwd(), "..", "buch", "arbeit", "maia-frueh");

interface Start {
  readonly name: string;
  readonly fen: string;
  readonly quelle: "abbildung" | "grundstellung";
}

/** Zahl der Steine laut FEN. */
function steine(fen: string): number {
  return (fen.split(" ")[0] ?? "").replace(/[^a-zA-Z]/g, "").length;
}

/** Abbildungen, in denen die Regeln sich unterscheiden: spielbar, vor Halbzug 10, unter 28 Steinen. */
function abbildungsstarts(): Start[] {
  const starts: Start[] = [];
  for (const datei of readdirSync(DATEN)
    .filter((d) => /^kap\d+\.json$/.test(d))
    .sort()) {
    const kapitel = JSON.parse(readFileSync(join(DATEN, datei), "utf8")) as {
      abbildungen?: { id: string; fen?: string }[];
    };
    for (const a of kapitel.abbildungen ?? []) {
      const stellung = a.fen ? regelstellung(a.fen) : null;
      if (!a.fen || !stellung || stellung.isEnd() || vorMaiaBereich(a.fen)) continue;
      if (halbzugAus(a.fen) >= MAIA_AB_HALBZUG) continue;
      starts.push({ name: `Abb. ${a.id}`, fen: a.fen, quelle: "abbildung" });
    }
  }
  const schritt = Math.max(1, starts.length / HOECHSTENS);
  return starts.filter((_, i) => Math.floor(i % schritt) === 0).slice(0, HOECHSTENS);
}

function grundstellungsstarts(): Start[] {
  return ANFAENGE.map((anfang) => {
    const fen = anfang.split(" ").reduce<string>((f, san) => fenNach(f, san) ?? f, GRUNDSTELLUNG);
    return { name: anfang, fen, quelle: "grundstellung" };
  });
}

const MODUL = 2_147_483_647;
const FAKTOR = 48_271;

/**
 * Fester Zufall (LCG wie in der Stufenmessung), damit beide Regeln dieselben Würfe bekommen.
 * Die Saat kommt aus einem Streuwert (FNV-1a) über Stellung, Stufe und Stichprobe: Beim LCG hängt
 * der erste Wurf fast linear an der Saat, und nahe Saaten gäben allen Stellungen einer Stufe
 * denselben ersten Zug (so im ersten Versuch dieser Messung, verworfen).
 */
function zufallsquelle(text: string): () => number {
  let streu = 2_166_136_261;
  for (const zeichen of text) streu = Math.imul(streu ^ (zeichen.codePointAt(0) ?? 0), 16_777_619);
  let stand = ((streu >>> 0) % (MODUL - 1)) + 1;
  return () => {
    stand = (stand * FAKTOR) % MODUL;
    return stand / MODUL;
  };
}

/** Bewerter mit Zwischenspeicher: dieselbe Anfrage bekommt dieselbe Antwort (gepaarter Vergleich). */
function gemerkt(engine: EngineDienst): Spielbewerter {
  const speicher = new Map<string, Promise<Bewertung>>();
  return {
    bewerte(fen, ms, varianten, staerke?: Staerke, nurZuege?: readonly string[]) {
      const schluessel = JSON.stringify([fen, ms, varianten, staerke, nurZuege]);
      const da = speicher.get(schluessel);
      if (da) return da;
      const neu = engine.bewerte(fen, ms, varianten, staerke, nurZuege);
      speicher.set(schluessel, neu);
      return neu;
    },
  };
}

/**
 * Maia-Laufzeit, die unter der alten Regel vor Halbzug 10 schweigt (Fehler → ohne Maia).
 * Je Regel eine eigene Laufzeit: maiawerte merkt sich Ergebnisse je Laufzeit, und eine gemeinsame
 * hätte der alten Regel die Karten der neuen aus dem Speicher gegeben (Stufen derselben
 * Wertungsklasse; so im zweiten Versuch dieser Messung, verworfen).
 */
function regelLaufzeit(echt: Maialaufzeit, zustand: { aus: boolean }): Maialaufzeit {
  return {
    rechne(modell, brett, selbst, gegner) {
      if (zustand.aus) return Promise.reject(new Error("alte Regel: vor Halbzug 10 ohne Maia"));
      return echt.rechne(modell, brett, selbst, gegner);
    },
  };
}

interface Zugdatensatz {
  readonly start: string;
  readonly quelle: Start["quelle"];
  readonly stufe: Stufennummer;
  readonly regel: Regel;
  readonly halbzug: number;
  readonly steine: number;
  /** Unterscheiden sich die Regeln in dieser Stellung? */
  readonly unterschied: boolean;
  readonly fen: string;
  readonly uci: string;
  readonly herkunft: string;
  readonly verlust: number;
}

/** Wert der Stellung in Bauern aus Sicht der Seite am Zug, gekappt (Matt = zehn Bauern). */
async function wertAmZug(bewerter: Spielbewerter, fen: string): Promise<number> {
  const stellung = regelstellung(fen);
  if (stellung?.isCheckmate()) return -KAPPE;
  if (!stellung || stellung.isEnd()) return 0;
  const b = await bewerter.bewerte(fen, 0, 1, { art: "tiefe", tiefe: TIEFE_BEWERTUNG });
  const wert = b.varianten[0]?.wert;
  if (!wert) return 0;
  const roh = wertFuer(wert, fen.split(" ")[1] !== "b");
  return Math.max(-KAPPE, Math.min(KAPPE, roh));
}

interface Lauf {
  readonly bot: Spielbewerter;
  readonly richter: Spielbewerter;
  readonly profil: Gegnerprofil;
  readonly zustand: { aus: boolean };
}

/** Eine kurze Partie ab `start` mit Stufe `nummer` auf beiden Seiten unter einer Regel. */
async function kurzpartie(lauf: Lauf, start: Start, nummer: Stufennummer, regel: Regel) {
  const zufall = zufallsquelle(`${SAAT_AB}|${nummer}|${start.name}|${start.fen}`);
  const saetze: Zugdatensatz[] = [];
  let fen = start.fen;
  for (let i = 0; i < HALBZUEGE; i += 1) {
    if (regelstellung(fen)?.isEnd() !== false) break;
    const unterschied = halbzugAus(fen) < MAIA_AB_HALBZUG && !vorMaiaBereich(fen);
    lauf.zustand.aus = regel === "alt" ? halbzugAus(fen) < MAIA_AB_HALBZUG : vorMaiaBereich(fen);
    const wahl = await engineZugMitLage(lauf.bot, fen, stufe(nummer), [], zufall, 0, lauf.profil);
    const san = wahl ? uciZuSan(fen, wahl.uci) : null;
    const danach = san ? fenNach(fen, san) : null;
    if (!wahl || !danach) break;
    const vorher = await wertAmZug(lauf.richter, fen);
    const nachher = -(await wertAmZug(lauf.richter, danach));
    saetze.push({
      ...{ start: start.name, quelle: start.quelle, stufe: nummer, regel, fen, uci: wahl.uci },
      ...{ halbzug: i, steine: steine(fen), unterschied, herkunft: wahl.zug.quelle },
      verlust: Math.max(0, vorher - nachher),
    });
    fen = danach;
  }
  return saetze;
}

describe("Maia in den ersten Halbzügen einer Abbildung", () => {
  const pfad = umgebung.MESSUNG_ENGINE_PFAD;
  if (!pfad) throw new Error("MESSUNG_ENGINE_PFAD fehlt (native Engine)");
  const botEngine = nativeEngine(pfad);
  const richterEngine = nativeEngine(pfad);
  afterAll(() => {
    botEngine.beendeEngine();
    richterEngine.beendeEngine();
  });

  it(`Stufen ${STUFEN.join(", ")}, Teil ${TEIL}/${TEILE}`, async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const zustand = { aus: false };
    const echt = maiaNode();
    const laufzeiten = { alt: regelLaufzeit(echt, zustand), neu: regelLaufzeit(echt, zustand) };
    const starts = [...abbildungsstarts(), ...grundstellungsstarts()];
    const meine = starts.filter((_, i) => i % TEILE === TEIL);
    const saetze: Zugdatensatz[] = [];
    const richter = gemerkt(richterEngine);
    for (const start of meine) {
      const bot = gemerkt(botEngine); // je Start neu, damit der Speicher klein bleibt
      for (const nummer of STUFEN) {
        const basis = spieler(`${nummer}m`).profil;
        for (const regel of ["alt", "neu"] as const) {
          const profil = { ...basis, maia: { laufzeit: laufzeiten[regel] } };
          saetze.push(
            ...(await kurzpartie({ bot, richter, profil, zustand }, start, nummer, regel)),
          );
        }
      }
      mkdirSync(ZIEL, { recursive: true });
      writeFileSync(
        join(ZIEL, `s${STUFEN.join("")}-saat${SAAT_AB}-teil${TEIL}von${TEILE}.json`),
        JSON.stringify(saetze),
      );
    }
    expect(saetze.length).toBeGreaterThan(0);
  });
});
