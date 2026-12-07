/**
 * Die Messstrecken der Hardwaremessung (docs/spiel/HARDWAREMESSUNG.md, „Messstrecken“) mit den
 * Kennzahlen aus hardwaremessung.ts. Jede Strecke bekommt eine frische Seite, drosselt erst nach
 * dem Laden (das Laden misst die Messung nicht) und gibt ein kleines JSON-Objekt zurück.
 *
 * Strecken: leistung (Leistungsprobe der App), maple und arena (Laufen auf den großen
 * Außenkarten), wechsel (Kartenwechsel Maple Falls ↔ Park, mehrmals), engine (Stockfish im
 * Worker bei fester Tiefe), gespraech (Gesprächsfenster öffnen, ab simuliertem Stand), dauer
 * (Laufen über Minuten mit Speicher- und Bildzeitkurve).
 * Abweichungen von der Tabelle des Dokuments (Stand 7.12.2026): Der Kartenwechsel läuft zwischen
 * den zwei großen Außenkarten (wie abenteuer-zeitlupe.spec.ts), nicht Haus ↔ Straße; die Partie
 * gegen Maia und der Dauerlauf „ein Akt gründlich“ fehlen (Maia braucht das große Zusatzpaket,
 * der Akt-Dauerlauf ist der Spieler-Durchlauf selbst); die Engine-Zeit misst den Worker bei fester
 * Tiefe statt einer ganzen Partie (gleiche Rechenlast, ohne Zufall in der Zugwahl).
 * Abhängigkeiten: hardwaremessung.ts, e2e/abenteuer-zeitlupe-messung.ts, e2e/abenteuer-affe.ts.
 */
import { expect, type Page } from "@playwright/test";
import { leererAbenteuerstand } from "../../src/abenteuer/regeln/spielstand";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "../e2e/abenteuer-affe";
import { raeumeAuf } from "../e2e/abenteuer-ausdauer-ablauf";
import { feldVon } from "../e2e/abenteuer-karte";
import { oeffneEinstellungsseite, starteImBrowser } from "../e2e/hilfen";
import {
  liesAufzeichnung,
  SOLL_FELDER_JE_S,
  werteAus,
  zeichneAuf,
  type Aufzeichnung,
} from "../e2e/abenteuer-zeitlupe-messung";
import { bildzeiten, drossele, MS_JE_S, speicher, STUFE } from "./hardwaremessung";

/** Hinweise und Erklärungen gelten als gesehen: Sie hielten den Helden mitten im Lauf an. */
const GESEHEN = {
  ...EINLEITUNG_GESEHEN,
  brettBeruehrt: true,
  ambroseErwachtGesehen: true,
  ersteLektionBesprochen: true,
  treppeAbendGesehen: true,
  hinweisSteuerkreuz: true,
  hinweisAktion: true,
  hinweisTagebuch: true,
  hinweisMenue: true,
  hinweisRennen: true,
  muenzenErklaert: true,
  staerkeErklaert: true,
};

/** Stand auf der Startstelle einer Karte (Name der Kartendatei, Kennung der Karte). */
export function standAuf(kennung: string, datei: string, startname = "start"): object {
  const feld = feldVon(datei, startname);
  return {
    ...leererAbenteuerstand(new Date(0), "Kim", null, false),
    ...GRUNDSTAND,
    position: { karte: kennung, ...feld, richtung: "unten" },
    dialogvariablen: GESEHEN,
  };
}

/** Wie lange eine Taste gehalten wird, bevor die Richtung wechselt (ms). */
const HALTEN_MS = 5000;
/** Reihenfolge der Richtungen, falls der Held in einer Richtung nicht weiterkommt. */
const TASTEN = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"] as const;
/** Weniger Feldwechsel in einem Halten gelten als „steht an einer Wand“. */
const MINDESTFELDER = 3;

/** Lädt die Welt auf einer frischen Seite mit der Aufzeichnung der Bilder. */
export async function starteWelt(seite: Page, stand: object): Promise<void> {
  await seite.addInitScript(() => window.localStorage.setItem("svga.safariHinweis", "aus"));
  await seite.addInitScript(zeichneAuf);
  await starteMitStand(seite, stand);
  await raeumeAuf(seite);
}

/** Felder je Sekunde und Anteil am Solltempo aus der Zahl der Feldwechsel und der Haltezeit. */
function tempo(felder: number, ms: number) {
  const proSekunde = ms > 0 ? (felder * MS_JE_S) / ms : 0;
  return {
    felderJeSekunde: Math.round(proSekunde * 10) / 10,
    anteilSoll: Math.round((proSekunde / SOLL_FELDER_JE_S) * 100) / 100,
  };
}

