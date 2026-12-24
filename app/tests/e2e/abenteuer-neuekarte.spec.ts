/**
 * „Neue Karte!“ quer (Fund der Prüfrunde, 24.12.2026): Das Fenster ist höher als ein quer gehaltenes
 * Handy. Der Fokus sprang auf den Knopf am Ende und rollte die Überschrift aus dem Bild. Jetzt öffnet
 * es oben (Kartenblick.tsx), Bild links, Text rechts, und die Knöpfe stehen ganz im Bild (kartenblick-quer.css).
 */
import { expect, test } from "@playwright/test";
import { GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

/** Eine Karte im Besitz, noch keine vorgestellt: Die Welt blendet sie gleich ein. */
const STAND = {
  ...GRUNDSTAND,
  muenzen: 0, // sonst steht erst „Deine ersten Münzen!“ da
  karten: [{ kennung: "fingerzeig", anzahl: 1, erhalten: "2026-11-08T05:00:00.000Z" }],
  vorgestellteKarten: [],
};

for (const [breite, hoehe] of [
  [844, 390],
  [667, 375],
  [568, 320],
  [390, 844],
] as const)
  test(`Neue Karte bei ${breite} × ${hoehe}: Überschrift und „Weiter“ im Bild`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: breite, height: hoehe });
    await starteMitStand(page, STAND);
    const weiter = page.getByTestId("abenteuer-neuekarte-weiter");
    await expect(weiter).toBeVisible({ timeout: 20_000 });
    await expect(weiter).toBeFocused();
    if (process.env.KARTE_FOTOS)
      await page.screenshot({ path: `${process.env.KARTE_FOTOS}/neuekarte-${breite}.png` });
    await expect(page.getByTestId("abenteuer-karte-kopf")).toBeInViewport({ ratio: 1 });
    await expect(weiter).toBeInViewport({ ratio: 1 });
    await weiter.click();
    await expect(page.getByTestId("abenteuer-karte-gross")).toHaveCount(0);
  });
