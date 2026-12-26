/**
 * Partienlauf: Jede Partie der Geschichte beginnt aus ihrem Gespräch, endet auf jede Art, und danach
 * muss es im Gespräch und in der Welt weitergehen.
 *
 * Warum (Auftrag vom 26.12.2026): Der Gesprächslauf spielt keine Partie, der Spieler-Durchlauf gewinnt
 * fast immer. Ob nach Niederlage, Remis und Aufgeben eine Antwort kommt, sah im Browser niemand.
 * Wege je Pflichtpartie: „sieg“ (Zug für Zug gespielt), „matt“ (mit den schwächsten Zügen verloren),
 * „aufgabe“ (nach dem ersten Zug aufgegeben), „remis“ (Testknopf des Autors, ein Remis lässt sich nicht
 * erzwingen). Alle übrigen Partien enden mit den Testknöpfen: „kurzsieg“, „kurzniederlage“, „remis“.
 *
 * Aufruf nach `npm run build` (mit ABENTEUER_PRIVAT), im Ordner app/:
 *   node ../pipeline/abenteuer/partiestaende.cjs --ziel ORDNER
 *   PARTIEN_STAENDE=ORDNER PARTIEN_ZIEL=ORDNER2 CHROMIUM_PFAD=… \
 *     npx playwright test --config playwright.durchlauf.config.ts partienlauf
 * Weiter: PARTIEN_GESPIELT=1 (übrige Partien wie Pflichtpartien wirklich spielen);
 * PARTIEN_NUR=teil,der,kennung; PARTIEN_WEGE=sieg,matt; PARTIEN_ALLE=1 (auch die übrigen
 * Partien); PARTIEN_TEIL=1/3 (parallele Läufe); PARTIEN_FORMAT=quer; ein zweiter Aufruf mit demselben
 * Ziel setzt fort. Ergebnis: ORDNER2/ergebnis-<teil>.jsonl, eine Zeile je Weg, Fotos nur bei Funden.
 * Grenzen: Der Spieler rechnet mit Stockfish; ein „sieg“ kann trotzdem anders enden, das steht dann da.
 * Abhängigkeiten: partienlauf.ts, gespraechsstand.ts, welt.ts, e2e/abenteuer-affe.ts.
 */
import { appendFileSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices, expect, test, type Browser } from "@playwright/test";
import { starteMitStand } from "../e2e/abenteuer-affe";
import { geraet } from "../e2e/abenteuer-quer";
import { standVor } from "./gespraechsstand";
import {
  spieleWeg,
  wegeFuer,
  type Partiestart,
  type Partieweg,
  type Wegbefund,
} from "./partienlauf";
import { ladeSpieldaten, type Spieldaten } from "./welt";

const STAENDE = process.env.PARTIEN_STAENDE ?? "";
const ZIEL = process.env.PARTIEN_ZIEL ?? "/tmp/partienlauf";
const NUR = (process.env.PARTIEN_NUR ?? "").split(",").filter(Boolean);
const WEGE = (process.env.PARTIEN_WEGE ?? "").split(",").filter(Boolean);
const ALLE = process.env.PARTIEN_ALLE === "1";
const GESPIELT = process.env.PARTIEN_GESPIELT === "1";
const [TEIL, TEILE] = (process.env.PARTIEN_TEIL ?? "1/1").split("/").map(Number) as [
  number,
  number,
];
const QUER = process.env.PARTIEN_FORMAT === "quer";
const ADRESSE = `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`;
const GESAMT_MS = 12 * 60 * 60_000;
/** So lange darf ein Griff nach einem Element dauern (ms). */
const GRIFF_MS = 5000;

/** Die Wege, die ein früherer Lauf (alle Teile) schon gespielt hat. */
function schonGespielt(): Set<string> {
  const zeilen = readdirSync(ZIEL)
    .filter((d) => d.startsWith("ergebnis-"))
    .flatMap((d) => readFileSync(join(ZIEL, d), "utf8").split("\n").filter(Boolean));
  return new Set(
    zeilen.map((z) => {
      const b = JSON.parse(z) as Wegbefund;
      return `${b.begegnung}|${b.weg}`;
    }),
  );
}

