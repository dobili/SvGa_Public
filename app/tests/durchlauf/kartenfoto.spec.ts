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
 * 2. Ansicht so groß wie die Karte samt Rand (kartenfototeile.ts): Die Kamera der App zeigt dann
 *    die ganze Karte (kamera.ts: kleine Karten stehen mittig). Bedienelemente werden
 *    ausgeblendet, die Lage der Karte im Bild kommt aus der Messhilfe der Kamera
 *    (window.__kameraprotokoll). Die schmale Spalte von 720 Pixeln (breit.css) schaltet eine
 *    eigene Regel ab (kartenfotoseite.ts, SPALTE_AUS).
 *    Karten über 8000 Pixel (Zedernpfad, Deich, Geysirbecken …) zeichnet WebGL nicht in einer
 *    Ansicht; sie entstehen aus Teilen, für die der Held an andere Stellen der Karte gesetzt
 *    wird. Jeder weitere Teil lässt die Umgebung seines Helden aus, so steht der Held im
 *    Gesamtbild nur an seinem echten Platz.
 *    gesamt.png ist die ganze Karte; a01.png … sind Ausschnitte daraus von 390 × 844 Bildpunkten,
 *    mit zwei Kacheln Überlappung, die zusammen die Karte abdecken (ein Ausschnitt entspricht
 *    dem Bildschirm eines Spielers im Hochformat, ohne Bedienelemente).
 * 3. Selbstprüfung (kartenfotopruefung.ts): leere Flächen, verzerrtes Raster, Rand jenseits der
 *    Karte, dazu Zeichenfläche der Leinwand, Szene und Karte während des Fotos. Mit Befund
 *    fotografiert die Probe die Karte noch einmal; bleibt er, steht er in index.json (`pruefung`,
 *    `fehler`) und in der Ausgabe.
 * 4. Ansicht auf 390 × 844 zurück, Bedienung sichtbar: spieler.png, der echte Blick des Spielers an
 *    der Stelle des Helden.
 * Die Belebung hält an (window.__belebungStill), damit Gesamtbild, Teile und Ausschnitte dasselbe
 * zeigen; KARTENFOTO_BEWEGT=1 lässt sie laufen.
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stände aus aktstand.cjs, siehe
 * kartenfotoplan.ts: akt1.json mit --bis ankunftGesehen, akt2 bis akt4 mit --akt N):
 *   KARTENFOTO_STAENDE=ORDNER KARTENFOTO_ORDNER=ZIEL [KARTENFOTO_NUR=mapleFalls.,riverton.aussen]
 *   [KARTENFOTO_WEITER=1] CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts kartenfoto
 * KARTENFOTO_WEITER=1 lässt Karten mit fehlerfreiem index.json stehen (Lauf in Etappen).
 * Nur prüfen, ohne Browser (vorhandene Fotos): KARTENFOTO_PRUEFEN=1 KARTENFOTO_ORDNER=ZIEL … kartenfoto;
 * Ergebnis in ZIEL/pruefung.json.
 * Ablage: ZIEL/<karte>/gesamt.png, a01.png …, spieler.png, index.json; ZIEL/index.json für alle;
 * Stände je Karte in ZIEL/_staende.
 * Die Fotos enthalten Bilder des privaten Pakets: nie ins Repository. Nicht in CI.
 * Abhängigkeiten: kartenfotoplan.ts, kartenfototeile.ts, kartenfotopruefung.ts, kartenfotoseite.ts,
 * kartenfotobild.ts, simstand.ts, welt.ts.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, test, type Page } from "@playwright/test";
import type { Abenteuerstand } from "../../src/abenteuer/schnittstelle/spielstand";
import { leseRoh, nimmTeil, schneideAus, setzeZusammen, type Teil } from "./kartenfotobild";
import { kartenauftraege, teilfeld, waehleStand, type Kartenauftrag } from "./kartenfotoplan";
import { pruefeGesamtbild } from "./kartenfotopruefung";
import { AUFBAU_MS, HOCH, neuerKontext, zeigeStand } from "./kartenfotoseite";
import { grosseAnsicht, type Ansichtsplan } from "./kartenfototeile";
import { ladeSpieldaten, type Spieldaten } from "./welt";

