/**
 * Oberflächentest des Wochenrückblicks „Deine Schwächen“ (Punkt A, 5.12.2026): Partien der
 * letzten Tage mit Fehlern mit Buchbezug machen die Wochenkarte sichtbar, der Reiter „Schwächen“
 * zeigt die häufigsten mit Fundstelle, „Üben“ öffnet den passenden Trainer.
 * Die Partien liegen relativ zu heute, damit der Test nicht mit der Zeit veraltet.
 */
import { expect, test } from "@playwright/test";
import { eintrag, spielePartienEin } from "./auswertungpartie";
import { oeffneReiter, starteImBrowser } from "./hilfen";

/** Version der Regeln der Kürzel (spiel/buchkuerzel.ts, BUCHBEZUG_REGELN). */
const REGELN = 2;
const MS_JE_TAG = 86_400_000;

/** Vier Partien der letzten Tage: in dreien blieb eine Drohung stehen (W3), in einer nicht. */
function partienDerWoche() {
  const ANZAHL = 4;
  const MIT_W3 = 3;
  return Array.from({ length: ANZAHL }, (_, i) => {
    const e = eintrag();
    const begonnen = new Date(Date.now() - (i + 1) * MS_JE_TAG).toISOString();
    const zuege = i < MIT_W3 ? [{ index: 22, klasse: "patzer", kuerzel: ["W3"] }] : [];
    return {
      ...e,
      partie: { ...e.partie, id: `woche-${i}`, begonnen },
      buchbezug: { regeln: REGELN, zuege },
    };
  });
}

test("Schwächen der Woche: Reiter mit Häufigkeit und Fundstelle, „Üben“ öffnet den Trainer", async ({
  page,
}) => {
  await starteImBrowser(page);
  await spielePartienEin(page, partienDerWoche());
  await oeffneReiter(page, "schwaechen");
  const abschnitt = page.getByTestId("wochenschwaechen");
  await expect(abschnitt).toContainText("In deinen 4 Partien der letzten sieben Tage");
  const zeile = abschnitt.getByTestId("wochenschwaeche-W3");
  await expect(zeile).toContainText("Drohung stehen gelassen");
  await expect(zeile).toContainText("in 3 von 4 Partien");
  await expect(page.getByTestId("reiter-schwaechen")).toContainText("0/1");
  await zeile.getByRole("button", { name: "Üben" }).click();
  await expect(page.getByRole("heading", { name: "Schach-Röntgen-Trainer" })).toBeVisible();
});
