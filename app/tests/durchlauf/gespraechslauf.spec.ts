/**
 * Gesprächslauf: spielt jedes Gespräch der Hauptquest und jedes mit einem geführten Weg (`#gehe`) im
 * Browser durch, auf Wunsch jedes im Spiel, und meldet, wo „Weiter“ nicht kommt oder ein geführter Weg die Obergrenze reißt.
 *
 * Warum (Fund N78, 25.12.2026): In der Capital Arena endete ein Weg im Gespräch nie, und die
 * Hauptquest stand still. Die Gesamtsimulation führt keine Wege aus, die Gehwegprüfung schätzt die
 * Standorte; beide sahen nichts. Hier gehen die Figuren wirklich, auf der echten Karte, mit dem Stand,
 * den die Simulation vor dem Gespräch hatte.
 *
 * PFLICHT vor jeder Version, die nach main geht (CLAUDE.md). Nicht in CI (dauert). Aufruf nach
 * `npm run build`, im Ordner app/:
 *   node ../pipeline/abenteuer/gespraechsstaende.cjs --ziel ORDNER
 *   GESPRAECH_STAENDE=ORDNER GESPRAECH_ZIEL=ORDNER2 CHROMIUM_PFAD=… \
 *     npx playwright test --config playwright.durchlauf.config.ts gespraechslauf
 * Weiter: GESPRAECH_NUR=teil,des,knotens (auch besuchte Knoten); GESPRAECH_ALLE=1 (auch
 * Nebengespräche); GESPRAECH_TEIL=1/3 (für parallele Läufe gegen denselben Server);
 * GESPRAECH_WEITER=1 (setzt einen abgebrochenen Lauf fort: überspringt, was in GESPRAECH_ZIEL steht;
 * alle Teile zugleich starten);
 * GESPRAECH_RUECKWAERTS=1 (letzte Antwort zuerst, andere Wege); GESPRAECH_FORMAT=quer.
 * Ergebnis: GESPRAECH_ZIEL/ergebnis-<teil>.jsonl, eine Zeile je Gespräch, Fotos nur bei Funden (nur
 * lokal). Am Ende stehen die Funde und die Zeilen, in denen Held und Figur zugleich gehen und die der
 * Lauf nicht erreicht hat (bei GESPRAECH_TEIL zählt nur, was in allen Teilen fehlt).
 * Grenzen: Der Held beginnt neben der Figur oder dem Ding des Gesprächs, sonst vor der Tür; die Uhr
 * steht wie bei einem neuen Tag. Ein Fund kann also auch an der Lage liegen: von Hand nachspielen.
 * Abhängigkeiten: gespraechslauf.ts, simstand.ts, welt.ts, e2e/abenteuer-affe.ts.
 */
import { appendFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, devices, expect, test, type Browser } from "@playwright/test";
import { starteMitStand } from "../e2e/abenteuer-affe";
import { geraet } from "../e2e/abenteuer-quer";
import {
  doppelgaenge,
  gehknoten,
  startNeben,
  tippeDurch,
  type Gespraech,
  type Tippergebnis,
} from "./gespraechslauf";
import { standAus } from "./simstand";
import { kartenwissen, ladeSpieldaten, type Spieldaten } from "./welt";

const STAENDE = process.env.GESPRAECH_STAENDE ?? "";
const ZIEL = process.env.GESPRAECH_ZIEL ?? "/tmp/gespraechslauf";
const NUR = (process.env.GESPRAECH_NUR ?? "").split(",").filter(Boolean);
const ALLE = process.env.GESPRAECH_ALLE === "1";
const [TEIL, TEILE] = (process.env.GESPRAECH_TEIL ?? "1/1").split("/").map(Number) as [
  number,
  number,
];
const WEITER = process.env.GESPRAECH_WEITER === "1";
const QUER = process.env.GESPRAECH_FORMAT === "quer";
const ADRESSE = `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`;
const GESAMT_MS = 12 * 60 * 60_000;
const REGELN = {
  nennenAb: 12_000,
  haengtAb: 45_000,
  hoechstens: 6 * 60_000,
  rueckwaerts: process.env.GESPRAECH_RUECKWAERTS === "1",
};
/** Hinweise und Erklärungen, die ein Spieler längst weggetippt hat; offen hielten sie den Dialog an. */
const HINWEISE_GESEHEN = {
  hinweisSteuerkreuz: true,
  hinweisAktion: true,
  hinweisMenue: true,
  hinweisTagebuch: true,
  muenzenErklaert: true,
  staerkeErklaert: true,
  spruchErklaert: true,
};

/** Das Ergebnis eines Gesprächs. */
interface Befund extends Partial<Tippergebnis> {
  readonly nr: string;
  readonly knoten: string;
  readonly karte: string;
  readonly start?: string;
  readonly warnungen: string[];
  readonly fehler?: string;
}

/** Ist das ein Fund: hängt, Zeit um, Weg über der Obergrenze, Ausnahme der App? */
function istFund(b: Befund): boolean {
  return b.ende === "haengt" || b.ende === "zeit" || b.warnungen.length > 0 || Boolean(b.fehler);
}

