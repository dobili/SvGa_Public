/**
 * Rennprobe (Befund des Autors 9.12.2026: „Auf dem Weg nach Ironwood mit Juno nutzt die Heldin die
 * Gehanimationen beim Rennen“, danach „Auch die Heldin nutzt nur ihre Rennanimation derzeit“):
 * stellt im gebauten Spiel Gehen und Rennen nach und misst je Fall, welche Animation Held und
 * Begleiter zeigen (Schlüssel, erster Rahmen im Bogen) und wie schnell sie sind.
 *
 * Fälle: Joystick klein (gehen) und groß (rennen), Pfeiltaste mit und ohne Umschalttaste, Tippen
 * auf die Karte (Tippschritt), danach ein Kartenwechsel hin und zurück und noch einmal groß/klein.
 * Mit RENN_DIALOG=1 statt der Fälle: gegen eine Figur rennen, mit zweitem Finger den Aktionsknopf
 * tippen, Dialog durchtippen, danach Joystick klein und groß (rennenInDenDialog).
 * Aufruf (nach npm run build):
 *   PROBE_STAND=stand.json PROBE_KARTE=wegRivertonIronwood.kanalweg PROBE_HELDFIGUR=heldin-0 \
 *   RENN_MESSUNG=1 RENN_ORDNER=ORDNER CHROMIUM_PFAD=… \
 *   npx playwright test --config playwright.durchlauf.config.ts rennprobe
 * Ergebnis: Tabelle im Testbericht, ORDNER/rennprobe-<figur>.json und Fotos je Fall (nur lokal).
 * Der Test scheitert, wenn beim Rennen Gehbilder oder beim Gehen Rennbilder laufen. Mit Fahrrad
 * steigt die Probe vorher ab (Radknopf); das Fahren misst radmessung.spec.ts.
 * Abhängigkeiten: probe.ts, oberwelt/rennmessung.ts.
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import type { Lauf } from "./eingabe";
import { liesLage, liesStand } from "./lage";
import { geheAn } from "./laufen";
import { kartenwissen, type Kartenwissen } from "./welt";
import { KARTE, PROBE_MS, schliesseDialog, STAND, starteProbe } from "./probe";
import type { Rennspurbild } from "../../src/abenteuer/oberwelt/rennmessung";

/** Erster Rahmen der Rennreihe (figurbilder.ts, RENN_BEGINN); Schrägen liegen dahinter. */
const RENN_BEGINN = 120;
/** So lange dauert jeder Fall (ms). */
const FALL_MS = 1800;
/** Die ersten Bilder eines Falls zählen nicht (Anlaufen, Hysterese der Begleiter). */
const ANLAUF_MS = 700;
/** Ausschlag des Joysticks: klein (gehen) und groß (rennen), Anteil des Radius. */
const KLEIN = 0.45;
const GROSS = 1.0;
/** Ab diesem Ausschlag soll gerannt werden (gangart.ts, RENNEN_AB). */
const RENNEN_SCHWELLE = 0.8;

/** Was ein Fall gemessen hat: je Figur Animationen (Schlüssel → Anteil) und Tempo (px/s). */
interface Fallergebnis {
  readonly fall: string;
  readonly soll: "gehen" | "rennen";
  readonly figuren: Record<string, { anim: Record<string, number>; tempo: number }>;
}

/** Ist eine Animation eine Rennanimation (nach Schlüssel)? */
const istRennen = (anim: string) => anim.includes(":renn:");

/** Liest die Spur ab einem Zeitpunkt. */
async function spurSeit(seite: Page, seit: number): Promise<Rennspurbild[]> {
  return seite.evaluate((t) => {
    const spur = (globalThis as { __rennSpur?: Rennspurbild[] }).__rennSpur ?? [];
    return spur.filter((b) => b.t >= t);
  }, seit);
}

/** Spielzeit der Szene (letztes Bild der Spur). */
async function jetzt(seite: Page): Promise<number> {
  return seite.evaluate(() => {
    const spur = (globalThis as { __rennSpur?: Rennspurbild[] }).__rennSpur ?? [];
    return spur.at(-1)?.t ?? 0;
  });
}

