/**
 * Oberflächentest der Karten für Mittelspiel und Endspiel in der Zeitleiste der Auswertung
 * (Empfehlung Q15-1, vom Autor freigegeben). Eingespielt wird eine kurze, fertig ausgewertete
 * Partie ab einer Stellung mit Damen und Türmen: 1. Dxd8 Rxd8 tauscht die Damen, danach ist es
 * ein Turmendspiel. Geprüft wird: Die Mittelspielkarte steht am Anfang, die Endspielkarte am
 * ersten Zug des Endspiels (2. Kf1) mit dem Titel „Turmendspiel“, „Typischer Plan“, „Kapitel 9“
 * und „Üben“; „Kapitel 9“ öffnet Abb. 9.23. Werte sind erfunden (ohne Engine).
 */
import { expect, test } from "@playwright/test";
import { spielePartienEin } from "./auswertungpartie";
import { oeffneProfilseite, starteImBrowser } from "./hilfen";

const START = "3qr1k1/5ppp/8/8/8/8/5PPP/3QR1K1 w - - 0 1";
const SANS = ["Qxd8", "Rxd8", "Kf1", "Kf8", "Ke2", "Ke7"];
const UCIS = ["d1d8", "e8d8", "g1f1", "g8f8", "f1e2", "f8e7"];
/** Wert je Stellung aus Sicht von Weiß (erfunden, ausgeglichen). */
const WERTE = [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1];

function eintrag() {
  const zuege = SANS.map((san, i) => {
    const von = i % 2 === 0 ? "leser" : "engine";
    return { san, von, quelle: von, fehler: null, verlust: 0, stufe: 2 };
  });
  const beste = [...UCIS, ""];
  return {
    partie: {
      id: "p-phasen",
      begonnen: "2026-12-04T10:00:00.000Z",
      einstellung: {
        startFen: START,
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
      ende: { art: "aufgabe", sieger: "white" },
    },
    werte: WERTE,
    beste,
    abstaende: WERTE.map(() => 0),
    varianten: beste.map((b) => (b ? [b] : [])),
  };
}

test("Phasenkarten: Mittelspiel am Anfang, Turmendspiel an der Phasengrenze", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 851 });
  await starteImBrowser(page);
  await spielePartienEin(page, [eintrag()]);
  await oeffneProfilseite(page, "partien");
  await page
    .locator(".partienliste li.partieeintrag")
    .first()
    .locator(".partiezeile-oeffnen")
    .click();
  const zeitleiste = page.getByTestId("zeitleiste");
  const mittelspiel = zeitleiste.getByTestId("moment-mittelspiel");
  await expect(mittelspiel).toBeVisible();
  await expect(mittelspiel).toContainText("Typischer Plan:");
  const endspiel = zeitleiste.getByTestId("moment-endspiel");
  await expect(endspiel).toHaveCount(1);
  await expect(endspiel.locator(".zeitleiste-titel")).toHaveText("Turmendspiel");
  await expect(endspiel).toContainText("Typischer Plan: Turm aktiv");
  // Die Karte steht im Abschnitt Endspiel, direkt hinter seiner Abschnittskarte.
  const reihenfolge = await zeitleiste
    .locator("ol > li")
    .evaluateAll((li) =>
      li.map((e) => e.getAttribute("data-testid") ?? e.getAttribute("data-phase")),
    );
  const grenze = reihenfolge.indexOf("endspiel");
  expect(grenze).toBeGreaterThan(0);
  expect(reihenfolge[grenze + 1]).toBe("moment-endspiel");
  await expect(endspiel.getByTestId("phasenkarte-ueben")).toHaveAccessibleName(
    "Üben: Turmendspiel",
  );
  // „Kapitel 9“ führt ins Buch zu Abb. 9.23.
  const buch = endspiel.getByTestId("phasenkarte-buch");
  await expect(buch).toHaveText("Kapitel 9");
  await buch.click();
  await expect(page.getByRole("heading", { name: /9\.23/ })).toBeVisible();
});
