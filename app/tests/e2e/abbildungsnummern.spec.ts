/**
 * Oberflächentest „jede Abbildungsnummer öffnet ihre Abbildung“ (Abnahme 1.0, Punkt 10 und A1).
 *
 * Rolle im Gesamtbild: Pflichtenheft 9 verlangt, dass sich jede Abbildung des Buches über ihre
 * Nummer öffnen lässt. Dieser Test geht alle Nummern aus app/public/daten/de/a1/index.json durch,
 * so wie ein Leser sie eintippt: die erste Nummer eines Kapitels im Feld „Abbildung öffnen“ des
 * Buch-Bildschirms, alle weiteren über den Nummernsprung am Titel der Abbildung (ein Tipp auf
 * „Abb. 1.26“ öffnet das Nummernfeld). Je Nummer prüft er den Titel und die Stellung am Brett:
 * Die besetzten Felder mit Farbe der Figur müssen genau der FEN der Abbildung entsprechen.
 * Je Kapitel ein Test, parallel, damit der Lauf in CI unter drei Minuten bleibt.
 *
 * Abb. 0.2 ist im Buch ein Foto und steht deshalb nicht im Index (Hinweis der Pipeline). Festgelegt
 * (3.12.2026): Die Eingabe „0.2“ zeigt wie jede unbekannte Nummer „Abbildung 0.2 gibt es nicht.“
 * mit den nächstliegenden Nummern als Vorschlag (0.1, 0.3, 0.4); ein Tipp darauf öffnet sie.
 * Abhängigkeiten: tests/e2e/hilfen.ts, die Buchdaten unter public/daten/de/a1.
 */
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { oeffneAbbildung, starteImBrowser } from "./hilfen";

/** Ordner der Buchdaten, aus denen auch die App liest. */
const DATEN = new URL("../../public/daten/de/a1/", import.meta.url);
/** Höchstens so lange darf ein Kapitel brauchen (ms); Kapitel 3 hat über 130 Abbildungen. */
const KAPITEL_FRIST_MS = 150_000;
/** Die Nummer im Buch, die ein Foto ist und keine Abbildung in der App hat. */
const FOTONUMMER = "0.2";

/** Ein Kapitel des Index, so weit der Test es braucht. */
interface Indexkapitel {
  readonly kapitel: number;
  readonly datei: string;
  readonly abbildungen: readonly string[];
}

/** Liest eine JSON-Datei der Buchdaten. */
function leseDaten<T>(datei: string): T {
  return JSON.parse(readFileSync(new URL(datei, DATEN), "utf-8")) as T;
}

/**
 * Besetzte Felder einer FEN mit Farbe, sortiert, etwa „e4 Weiß“.
 * Beispiel: Grundstellung → 32 Einträge von „a1 Weiß“ bis „h8 Schwarz“.
 */
function besetzteFelder(fen: string): string[] {
  const reihen = (fen.split(" ")[0] ?? "").split("/");
  const felder: string[] = [];
  reihen.forEach((reihe, index) => {
    const zeile = String(reihen.length - index);
    let linie = 0;
    for (const zeichen of reihe) {
      const leer = Number(zeichen);
      if (Number.isInteger(leer) && leer > 0) {
        linie += leer;
        continue;
      }
      const farbe = zeichen === zeichen.toUpperCase() ? "Weiß" : "Schwarz";
      felder.push(`${String.fromCharCode("a".charCodeAt(0) + linie)}${zeile} ${farbe}`);
      linie += 1;
    }
  });
  return felder.sort();
}

/** Die besetzten Felder am Brett der Abbildung, aus den Namen der Feldknöpfe („e4, Bauer (Weiß)“). */
async function felderAmBrett(seite: Page): Promise<string[]> {
  const namen = await seite
    .locator(".bildschirm-abbildung .brettbereich .brett-tasten button")
    .evaluateAll((knoepfe) => knoepfe.map((knopf) => knopf.getAttribute("aria-label") ?? ""));
  return namen
    .filter((name) => name.includes(","))
    .map((name) => {
      const feld = name.split(",")[0] ?? "";
      return `${feld} ${name.includes("(Weiß)") ? "Weiß" : "Schwarz"}`;
    })
    .sort();
}

/** Springt von der offenen Abbildung über das Nummernfeld am Titel zu einer anderen Nummer. */
async function springeZu(seite: Page, nummer: string): Promise<void> {
  await seite.locator(".knopf-titel").click();
  const feld = seite.getByTestId("nummernsprung");
  await feld.getByRole("textbox").fill(nummer);
  await feld.getByRole("button", { name: "Öffnen" }).click();
  await expect(seite.getByTestId("nummernsprung")).toHaveCount(0);
}

const index = leseDaten<{ kapitel: Indexkapitel[] }>("index.json");

test.describe("jede Abbildungsnummer öffnet ihre Abbildung", () => {
  test.describe.configure({ mode: "parallel" });

  for (const kapitel of index.kapitel) {
    test(`Kapitel ${kapitel.kapitel}: ${kapitel.abbildungen.length} Abbildungen`, async ({
      page,
    }) => {
      test.setTimeout(KAPITEL_FRIST_MS);
      const daten = leseDaten<{ abbildungen: { id: string; fen: string }[] }>(kapitel.datei);
      const fenJeNummer = new Map(daten.abbildungen.map((abb) => [abb.id, abb.fen]));
      await starteImBrowser(page);
      for (const [laufend, nummer] of kapitel.abbildungen.entries()) {
        if (laufend === 0) await oeffneAbbildung(page, nummer, nummer);
        else await springeZu(page, nummer);
        await expect(page.locator(".knopf-titel"), `Titel von ${nummer}`).toHaveText(
          `Abb. ${nummer}`,
        );
        // Abb. 0.3 zeigt das leere Brett (Koordinaten); dort sind null besetzte Felder richtig.
        const fen = fenJeNummer.get(nummer);
        expect(fen, `FEN von ${nummer} in ${kapitel.datei}`).toBeTruthy();
        const erwartet = besetzteFelder(fen ?? "");
        await expect
          .poll(() => felderAmBrett(page), { message: `Brett von ${nummer}` })
          .toEqual(erwartet);
      }
    });
  }

  test(`Abb. ${FOTONUMMER} (Foto im Buch): Meldung mit Vorschlägen`, async ({ page }) => {
    const alle = index.kapitel.flatMap((kapitel) => kapitel.abbildungen);
    expect(alle).not.toContain(FOTONUMMER);
    await starteImBrowser(page);
    await page.getByLabel("Abbildung öffnen").fill(FOTONUMMER);
    await page.getByRole("button", { name: "Öffnen", exact: true }).click();
    await expect(page.getByText(`Abbildung ${FOTONUMMER} gibt es nicht.`)).toBeVisible();
    const vorschlaege = page.locator(".vorschlaege .chip");
    await expect(vorschlaege).toHaveText(["0.1", "0.3", "0.4"]);
    await vorschlaege.first().click();
    await expect(page.locator(".knopf-titel")).toHaveText("Abb. 0.1");
  });
});
