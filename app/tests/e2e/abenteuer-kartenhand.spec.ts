/**
 * Kartenhand und Kartenlehre (Wunsch des Autors, 6.12.2026): Fünf und sechs Karten liegen im
 * Hochformat als Fächer (überlappend, leicht gedreht, jede mit mindestens 44 px zum Tippen), quer
 * nebeneinander, wenn sie passen. Gedrückt halten (oder das Kontextmenü) zeigt Ambroses
 * Erklärung, ohne die Karte zu spielen, in der Partie wie in der Deckwahl.
 * Weg in die Partie: Deckwahl am Reisebrett mit drei Karten, dann wird das Deck der laufenden
 * Partie im Speicher auf fünf oder sechs Karten erweitert und die Partie fortgesetzt.
 * Mit KARTENHAND_FOTOS=ORDNER legt der Test Fotos hell und dunkel dorthin (nur lokal).
 */
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { liesKartenlehre } from "./abenteuer-lehre";

/** Karten im Besitz, alle während der Partie spielbar. */
const BESITZ = ["fingerzeig", "abzaehlen", "waage", "gefahrenradar", "wasDroht", "auszeit"];
const STAND = {
  ...GRUNDSTAND,
  karten: BESITZ.map((kennung) => ({ kennung, anzahl: 1, erhalten: "2026-11-13T10:00:00.000Z" })),
};
const FOTOS = process.env.KARTENHAND_FOTOS;
/** Kleinste Tippfläche der App (anbindung/faecherlage.ts). */
const TIPPFLAECHE_PX = 44;
/** Etwas länger als der Langdruck (500 ms). */
const HALTEN_MS = 800;
/** Start mit Paket, Deckwahl, Neuladen und Tippen auf jede Karte dauern länger als die Vorgabe. */
const TESTFRIST_MS = 240_000;

test.describe.configure({ timeout: TESTFRIST_MS });

/** Eine Datei derselben Herkunft, auf der keine App läuft (kein Sichern dazwischen). */
const STILLE_SEITE = "/robots.txt";

/**
 * Ersetzt das Deck der laufenden Partie im Speicher; läuft im Browser. Mit `null` nur nachsehen,
 * ob die Partie mit Karten schon gesichert ist. Ausgabe: ob es sie gibt (und geschrieben wurde).
 */
function setzeDeckImBrowser(deck: readonly string[] | null): Promise<boolean> {
  return new Promise<boolean>((fertig, fehler) => {
    const anfrage = indexedDB.open("schach-von-grund-auf");
    anfrage.onerror = () => fehler(anfrage.error);
    anfrage.onsuccess = () => {
      const db = anfrage.result;
      const bereich = db.transaction("nutzerdaten", "readwrite").objectStore("nutzerdaten");
      const lesen = bereich.get("aktuell");
      lesen.onsuccess = () => {
        type Daten = { abenteuer?: { partiekarten?: Record<string, unknown> | null } };
        const alt = lesen.result as Daten | undefined;
        const karten = alt?.abenteuer?.partiekarten;
        if (!alt?.abenteuer || !karten || deck === null) {
          db.close();
          fertig(Boolean(alt?.abenteuer && karten));
          return;
        }
        const neu = { ...alt, abenteuer: { ...alt.abenteuer, partiekarten: { ...karten, deck } } };
        const schreiben = bereich.put(neu, "aktuell");
        schreiben.onsuccess = () => {
          db.close();
          fertig(true);
        };
        schreiben.onerror = () => fehler(schreiben.error);
      };
    };
  });
}

/** Öffnet die Deckwahl über das Reisebrett. */
async function oeffneDeckwahl(seite: Page): Promise<void> {
  await starteMitStand(seite, STAND);
  const hinweis = seite.getByTestId("abenteuer-meldung").getByRole("button", { name: "Weiter" });
  await expect(seite.getByTestId("abenteuer-reisebrettknopf")).toBeVisible({ timeout: 20000 });
  if (await hinweis.isVisible()) await hinweis.click();
  await seite.getByTestId("abenteuer-reisebrettknopf").click();
  await expect(seite.getByTestId("abenteuer-deckwahl")).toBeVisible();
}

/** So lange kann das Duellbild nach dem Aufbau der Partie noch erscheinen (Ladefrist, mit Luft). */
const DUELLBILD_KOMMT_MS = 1500;