/** Läuft `sekunden` lang hin und her; Ausgabe: Bildzeiten und Tempo der Strecke. */
export async function laufe(seite: Page, sekunden: number) {
  await liesAufzeichnung(seite);
  const ende = Date.now() + sekunden * MS_JE_S;
  let richtung = 0;
  let felder = 0;
  let haltezeit = 0;
  const bilder: number[] = [];
  const halten: number[] = [];
  while (Date.now() < ende) {
    const taste = TASTEN[richtung % TASTEN.length] ?? "ArrowRight";
    const dauer = Math.min(HALTEN_MS, ende - Date.now());
    await seite.keyboard.down(taste);
    await seite.waitForTimeout(dauer);
    await seite.keyboard.up(taste);
    const roh: Aufzeichnung = await liesAufzeichnung(seite);
    bilder.push(...roh.bilder);
    // Das Tempo zählt nur, wo der Held wirklich lief (nicht, wo er an einer Wand stand).
    const ersteKachel = roh.kacheln[0];
    const letzteKachel = roh.kacheln.at(-1);
    if (ersteKachel && letzteKachel && roh.kacheln.length >= MINDESTFELDER) {
      felder += roh.kacheln.length - 1;
      haltezeit += letzteKachel.t - ersteKachel.t;
    }
    richtung += 1;
    await raeumeAuf(seite);
    halten.push(roh.kacheln.length);
  }
  return { ...bildzeiten(bilder), ...tempo(felder, haltezeit), sekunden, halten };
}

/** Strecke maple oder arena: Laufen auf einer großen Außenkarte. */
export async function streckeLaufen(
  seite: Page,
  kennung: string,
  datei: string,
  sekunden: number,
): Promise<object> {
  await starteWelt(seite, standAuf(kennung, datei));
  await drossele(seite, STUFE);
  await seite.waitForTimeout(1000);
  const lauf = await laufe(seite, sekunden);
  return { ...lauf, speicher: await speicher(seite) };
}

/** Strecke leistung: die verborgene Leistungsprobe der App bei dieser Bremsstufe. */
export async function streckeLeistung(seite: Page): Promise<object> {
  await starteImBrowser(seite);
  await oeffneEinstellungsseite(seite, "Über die App");
  await drossele(seite, STUFE);
  for (let i = 0; i < 5; i++) await seite.getByTestId("app-version").click();
  await seite.getByTestId("leistungsprobe").getByRole("button").click();
  const ergebnis = seite.getByTestId("leistungsprobe-ergebnis");
  await expect(ergebnis).toContainText(/Rechnen \d/, { timeout: 10 * 60_000 });
  const text = (await ergebnis.textContent()) ?? "";
  const zahl = (name: string) => Number(new RegExp(`${name} ([\\d.]+)`).exec(text)?.[1] ?? NaN);
  return { rechenPunkte: zahl("Rechnen"), grafikPunkte: zahl("Grafik"), text };
}

/** Die Zeiten eines Kartenwechsels aus der Aufzeichnung (wie abenteuer-zeitlupe.spec.ts). */
async function wechsel(seite: Page, taste: string) {
  const fenster = 60_000;
  await liesAufzeichnung(seite);
  await seite.keyboard.down(taste);
  await seite.waitForFunction(
    () => (window as never as { __zeitlupe: Aufzeichnung }).__zeitlupe.leinwaende.length > 0,
    null,
    { timeout: fenster },
  );
  const los = await seite.evaluate(
    () => (window as never as { __zeitlupe: Aufzeichnung }).__zeitlupe.leinwaende.at(-1) ?? 0,
  );
  await seite.waitForFunction(
    (t) =>
      (window as never as { __zeitlupe: Aufzeichnung }).__zeitlupe.kacheln.some((k) => k.t >= t),
    los,
    { timeout: fenster, polling: 16 },
  );
  await seite.keyboard.up(taste);
  await seite.keyboard.down(taste);
  await seite.waitForTimeout(3000);
  await seite.keyboard.up(taste);
  const roh = await liesAufzeichnung(seite);
  await raeumeAuf(seite);
  const lauf = werteAus(roh, los, 7);
  return {
    wechselMs: lauf.wechselMs,
    szeneMs: lauf.szeneMs,
    fluessigMs: lauf.fluessigMs,
    tempoAnteil: lauf.anteil,
    bilder: lauf.bilder,
  };
}

