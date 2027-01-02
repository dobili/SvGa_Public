/**
 * Ambrose bietet in der ersten Partie an, aufzugeben (regeln/aufgabeangebot.ts, 25.12.2026): Die Partie
 * wird im Speicher in eine gewonnene Stellung nach zwölf Zügen umgeschrieben. Annehmen gewinnt sie,
 * „zu Ende spielen“ lässt das Brett frei, und die Frage kommt nicht wieder. Auf dem Weg dorthin: Die neue
 * Karte steht vor der Kartenwahl. Dazu der Weg über „Spielen“ in der App: „Weiterspielen“ auf der Karte
 * „Partie läuft“ führt in dieselbe Partie im Spiel (Fund 2.1.2027, LaufendeKarte.tsx).
 */
import { expect, test, type Page } from "@playwright/test";
import { GRUNDSTAND, EINLEITUNG_GESEHEN, starteMitStand } from "./abenteuer-affe";
import { feldDarunter } from "./abenteuer-karte";

const STAND = {
  ...GRUNDSTAND,
  position: {
    karte: "mapleFalls.dachboden",
    ...feldDarunter("maple-falls-dachboden", "brett"),
    richtung: "oben",
  },
  dialogvariablen: EINLEITUNG_GESEHEN,
};
const ENGINE_FRIST = 45_000;
const AM_ZUG = "Du bist am Zug.";

/** Schreibt die laufende Partie um: Weiß hat einen Turm mehr, zwölf Züge sind gespielt. */
function schreibeUm(): Promise<boolean> {
  return new Promise((fertig, fehler) => {
    const anfrage = indexedDB.open("schach-von-grund-auf");
    anfrage.onerror = () => fehler(anfrage.error);
    anfrage.onsuccess = () => {
      const db = anfrage.result;
      const bereich = db.transaction("nutzerdaten", "readwrite").objectStore("nutzerdaten");
      const lesen = bereich.get("aktuell");
      lesen.onsuccess = () => {
        const alt = lesen.result as {
          spiel: { laufend: { einstellung: object } | null };
        };
        const p = alt.spiel.laufend;
        if (!p) {
          db.close();
          fertig(false);
          return;
        }
        const zug = (san: string, von: string) => ({
          san,
          von,
          quelle: von,
          fehler: null,
          verlust: 0,
        });
        const zuege = Array.from({ length: 6 }, () => [
          zug("Kf1", "leser"),
          zug("Kf8", "engine"),
          zug("Ke1", "leser"),
          zug("Ke8", "engine"),
        ]).flat();
        const startFen = "4k3/pp4pp/8/8/8/8/PP4PP/R3K3 w - - 0 1";
        const neu = { ...p, zuege, einstellung: { ...p.einstellung, startFen } };
        const schreiben = bereich.put({ ...alt, spiel: { ...alt.spiel, laufend: neu } }, "aktuell");
        schreiben.onsuccess = () => {
          db.close();
          fertig(true);
        };
        schreiben.onerror = () => fehler(schreiben.error);
      };
    };
  });
}

/** Vom Brett auf dem Dachboden bis in die gewonnene Stellung der ersten Partie. */
async function bisZumAngebot(page: Page): Promise<void> {
  await starteMitStand(page, STAND);
  await page.getByTestId("abenteuer-aktion").click({ timeout: 20_000 });
  const los = page.getByTestId("abenteuer-deck-los");
  const wahlen = page.locator(".abenteuer-dialog-wahlen button");
  // Der kürzeste Weg ans Brett: keine Regeln, keine Probe.
  const kurz = wahlen.filter({ hasText: /Lieber gleich spielen|Das reicht|„Nein\.“|wegziehen/ });
  const neueKarte = page.getByTestId("abenteuer-neuekarte-weiter");
  let vorgestellt = false;
  for (let i = 0; i < 300 && !(await los.isVisible()); i++) {
    if (await neueKarte.isVisible()) {
      vorgestellt = true;
      await neueKarte.click();
      continue;
    }
    const ziel = (await kurz.first().isVisible())
      ? kurz.first()
      : (await wahlen.first().isVisible())
        ? wahlen.first()
        : page.locator(".abenteuer-dialog-weiter");
    await ziel.click({ timeout: 1000 }).catch(() => undefined);
  }
  // Der Fingerzeig stellt sich vor, bevor man ihn wählen kann (useKartenvorstellung.tsx).
  expect(vorgestellt).toBe(true);
  await los.click();
  await expect(page.getByTestId("partiestatus")).toHaveText(AM_ZUG, { timeout: ENGINE_FRIST });
  // Erst die App verlassen (sie schriebe ihren Stand sonst zurück), dann umschreiben.
  await page.goto("/impressum/");
  await expect.poll(() => page.evaluate(schreibeUm)).toBe(true);
  await page.goto("/app/#abenteuer");
  await page.getByRole("button", { name: "Weiterspielen", exact: true }).click();
  await expect(page.getByTestId("abenteuer-aufgabeangebot")).toBeVisible({ timeout: ENGINE_FRIST });
}

test("Ambroses Angebot annehmen: gewonnen, ohne Matt zu suchen", async ({ page }) => {
  test.slow();
  await bisZumAngebot(page);
  const fotos = process.env.ANGEBOT_FOTOS;
  if (fotos) await page.screenshot({ path: `${fotos}/angebot.png` });
  await page.getByRole("button", { name: "Ja, das reicht" }).click();
  await expect(page.getByText("Ambrose gibt auf.")).toBeVisible();
  await page.getByTestId("partie-zurueck-zur-stadt").click();
  await expect(page.getByTestId("abenteuer-ergebnis")).toContainText("Gewonnen", {
    timeout: 20_000,
  });
});

test("Ambroses Angebot ablehnen: Die Partie geht weiter, die Frage kommt nicht wieder", async ({
  page,
}) => {
  test.slow();
  await bisZumAngebot(page);
  await page.getByRole("button", { name: "Nein, zu Ende spielen" }).click();
  await expect(page.getByTestId("partiestatus")).toHaveText(AM_ZUG);
  await expect(page.getByTestId("abenteuer-aufgabeangebot")).toHaveCount(0);
  await expect(page.getByTestId("abenteuer-partie-aufgeben")).toBeVisible();
});

test("„Weiterspielen“ unter „Spielen“ öffnet die Partie des Abenteuers im Spiel", async ({
  page,
}) => {
  test.slow();
  await bisZumAngebot(page);
  await page.goto("/impressum/");
  await page.goto("/app/#spielen");
  await page
    .getByTestId("laufende-partie")
    .getByRole("button", { name: "Weiterspielen", exact: true })
    .click();
  // Spielhülle mit Ambrose statt der Partieseite der App.
  await expect(page.getByTestId("abenteuer-aufgabeangebot")).toBeVisible({ timeout: ENGINE_FRIST });
  await page.getByRole("button", { name: "Ja, das reicht" }).click();
  // „Weiter“ führt in die Welt, die das Ergebnis liest.
  await page.getByTestId("partie-zurueck-zur-stadt").click();
  await expect(page.getByTestId("abenteuer-ergebnis")).toContainText("Gewonnen", {
    timeout: 20_000,
  });
});