/** Fenster für das Tempo (ms): kurz genug, dass Anhalten an einer Wand nicht mitzählt. */
const TEMPO_FENSTER_MS = 250;

/** Höchstes Tempo (px/s) über Fenster von TEMPO_FENSTER_MS. */
function hoechstesTempo(bilder: readonly { x: number; y: number }[], zeiten: readonly number[]) {
  let best = 0;
  for (let i = 0, j = 0; i < bilder.length; i++) {
    while (j < bilder.length - 1 && (zeiten[j] ?? 0) - (zeiten[i] ?? 0) < TEMPO_FENSTER_MS) j++;
    const a = bilder[i];
    const b = bilder[j];
    const dauer = ((zeiten[j] ?? 0) - (zeiten[i] ?? 0)) / 1000;
    if (a && b && dauer > 0) best = Math.max(best, Math.hypot(b.x - a.x, b.y - a.y) / dauer);
  }
  return Math.round(best);
}

/** Fasst die Spur eines Falls zusammen. */
function fasse(fall: string, soll: Fallergebnis["soll"], spur: Rennspurbild[]): Fallergebnis {
  const figuren: Fallergebnis["figuren"] = {};
  const beginn = (spur[0]?.t ?? 0) + ANLAUF_MS;
  const teil = spur.filter((b) => b.t >= beginn);
  for (const name of new Set(teil.flatMap((b) => b.figuren.map((f) => f.name)))) {
    const bilder = teil.flatMap((b) => b.figuren.filter((f) => f.name === name));
    const anim: Record<string, number> = {};
    for (const f of bilder) {
      const art = f.anim ? `${f.anim}@${f.erster}` : "steht";
      anim[art] = (anim[art] ?? 0) + 1 / bilder.length;
    }
    figuren[name] = {
      anim,
      tempo: hoechstesTempo(
        bilder,
        teil.map((b) => b.t),
      ),
    };
  }
  return { fall, soll, figuren };
}

/** Mitte und Radius des Joysticks. */
async function joystick(seite: Page): Promise<{ x: number; y: number; r: number }> {
  const box = await seite.locator(".abenteuer-joystick-ring").first().boundingBox();
  if (!box) throw new Error("Joystick fehlt");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, r: box.width / 2 };
}

/** Hält den Joystick mit Ausschlag `anteil` in Richtung (dx, dy) für FALL_MS. */
async function halteJoystick(lauf: Lauf, dx: number, dy: number, anteil: number): Promise<void> {
  const j = await joystick(lauf.seite);
  const punkt = (a: number) => ({
    x: Math.round(j.x + dx * j.r * a),
    y: Math.round(j.y + dy * j.r * a),
  });
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", p?: { x: number; y: number }) =>
    lauf.cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [p] : [] });
  await touch("touchStart", punkt(0));
  for (const a of [0.2, anteil / 2, anteil]) await touch("touchMove", punkt(a));
  await lauf.seite.waitForTimeout(FALL_MS);
  await touch("touchEnd");
  await lauf.seite.waitForTimeout(400);
}

/** Hält eine Pfeiltaste, mit oder ohne Umschalttaste. */
async function halteTaste(seite: Page, taste: string, umschalt: boolean): Promise<void> {
  if (umschalt) await seite.keyboard.down("Shift");
  await seite.keyboard.down(taste);
  await seite.waitForTimeout(FALL_MS);
  await seite.keyboard.up(taste);
  if (umschalt) await seite.keyboard.up("Shift");
  await seite.waitForTimeout(400);
}

/** Tippt auf die Karte, vier Felder neben den Helden (Tippschritt). */
async function tippeKarte(lauf: Lauf, dx: number): Promise<void> {
  const box = await lauf.seite.locator(".abenteuer-welt canvas").first().boundingBox();
  if (!box) return;
  await lauf.seite.mouse.click(box.x + box.width / 2 + dx, box.y + box.height / 2);
  await lauf.seite.waitForTimeout(FALL_MS);
}

