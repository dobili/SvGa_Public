/**
 * Kartenfotos: jede Kartendatei des Schach-Abenteuers (Grundkarten und Fassungen aus `zustaende`)
 * in der echten App, belebt mit Figuren, Statisten und Tieren, bei Tageslicht (11 Uhr am zweiten
 * Spieltag), als Gesamtbild, als Ausschnitte im Hochformat 390 × 844 und als Spielerbild.
 *
 * Warum: Für eine gründliche Sichtprüfung aller Karten (Auftrag des Hauptchats, 30.11.2026)
 * reicht das Kartenbild der Pipeline (kartenbild.py) nicht: Es zeigt weder Figuren noch Tiere noch
 * die Zeichentiefe der App. Hier zeichnet die App selbst, im Kartenmaßstab des Spiels (Zoom 3,
 * deviceScaleFactor 1).
 * Verfahren je Karte (eine Seite für alle Karten, das Paket lädt nur einmal):
 * 1. Stand wählen (kartenfotoplan.ts: Akt des Orts, Fassung der Karte), Held am Start oder vor
 *    einem Übergang, Uhr auf KARTENFOTO_STUNDE (Vorgabe 11).
 * 2. Ansicht so groß wie die Karte samt Rand: Die Kamera der App zeigt dann die ganze Karte
 *    (kamera.ts: kleine Karten stehen mittig). Bedienelemente werden ausgeblendet, die Lage der
 *    Karte im Bild kommt aus der Messhilfe der Kamera (window.__kameraprotokoll).
 *    gesamt.png ist die ganze Karte; a01.png … sind Ausschnitte daraus von 390 × 844 Bildpunkten,
 *    mit zwei Kacheln Überlappung, die zusammen die Karte abdecken (ein Ausschnitt entspricht
 *    dem Bildschirm eines Spielers im Hochformat, ohne Bedienelemente).
 * 3. Ansicht auf 390 × 844 zurück, Bedienung sichtbar: spieler.png, der echte Blick des Spielers an
 *    der Stelle des Helden.
 * Warum nicht je Ausschnitt den Helden versetzen: Das kostet je Bild ein Neuladen (einige
 * Sekunden); bei über 5000 Ausschnitten wären das Stunden, ohne anderes Bild (gleicher Zoom,
 * gleiche Zeichnung).
 * Die Belebung hält an (window.__belebungStill), damit Gesamtbild und Ausschnitte dasselbe
 * zeigen; KARTENFOTO_BEWEGT=1 lässt sie laufen.
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stände aus aktstand.cjs, siehe
 * kartenfotoplan.ts: akt1.json mit --bis ankunftGesehen, akt2 bis akt4 mit --akt N):
 *   KARTENFOTO_STAENDE=ORDNER KARTENFOTO_ORDNER=ZIEL [KARTENFOTO_NUR=mapleFalls.,riverton.aussen]
 *   [KARTENFOTO_WEITER=1] CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts kartenfoto
 * Ablage: ZIEL/<karte>/gesamt.png, a01.png …, spieler.png, index.json; ZIEL/index.json für alle;
 * Stände je Karte in ZIEL/_staende.
 * Die Fotos enthalten Bilder des privaten Pakets: nie ins Repository. Nicht in CI.
 * Abhängigkeiten: kartenfotoplan.ts, simstand.ts, welt.ts, e2e/abenteuer-affe.ts,
 * e2e/abenteuer-paket.ts, oberwelt/kamerafuehrung.ts (Messhilfe).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, test, type Browser, type BrowserContext, type Page } from "@playwright/test";
import sharp from "sharp";
import type { Abenteuerstand } from "../../src/abenteuer/schnittstelle/spielstand";
import { schreibeStandImBrowser, starteMitStand } from "../e2e/abenteuer-affe";
import { ladeAbenteuerpaket } from "../e2e/abenteuer-paket";
import { kartenauftraege, rahmen, waehleStand, type Kartenauftrag } from "./kartenfotoplan";
import { ladeSpieldaten, type Spieldaten } from "./welt";

const STAENDE = process.env.KARTENFOTO_STAENDE ?? "";
const ORDNER = process.env.KARTENFOTO_ORDNER ?? "/tmp/kartenfotos";
/** Hilfsdateien der Standwahl (Stand je Karte und Akt), getrennt von den Fotos. */
const STANDABLAGE = join(ORDNER, "_staende");
const NUR = (process.env.KARTENFOTO_NUR ?? "").split(",").filter(Boolean);
/** Mit KARTENFOTO_WEITER=1 bleiben Karten mit fertigem index.json stehen (Lauf in Etappen). */
const WEITER = Boolean(process.env.KARTENFOTO_WEITER);
const STUNDE = Number(process.env.KARTENFOTO_STUNDE ?? "11");
const ADRESSE = `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`;
const MINUTEN_JE_STUNDE = 60;
const ZWEITER_TAG = 24 * MINUTEN_JE_STUNDE;
/** Hochformat des Spielers (CSS-Pixel bei deviceScaleFactor 1). */
const HOCH = { width: 390, height: 844 } as const;
/** Kachel in Bildschirmpixeln: 16 Kartenpixel bei Zoom 3 (weltmassstab.ts). */
const KACHEL_PX = 48;
/** Dunkler Grund der Szene jenseits des Kartenrands (oberweltspiel.ts, backgroundColor). */
const GRUND = "#1a1612";
/** Überlappung der Ausschnitte: zwei Kacheln. */
const UEBERLAPPUNG_PX = 2 * KACHEL_PX;
/**
 * Rand um die Karte in der großen Ansicht, auf jeder Seite: Münzen oben, Knöpfe unten (kamera.ts)
 * und Luft. Großzügig, weil die Kamera kleine Karten in der freien Fläche mittig stellt und die
 * Ränder dabei ungleich verteilt (Gasthaus Lockport lag sonst zum Teil außerhalb des Bildes).
 */