/**
 * Wartet das Duellbild ab (anbindung/Duellbild.tsx; nur mit Bilderpaket): Diese Tests tippen auf
 * Bildschirmpunkte, und der erste Tipp übersprang sonst nur das Bild.
 */
async function warteDuellbildAb(seite: Page): Promise<void> {
  const bild = seite.getByTestId("abenteuer-duellbild");
  await bild.waitFor({ state: "visible", timeout: DUELLBILD_KOMMT_MS }).catch(() => undefined);
  await expect(bild).toHaveCount(0);
}

/** In die Partie mit `anzahl` Karten auf der Hand. */
async function partieMitHand(seite: Page, anzahl: number): Promise<void> {
  await oeffneDeckwahl(seite);
  for (const kennung of BESITZ.slice(0, 3)) {
    await seite.getByTestId(`abenteuer-deckkarte-${kennung}`).click();
  }
  await seite.getByTestId("abenteuer-deck-los").click();
  await expect(seite.getByTestId("abenteuer-kartenleiste")).toBeVisible({ timeout: 30000 });
  // Erst warten, bis die App die Partie gesichert hat, dann die App verlassen und auf einer
  // statischen Seite derselben Herkunft schreiben: Lief die App beim Schreiben noch, sicherte sie
  // danach ihren Stand mit drei Karten darüber (flaky in CI, 3 statt 5 Karten, 9.12.2026).
  await expect.poll(() => seite.evaluate(setzeDeckImBrowser, null)).toBe(true);
  await seite.goto(STILLE_SEITE);
  await expect.poll(() => seite.evaluate(setzeDeckImBrowser, BESITZ.slice(0, anzahl))).toBe(true);
  await seite.goto("/app/#abenteuer");
  const weiter = seite.getByRole("button", { name: "Weiterspielen" });
  const leiste = seite.getByTestId("abenteuer-kartenleiste");
  await expect(weiter.or(leiste)).toBeVisible({ timeout: 30000 });
  if (await weiter.isVisible()) await weiter.click();
  await expect(seite.locator(".abenteuer-faecher li")).toHaveCount(anzahl, { timeout: 30000 });
  await warteDuellbildAb(seite);
}

/** Fotos hell und dunkel (nur mit KARTENHAND_FOTOS). */
async function fotos(seite: Page, name: string): Promise<void> {
  if (!FOTOS) return;
  for (const farbe of ["light", "dark"] as const) {
    await seite.emulateMedia({ colorScheme: farbe });
    await seite.waitForTimeout(300);
    await seite.screenshot({
      path: join(FOTOS, `${name}-${farbe === "light" ? "hell" : "dunkel"}.png`),
    });
  }
  await seite.emulateMedia({ colorScheme: "light" });
}

/** Linke Kanten der Karten von links nach rechts. */
async function kanten(seite: Page): Promise<number[]> {
  const kisten = await seite
    .locator(".abenteuer-faecher li")
    .evaluateAll((liste) => liste.map((li) => li.getBoundingClientRect().left));
  return kisten;
}

const FORMATE = [
  { name: "hoch-390", breite: 390, hoehe: 844, anzahl: 5, lage: "faecher" },
  { name: "hoch-320", breite: 320, hoehe: 568, anzahl: 6, lage: "faecher" },
  { name: "quer-844", breite: 844, hoehe: 390, anzahl: 5, lage: null },
  { name: "quer-667", breite: 667, hoehe: 375, anzahl: 5, lage: null },
] as const;