/** Strecke wechsel: Kartenwechsel Maple Falls ↔ Park, `anzahl` Wechsel. */
export async function streckeWechsel(seite: Page, anzahl: number): Promise<object> {
  const stand = {
    ...standAuf("mapleFalls.aussen", "maple-falls-aussen"),
    position: { karte: "mapleFalls.aussen", x: 60, y: 26, richtung: "rechts" },
  };
  await starteWelt(seite, stand);
  await drossele(seite, STUFE);
  const messungen: Awaited<ReturnType<typeof wechsel>>[] = [];
  for (let i = 0; i < anzahl; i++)
    messungen.push(await wechsel(seite, i % 2 === 0 ? "ArrowRight" : "ArrowLeft"));
  const sortiert = (f: (w: (typeof messungen)[number]) => number) =>
    messungen.map(f).sort((a, b) => a - b);
  return {
    wechsel: messungen.length,
    gesamtMsMedian: sortiert((w) => w.wechselMs + w.szeneMs)[Math.floor(messungen.length / 2)],
    gesamtMsMax: sortiert((w) => w.wechselMs + w.szeneMs).at(-1),
    fluessigMsMedian: sortiert((w) => w.fluessigMs)[Math.floor(messungen.length / 2)],
    fluessigMsMax: sortiert((w) => w.fluessigMs).at(-1),
    einzeln: messungen,
    speicher: await speicher(seite),
  };
}

/** Eine Stellung der Engine-Strecke: Name, FEN und Zugfolge (feste Tiefe, kein Zufall). */
const STELLUNGEN = [
  { name: "grundstellung", position: "position startpos" },
  {
    name: "mittelspiel",
    position: "position fen r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P1B2/2PBPN2/PP1N1PPP/R2QK2R w KQ - 0 9",
  },
  { name: "endspiel", position: "position fen 8/5pk1/6p1/3R4/8/6P1/5PK1/3r4 w - - 0 40" },
] as const;
/** Suchtiefe der Engine-Strecke. */
const TIEFE = 14;

/** Strecke engine: Stockfish-Worker rechnet jede Stellung bis zur festen Tiefe; Zeit und Knoten je Sekunde. */
export async function streckeEngine(seite: Page): Promise<object> {
  await starteImBrowser(seite);
  await drossele(seite, STUFE);
  const ergebnis = [];
  for (const s of STELLUNGEN) {
    const messwert = await seite.evaluate(
      async ({ position, tiefe }) => {
        const worker = new Worker("/engine/stockfish-19-lite-single.js");
        const warte = (ziel: RegExp) =>
          new Promise<string>((fertig) => {
            const hoerer = (e: MessageEvent) => {
              const zeile = String(e.data);
              if (ziel.test(zeile)) {
                worker.removeEventListener("message", hoerer);
                fertig(zeile);
              }
            };
            worker.addEventListener("message", hoerer);
          });
        let nps = 0;
        worker.addEventListener("message", (e) => {
          const t = /nps (\d+)/.exec(String(e.data));
          if (t) nps = Number(t[1]);
        });
        worker.postMessage("uci");
        await warte(/uciok/);
        worker.postMessage("setoption name Threads value 1");
        worker.postMessage("isready");
        await warte(/readyok/);
        worker.postMessage(position);
        const start = performance.now();
        worker.postMessage(`go depth ${tiefe}`);
        await warte(/^bestmove/);
        const ms = performance.now() - start;
        worker.terminate();
        return { ms: Math.round(ms), knotenJeSekunde: nps };
      },
      { position: s.position, tiefe: TIEFE },
    );
    ergebnis.push({ stellung: s.name, tiefe: TIEFE, ...messwert });
  }
  const summe = ergebnis.reduce((a, e) => a + e.ms, 0);
  return { tiefe: TIEFE, gesamtMs: summe, stellungen: ergebnis };
}

/** Strecke dauer: Laufen über Minuten, alle `fenster` Sekunden ein Messpunkt mit Speicher. */
export async function streckeDauer(seite: Page, sekunden: number): Promise<object> {
  await starteWelt(seite, standAuf("mapleFalls.aussen", "maple-falls-aussen"));
  await drossele(seite, STUFE);
  const fensterSekunden = 30;
  const kurve = [];
  for (let t = 0; t < sekunden; t += fensterSekunden) {
    const lauf = await laufe(seite, Math.min(fensterSekunden, sekunden - t));
    kurve.push({
      ab: t,
      medianMs: lauf.medianMs,
      p99Ms: lauf.p99Ms,
      bildrate: lauf.bildrate,
      felderJeSekunde: lauf.felderJeSekunde,
      ...(await speicher(seite)),
    });
  }
  const erste = kurve[0];
  const letzte = kurve.at(-1);
  return {
    sekunden,
    kurve,
    wachstumJsMb: (letzte?.jsMb ?? 0) - (erste?.jsMb ?? 0),
    wachstumProzesseMb: (letzte?.prozesseMb ?? 0) - (erste?.prozesseMb ?? 0),
  };
}