/** Seitenverhältnis der großen Ansicht mindestens (breit.css: ab 5 : 4 keine schmale Spalte). */
const QUER_MINDESTENS = 1.3;
const RAND_PX = 56 + 240 + 2 * KACHEL_PX;
/** So lange bauen sich Karte, Figuren und Licht auf, bevor ein Foto entsteht (ms). */
const AUFBAU_MS = 2500;
const KURZ_MS = 400;
const HINWEISE_HOECHSTENS = 6;
/** Höchstdauer je Karte, danach gilt sie als hängend (ms). */
const KARTE_MS = 10 * 60_000;
/** Höchstdauer für das Fehlerbild (ms). */
const FEHLERBILD_MS = 30_000;
const GESAMT_MS = 6 * 60 * 60_000;
/** Blendet alles außer der Leinwand der Welt aus (nur für Gesamtbild und Ausschnitte). */
const NUR_LEINWAND = `body * { visibility: hidden !important; }
  .abenteuer-welt canvas { visibility: visible !important; }`;

/** Ein Eintrag des Index je Karte. */
interface Indexeintrag {
  readonly name: string;
  readonly karte: string;
  readonly ort: string;
  readonly akt: number;
  readonly datei: string;
  readonly kacheln: { readonly breite: number; readonly hoehe: number };
  stand?: string;
  erzwungen?: Readonly<Record<string, unknown>>;
  held?: { readonly x: number; readonly y: number };
  bilder: string[];
  /** Ausschnitte: Datei und Lage in Kacheln (links oben, Breite, Höhe). */
  ausschnitte: { datei: string; x: number; y: number; breite: number; hoehe: number }[];
  dialogOffen?: boolean;
  fehler?: string;
}

/** Schließt Hinweise und Gesprächszeilen, die beim Laden aufgehen; true, wenn noch eins offen ist. */
async function schliesseHinweise(seite: Page): Promise<boolean> {
  for (let i = 0; i < HINWEISE_HOECHSTENS; i++) {
    const weiter = seite.getByRole("button", { name: "Weiter" }).first();
    if (!(await weiter.isVisible().catch(() => false))) break;
    await weiter.click().catch(() => undefined);
    await seite.waitForTimeout(KURZ_MS);
  }
  return seite
    .getByTestId("abenteuer-dialog")
    .isVisible()
    .catch(() => false);
}

/**
 * Lädt den Stand in die App. Beim ersten Mal über starteMitStand (App starten, Paket laden),
 * danach schneller: Stand auf einer leeren Seite derselben Herkunft schreiben (die laufende App
 * kann ihn dann nicht mehr überschreiben) und die Welt neu öffnen.
 */
