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
    // „Erklären“ ist ganz zu sehen, auch nicht hinter den klebenden Knöpfen (568 × 320).
    const erklaeren = page.getByTestId("abenteuer-karte-erklaeren");
    await expect(erklaeren).toBeInViewport({ ratio: 1 });
    await erklaeren.click({ trial: true });
    expect(
      await erklaeren.evaluate((k) => {
        const r = k.getBoundingClientRect();
        return [r.top + 3, r.bottom - 3].every((y) =>
          k.contains(document.elementFromPoint(r.left + r.width / 2, y)),
        );
      }),
    ).toBe(true);
    // Quer steht das Bild links neben der Überschrift, hoch darunter.
    const [bild, kopf] = await Promise.all([
      page.locator(".abenteuer-kartenblick > .abenteuer-spielkarte-motiv").boundingBox(),
      page.getByTestId("abenteuer-karte-kopf").boundingBox(),
    ]);
    if (breite > hoehe) {
      expect((bild?.x ?? 0) + (bild?.width ?? 0)).toBeLessThanOrEqual(kopf?.x ?? 0);
      expect(Math.abs((bild?.y ?? 0) - (kopf?.y ?? 0))).toBeLessThan(20);
    } else expect(bild?.y ?? 0).toBeGreaterThan(kopf?.y ?? 0);
    await weiter.click();
    await expect(page.getByTestId("abenteuer-karte-gross")).toHaveCount(0);
  });
