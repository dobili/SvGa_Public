/**
 * Testhilfe Kartenlehre (anbindung/Kartenlehre.tsx, Wunsch des Autors 6.12.2026): Beim
 * allerersten Spielen einer Kartensorte erklärt Ambrose sie, bevor sie wirkt. Tests, die eine Karte
 * nur spielen wollen, blättern die Lehre mit „Weiter“ durch.
 */
import { expect, type Page } from "@playwright/test";

/** Höchstens so viele Seiten hat eine Lehre (Schema: 1 bis 5, Endspielfibel seit 7.12.2026). */
const SEITEN_MAX = 5;
/** So lange darf die Lehre zum Laden brauchen (Paketdatei, Brettbeispiele). */
const LADEFRIST_MS = 10000;

/**
 * Wartet auf die Lehre der Karte und blättert sie bis zum Ende durch; danach wirkt die Karte.
 * Beispiel: await liesKartenlehre(page, "fingerzeig").
 */
export async function liesKartenlehre(seite: Page, karte: string): Promise<void> {
  const lehre = seite.getByTestId("abenteuer-kartenlehre");
  await expect(lehre).toHaveAttribute("data-karte", karte, { timeout: LADEFRIST_MS });
  for (let i = 0; i < SEITEN_MAX && (await lehre.isVisible()); i++) {
    await seite.getByTestId("abenteuer-kartenlehre-weiter").click();
  }
  await expect(lehre).toHaveCount(0);
}