/** Ein Fall: Eingabe ausführen, Spur lesen, Foto, zusammenfassen. */
async function fall(
  lauf: Lauf,
  ordner: string,
  name: string,
  soll: Fallergebnis["soll"],
  tu: () => Promise<void>,
): Promise<Fallergebnis> {
  const seit = await jetzt(lauf.seite);
  const foto = lauf.seite
    .waitForTimeout(ANLAUF_MS + 300)
    .then(() =>
      lauf.seite.screenshot({ path: join(ordner, `${name}.png`) }).catch(() => undefined),
    );
  await tu();
  await foto;
  return fasse(name, soll, await spurSeit(lauf.seite, seit));
}

/** Alle Fälle hin und her, damit der Held auf der Karte bleibt. */
async function alleFaelle(lauf: Lauf, ordner: string, vorsilbe: string): Promise<Fallergebnis[]> {
  const f = (n: string, s: Fallergebnis["soll"], tu: () => Promise<void>) =>
    fall(lauf, ordner, `${vorsilbe}${n}`, s, tu);
  return [
    await f("joystick-klein", "gehen", () => halteJoystick(lauf, 1, 0, KLEIN)),
    await f("joystick-gross", "rennen", () => halteJoystick(lauf, -1, 0, GROSS)),
    await f("joystick-klein-2", "gehen", () => halteJoystick(lauf, 1, 0, KLEIN)),
    await f("taste", "gehen", () => halteTaste(lauf.seite, "ArrowLeft", false)),
    await f("umschalt", "rennen", () => halteTaste(lauf.seite, "ArrowRight", true)),
    await f("tippen", "gehen", () => tippeKarte(lauf, -60)),
  ];
}

/** So lange wartet die Probe höchstens auf den Dialog (ms). */
const BIS_DIALOG_MS = 6000;

/**
 * Rennen in einen Dialog hinein (RENN_DIALOG=1): zur ersten Figur mit Dialog auf der Karte gehen,
 * mit großem Ausschlag gegen sie rennen und mit einem zweiten Finger den Aktionsknopf tippen. Der
 * Dialog öffnet sich, während der Daumen noch drückt; der Joystick verschwindet ohne Loslassen.
 * Danach Dialog durchtippen. Warum: So rannte die Heldin nach einem Gespräch mit Rennbildern weiter
 * (Befund des Autors 9.12.2026, Weg nach Ironwood). Ausgabe: Name der Figur und erste Zeile.
 */
async function rennenInDenDialog(lauf: Lauf, wissen: Kartenwissen): Promise<string> {
  const ding = wissen.dinge.find((d) => d.figur);
  if (!ding) return "keine Figur";
  if ((await geheAn(lauf, wissen, ding.felder, ding.name)) !== "aktion")
    return `${ding.name}: kein Weg`;
  const [hx = 0, hy = 0] = (await liesLage(lauf.seite)).kachel.split(",").map(Number);
  const ziel = ding.felder[0] ?? { x: hx, y: hy };
  const dx = Math.sign(ziel.x - hx);
  const dy = dx === 0 ? Math.sign(ziel.y - hy) : 0;
  const j = await joystick(lauf.seite);
  const daumen = { x: Math.round(j.x + dx * j.r * GROSS), y: Math.round(j.y + dy * j.r * GROSS) };
  const send = (
    type: "touchStart" | "touchMove" | "touchEnd",
    punkte: { x: number; y: number }[],
  ) => lauf.cdp.send("Input.dispatchTouchEvent", { type, touchPoints: punkte });
  await send("touchStart", [{ x: Math.round(j.x), y: Math.round(j.y) }]);
  await send("touchMove", [daumen]);
  await lauf.seite.waitForTimeout(800);
  // Zweiter Finger: ein Klick mit eigenem Zeiger, der Daumen bleibt auf dem Joystick.
  await lauf.seite
    .getByTestId("abenteuer-aktion")
    .click({ timeout: BIS_DIALOG_MS })
    .catch(() => undefined);
  const ring = lauf.seite.locator(".abenteuer-joystick-ring");
  await ring.waitFor({ state: "detached", timeout: BIS_DIALOG_MS }).catch(() => undefined);
  const imDialog = (await ring.count()) === 0;
  await send("touchEnd", []);
  const text = imDialog ? await schliesseDialog(lauf) : "";
  await ring.waitFor({ state: "visible", timeout: BIS_DIALOG_MS });
  await lauf.seite.waitForTimeout(800);
  return imDialog ? `${ding.name}: ${text.slice(0, 60)}` : `${ding.name}: kein Dialog`;
}