async function ladeStand(seite: Page, stand: Abenteuerstand, erstes: boolean): Promise<void> {
  if (erstes) {
    await starteMitStand(seite, stand);
    return;
  }
  await seite.goto("/robots.txt");
  if (!(await seite.evaluate(schreibeStandImBrowser, stand))) {
    throw new Error("Stand nicht schreibbar");
  }
  await oeffneWelt(seite);
}

/** Öffnet die Welt (neu); lädt das Paket nur, wenn die App danach fragt. */
async function oeffneWelt(seite: Page): Promise<void> {
  await seite.goto("/app/#abenteuer");
  const laden = seite.getByTestId("abenteuer-start").getByTestId("abenteuer-laden");
  const welt = seite.locator(".abenteuer-welt canvas");
  await laden.or(welt).first().waitFor({ state: "visible", timeout: 40_000 });
  if (await laden.isVisible()) await ladeAbenteuerpaket(seite, laden);
  await welt.waitFor({ state: "visible", timeout: 40_000 });
}

/** Lage der Karte auf dem Bildschirm (linke obere Ecke in CSS-Pixeln) aus der Kamera. */
async function kartenecke(seite: Page): Promise<{ x: number; y: number }> {
  await seite.evaluate(() => {
    (window as unknown as { __kameraprotokoll: unknown[] }).__kameraprotokoll = [];
  });
  await seite.waitForTimeout(KURZ_MS);
  const kamera = await seite.evaluate(() => {
    type Eintrag = { x: number; y: number; zoom: number };
    return (window as unknown as { __kameraprotokoll: Eintrag[] }).__kameraprotokoll.at(-1) ?? null;
  });
  const leinwand = await seite.locator(".abenteuer-welt canvas").boundingBox();
  if (!kamera || !leinwand) throw new Error("Kamera oder Leinwand nicht gefunden");
  // Sichtfenster wie Phaser (worldView): Ursprung der Kamera in der Mitte.
  const links = kamera.x + (leinwand.width - leinwand.width / kamera.zoom) / 2;
  const oben = kamera.y + (leinwand.height - leinwand.height / kamera.zoom) / 2;
  return {
    x: Math.round(leinwand.x - links * kamera.zoom),
    y: Math.round(leinwand.y - oben * kamera.zoom),
  };
}

/** Gesamtbild und Ausschnitte in der großen Ansicht. */
async function fotografiereKarte(seite: Page, a: Kartenauftrag, e: Indexeintrag, ziel: string) {
  const breite = a.breite * KACHEL_PX;
  const hoehe = a.hoehe * KACHEL_PX;
  const stil = await seite.addStyleTag({ content: NUR_LEINWAND });
  const ecke = await kartenecke(seite);
  await seite.screenshot({
    path: join(ziel, "gesamt.png"),
    clip: { x: ecke.x, y: ecke.y, width: breite, height: hoehe },
  });
  e.bilder.push("gesamt.png");
  const groesse = await sharp(join(ziel, "gesamt.png")).metadata();
  if (groesse.width !== breite || groesse.height !== hoehe) {
    throw new Error(`Gesamtbild ${groesse.width} × ${groesse.height} statt ${breite} × ${hoehe}`);
  }
  await stil.evaluate((el) => (el as HTMLElement).remove());
  await schneideAus(join(ziel, "gesamt.png"), { breite, hoehe }, e, ziel);
}

/**
 * Schneidet die Ausschnitte (390 × 844, Überlappung zwei Kacheln) aus dem Gesamtbild. Warum aus
 * dem Bild und nicht je Ausschnitt ein Bildschirmfoto: Auf einer Seite von 11520 Pixeln Breite
 * (Zedernpfad) dauerte jedes Foto sechs Sekunden; das Bild ist dasselbe. Ist die Karte kleiner
 * als ein Ausschnitt, ergänzt der dunkle Grund der Szene den Rand wie im Spiel.
 */
