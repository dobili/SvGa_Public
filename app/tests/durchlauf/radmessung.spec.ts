/**
 * Radmessung (Spieltest 0.3.181, 9.12.2026): prüft im gebauten Spiel das Fahrrad. Draußen erscheint
 * der Radknopf oben in der Leiste; nach dem Aufsteigen fahren Held und Begleiter mit Radbildern
 * und schneller als beim Rennen; nach dem Loslassen des Joysticks bleibt der Held stehen (Befund
 * des Autors: „etwa einmal am Tag lief der Held allein weiter“); nach dem Absteigen rennt er
 * wieder zu Fuß. Mit RAD_INNEN=1 prüft die Probe auf einer Innenkarte nur, dass der Knopf fehlt.
 *
 * Aufruf (nach npm run build):
 *   PROBE_STAND=stand.json PROBE_KARTE=wegRivertonIronwood.kanalweg \
 *   PROBE_VARIABLEN='{"hatFahrrad":true}' RENN_MESSUNG=1 RAD_ORDNER=ORDNER CHROMIUM_PFAD=… \
 *   npx playwright test --config playwright.durchlauf.config.ts radmessung
 * Ergebnis: ORDNER/radprobe.json (Name bleibt) und Fotos je Schritt (nur lokal); der Test scheitert mit der Liste
 * der Befunde.
 * Abhängigkeiten: probe.ts, oberwelt/rennmessung.ts (Spur), oberwelt/Radknopf.tsx (data-faehrt).
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import type { Lauf } from "./eingabe";
import { KARTE, PROBE_MS, STAND, starteProbe } from "./probe";
import type { Rennspurbild } from "../../src/abenteuer/oberwelt/rennmessung";

/** So lange hält die Probe den Joystick je Schritt (ms). */
const HALTE_MS = 1800;
/** Die ersten Bilder zählen nicht (Aufsteigen, Anfahren, Begleiter holen auf). */
const ANLAUF_MS = 700;
/** So lange wartet die Probe nach dem Loslassen, bevor sie den Stillstand misst (ms). */
const AUSLAUF_MS = 600;
/** Messfenster für den Stillstand (ms) und erlaubte Bewegung darin (px). */
const STILL_MS = 1000;
const STILL_PX = 1;
/** Fenster für das Tempo (ms). */
const TEMPO_FENSTER_MS = 250;
/** Rad muss mindestens so viel schneller sein als Rennen (radfahrt.ts: 2,8 gegen 1,8). */
const RAD_MINDESTENS = 1.2;

/** Animation und Tempo einer Figur in einem Schritt. */
interface Figurmessung {
  readonly anim: Record<string, number>;
  readonly tempo: number;
}

/** Spur ab einem Zeitpunkt (rennmessung.ts). */
async function spurSeit(seite: Page, seit: number): Promise<Rennspurbild[]> {
  return seite.evaluate((t) => {
    const spur = (globalThis as { __rennSpur?: Rennspurbild[] }).__rennSpur ?? [];
    return spur.filter((b) => b.t >= t);
  }, seit);
}

/** Spielzeit des letzten Bilds der Spur. */
async function jetzt(seite: Page): Promise<number> {
  return seite.evaluate(() => {
    const spur = (globalThis as { __rennSpur?: Rennspurbild[] }).__rennSpur ?? [];
    return spur.at(-1)?.t ?? 0;
  });
}

/** Höchstes Tempo (px/s) über Fenster von TEMPO_FENSTER_MS. */
function tempo(punkte: readonly { t: number; x: number; y: number }[]): number {
  let best = 0;
  for (let i = 0, j = 0; i < punkte.length; i++) {
    while (j < punkte.length - 1 && (punkte[j]?.t ?? 0) - (punkte[i]?.t ?? 0) < TEMPO_FENSTER_MS)
      j++;
    const a = punkte[i];
    const b = punkte[j];
    if (!a || !b || b.t <= a.t) continue;
    best = Math.max(best, Math.hypot(b.x - a.x, b.y - a.y) / ((b.t - a.t) / 1000));
  }
  return Math.round(best);
}

/** Fasst eine Spur je Figur zusammen (Anteile der Animationen, Tempo). */
function fasse(spur: Rennspurbild[]): Record<string, Figurmessung> {
  const beginn = (spur[0]?.t ?? 0) + ANLAUF_MS;
  const teil = spur.filter((b) => b.t >= beginn);
  const ergebnis: Record<string, Figurmessung> = {};
  for (const name of new Set(teil.flatMap((b) => b.figuren.map((f) => f.name)))) {
    const punkte = teil.flatMap((b) =>
      b.figuren.filter((f) => f.name === name).map((f) => ({ ...f, t: b.t })),
    );
    const anim: Record<string, number> = {};
    for (const p of punkte) {
      const art = !p.anim
        ? "steht"
        : p.anim.includes(":rad")
          ? "rad"
          : p.anim.includes(":renn:")
            ? "renn"
            : "geh";
      anim[art] = (anim[art] ?? 0) + 1 / punkte.length;
    }
    ergebnis[name] = { anim, tempo: tempo(punkte) };
  }
  return ergebnis;
}

/** Mitte und Radius des Joysticks. */
async function joystick(seite: Page): Promise<{ x: number; y: number; r: number }> {
  const box = await seite.locator(".abenteuer-joystick-ring").first().boundingBox();
  if (!box) throw new Error("Joystick fehlt");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, r: box.width / 2 };
}