/** Der Spielstand vor dem Gespräch; das Gespräch steht als offen darin und beginnt beim Laden. */
function standVor(daten: Spieldaten, g: Gespraech) {
  const geladen = standAus(daten, join(STAENDE, `${g.nr}.json`));
  const stand = {
    ...geladen,
    dialogvariablen: { ...geladen.dialogvariablen, ...HINWEISE_GESEHEN },
  };
  const neben = startNeben(kartenwissen(daten, g.karte, stand), [g.knoten, ...g.besucht]);
  const position = neben ? { ...stand.position, ...neben } : stand.position;
  // Ein Eingangsdialog beginnt beim Betreten von selbst; als offenes Gespräch käme er zweimal.
  const vonSelbst = daten.orte.some((o) =>
    o.karten.some(
      (k) =>
        k.kennung === g.karte &&
        (k as { eingang?: { dialog?: string } }).eingang?.dialog === g.knoten,
    ),
  );
  return { ...stand, position, ...(vonSelbst ? {} : { rueckmeldungOffen: g.knoten }) };
}

/** Die Nummern aller Gespräche, die ein früherer Lauf (alle Teile) schon gespielt hat. */
function schonGespielt(): Set<string> {
  const zeilen = readdirSync(ZIEL)
    .filter((d) => d.startsWith("ergebnis-"))
    .flatMap((d) => readFileSync(join(ZIEL, d), "utf8").split("\n").filter(Boolean));
  return new Set(zeilen.map((z) => (JSON.parse(z) as Befund).nr));
}

/** Spielt ein Gespräch in einem frischen Kontext. */
async function spiele(browser: Browser, daten: Spieldaten, g: Gespraech): Promise<Befund> {
  const format = QUER ? geraet("iPhone 15 landscape") : devices["Pixel 7"];
  const kontext = await browser.newContext({ ...format, baseURL: ADRESSE });
  const seite = await kontext.newPage();
  const warnungen: string[] = [];
  seite.on("console", (m) => {
    if (m.text().startsWith("Bühne:")) warnungen.push(m.text());
  });
  seite.on("pageerror", (f) => warnungen.push(`Ausnahme: ${f.message}`));
  const grund = { nr: g.nr, knoten: g.knoten, karte: g.karte, warnungen };
  try {
    const stand = standVor(daten, g);
    await starteMitStand(seite, stand);
    const ergebnis = await seite.evaluate(tippeDurch, REGELN);
    const b = { ...grund, start: `${stand.position.x},${stand.position.y}`, ...ergebnis };
    if (istFund(b)) await seite.screenshot({ path: join(ZIEL, `${g.nr}.png`) });
    return b;
  } catch (fehler) {
    return { ...grund, fehler: String(fehler).slice(0, 300) };
  } finally {
    await kontext.close();
  }
}

test("Gesprächslauf: „Weiter“ kommt in jedem Gespräch", async () => {
  test.skip(!STAENDE, "nur mit GESPRAECH_STAENDE (pipeline/abenteuer/gespraechsstaende.cjs)");
  test.setTimeout(GESAMT_MS);
  mkdirSync(ZIEL, { recursive: true });
  const daten = ladeSpieldaten();
  const liste = JSON.parse(readFileSync(join(STAENDE, "liste.json"), "utf8")) as Gespraech[];
  const doppelt = doppelgaenge();
  const geht = gehknoten();
  const passt = (g: Gespraech) =>
    NUR.length > 0
      ? NUR.some((n) => [g.knoten, ...g.besucht].some((k) => k.includes(n)))
      : ALLE || g.haupt || g.besucht.some((k) => geht.has(k));
  const fertig = WEITER ? schonGespielt() : new Set<string>();
  const offene = liste.filter((g) => passt(g) && !fertig.has(g.nr));
  const auswahl = offene.filter((_, i) => i % TEILE === TEIL - 1);
  const datei = join(ZIEL, `ergebnis-${TEIL}.jsonl`);
  if (!WEITER) writeFileSync(datei, "");
  const pfad = process.env.CHROMIUM_PFAD;
  const browser = await chromium.launch(pfad ? { executablePath: pfad } : {});
  const funde: string[] = [];
  const gelesen: string[] = [];
  for (const g of auswahl) {
    const b = await spiele(browser, daten, g);
    appendFileSync(datei, `${JSON.stringify(b)}\n`);
    gelesen.push(...(b.zeilen ?? []));
    const text = `${g.nr} ${g.knoten} (${g.karte}): ${b.ende ?? b.fehler}, ${b.zeilen?.length ?? 0} Zeilen`;
    const zusatz = [...(b.gewartet ?? []).map((w) => `${w.ms} ms „${w.text}“`), ...b.warnungen];
    console.log(istFund(b) ? "FUND" : "ok  ", text, zusatz.join(" | "));
    if (istFund(b)) funde.push(text);
  }
  await browser.close();
  const offen = doppelt.filter((d) => !gelesen.some((z) => z.includes(d.stueck)));
  console.log(`${auswahl.length} Gespräche, ${funde.length} Funde.`);
  for (const d of offen)
    console.log(
      `In diesem Teil nicht erreicht (Held und Figur zugleich): ${d.datei}.ink ${d.zeile} „${d.stueck}“`,
    );
  expect(funde).toEqual([]);
});
