/**
 * Hardwaremessung (docs/spiel/HARDWAREMESSUNG.md; Auftrag Spieltest P5, 7.12.2026): Das Spiel in
 * einer Bremsstufe der CPU über die Messstrecken laufen lassen und je Strecke Bildzeiten, Tempo,
 * Kartenwechsel, Engine-Zeit und Speicher als JSON sichern. Kein Test im Sinne von „grün oder rot“,
 * sondern ein Messlauf: läuft nur mit HARDWARE_STUFE, nie in CI.
 *
 * Warum je Stufe ein eigener Lauf: Jeder Chat hat eigene Kerne; zwei Läufe im selben Container
 * stören sich (nie zwei Messläufe gleichzeitig). Die Stufen 1, 2, 4, 6, 8, 12, 16 laufen getrennt, das
 * Auswertungsskript (skripte/hardware-auswertung.mjs) führt die Dateien zusammen.
 * Aufruf (nach `npm run build`, mit Spielpaket ABENTEUER_PRIVAT):
 *   HARDWARE_STUFE=4 CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts \
 *     hardware --trace off
 * Weitere Angaben siehe hardwaremessung.ts (Strecken, Format, Sekunden, Ordner).
 * Abhängigkeiten: hardwaremessung.ts, hardwarestrecken.ts, hardwaregespraech.ts.
 */
import { chromium, devices, test, type Browser, type Page } from "@playwright/test";
import { geraet } from "../e2e/abenteuer-quer";
import { streckeGespraech } from "./hardwaregespraech";
import {
  DPR,
  QUER,
  sichere,
  speicher,
  STRECKEN,
  STUFE,
  type Streckenname,
} from "./hardwaremessung";
import {
  streckeDauer,
  streckeEngine,
  streckeLaufen,
  streckeLeistung,
  streckeWechsel,
} from "./hardwarestrecken";

const MESSEN = process.env.HARDWARE_STUFE !== undefined;
const ADRESSE = `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`;
const LAUF_SEKUNDEN = Number(process.env.HARDWARE_LAUF_SEKUNDEN ?? "90");
const DAUER_SEKUNDEN = Number(process.env.HARDWARE_DAUER_SEKUNDEN ?? "300");
const WECHSEL = Number(process.env.HARDWARE_WECHSEL ?? "10");
/** Zeit je Strecke bis zum Abbruch (ms): bei Stufe 16 dauert das Laden und Rechnen vielfach länger. */
const FRIST_MS = 40 * 60_000;

/** Eine frische Seite im Format des Geräts (hoch wie ein Pixel 7, quer wie ein iPhone 15). */
async function neueSeite(browser: Browser): Promise<Page> {
  const format = QUER ? geraet("iPhone 15 landscape") : devices["Pixel 7"];
  const kontext = await browser.newContext({
    ...format,
    ...(DPR ? { deviceScaleFactor: DPR } : {}),
    baseURL: ADRESSE,
  });
  return kontext.newPage();
}

const MESSUNG: Record<Streckenname, (seite: Page) => Promise<object>> = {
  leistung: streckeLeistung,
  maple: (s) => streckeLaufen(s, "mapleFalls.aussen", "maple-falls-aussen", LAUF_SEKUNDEN),
  arena: (s) => streckeLaufen(s, "capitalArena.aussen", "capital-arena-aussen", LAUF_SEKUNDEN),
  wechsel: (s) => streckeWechsel(s, WECHSEL),
  engine: streckeEngine,
  gespraech: streckeGespraech,
  dauer: (s) => streckeDauer(s, DAUER_SEKUNDEN),
};

for (const name of STRECKEN) {
  test(`Hardware Stufe ${STUFE}: ${name}`, async ({ browserName }) => {
    test.skip(!MESSEN, "nur mit HARDWARE_STUFE");
    test.skip(browserName !== "chromium", "Bremse über CDP nur in Chromium");
    test.setTimeout(FRIST_MS);
    const pfad = process.env.CHROMIUM_PFAD;
    const browser = await chromium.launch(pfad ? { executablePath: pfad } : {});
    try {
      const seite = await neueSeite(browser);
      const vorher = await speicher(seite);
      const beginn = Date.now();
      const ergebnis = await MESSUNG[name](seite);
      sichere(name, { ...ergebnis, dauerMs: Date.now() - beginn, speicherVorher: vorher });
    } finally {
      await browser.close();
    }
  });
}
