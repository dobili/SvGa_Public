/**
 * Kampfmusik in der Partie (ton/usePartiemusik.ts, Befund des Autors 10.12.2026): Während der
 * Partie will die Tonregie das Kampfthema spielen, nicht Stille; auf der Karte vorher das Ortsthema.
 * Aufbau wie abenteuer-vorauszug.spec.ts (Clubkampf gegen Coach Delgado in Maple Falls). Gemessen
 * wird über den Tonmesser (`soll`: was die Lage spielen will, auch ohne hörbaren Ton im Testbrowser).
 */
import { expect, test } from "@playwright/test";
import {
  BEREIT_FUER_CLUBKAMPF,
  EINLEITUNG_GESEHEN,
  GRUNDSTAND,
  starteMitStand,
} from "./abenteuer-affe";
import { feldDarunter } from "./abenteuer-karte";

const STAND = {
  ...GRUNDSTAND,
  position: {
    karte: "mapleFalls.clubraum",
    ...feldDarunter("maple-falls-clubraum", "coachDelgado"),
    richtung: "oben",
  },
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    ...BEREIT_FUER_CLUBKAMPF,
    nadelCedarCreek: 1,
  },
};
const ENGINE_FRIST = 45_000;

/** Was die Tonregie spielen will (Tonmesser, ton/tonregie.ts). */
function sollMusik(): string | null {
  const messer = (globalThis as { __tonmesser?: () => { soll: string | null } }).__tonmesser;
  return messer?.().soll ?? null;
}

test("Kampfmusik: in der Partie das Kampfthema statt Stille", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Partie mit Engine, wie die Zeithinweise nur in Chromium");
  test.slow();
  await starteMitStand(page, STAND);
  expect(await page.evaluate(sollMusik)).toContain("maple-falls.club");
  await page.getByTestId("abenteuer-aktion").click();
  const deckwahl = page.getByTestId("abenteuer-deckwahl");
  for (let i = 0; i < 40 && !(await deckwahl.isVisible()); i++) {
    const weiter = page.locator(".abenteuer-dialog-weiter");
    const wahl = page.locator(".abenteuer-dialog-wahlen button").first();
    if (await wahl.isVisible()) await wahl.click();
    else if (await weiter.isVisible()) await weiter.click();
    else await page.waitForTimeout(100);
  }
  await page.getByTestId("abenteuer-deck-los").click();
  await expect(page.getByTestId("partiestatus")).toBeVisible({ timeout: ENGINE_FRIST });
  await expect.poll(() => page.evaluate(sollMusik)).toBe("mapleFalls.clubkampf");
});

/** Merkt sich die Tonerzeuger der Seite, damit der Test sie anhalten kann wie das iPhone im Hintergrund. */
function merkeTonerzeuger(): void {
  const Echt = window.AudioContext;
  const alle: AudioContext[] = [];
  (globalThis as { __ton?: AudioContext[] }).__ton = alle;
  window.AudioContext = class extends Echt {
    constructor(optionen?: AudioContextOptions) {
      super(optionen);
      alle.push(this);
    }
  };
}

/** Zustand des jüngsten Tonerzeugers. */
function tonzustand(): string | null {
  return (globalThis as { __ton?: AudioContext[] }).__ton?.at(-1)?.state ?? null;
}

test("Angehaltener Ton: die nächste Berührung weckt ihn, auch bei ausgeschaltetem Ton der App", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "WebKit im Test gibt Web Audio nicht verlässlich frei");
  await page.addInitScript(merkeTonerzeuger);
  await starteMitStand(page, STAND);
  await page.locator(".abenteuer-welt canvas").click({ position: { x: 5, y: 5 } });
  await page.evaluate(() => (globalThis as { __ton?: AudioContext[] }).__ton?.at(-1)?.suspend());
  expect(await page.evaluate(tonzustand)).toBe("suspended");
  await page.locator(".abenteuer-welt canvas").click({ position: { x: 5, y: 5 } });
  await expect.poll(() => page.evaluate(tonzustand)).toBe("running");
});