const STAENDE = process.env.KARTENFOTO_STAENDE ?? "";
const ORDNER = process.env.KARTENFOTO_ORDNER ?? "/tmp/kartenfotos";
/** Hilfsdateien der Standwahl (Stand je Karte und Akt), getrennt von den Fotos. */
const STANDABLAGE = join(ORDNER, "_staende");
const NUR = (process.env.KARTENFOTO_NUR ?? "").split(",").filter(Boolean);
/** Mit KARTENFOTO_WEITER=1 bleiben Karten mit fehlerfreiem index.json stehen (Lauf in Etappen). */
const WEITER = Boolean(process.env.KARTENFOTO_WEITER);
const STUNDE = Number(process.env.KARTENFOTO_STUNDE ?? "11");
const ADRESSE = `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`;
const MINUTEN_JE_STUNDE = 60;
const ZWEITER_TAG = 24 * MINUTEN_JE_STUNDE;
/** Kachel in Bildschirmpixeln: 16 Kartenpixel bei Zoom 3 (weltmassstab.ts). */
const KACHEL_PX = 48;
/**
 * Rand um die Karte in der großen Ansicht, auf jeder Seite: Münzen oben, Knöpfe unten (kamera.ts)
 * und Luft. Großzügig, weil die Kamera kleine Karten in der freien Fläche mittig stellt und die
 * Ränder dabei ungleich verteilt (Gasthaus Lockport lag sonst zum Teil außerhalb des Bildes).
 */
const RAND_PX = 56 + 240 + 2 * KACHEL_PX;
/** So weit darf der Held eines Teils von seinem Feld stehen (Bildschirmpixel; Körper, Physik). */
const HELD_ABWEICHUNG_PX = 2 * KACHEL_PX;
/** Versuche je Karte, wenn die Selbstprüfung etwas findet. */
const VERSUCHE = 2;
/** Höchstdauer je Karte, danach gilt sie als hängend (ms). */
const KARTE_MS = 15 * 60_000;
/** Höchstdauer für das Fehlerbild (ms). */
const FEHLERBILD_MS = 30_000;
const GESAMT_MS = 6 * 60 * 60_000;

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
  /** Zahl der Teilbilder (1: eine Ansicht). */
  teile?: number;
  bilder: string[];
  /** Ausschnitte: Datei und Lage in Kacheln (links oben, Breite, Höhe). */
  ausschnitte: { datei: string; x: number; y: number; breite: number; hoehe: number }[];
  dialogOffen?: boolean;
  /** Befunde der Selbstprüfung (leer: in Ordnung). */
  pruefung?: string[];
  fehler?: string;
}

/** Ergebnis eines Fotografierversuchs: Gesamtbild geschrieben, Befunde, Zahl der Teile. */
interface Versuch {
  readonly befunde: string[];
  readonly teile: number;
  readonly dialogOffen: boolean;
}

/** Was ein Versuch zu einer Karte braucht. */
interface Kartenlauf {
  readonly seite: Page;
  /** Eine frische Seite in einem eigenen Browserkontext (für die weiteren Teile langer Karten). */
  readonly frischeSeite: () => Promise<{ seite: Page; schliesse: () => Promise<void> }>;
  readonly daten: Spieldaten;
  readonly a: Kartenauftrag;
  readonly stand: Abenteuerstand;
  readonly plan: Ansichtsplan;
  /** Ordner der Karte. */
  readonly ziel: string;
}