async function schneideAus(
  gesamt: string,
  flaeche: { readonly breite: number; readonly hoehe: number },
  e: Indexeintrag,
  ziel: string,
): Promise<void> {
  const rand = {
    links: Math.max(0, Math.ceil((HOCH.width - flaeche.breite) / 2)),
    oben: Math.max(0, Math.ceil((HOCH.height - flaeche.hoehe) / 2)),
  };
  const bild = await sharp(gesamt)
    .extend({
      left: rand.links,
      right: rand.links,
      top: rand.oben,
      bottom: rand.oben,
      background: GRUND,
    })
    .png()
    .toBuffer();
  const liste = rahmen(flaeche, { breite: HOCH.width, hoehe: HOCH.height }, UEBERLAPPUNG_PX);
  const inKacheln = (wert: number) => Math.round((wert / KACHEL_PX) * 10) / 10;
  for (const [i, r] of liste.entries()) {
    const datei = `a${String(i + 1).padStart(2, "0")}.png`;
    await sharp(bild)
      .extract({
        left: r.x + rand.links,
        top: r.y + rand.oben,
        ...{ width: HOCH.width, height: HOCH.height },
      })
      .toFile(join(ziel, datei));
    e.bilder.push(datei);
    e.ausschnitte.push({
      datei,
      x: inKacheln(r.x),
      y: inKacheln(r.y),
      breite: inKacheln(HOCH.width),
      hoehe: inKacheln(HOCH.height),
    });
  }
}

/** Der Indexeintrag einer Karte, noch ohne Bilder. */
function leererEintrag(a: Kartenauftrag): Indexeintrag {
  return {
    name: a.name,
    karte: a.karte,
    ort: a.ort,
    akt: a.akt,
    datei: a.datei,
    kacheln: { breite: a.breite, hoehe: a.hoehe },
    bilder: [],
    ausschnitte: [],
  };
}

/**
 * Die große Ansicht zur Karte: Karte samt Rand, mindestens 5 : 4 quer. Warum quer: Unter 5 : 4
 * und ab 760 Pixeln Breite stellt die App sich als schmale Spalte von 720 Pixeln dar
 * (ui/stil/breit.css); Silicon Bay (72 × 70 Kacheln) lag sonst zum Teil außerhalb.
 */
function grosseAnsicht(a: Kartenauftrag): { width: number; height: number } {
  const height = Math.max(HOCH.height, a.hoehe * KACHEL_PX + 2 * RAND_PX);
  const width = Math.max(a.breite * KACHEL_PX + 2 * RAND_PX, Math.ceil(height * QUER_MINDESTENS));
  return { width, height };
}

/** Eine Karte: Stand laden, große Ansicht fotografieren, dann das Spielerbild. */
async function bearbeite(
  seite: Page,
  daten: Spieldaten,
  a: Kartenauftrag,
  erstes: boolean,
): Promise<Indexeintrag> {
  const ziel = join(ORDNER, a.name);
  mkdirSync(ziel, { recursive: true });
  const e = leererEintrag(a);
  const wahl = waehleStand(daten, STAENDE, a, STANDABLAGE);
  e.stand = wahl.quelle;
  if (Object.keys(wahl.erzwungen).length) e.erzwungen = wahl.erzwungen;
  if (!wahl.stand) throw Object.assign(new Error(wahl.quelle), { eintrag: e });
  const stand = { ...wahl.stand, spieluhr: ZWEITER_TAG + STUNDE * MINUTEN_JE_STUNDE };
  e.held = { x: stand.position.x, y: stand.position.y };
  // Laden im Hochformat: Mit einer Leinwand von 11520 Pixeln Breite (Zedernpfad) kam das Laden im
  // Hintergrund nicht über „ruht“ hinaus. Danach die große Ansicht mit neu geöffneter Welt: Beim
  // bloßen Vergrößern blieb die Leinwand dort klein.
  await seite.setViewportSize(HOCH);
  await ladeStand(seite, stand, erstes);
  e.dialogOffen = await schliesseHinweise(seite);
  await seite.setViewportSize(grosseAnsicht(a));
  await oeffneWelt(seite);
  e.dialogOffen = (await schliesseHinweise(seite)) || e.dialogOffen;
  await seite.waitForTimeout(AUFBAU_MS);
  await fotografiereKarte(seite, a, e, ziel);
  await seite.setViewportSize(HOCH);
  await seite.waitForTimeout(AUFBAU_MS);
  await seite.screenshot({ path: join(ziel, "spieler.png") });
  e.bilder.push("spieler.png");
  writeFileSync(join(ziel, "index.json"), JSON.stringify(e, null, 2));
  return e;
}

