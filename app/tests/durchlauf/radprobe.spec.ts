/**
 * Radprobe (Auftrag 9.12.2026): im gebauten Spiel mit Fahrrad fahren, langsam und schnell, mit
 * Juno als Begleiterin; absteigen, neu laden (abgestiegen bleibt im Spielstand, radfahrt.ts) und
 * wieder aufsteigen. Fotos je Schritt und die Animationen aus der Rennmessung (rennmessung.ts).
 * Aufruf (nach npm run build, Stand aus aktstand.cjs --akt 3):
 *   PROBE_STAND=akt3.json PROBE_KARTE=ironwood.aussen PROBE_HELDFIGUR=heldin-0 RENN_MESSUNG=1 \
 *   RAD_ORDNER=ORDNER CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts radprobe
 * Mit RAD_FOLGE=1 fotografiert die Probe dazu das Aufsteigen nach dem Neuladen Bild für Bild
 * (folge-00.png …; vorher steht „nach-neuladen.png“, danach „wieder-auf-dem-rad.png“).
 * Der Test scheitert, wenn der Radknopf fehlt oder „abgestiegen“ das Neuladen nicht übersteht.
 * Abhängigkeiten: probe.ts, oberwelt/rennmessung.ts, oberwelt/Radknopf.tsx.
 */
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import type { Lauf } from "./eingabe";
import { KARTE, PROBE_MS, STAND, starteProbe } from "./probe";
import type { Rennspurbild } from "../../src/abenteuer/oberwelt/rennmessung";

/** So lange hält die Probe den Joystick (ms). */
const HALTEN_MS = 1500;
/** Ausschlag klein und groß (Anteil des Radius). */
const KLEIN = 0.45;
const GROSS = 1.0;

/** Hält den Joystick waagrecht und fotografiert mitten im Fahren. */
async function fahre(lauf: Lauf, dx: number, anteil: number, foto: string): Promise<void> {
  const box = await lauf.seite.locator(".abenteuer-joystick-ring").first().boundingBox();
  if (!box) throw new Error("Joystick fehlt");
  const mitte = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const punkt = (a: number) => ({
    x: Math.round(mitte.x + dx * (box.width / 2) * a),
    y: Math.round(mitte.y),
  });
  const send = (type: "touchStart" | "touchMove" | "touchEnd", p?: { x: number; y: number }) =>
    lauf.cdp.send("Input.dispatchTouchEvent", { type, touchPoints: p ? [p] : [] });
  await send("touchStart", punkt(0));
  for (const a of [0.2, anteil]) await send("touchMove", punkt(a));
  await lauf.seite.waitForTimeout(HALTEN_MS / 2);
  await lauf.seite.screenshot({ path: foto });
  await lauf.seite.waitForTimeout(HALTEN_MS / 2);
  await send("touchEnd");
  await lauf.seite.waitForTimeout(400);
}

/** Animationen von Held und Begleitern seit `seit` (Anteile). */
async function animationen(seite: Page, seit: number): Promise<string> {
  const spur = await seite.evaluate(
    (t) =>
      ((globalThis as { __rennSpur?: Rennspurbild[] }).__rennSpur ?? []).filter((b) => b.t >= t),
    seit,
  );
  const zaehler = new Map<string, number>();
  for (const b of spur)
    for (const f of b.figuren) {
      const k = `${f.name}:${f.anim || "steht"}`;
      zaehler.set(k, (zaehler.get(k) ?? 0) + 1);
    }
  return [...zaehler]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([k, n]) => `${k}×${n}`)
    .join(", ");
}

/** Spielzeit der Szene (letztes Bild der Spur). */
const jetzt = (seite: Page) =>
  seite.evaluate(
    () => ((globalThis as { __rennSpur?: Rennspurbild[] }).__rennSpur ?? []).at(-1)?.t ?? 0,
  );

/** Bilder der Aufsteigefolge (RAD_FOLGE=1) und Abstand zwischen ihnen (ms). */
const FOLGE_BILDER = 9;
const FOLGE_ABSTAND_MS = 100;

/**
 * Fotografiert das Aufsteigen Bild für Bild (Befund des Autors 20.12.2026: „beim Aufsteigen wächst
 * er“), damit man Stehen, Aufsteigen und Fahren an derselben Stelle vergleichen kann.
 */
async function aufsteigefolge(seite: Page, ziel: string): Promise<void> {
  for (let i = 0; i < FOLGE_BILDER; i++) {
    await seite.screenshot({ path: join(ziel, `folge-${String(i).padStart(2, "0")}.png`) });
    await seite.waitForTimeout(FOLGE_ABSTAND_MS);
  }
}

test("Radprobe: fahren, absteigen, neu laden, aufsteigen", async () => {
  test.skip(!STAND || !KARTE, "nur mit PROBE_STAND und PROBE_KARTE");
  test.setTimeout(PROBE_MS);
  const { lauf, ordner, browser } = await starteProbe("radprobe");
  const ziel = process.env.RAD_ORDNER ?? ordner;
  const seite = lauf.seite;
  const knopf = seite.getByTestId("abenteuer-radknopf");
  await expect(knopf).toBeVisible({ timeout: 20000 });
  await expect(knopf).toHaveAttribute("data-faehrt", "ja");
  for (const [name, dx, a] of [
    ["langsam", 1, KLEIN],
    ["schnell", -1, GROSS],
  ] as const) {
    const t = await jetzt(seite);
    await fahre(lauf, dx, a, join(ziel, `rad-${name}.png`));
    console.log(`${name}: ${await animationen(seite, t)}`);
  }
  await knopf.click();
  await expect(knopf).toHaveAttribute("data-faehrt", "nein");
  await seite.waitForTimeout(1200); // Absteigen spielt (heldbild.ts)
  const t = await jetzt(seite);
  await fahre(lauf, 1, GROSS, join(ziel, "zu-fuss.png"));
  console.log(`zu Fuß: ${await animationen(seite, t)}`);
  // Neu laden: abgestiegen bleibt (Dialogvariable radAbgestiegen).
  await seite.waitForTimeout(1500); // Sichern abwarten
  await seite.reload();
  await seite.goto("/app/#abenteuer");
  const weiter = seite.getByRole("button", { name: "Weiterspielen" });
  await expect(weiter.or(knopf)).toBeVisible({ timeout: 40000 });
  if (await weiter.isVisible()) await weiter.click();
  await expect(knopf).toHaveAttribute("data-faehrt", "nein", { timeout: 40000 });
  await seite.screenshot({ path: join(ziel, "nach-neuladen.png") });
  await knopf.click();
  if (process.env.RAD_FOLGE) await aufsteigefolge(seite, ziel);
  await expect(knopf).toHaveAttribute("data-faehrt", "ja");
  await seite.waitForTimeout(1200);
  await fahre(lauf, -1, GROSS, join(ziel, "wieder-auf-dem-rad.png"));
  await browser.close();
});