/** Spielt einen Weg in einem frischen Kontext; Testknöpfe an (autorgeraet.ts). */
async function spiele(
  browser: Browser,
  daten: Spieldaten,
  p: Partiestart,
  weg: Partieweg,
): Promise<Wegbefund> {
  const format = QUER ? geraet("iPhone 15 landscape") : devices["Pixel 7"];
  const kontext = await browser.newContext({ ...format, baseURL: ADRESSE });
  kontext.setDefaultTimeout(GRIFF_MS);
  await kontext.addInitScript(() => {
    localStorage.setItem("svga.autorgeraet", "ja");
    localStorage.setItem("svga.testknoepfe", "an");
  });
  const seite = await kontext.newPage();
  const fehler: string[] = [];
  seite.on("console", (m) => {
    if (m.text().startsWith("Bühne:")) fehler.push(m.text());
  });
  seite.on("pageerror", (f) => fehler.push(`Ausnahme: ${f.message}`));
  const ordner = join(ZIEL, `${p.begegnung}-${weg}`);
  try {
    await starteMitStand(seite, standVor(daten, STAENDE, p.begegnung, p));
    const b = await spieleWeg(seite, ordner, p, weg);
    const befund = { ...b, funde: [...b.funde, ...fehler] };
    if (befund.funde.length > 0) await seite.screenshot({ path: `${ordner}.png` });
    return befund;
  } catch (f) {
    await seite.screenshot({ path: `${ordner}.png` }).catch(() => undefined);
    const text = String(f).slice(0, 300);
    return { begegnung: p.begegnung, weg, danach: [], funde: [`Abbruch: ${text}`, ...fehler] };
  } finally {
    await kontext.close();
  }
}

test("Partienlauf: Nach jeder Partie geht es weiter, wie sie auch endet", async () => {
  test.skip(!STAENDE, "nur mit PARTIEN_STAENDE (pipeline/abenteuer/partiestaende.cjs)");
  test.setTimeout(GESAMT_MS);
  mkdirSync(ZIEL, { recursive: true });
  const daten = ladeSpieldaten();
  const liste = JSON.parse(readFileSync(join(STAENDE, "liste.json"), "utf8")) as Partiestart[];
  const fertig = schonGespielt();
  const offen = liste
    .filter((p) => (NUR.length > 0 ? NUR.some((n) => p.begegnung.includes(n)) : ALLE || p.haupt))
    .flatMap((p) => wegeFuer(p, GESPIELT).map((weg) => ({ p, weg })))
    .filter(({ weg }) => WEGE.length === 0 || WEGE.includes(weg))
    .filter(({ p, weg }) => !fertig.has(`${p.begegnung}|${weg}`))
    .filter((_, i) => i % TEILE === TEIL - 1);
  const datei = join(ZIEL, `ergebnis-${TEIL}.jsonl`);
  const pfad = process.env.CHROMIUM_PFAD;
  const browser = await chromium.launch(pfad ? { executablePath: pfad } : {});
  const funde: string[] = [];
  for (const { p, weg } of offen) {
    const b = await spiele(browser, daten, p, weg);
    appendFileSync(datei, `${JSON.stringify(b)}\n`);
    const kurz = `${p.begegnung} ${weg}: ${b.ausgang ?? "?"}, ${b.halbzuege ?? 0} Halbzüge, danach ${b.danach.length} Zeilen`;
    console.log(b.funde.length > 0 ? "FUND" : "ok  ", kurz, b.funde.join(" | "));
    if (b.funde.length > 0) funde.push(`${kurz}: ${b.funde.join(" | ")}`);
  }
  await browser.close();
  console.log(`${offen.length} Wege, ${funde.length} mit Fund.`);
  expect(funde).toEqual([]);
});