/** Ein Versuch: Teile aufnehmen, Gesamtbild schreiben und prüfen. */
async function fotografiere(k: Kartenlauf, erstes: boolean): Promise<Versuch> {
  const { seite, daten, a, stand, plan, ziel } = k;
  const dialogOffen = await zeigeStand(seite, stand, erstes, plan);
  const erster = await nimmTeil(seite, a);
  const teile: Teil[] = [erster];
  const datei = join(ziel, "gesamt.png");
  if (plan.achse) {
    const feldBei = teilfeld(daten, stand, plan.achse);
    const laden = async (kachel: number) => {
      const feld = feldBei(kachel);
      if (!feld) throw new Error(`kein freies Feld nahe Kachel ${kachel}`);
      // Eigener Kontext je Teil: Beim Neuladen in derselben Seite stand der Held mehrmals wieder
      // am Platz des ersten Teils (Geysirbecken, Kanalweg, 30.11.2026), der Speicher der zuvor
      // geöffneten App gewann. Ein frischer Kontext hat keinen Vorgänger.
      const frisch = await k.frischeSeite();
      try {
        const teilstand = { ...stand, position: { ...stand.position, ...feld } };
        await zeigeStand(frisch.seite, teilstand, true, plan, false);
        const t = await nimmTeil(frisch.seite, a);
        const soll = { x: (feld.x + 0.5) * KACHEL_PX, y: (feld.y + 0.5) * KACHEL_PX };
        if (
          Math.abs(t.held.x - soll.x) > HELD_ABWEICHUNG_PX ||
          Math.abs(t.held.y - soll.y) > HELD_ABWEICHUNG_PX
        ) {
          throw new Error(
            `Held bei ${JSON.stringify(t.held)} px statt auf Feld ${feld.x},${feld.y}`,
          );
        }
        teile.push(t);
        return t;
      } finally {
        await frisch.schliesse();
      }
    };
    await setzeZusammen(a, plan, erster, laden, datei);
  } else {
    if (erster.lage.breite !== a.breite * KACHEL_PX || erster.lage.hoehe !== a.hoehe * KACHEL_PX) {
      throw new Error(`Karte nicht ganz im Bild: ${JSON.stringify(erster.lage)}`);
    }
    writeFileSync(datei, erster.bild);
  }
  const befunde = [...teile.flatMap((t) => t.befunde), ...pruefeGesamtbild(await leseRoh(datei))];
  return { befunde, teile: teile.length, dialogOffen };
}

/**
 * Fotografiert, bis die Selbstprüfung nichts findet, höchstens VERSUCHE Mal; ein Fehler im letzten
 * Versuch geht weiter. Ausgabe: der letzte Versuch (mit Befunden, falls sie blieben).
 */