/** Hält den Joystick voll in Richtung (dx, dy) und lässt los; Ausgabe: Messung je Figur. */
async function fahre(lauf: Lauf, dx: number, dy: number): Promise<Record<string, Figurmessung>> {
  const j = await joystick(lauf.seite);
  const seit = await jetzt(lauf.seite);
  const p = (a: number) => ({
    x: Math.round(j.x + dx * j.r * a),
    y: Math.round(j.y + dy * j.r * a),
  });
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", q?: { x: number; y: number }) =>
    lauf.cdp.send("Input.dispatchTouchEvent", { type, touchPoints: q ? [q] : [] });
  await touch("touchStart", p(0));
  for (const a of [0.3, 0.7, 1]) await touch("touchMove", p(a));
  await lauf.seite.waitForTimeout(HALTE_MS);
  await touch("touchEnd");
  return fasse(await spurSeit(lauf.seite, seit));
}

/** Bewegt sich der Held nach dem Loslassen noch? Ausgabe: Strecke in px über STILL_MS. */
async function auslauf(lauf: Lauf): Promise<number> {
  await lauf.seite.waitForTimeout(AUSLAUF_MS);
  const seit = await jetzt(lauf.seite);
  await lauf.seite.waitForTimeout(STILL_MS);
  const held = (await spurSeit(lauf.seite, seit)).flatMap((b) =>
    b.figuren.filter((f) => f.name === "held"),
  );
  const a = held[0];
  const b = held.at(-1);
  return a && b ? Math.round(Math.hypot(b.x - a.x, b.y - a.y)) : 0;
}

/** Schaltet das Rad, bis `data-faehrt` dem Wunsch entspricht. Ausgabe: ob es geklappt hat. */
async function schalte(seite: Page, fahren: boolean): Promise<boolean> {
  const knopf = seite.getByTestId("abenteuer-radknopf");
  if ((await knopf.count()) === 0) return false;
  if ((await knopf.getAttribute("data-faehrt")) !== (fahren ? "ja" : "nein")) await knopf.click();
  await seite.waitForTimeout(800);
  return (await knopf.getAttribute("data-faehrt")) === (fahren ? "ja" : "nein");
}

/** Befunde eines Laufs draußen. */
function pruefe(m: Record<string, Record<string, Figurmessung>>, still: number[]): string[] {
  const befunde: string[] = [];
  const rad = m["rad"] ?? {};
  const fuss = m["fuss"] ?? {};
  for (const [name, f] of Object.entries(rad)) {
    if ((f.anim["rad"] ?? 0) < 0.7)
      befunde.push(`${name} fährt ohne Radbilder: ${JSON.stringify(f.anim)}`);
  }
  const radTempo = rad["held"]?.tempo ?? 0;
  const fussTempo = fuss["held"]?.tempo ?? 0;
  if (radTempo < fussTempo * RAD_MINDESTENS)
    befunde.push(`Rad (${radTempo} px/s) nicht schneller als Rennen (${fussTempo} px/s)`);
  if ((fuss["held"]?.anim["rad"] ?? 0) > 0.3) befunde.push("nach dem Absteigen noch Radbilder");
  still.forEach((s, i) => {
    if (s > STILL_PX)
      befunde.push(`Held läuft nach dem Loslassen weiter (Schritt ${i + 1}: ${s} px)`);
  });
  return befunde;
}

test("Radmessung: Knopf, Fahren mit Begleitern, Stillstand, drinnen zu Fuß", async () => {
  test.skip(!STAND || !KARTE, "nur mit PROBE_STAND und PROBE_KARTE");
  test.setTimeout(PROBE_MS);
  const { lauf, ordner, browser } = await starteProbe("radprobe");
  const ziel = process.env.RAD_ORDNER ?? ordner;
  await lauf.seite.waitForTimeout(1500);
  const foto = (name: string) =>
    lauf.seite.screenshot({ path: join(ziel, `radprobe-${name}.png`) }).catch(() => undefined);
  const knopfDa = (await lauf.seite.getByTestId("abenteuer-radknopf").count()) > 0;
  await foto("start");
  if (process.env.RAD_INNEN) {
    await browser.close();
    expect(knopfDa ? [`Radknopf drinnen sichtbar (${KARTE})`] : []).toEqual([]);
    return;
  }
  if (!knopfDa) {
    await browser.close();
    expect([`Radknopf fehlt draußen (${KARTE})`]).toEqual([]);
    return;
  }
  const messung: Record<string, Record<string, Figurmessung>> = {};
  const still: number[] = [];
  const aufgestiegen = await schalte(lauf.seite, true);
  messung["rad"] = await fahre(lauf, 1, 0);
  await foto("rad");
  still.push(await auslauf(lauf));
  messung["rad-zurueck"] = await fahre(lauf, -1, 0);
  still.push(await auslauf(lauf));
  const abgestiegen = await schalte(lauf.seite, false);
  messung["fuss"] = await fahre(lauf, 1, 0);
  await foto("fuss");
  still.push(await auslauf(lauf));
  writeFileSync(join(ziel, "radprobe.json"), JSON.stringify({ messung, still }, null, 2));
  console.log(JSON.stringify({ messung, still }));
  await browser.close();
  const befunde = pruefe(messung, still);
  if (!aufgestiegen) befunde.unshift("Aufsteigen schaltet data-faehrt nicht auf „ja“");
  if (!abgestiegen) befunde.unshift("Absteigen schaltet data-faehrt nicht auf „nein“");
  expect(befunde).toEqual([]);
});
