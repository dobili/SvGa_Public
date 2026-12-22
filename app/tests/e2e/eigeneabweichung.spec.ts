/**
 * Oberflächentest der Funktion B „Eröffnungsabweichungen aus eigenen Partien in die
 * Wiederholung“ (vom Autor freigegeben, 5.12.2026). Eingespielt wird eine fertig ausgewertete
 * Partie (Werte erfunden, ohne Engine): Schottische Partie, der Leser spielt Weiß und verlässt mit
 * 5. Lc4 das Buch (Buchzug 5. Sc3). Geprüft wird: Die Auswertung nennt die Stelle mit Fundstelle,
 * der Nachtrag legt die Karte an, der Stapel im Training zählt sie, und im Repertoire-Trainer ist
 * sie mit 5. Sc3 lösbar. Ein zweiter Test: „Nicht üben“ nimmt die Karte wieder heraus.
 */
import { expect, test, type Page } from "@playwright/test";
import { spielePartienEin } from "./auswertungpartie";
import { oeffneProfilseite, starteImBrowser } from "./hilfen";
import { liesDaten } from "./zustand";

const SANS = ["e4", "e5", "Nf3", "Nc6", "d4", "exd4", "Nxd4", "Nf6", "Bc4", "Nxe4"];
const UCIS = ["e2e4", "e7e5", "g1f3", "b8c6", "d2d4", "e5d4", "f3d4", "g8f6", "f1c4", "f6e4"];
/** Wert je Stellung aus Sicht von Weiß (erfunden). */
const WERTE = [0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, -0.5, -0.5];
/** Kennung der Karte: Stellung vor 5. Lc4 ohne Zugzähler. */
const KARTE = "repertoire:r1bqkb1r/pppp1ppp/2n2n2/8/3NP3/8/PPP2PPP/RNBQKB1R w KQkq -";

function eintrag() {
  const zuege = SANS.map((san, i) => {
    const von = i % 2 === 0 ? "leser" : "engine";
    return { san, von, quelle: von, fehler: null, verlust: 0, stufe: 2 };
  });
  const beste = [...UCIS, ""];
  return {
    partie: {
      id: "p-schottisch",
      begonnen: "2026-12-04T10:00:00.000Z",
      einstellung: {
        startFen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        eigeneFarbe: "white",
        stufe: 2,
        stufenJePhase: { eroeffnung: 1, mittelspiel: 1, endspiel: 1 },
        uhr: null,
        ruecknahmeErlaubt: false,
        abbildung: null,
        gegner: "engine",
        bot: "derya",
        botName: "Derya",
        hilfen: { symbole: false, werkzeuge: false },
        gewertet: false,
        eroeffnung: null,
      },
      zuege,
      ruecknahmen: 0,
      uhr: null,
      ende: { art: "aufgabe", sieger: "black" },
    },
    werte: WERTE,
    beste,
    abstaende: WERTE.map(() => 0),
    varianten: beste.map((b) => (b ? [b] : [])),
  };
}

const feld = (seite: Page, name: string) =>
  seite.locator(".brett-tasten").getByRole("button", { name: new RegExp(`^${name}(,|$)`) });

/** Spielt die Partie ein und öffnet ihre Auswertung über das Profil. */
async function oeffneAuswertung(page: Page): Promise<void> {
  await starteImBrowser(page);
  await spielePartienEin(page, [eintrag()]);
  await oeffneProfilseite(page, "partien");
  await page
    .locator(".partienliste li.partieeintrag")
    .first()
    .locator(".partiezeile-oeffnen")
    .click();
}

/** Wartet, bis der Nachtrag die Karte gespeichert hat (oder nicht). */
async function karteGespeichert(page: Page): Promise<boolean> {
  const daten = await liesDaten(page);
  const karten = (daten.karten ?? {}) as Record<string, unknown>;
  return KARTE in karten;
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 851 });
});

test("Abweichung in der Auswertung, Karte im Repertoire-Trainer lösbar", async ({ page }) => {
  await oeffneAuswertung(page);
  const zeile = page.getByTestId("buchabweichung");
  await expect(zeile).toContainText("Hier verlässt du das Buch: 5. Lc4 statt 5. Sc3");
  await expect(zeile).toContainText("Schottische Partie, Kapitel 2, Abb. 2.33");
  await expect(zeile.getByTestId("buchabweichung-status")).toContainText("Wiederholung");
  await expect.poll(() => karteGespeichert(page)).toBe(true);
  // Der Stapel im Training zählt die Karte und führt in den Repertoire-Trainer.
  await page
    .getByRole("navigation", { name: "Hauptbereiche" })
    .getByRole("button", { name: "Training" })
    .click();
  await expect(page.getByTestId("stapel-zahl")).toContainText("Repertoire-Trainer");
  await page.getByTestId("faellig").getByRole("button", { name: "Durchgehen" }).click();
  await page.getByRole("button", { name: /^Wiederholen/ }).click();
  const runde = page.getByTestId("trainerrunde");
  await expect(runde).toContainText("Hier hast du das Buch verlassen");
  await feld(page, "b1").click();
  await feld(page, "c3").click();
  await expect(runde).toContainText("Richtig!");
  await expect(runde).toContainText("Buch: 5. Sc3 (Schottische Partie, Kapitel 2, Abb. 2.33)");
  await expect(runde).toContainText("In deiner Partie: 5. Lc4.");
});

test("„Nicht üben“ nimmt die Stelle aus der Wiederholung", async ({ page }) => {
  await oeffneAuswertung(page);
  const status = page.getByTestId("buchabweichung-status");
  await expect.poll(() => karteGespeichert(page)).toBe(true);
  await status.getByRole("button", { name: "Nicht üben" }).click();
  await expect(status).toContainText("Wird nicht geübt.");
  await expect.poll(() => karteGespeichert(page)).toBe(false);
  await status.getByRole("button", { name: "Doch üben" }).click();
  await expect.poll(() => karteGespeichert(page)).toBe(true);
});
