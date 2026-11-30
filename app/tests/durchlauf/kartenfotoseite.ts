/**
 * Seitenhilfen der Kartenfotos (kartenfoto.spec.ts): Browserkontext, Stand laden und zeigen, Welt
 * öffnen, Hinweise schließen, Lage der Karte auf dem Bildschirm und Prüfungen der Leinwand.
 *
 * Warum eigene Datei: Die Probe wuchs mit den Teilbildern langer Karten und der Selbstprüfung
 * (30.11.2026); die Seitenhilfen sind unabhängig davon.
 * Abhängigkeiten: e2e/abenteuer-affe.ts, e2e/abenteuer-paket.ts, lage.ts,
 * oberwelt/kamerafuehrung.ts (Messhilfe __kameraprotokoll).
 */
import type { Browser, BrowserContext, Page } from "@playwright/test";
import type { Abenteuerstand } from "../../src/abenteuer/schnittstelle/spielstand";
import { schreibeStandImBrowser, starteMitStand } from "../e2e/abenteuer-affe";
import { ladeAbenteuerpaket } from "../e2e/abenteuer-paket";
import { liesStand } from "./lage";

/** Hochformat des Spielers (CSS-Pixel bei deviceScaleFactor 1). */
export const HOCH = { width: 390, height: 844 } as const;
/** So lange bauen sich Karte, Figuren und Licht auf, bevor ein Foto entsteht (ms). */
export const AUFBAU_MS = 2500;
const KURZ_MS = 400;
const HINWEISE_HOECHSTENS = 6;
const WELT_MS = 40_000;
/** So oft wird der Stand geschrieben, bis er im Speicher bleibt. */
const SCHREIBVERSUCHE = 3;
/** So oft wird der Stand gelesen, bevor er als fehlend gilt. */
const LESEVERSUCHE = 4;
/** So lange schreibt die verlassene App womöglich noch in den Speicher (ms). */
const NACHLAUF_MS = 1500;

/**
 * Hebt die schmale Spalte von 720 Pixeln auf (ui/stil/breit.css: unter 5 : 4 und ab 760 Pixeln
 * Breite). Warum: Hohe Karten brauchen eine hohe Ansicht; früher erzwang die Probe dafür 1,3 : 1
 * quer, und die Breite lief über die Grenze von WebGL (kartenfototeile.ts). Im Hochformat des
 * Spielers (390 Pixel) greift die Regel nicht.
 */
export const SPALTE_AUS = `@media (min-width: 760px) {
  .rahmen, .leiste { max-width: none !important; }
}`;

/** Blendet alles außer der Leinwand der Welt aus (nur für Gesamtbild und Teile). */
export const NUR_LEINWAND = `body * { visibility: hidden !important; }
  .abenteuer-welt canvas { visibility: visible !important; }`;

