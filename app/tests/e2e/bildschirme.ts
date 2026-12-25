/**
 * Die Hauptbildschirme der App und der Weg dorthin, für Tests über alle Seiten
 * (barrierefreiheit-alle.spec.ts, schmal.spec.ts).
 */
import { expect, type Page } from "@playwright/test";
import { oeffneAbbildung, oeffneEinstellungen, oeffneProfilseite, oeffneTrainer } from "./hilfen";

/** Ein Bildschirm: Name für Meldungen und der Weg dorthin (nach dem Start im Buch). */
export interface Bildschirm {
  name: string;
  oeffnen: (page: Page) => Promise<void>;
}

/** Öffnet einen Bereich der unteren Leiste. */
export async function bereich(page: Page, name: string): Promise<void> {
  await page
    .getByRole("navigation", { name: "Hauptbereiche" })
    .getByRole("button", { name, exact: true })
    .click();
}

export const HAUPTBILDSCHIRME: readonly Bildschirm[] = [
  { name: "Buch", oeffnen: async () => {} },
  { name: "Abbildung", oeffnen: (p) => oeffneAbbildung(p, "1.26", "1.26") },
  { name: "Training", oeffnen: (p) => bereich(p, "Training") },
  { name: "Trainer", oeffnen: (p) => oeffneTrainer(p, "taktik") },
  { name: "Spielen", oeffnen: (p) => bereich(p, "Spielen") },
  { name: "Nachschlagen", oeffnen: (p) => bereich(p, "Nachschlagen") },
  {
    name: "Schachvarianten",
    oeffnen: async (p) => {
      await bereich(p, "Spielen");
      await p.getByTestId("spielkachel-varianten").click();
    },
  },
  {
    name: "Abbildung suchen",
    oeffnen: async (p) => {
      await bereich(p, "Nachschlagen");
      await p.getByRole("button", { name: /^Abbildung suchen/ }).click();
      await p.getByRole("searchbox").fill("Fesselung");
      await expect(p.getByText(/^\d+ Abbildungen$/)).toBeVisible();
    },
  },
  { name: "Profil", oeffnen: (p) => bereich(p, "Profil") },
  ...(["wertung", "erfolge", "rekorde", "weg", "aussehen", "partien"] as const).map((seite) => ({
    name: `Profil ${seite}`,
    oeffnen: async (p: Page) => {
      await oeffneProfilseite(p, seite);
    },
  })),
  { name: "Einstellungen", oeffnen: (p) => oeffneEinstellungen(p) },
];