for (const format of FORMATE) {
  test.describe(format.name, () => {
    test.use({ viewport: { width: format.breite, height: format.hoehe }, hasTouch: true });

    test(`${format.anzahl} Karten: jede ist zu tippen`, async ({ page }) => {
      await partieMitHand(page, format.anzahl);
      const faecher = page.locator(".abenteuer-faecher");
      if (format.lage) await expect(faecher).toHaveAttribute("data-lage", format.lage);
      // Ohne Pergament und Rahmen: Der Fächer liegt direkt auf Navy (Frage des Autors 9.12.2026).
      await expect(page.getByTestId("abenteuer-kartenleiste")).toHaveCSS(
        "background-color",
        "rgba(0, 0, 0, 0)",
      );
      const lage = await faecher.getAttribute("data-lage");
      console.log(`${format.name}: ${format.anzahl} Karten als ${lage}`);
      const links = await kanten(page);
      for (let i = 1; i < links.length; i++) {
        expect((links[i] ?? 0) - (links[i - 1] ?? 0)).toBeGreaterThanOrEqual(TIPPFLAECHE_PX - 2);
      }
      await fotos(page, `nachher-${format.name}`);
      // Jede Karte öffnet beim Tippen auf ihren sichtbaren Streifen ihren Kartenblick.
      for (const kennung of BESITZ.slice(0, format.anzahl)) {
        const karte = page.getByTestId(`abenteuer-karte-${kennung}`);
        const kiste = await karte.boundingBox();
        if (!kiste) throw new Error(`Karte ${kennung} nicht sichtbar`);
        await page.mouse.click(kiste.x + TIPPFLAECHE_PX / 2, kiste.y + kiste.height / 2);
        await expect(page.getByTestId("abenteuer-karte-gross")).toHaveAttribute(
          "data-karte",
          kennung,
        );
        await page.getByTestId("abenteuer-karte-zurueck").click();
        await expect(page.getByTestId("abenteuer-karte-gross")).toHaveCount(0);
      }
    });
  });
}

test.describe("Langdruck", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("zeigt die Erklärung in der Partie, ohne die Karte zu spielen", async ({ page }) => {
    await partieMitHand(page, 5);
    const karte = page.getByTestId("abenteuer-karte-waage");
    const kiste = await karte.boundingBox();
    if (!kiste) throw new Error("Waage nicht sichtbar");
    await page.mouse.move(kiste.x + TIPPFLAECHE_PX / 2, kiste.y + kiste.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(HALTEN_MS);
    await page.mouse.up();
    const lehre = page.getByTestId("abenteuer-kartenlehre");
    await expect(lehre).toHaveAttribute("data-karte", "waage");
    await expect(page.getByTestId("abenteuer-karte-gross")).toHaveCount(0);
    await expect(page.getByTestId("abenteuer-kartenlehre-brett")).toBeVisible();
    await fotos(page, "nachher-lehre-hoch-390");
    await page.getByTestId("abenteuer-kartenlehre-weiter").click();
    await expect(page.getByTestId("abenteuer-kartenlehre-hinweis")).toBeVisible();
    await expect(page.getByTestId("abenteuer-kartenlehre-weiter")).toHaveText("Verstanden");
    await page.getByTestId("abenteuer-kartenlehre-weiter").click();
    await expect(lehre).toHaveCount(0);
    // Nicht gespielt: Die Waage ist weiter spielbar.
    await expect(karte).toHaveAccessibleName(/spielbar/);
    // Das Kontextmenü (Tastatur, rechte Maustaste) öffnet dieselbe Erklärung.
    await page
      .getByTestId("abenteuer-karte-fingerzeig")
      .click({ button: "right", position: { x: 20, y: 40 } });
    await expect(lehre).toHaveAttribute("data-karte", "fingerzeig");
    await page.keyboard.press("Escape");
    await expect(lehre).toHaveCount(0);
    await expect(page.getByTestId("abenteuer-karte-gross")).toHaveCount(0);
  });

  test("zeigt die Erklärung in der Deckwahl, ohne die Karte zu wählen", async ({ page }) => {
    await oeffneDeckwahl(page);
    const karte = page.getByTestId("abenteuer-deckkarte-abzaehlen");
    const kiste = await karte.boundingBox();
    if (!kiste) throw new Error("Abzählen nicht sichtbar");
    await page.mouse.move(kiste.x + kiste.width / 2, kiste.y + kiste.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(HALTEN_MS);
    await page.mouse.up();
    const lehre = page.getByTestId("abenteuer-kartenlehre");
    await expect(lehre).toHaveAttribute("data-karte", "abzaehlen");
    await expect(page.getByTestId("abenteuer-kartenlehre-brett")).toBeVisible();
    await fotos(page, "nachher-lehre-deckwahl");
    await liesKartenlehre(page, "abzaehlen");
    await expect(page.getByTestId("abenteuer-deck-los")).not.toContainText("Mit 1 Karte");
  });
});