/** Schließt Hinweise und Gesprächszeilen, die beim Laden aufgehen; true, wenn noch eins offen ist. */
export async function schliesseHinweise(seite: Page): Promise<boolean> {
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

/** Öffnet die Welt (neu); lädt das Paket nur, wenn die App danach fragt. */
export async function oeffneWelt(seite: Page): Promise<void> {
  await seite.goto("/app/#abenteuer");
  const laden = seite.getByTestId("abenteuer-start").getByTestId("abenteuer-laden");
  const welt = seite.locator(".abenteuer-welt canvas");
  await laden.or(welt).first().waitFor({ state: "visible", timeout: WELT_MS });
  if (await laden.isVisible()) await ladeAbenteuerpaket(seite, laden);
  await welt.waitFor({ state: "visible", timeout: WELT_MS });
}

/**
 * Lädt den Stand in die App. Beim ersten Mal über starteMitStand (App starten, Paket laden),
 * danach schneller: Stand auf einer leeren Seite derselben Herkunft schreiben (die laufende App
 * kann ihn dann nicht mehr überschreiben) und die Welt neu öffnen.
 * Warum lesen und nochmals schreiben: Die verlassene App sicherte ihren Stand beim Wegnavigieren
 * gelegentlich erst nach dem neuen Stand (Befund 30.11.2026: cedarCreek.archiv zeigte die zuvor
 * fotografierte Bibliothek, ein Teil des Zedernpfads und des Kanalwegs den Helden am alten Platz).
 * Darum erst warten (NACHLAUF_MS), dann schreiben, lesen und notfalls nochmals schreiben.
 */
export async function ladeStand(
  seite: Page,
  stand: Abenteuerstand,
  erstes: boolean,
): Promise<void> {
  if (erstes) {
    await starteMitStand(seite, stand);
    return;
  }
  await seite.goto("/robots.txt");
  // Späte Schreibzugriffe der verlassenen App abwarten, sonst überschreiben sie den neuen Stand.
  await seite.waitForTimeout(NACHLAUF_MS);
  const soll = JSON.stringify(stand.position);
  for (let i = 0; i < SCHREIBVERSUCHE; i++) {
    if (!(await seite.evaluate(schreibeStandImBrowser, stand))) {
      throw new Error("Stand nicht schreibbar");
    }
    await seite.waitForTimeout(KURZ_MS);
    const gelesen = await liesStand(seite).catch(() => null);
    if (JSON.stringify(gelesen?.position) === soll) break;
    if (i === SCHREIBVERSUCHE - 1) throw new Error("Stand im Speicher wird überschrieben");
  }
  await oeffneWelt(seite);
}

/** Lage der Karte auf dem Bildschirm und Held, aus der Kamera und der Leinwand. */
export interface Kameralage {
  /** Linke obere Ecke der Karte in CSS-Pixeln. */
  readonly ecke: { readonly x: number; readonly y: number };
  /** Held in CSS-Pixeln der Seite. */
  readonly held: { readonly x: number; readonly y: number };
}

/** Lage der Karte (linke obere Ecke) und des Helden auf dem Bildschirm, aus der Kamera. */
export async function kameralage(seite: Page): Promise<Kameralage> {
  await seite.evaluate(() => {
    (window as unknown as { __kameraprotokoll: unknown[] }).__kameraprotokoll = [];
  });
  await seite.waitForTimeout(KURZ_MS);
  const kamera = await seite.evaluate(() => {
    type Eintrag = { x: number; y: number; zoom: number; heldX: number; heldY: number };
    return (window as unknown as { __kameraprotokoll: Eintrag[] }).__kameraprotokoll.at(-1) ?? null;
  });
  const leinwand = await seite.locator(".abenteuer-welt canvas").boundingBox();
  if (!kamera || !leinwand) throw new Error("Kamera oder Leinwand nicht gefunden");
  // Sichtfenster wie Phaser (worldView): Ursprung der Kamera in der Mitte.
  const links = kamera.x + (leinwand.width - leinwand.width / kamera.zoom) / 2;
  const oben = kamera.y + (leinwand.height - leinwand.height / kamera.zoom) / 2;
  return {
    ecke: {
      x: Math.round(leinwand.x - links * kamera.zoom),
      y: Math.round(leinwand.y - oben * kamera.zoom),
    },
    held: {
      x: Math.round(leinwand.x + kamera.heldX * leinwand.width),
      y: Math.round(leinwand.y + kamera.heldY * leinwand.height),
    },
  };
}

/**
 * Prüft, dass WebGL die Leinwand in voller Größe zeichnet (Zeichenfläche = Leinwand). Warum:
 * Über MAX_VIEWPORT_DIMS staucht der Browser die Zeichenfläche, die Karte läge verschoben.
 * Wirft mit Angabe beider Größen; bei einer Canvas-2D-Leinwand gibt es nichts zu prüfen.
 */
export async function pruefeLeinwand(seite: Page): Promise<void> {
  const masse = await seite.evaluate(() => {
    const c = document.querySelector<HTMLCanvasElement>(".abenteuer-welt canvas");
    if (!c) return null;
    // Liefert den vorhandenen Kontext derselben Art; einen neuen legt getContext hier nicht an,
    // weil die Leinwand schon einen hat.
    const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGLRenderingContext | null;
    return {
      leinwand: [c.width, c.height],
      zeichenflaeche: gl ? [gl.drawingBufferWidth, gl.drawingBufferHeight] : [c.width, c.height],
      verloren: gl?.isContextLost() ?? false,
    };
  });
  if (!masse) throw new Error("Leinwand fehlt");
  if (masse.verloren) throw new Error("WebGL-Kontext verloren");
  const [b, h] = masse.leinwand;
  const [zb, zh] = masse.zeichenflaeche;
  if (b !== zb || h !== zh) {
    throw new Error(`Zeichenfläche ${zb} × ${zh} statt ${b} × ${h} (WebGL begrenzt)`);
  }
}

/** Nummer der gezeigten Szene (data-szene der Leinwand); wechselt bei jedem Kartenwechsel. */
export async function szenennummer(seite: Page): Promise<string | null> {
  return seite
    .locator(".abenteuer-welt canvas")
    .getAttribute("data-szene")
    .catch(() => null);
}

/**
 * Karte des Helden laut Spielstand im Speicher der App. Warum mehrere Versuche: Kurz nach dem
 * Öffnen fand das Lesen gelegentlich keinen Stand („Kein Spielstand im Speicher“, 30.11.2026),
 * einen Augenblick später wieder. Wirft erst, wenn er nach LESEVERSUCHE fehlt.
 */
export async function karteImSpeicher(seite: Page): Promise<string> {
  for (let i = 1; ; i++) {
    try {
      return (await liesStand(seite)).position.karte;
    } catch (fehler) {
      if (i >= LESEVERSUCHE) throw fehler;
      await seite.waitForTimeout(KURZ_MS);
    }
  }
}

/** Ein frischer Browserkontext im Hochformat des Spielers mit angehaltener Belebung. */
export async function neuerKontext(
  browser: Browser,
  adresse: string,
): Promise<{ kontext: BrowserContext; seite: Page }> {
  const kontext = await browser.newContext({
    viewport: HOCH,
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    baseURL: adresse,
  });
  const seite = await kontext.newPage();
  await seite.addInitScript((halt) => {
    (globalThis as { __belebungStill?: boolean }).__belebungStill = halt;
  }, !process.env.KARTENFOTO_BEWEGT);
  await seite.addInitScript((css) => {
    const setze = () => {
      const stil = document.createElement("style");
      stil.textContent = css;
      document.head.appendChild(stil);
    };
    if (document.head) setze();
    else document.addEventListener("DOMContentLoaded", setze);
  }, SPALTE_AUS);
  return { kontext, seite };
}

/**
 * Lädt einen Stand im Hochformat (mit einer riesigen Leinwand kam das Laden im Hintergrund nicht
 * über „ruht“ hinaus), öffnet die Welt dann in `ansicht` neu (beim bloßen Vergrößern blieb die
 * Leinwand klein) und wartet den Aufbau ab. Ausgabe: ein Gespräch blieb offen.
 * `schliessen` false: Gespräche bleiben stehen (Teile langer Karten). Warum: Am Kanalweg (Akt 3)
 * sprach den Helden an seinem neuen Platz jemand an; das weitergeklickte Gespräch stellte ihn an
 * den Anfang der Karte zurück. Das Gespräch selbst blendet NUR_LEINWAND aus.
 */
export async function zeigeStand(
  seite: Page,
  stand: Abenteuerstand,
  erstes: boolean,
  ansicht: { width: number; height: number },
  schliessen = true,
): Promise<boolean> {
  const hinweise = async () => (schliessen ? schliesseHinweise(seite) : false);
  await seite.setViewportSize(HOCH);
  await ladeStand(seite, stand, erstes);
  let offen = await hinweise();
  if (ansicht.width !== HOCH.width || ansicht.height !== HOCH.height) {
    await seite.setViewportSize(ansicht);
    await oeffneWelt(seite);
    offen = (await hinweise()) || offen;
  }
  await seite.waitForTimeout(AUFBAU_MS);
  return offen;
}