async function mitVersuchen(k: Kartenlauf, erstes: boolean): Promise<Versuch> {
  let versuch: Versuch | null = null;
  for (let i = 0; i < VERSUCHE && (!versuch || versuch.befunde.length); i++) {
    try {
      versuch = await fotografiere(k, erstes && i === 0);
    } catch (fehler) {
      // Ein zweiter Versuch mit neu geladenem Stand; erst dann gilt die Karte als fehlerhaft.
      if (i === VERSUCHE - 1) throw fehler;
      console.log(`Karte ${k.a.name}: neuer Versuch nach ${String(fehler)}`);
      continue;
    }
    if (versuch.befunde.length) console.log(`Karte ${k.a.name}: Befund ${versuch.befunde[0]}`);
  }
  if (!versuch) throw new Error("kein Versuch");
  return versuch;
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

/** Eine Karte: Stand laden, große Ansicht fotografieren und prüfen, dann das Spielerbild. */
async function bearbeite(
  seite: Page,
  daten: Spieldaten,
  a: Kartenauftrag,
  erstes: boolean,
  frischeSeite: Kartenlauf["frischeSeite"],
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
  const flaeche = { breite: a.breite * KACHEL_PX, hoehe: a.hoehe * KACHEL_PX };
  const plan = grosseAnsicht(flaeche, RAND_PX, { breite: HOCH.width, hoehe: HOCH.height });
  const versuch = await mitVersuchen({ seite, frischeSeite, daten, a, stand, plan, ziel }, erstes);
  e.teile = versuch.teile;
  e.dialogOffen = versuch.dialogOffen;
  e.pruefung = versuch.befunde;
  if (versuch.befunde.length) e.fehler = `Selbstprüfung: ${versuch.befunde.join("; ")}`;
  e.bilder.push("gesamt.png");
  e.ausschnitte.push(...(await schneideAus(join(ziel, "gesamt.png"), ziel)));
  e.bilder.push(...e.ausschnitte.map((s) => s.datei));
  // Spielerbild an der Stelle des Helden; nach Teilbildern steht er woanders, also neu laden.
  if (versuch.teile > 1) await zeigeStand(seite, stand, false, HOCH);
  else {
    await seite.setViewportSize(HOCH);
    await seite.waitForTimeout(AUFBAU_MS);
  }
  await seite.screenshot({ path: join(ziel, "spieler.png") });
  e.bilder.push("spieler.png");
  writeFileSync(join(ziel, "index.json"), JSON.stringify(e, null, 2));
  return e;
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
  const datei = join(ORDNER, "index.json");
  // Ein Lauf mit KARTENFOTO_NUR ersetzt nur seine Karten; die übrigen bleiben im Index stehen.
  const alt = existsSync(datei)
    ? ((JSON.parse(readFileSync(datei, "utf8")) as { karten?: Indexeintrag[] }).karten ?? [])
    : [];
  const neu = new Map(eintraege.map((e) => [e.name, e]));
  const karten = [
    ...alt.map((e) => neu.get(e.name) ?? e),
    ...eintraege.filter((e) => !alt.some((a) => a.name === e.name)),
  ];
  writeFileSync(datei, JSON.stringify({ stunde: STUNDE, format: HOCH, karten }, null, 2));
}

/** Bricht nach `ms` mit einem Fehler ab (hängende Karte). */
function mitFrist<T>(versprechen: Promise<T>, ms: number): Promise<T> {
  let uhr: NodeJS.Timeout | undefined;
  const frist = new Promise<never>((_, nein) => {
    uhr = setTimeout(() => nein(new Error(`keine Antwort nach ${ms / 1000} s`)), ms);
  });
  return Promise.race([versprechen, frist]).finally(() => clearTimeout(uhr));
}

/** Fertiger, fehlerfreier Eintrag einer Karte (für KARTENFOTO_WEITER), sonst null. */
function fertigerEintrag(a: Kartenauftrag): Indexeintrag | null {
  const datei = join(ORDNER, a.name, "index.json");
  if (!WEITER || !existsSync(datei)) return null;
  const eintrag = JSON.parse(readFileSync(datei, "utf8")) as Indexeintrag;
  return eintrag.fehler ? null : eintrag;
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
  let { kontext, seite } = await neuerKontext(browser, ADRESSE);
  const frischeSeite = async () => {
    const neu = await neuerKontext(browser, ADRESSE);
    return { seite: neu.seite, schliesse: () => neu.kontext.close() };
  };
  let erstes = true;
  const eintraege: Indexeintrag[] = [];
  try {
    for (const a of auftraege) {
      const fertig = fertigerEintrag(a);
      if (fertig) {
        eintraege.push(fertig);
        continue;
      }
      try {
        const e = await mitFrist(bearbeite(seite, daten, a, erstes, frischeSeite), KARTE_MS);
        eintraege.push(e);
        erstes = false;
        console.log(`Karte ${a.name}: ${e.fehler ? `FEHLER ${e.fehler}` : "fertig"}`);
      } catch (fehler) {
        const text = fehler instanceof Error ? fehler.message : String(fehler);
        const teil = (fehler as { eintrag?: Indexeintrag }).eintrag;
        eintraege.push({ ...(teil ?? leererEintrag(a)), fehler: text });
        console.log(`Karte ${a.name}: FEHLER ${text}`);
        // Ein Bild der ganzen Seite zur Fehlersuche, ohne ausgeblendete Bedienung.
        await mitFrist(fehlerbild(seite, a), FEHLERBILD_MS).catch(() => undefined);
        // Neu anfangen: Die Seite kann in einem halben Zustand hängen.
        await kontext.close().catch(() => undefined);
        ({ kontext, seite } = await neuerKontext(browser, ADRESSE));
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

test("Kartenfotos prüfen: vorhandene Gesamtbilder ohne Browser", async () => {
  test.skip(!process.env.KARTENFOTO_PRUEFEN, "nur mit KARTENFOTO_PRUEFEN");
  test.setTimeout(GESAMT_MS);
  const ergebnis: Record<string, string[]> = {};
  for (const name of readdirSync(ORDNER).sort()) {
    const datei = join(ORDNER, name, "gesamt.png");
    if (!existsSync(datei)) continue;
    const befunde = pruefeGesamtbild(await leseRoh(datei));
    if (befunde.length) console.log(`${name}: ${befunde.join("; ")}`);
    ergebnis[name] = befunde;
  }
  writeFileSync(join(ORDNER, "pruefung.json"), JSON.stringify(ergebnis, null, 2));
  const fehlerhaft = Object.values(ergebnis).filter((b) => b.length).length;
  console.log(`${fehlerhaft} von ${Object.keys(ergebnis).length} Gesamtbildern mit Befund`);
});
