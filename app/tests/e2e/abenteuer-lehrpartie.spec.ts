/**
 * Lehrpartie nicht zu Ende gespielt (N119, 27.12.2026): Wer sie über „Zurück“ verlässt und
 * „Aufgeben und hierbleiben“ wählt oder vorher das Kartenfenster schließt, bekommt sie wieder
 * angeboten. Wer in der Partie aufgibt, hat sie verloren; der Dialog erkennt es an `lehrpartieEnde`.
 * Beispiel Dex in der Bibliothek von Cedar Creek mit Atomschach.
 * Abhängigkeiten: abenteuer-affe.ts, abenteuer-wegsperren.ts, abenteuer-karte.ts.
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { feldDarunter } from "./abenteuer-karte";
import { klickeDurch } from "./abenteuer-wegsperren";

const FRIST_MS = 30000;
const DEX_KENNT_ATOMSCHACH = {
  nadelMapleFalls: 1,
  dexGetroffen: true,
  reiheDexBestanden: true,
  varianteAtomschachGelernt: true,
  atomVonDex: true,
  lehreAtomschachOffen: true,
};

const lehrknopf = (seite: Page) => seite.getByRole("button", { name: "„Eine Lehrpartie.“" });

/** Dex ansprechen, bis er die Lehrpartie anbietet, und sie annehmen. */
async function nimmLehrpartie(seite: Page): Promise<void> {
  await seite.getByTestId("abenteuer-aktion").click({ timeout: FRIST_MS });
  await klickeDurch(seite, "„Eine Partie Atomschach?“", lehrknopf(seite));
  await lehrknopf(seite).click();
  await expect(seite.getByTestId("abenteuer-deck-los")).toBeVisible({ timeout: FRIST_MS });
}

/** Die Partie über das Kartenfenster beginnen. */
async function beginne(seite: Page): Promise<void> {
  await seite.getByTestId("abenteuer-deck-los").click();
  await expect(seite.getByTestId("partiestatus")).toBeVisible({ timeout: FRIST_MS });
}

/**
 * Dex sagt, dass die Lehrpartie nicht wegläuft; danach ist die Welt frei. Erst auf den Satz warten:
 * Eine wartende Tagebuchmeldung ist davor für einen Augenblick zu sehen.
 */
async function erwarteNeuesAngebot(seite: Page): Promise<void> {
  const dialog = seite.getByTestId("abenteuer-dialog");
  await expect(dialog).toContainText("Die Lehrpartie läuft nicht weg", { timeout: FRIST_MS });
  await klickeDurch(seite);
}

/** Eine Variable des Spielstands aus dem Speicher der App. */
function liesVariable(seite: Page, name: string): Promise<unknown> {
  return seite.evaluate(
    (variable) =>
      new Promise<unknown>((fertig, fehler) => {
        const anfrage = indexedDB.open("schach-von-grund-auf");
        anfrage.onerror = () => fehler(anfrage.error);
        anfrage.onsuccess = () => {
          const db = anfrage.result;
          const r = db.transaction("nutzerdaten").objectStore("nutzerdaten").get("aktuell");
          r.onsuccess = () => {
            const d = r.result as {
              abenteuer?: { dialogvariablen?: Record<string, unknown> };
            };
            db.close();
            fertig(d.abenteuer?.dialogvariablen?.[variable]);
          };
        };
      }),
    name,
  );
}

test.beforeEach(async ({ page }) => {
  test.slow();
  await starteMitStand(page, {
    ...GRUNDSTAND,
    position: {
      karte: "cedarCreek.bibliothek",
      ...feldDarunter("cedar-creek-bibliothek", "dex"),
      richtung: "oben",
    },
    dialogvariablen: { ...EINLEITUNG_GESEHEN, ...DEX_KENNT_ATOMSCHACH },
  });
});

test("über „Zurück“ verlassen und hierbleiben: Dex bietet die Lehrpartie wieder an", async ({
  page,
}) => {
  await nimmLehrpartie(page);
  await beginne(page);
  await page.goBack();
  await page.getByRole("button", { name: "Aufgeben und hierbleiben" }).click({ timeout: FRIST_MS });
  await erwarteNeuesAngebot(page);
  await expect.poll(() => liesVariable(page, "lehreAtomschachOffen")).toBe(true);
  await nimmLehrpartie(page);
});

// Die Karte „Partie läuft noch“ stand vor der Welt da: Wer schnell tippte, bekam Dex' Begrüßung
// statt der Rückmeldung, und das Angebot war fort (27.12.2026). Hier drückt die Seite selbst den
// Knopf in dem Augenblick, in dem er erscheint.
test("sofort „Aufgeben und hierbleiben“: Die Rückmeldung kommt trotzdem", async ({ page }) => {
  await nimmLehrpartie(page);
  await beginne(page);
  await page.evaluate(() => {
    const waechter = new MutationObserver(() => {
      const knopf = [...document.querySelectorAll("button")].find(
        (b) => b.textContent === "Aufgeben und hierbleiben",
      );
      if (!knopf) return;
      waechter.disconnect();
      knopf.click();
    });
    waechter.observe(document.body, { childList: true, subtree: true });
  });
  await page.goBack();
  await erwarteNeuesAngebot(page);
  await nimmLehrpartie(page);
});

test("Kartenfenster vor der Lehrpartie schließen: Dex bietet sie wieder an", async ({ page }) => {
  await nimmLehrpartie(page);
  await page.getByTestId("abenteuer-deck-zurueck").click();
  await erwarteNeuesAngebot(page);
  await nimmLehrpartie(page);
});

test("in der Partie aufgeben: verloren, der Dialog kennt die Aufgabe", async ({ page }) => {
  await nimmLehrpartie(page);
  await beginne(page);
  await page.getByTestId("abenteuer-partie-aufgeben").click();
  await page.getByRole("button", { name: "Ja, aufgeben" }).click();
  await page.getByTestId("partie-zurueck-zur-stadt").click({ timeout: FRIST_MS });
  await expect(page.getByTestId("abenteuer-ergebnis")).toBeVisible({ timeout: FRIST_MS });
  expect(await klickeDurch(page)).not.toContain("Die Lehrpartie läuft nicht weg");
  expect(await liesVariable(page, "lehrpartieAusgang")).toBe("niederlage");
  expect(await liesVariable(page, "lehrpartieEnde")).toBe("aufgabe");
  expect(await liesVariable(page, "lehreAtomschachOffen")).toBe(false);
});