/** Ein frischer Browserkontext im Hochformat des Spielers mit angehaltener Belebung. */
async function neuerKontext(browser: Browser): Promise<{ kontext: BrowserContext; seite: Page }> {
  const kontext = await browser.newContext({
    viewport: HOCH,
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    baseURL: ADRESSE,
  });
  const seite = await kontext.newPage();
  await seite.addInitScript((halt) => {
    (globalThis as { __belebungStill?: boolean }).__belebungStill = halt;
  }, !process.env.KARTENFOTO_BEWEGT);
  return { kontext, seite };
}

/** Bildschirmfoto der ganzen Ansicht bei einem Fehler (fehler.png im Ordner der Karte). */
async function fehlerbild(seite: Page, a: Kartenauftrag): Promise<void> {
  await seite.evaluate(() =>
    document.querySelectorAll("style").forEach((s) => {
      if (s.textContent?.includes("visibility: hidden !important")) s.remove();
    }),
  );
  mkdirSync(join(ORDNER, a.name), { recursive: true });
  await seite.screenshot({ path: join(ORDNER, a.name, "fehler.png") });
}

/** Schreibt den Index aller Karten (nach jeder Karte, damit ein Abbruch nichts verliert). */
function schreibeIndex(eintraege: readonly Indexeintrag[]): void {
  const inhalt = { stunde: STUNDE, format: HOCH, karten: eintraege };
  writeFileSync(join(ORDNER, "index.json"), JSON.stringify(inhalt, null, 2));
}

/** Bricht nach `ms` mit einem Fehler ab (hängende Karte). */
function mitFrist<T>(versprechen: Promise<T>, ms: number): Promise<T> {
  let uhr: NodeJS.Timeout | undefined;
  const frist = new Promise<never>((_, nein) => {
    uhr = setTimeout(() => nein(new Error(`keine Antwort nach ${ms / 1000} s`)), ms);
  });
  return Promise.race([versprechen, frist]).finally(() => clearTimeout(uhr));
}

test("Kartenfotos: jede Karte ganz, in Ausschnitten und aus Spielersicht", async () => {
  test.skip(!STAENDE, "nur mit KARTENFOTO_STAENDE");
  test.setTimeout(GESAMT_MS);
  mkdirSync(STANDABLAGE, { recursive: true });
  const daten = ladeSpieldaten();
  const auftraege = kartenauftraege(daten, STAENDE).filter(
    (a) => !NUR.length || NUR.some((n) => a.name.startsWith(n)),
  );
  const pfad = process.env.CHROMIUM_PFAD;
  const browser = await chromium.launch(pfad ? { executablePath: pfad } : {});
  let { kontext, seite } = await neuerKontext(browser);
  let erstes = true;
  const eintraege: Indexeintrag[] = [];
  try {
    for (const a of auftraege) {
      const fertig = join(ORDNER, a.name, "index.json");
      if (WEITER && existsSync(fertig)) {
        eintraege.push(JSON.parse(readFileSync(fertig, "utf8")) as Indexeintrag);
        continue;
      }
      try {
        eintraege.push(await mitFrist(bearbeite(seite, daten, a, erstes), KARTE_MS));
        erstes = false;
        console.log(`Karte ${a.name}: fertig`);
      } catch (fehler) {
        const text = fehler instanceof Error ? fehler.message : String(fehler);
        const teil = (fehler as { eintrag?: Indexeintrag }).eintrag;
        eintraege.push({ ...(teil ?? leererEintrag(a)), fehler: text });
        console.log(`Karte ${a.name}: FEHLER ${text}`);
        // Ein Bild der ganzen Seite zur Fehlersuche, ohne ausgeblendete Bedienung.
        await mitFrist(fehlerbild(seite, a), FEHLERBILD_MS).catch(() => undefined);
        // Neu anfangen: Die Seite kann in einem halben Zustand hängen.
        await kontext.close().catch(() => undefined);
        ({ kontext, seite } = await neuerKontext(browser));
        erstes = true;
      }
      schreibeIndex(eintraege);
    }
    schreibeIndex(eintraege);
  } finally {
    await kontext.close().catch(() => undefined);
    await browser.close();
  }
});