/**
 * Steigt vom Rad ab, falls der Held fährt (Radknopf, data-faehrt). Warum: Mit Fahrrad im Besitz
 * fährt der Held draußen von selbst (0.3.181); die Probe misst Gehen und Rennen zu Fuß
 * (Spieltest 9.12.2026: sonst zählten Radbilder als „falsche Bilder“).
 */
async function steigeAb(seite: Page): Promise<void> {
  const knopf = seite.getByTestId("abenteuer-radknopf");
  if ((await knopf.count()) === 0 || (await knopf.getAttribute("data-faehrt")) !== "ja") return;
  await knopf.click();
  await seite.waitForTimeout(800);
}

/** Ist ein Fall falsch? Beim Rennen Gehbilder, beim Gehen Rennbilder (Anteil über 30 %). */
function befunde(e: Fallergebnis): string[] {
  return Object.entries(e.figuren).flatMap(([name, f]) => {
    const anteil = (pruef: (a: string) => boolean) =>
      Object.entries(f.anim)
        .filter(([a]) => a !== "steht" && pruef(a))
        .reduce((n, [, x]) => n + x, 0);
    const falsch =
      e.soll === "rennen"
        ? anteil((a) => !istRennen(a) || Number(a.split("@")[1]) < RENN_BEGINN)
        : anteil((a) => istRennen(a));
    return falsch > 0.3 ? [`${e.fall}: ${name} ${Math.round(falsch * 100)} % falsche Bilder`] : [];
  });
}

test("Rennprobe: Geh- und Rennbilder von Held und Begleitern", async () => {
  test.skip(!STAND || !KARTE, "nur mit PROBE_STAND und PROBE_KARTE");
  test.setTimeout(PROBE_MS);
  const { lauf, ordner, browser, daten } = await starteProbe("rennprobe");
  const ziel = process.env.RENN_ORDNER ?? ordner;
  const figur = process.env.PROBE_HELDFIGUR ?? "held";
  await lauf.seite.waitForTimeout(1500);
  await steigeAb(lauf.seite);
  const dialog = process.env.RENN_DIALOG;
  const ergebnisse: Fallergebnis[] = [];
  if (dialog) {
    const wissen = kartenwissen(daten, KARTE, await liesStand(lauf.seite));
    console.log(await rennenInDenDialog(lauf, wissen));
    // Senkrecht am Kanal entlang: seitlich stehen Poller, Begleiterin und die Figur.
    const nach = (n: string, a: number, y: number) =>
      fall(lauf, ziel, `${figur}-${n}`, a >= RENNEN_SCHWELLE ? "rennen" : "gehen", () =>
        halteJoystick(lauf, 0, y, a),
      );
    ergebnisse.push(
      await nach("nach-dialog-klein", KLEIN, -1),
      await nach("nach-dialog-gross", GROSS, 1),
      await nach("nach-dialog-klein-2", KLEIN, -1),
    );
  } else ergebnisse.push(...(await alleFaelle(lauf, ziel, `${figur}-`)));
  for (const e of ergebnisse) console.log(JSON.stringify(e));
  writeFileSync(join(ziel, `rennprobe-${figur}.json`), JSON.stringify(ergebnisse, null, 2));
  await browser.close();
  expect(ergebnisse.flatMap(befunde)).toEqual([]);
});
