/**
 * Oberflächentests des Spielerprofils (0.2.140): Name und Porträt (seit 6.12.2026 aus der
 * Porträtsammlung, nach Altersgruppe) festlegen, das
 * übersteht das Neuladen und erscheint in der Partie an der eigenen Uhr. Seit 26.10.2026 dazu der
 * Maßstab der Wertung (Lichess oder umgerechnet auf chess.com und FIDE); seit dem Profil neu
 * (31.10.2026) drei Kacheln und der Maßstab in den Einstellungen.
 */
import { expect, test, type Page } from "@playwright/test";
import { oeffneProfil, oeffneProfilseite, starteImBrowser } from "./hilfen";
import { spieleVorschlag, vorschlagskarte } from "./spielenhilfen";

test("Profil: Name und Porträt festlegen, in der Partie sichtbar", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneProfil(page);
  await expect(page.getByTestId("profilname")).toHaveText("Noch ohne Namen");
  await page.getByRole("button", { name: "Name und Porträt" }).click();
  await page.getByLabel("Dein Name (freiwillig)").fill("Dana");
  await page.getByRole("radio", { name: "Auswählen" }).click();
  // Erst die Altersgruppe, dann eines ihrer 24 Porträts; die Vorschau zeigt es gleich.
  await expect(page.getByTestId("profileditor").locator(".portraetkachel")).toHaveCount(24);
  await page.getByRole("radio", { name: "Kinder", exact: true }).click();
  await page.getByTitle("Mädchen, zwei Zöpfe").click();
  await expect(
    page.getByTestId("profileditor").getByTestId("spielerbild").locator("img"),
  ).toHaveAttribute("src", /gegner\/sammlung\/bild-001\.png$/);
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByTestId("profilname")).toHaveText("Dana");
  await page.reload();
  await oeffneProfil(page);
  await expect(page.getByTestId("profilname")).toHaveText("Dana");
  await expect(page.getByTestId("profilkarte").locator("img")).toHaveCount(1);
  // In der Partie steht der eigene Name an der eigenen Uhr.
  await page
    .getByRole("navigation", { name: "Hauptbereiche" })
    .getByRole("button", { name: "Spielen" })
    .click();
  await spieleVorschlag(page);
  await expect(page.getByTestId("partie-spielername")).toHaveText("Dana");
});

test("Profil: ein Porträt aus der Auswahl und wieder kein Bild", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneProfil(page);
  await page.getByRole("button", { name: "Name und Porträt" }).click();
  await page.getByRole("radio", { name: "Auswählen" }).click();
  await page.getByTestId("profileditor").locator(".portraetkachel").nth(5).click();
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByTestId("profilkarte").locator("img")).toHaveAttribute(
    "src",
    /gegner\/sammlung\/bild-\d{3}\.png$/,
  );
  await page.getByRole("button", { name: "Name und Porträt" }).click();
  await page.getByRole("radio", { name: "Kein Bild" }).click();
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByTestId("profilkarte").locator("img")).toHaveCount(0);
});

test("Profil: Porträt eines besiegten Bots als Belohnung, die übrigen gesperrt", async ({
  page,
}) => {
  await starteImBrowser(page);
  const besiegt = { blitz: ["ella"], rapid: [], classical: [] };
  await expect.poll(() => page.evaluate(schreibeSpiel, { besiegt })).toBe(true);
  await page.reload();
  await oeffneProfil(page);
  await page.getByRole("button", { name: "Name und Porträt" }).click();
  await page.getByRole("radio", { name: "Auswählen" }).click();
  await page.getByRole("radio", { name: "Besiegte Bots" }).click();
  await expect(page.getByTestId("botbild-hinweis")).toContainText(/^1 von \d+ Bots besiegt/);
  await expect(page.locator(".portraetkachel-gesperrt").first()).toBeDisabled();
  await page.getByRole("radio", { name: "Ella", exact: true }).click();
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByTestId("profilkarte").locator("img")).toHaveAttribute(
    "src",
    /gegner\/bots\/ella\.png$/,
  );
});

/** Gewertete Partien zum Einspielen: einmal Klassisch (unter der FIDE-Tabelle), zweimal Schnellschach. */
const WERTUNGSPUNKTE = [
  { partieId: "w1", zeit: "2026-10-20T10:00:00.000Z", tempo: "classical", wertung: 1500 },
  { partieId: "w2", zeit: "2026-10-21T10:00:00.000Z", tempo: "rapid", wertung: 1660 },
  { partieId: "w3", zeit: "2026-10-22T10:00:00.000Z", tempo: "rapid", wertung: 1680 },
].map((p) => ({ ...p, gegner: 1500, ergebnis: 1, phasen: {} }));

/**
 * Schreibt Felder in den Spielstand (`spiel`) des gespeicherten Stands; false, solange die App ihn
 * nicht gespeichert hat. Beispiel: { wertung: WERTUNGSPUNKTE }.
 */
function schreibeSpiel(felder: Record<string, unknown>): Promise<boolean> {
  return new Promise<boolean>((fertig, fehler) => {
    const anfrage = indexedDB.open("schach-von-grund-auf");
    anfrage.onerror = () => fehler(anfrage.error);
    anfrage.onsuccess = () => {
      const db = anfrage.result;
      const bereich = db.transaction("nutzerdaten", "readwrite").objectStore("nutzerdaten");
      const lesen = bereich.get("aktuell");
      lesen.onsuccess = () => {
        const stand = lesen.result as { spiel?: Record<string, unknown> } | undefined;
        if (!stand?.spiel) {
          db.close();
          fertig(false);
          return;
        }
        const schreiben = bereich.put(
          { ...stand, spiel: { ...stand.spiel, ...felder } },
          "aktuell",
        );
        schreiben.onsuccess = () => {
          db.close();
          fertig(true);
        };
        schreiben.onerror = () => fehler(schreiben.error);
      };
    };
  });
}

/** Spielt die Wertungspunkte in IndexedDB ein (Eintrag „aktuell“) und lädt neu. */
async function spieleWertungEin(page: Page): Promise<void> {
  await expect.poll(() => page.evaluate(schreibeSpiel, { wertung: WERTUNGSPUNKTE })).toBe(true);
  await page.reload();
}

test("Profil: Wertung in drei Kacheln, Kurve und Zahl im Maßstab der Einstellungen", async ({
  page,
}) => {
  await starteImBrowser(page);
  await spieleWertungEin(page);
  await oeffneProfilseite(page, "wertung");
  const karte = page.getByTestId("wertung");
  // Seit dem Profil neu (31.10.2026): drei Kacheln, Blitz ohne Partie geschätzt.
  await expect(karte.getByTestId("wertung-zahl-rapid")).toHaveText("1680");
  await expect(karte.getByTestId("wertung-kachel-rapid")).toHaveAttribute("aria-pressed", "true");
  await expect(karte.getByTestId("wertung-kachel-rapid")).toContainText("2 Partien");
  await expect(karte.getByTestId("wertung-zahl-blitz")).toHaveText(/^≈ \d{3,4}$/);
  await expect(karte.getByTestId("wertung-kachel-blitz")).toContainText("geschätzt");
  await expect(karte.getByTestId("wertung-vorlaeufig")).toHaveText("vorläufig · 2 von 10");
  await expect(karte.getByTestId("massstabwahl")).toHaveCount(0);
  await karte.getByTestId("wertung-kachel-blitz").click();
  await expect(karte.getByTestId("wertung-schaetzung")).toContainText(
    "Deine erste gewertete Partie in Blitz ersetzt die Schätzung.",
  );
  // Der Maßstab steht in den Einstellungen (Seite „Bots und Wertung“) und gilt danach überall.
  await page.goBack();
  await page.getByRole("button", { name: "Einstellungen" }).click();
  await page.getByRole("button", { name: /^Bots und Wertung/ }).click();
  const massstab = page.getByRole("radiogroup", { name: "Maßstab der Wertung" });
  await massstab.getByRole("radio", { name: "Chess.com" }).click();
  await page.reload();
  await oeffneProfilseite(page, "wertung");
  await expect(karte.getByTestId("wertung-massstab")).toHaveText(
    "Zahlen wie bei Chess.com · ändern in den Einstellungen",
  );
  await expect(karte.getByTestId("wertung-zahl-rapid")).toHaveText(/^\d{3,4}$/);
  await expect(karte.getByTestId("wertung-bereich")).toHaveText(
    /^Bereich \d{3,4}–\d{3,4} · Chess\.com Schnellschach$/,
  );
  await expect(karte.getByTestId("wertungskurve")).toBeVisible();
  await page.setViewportSize({ width: 400, height: 900 });
  await karte.screenshot({ path: "test-results/bilder/wertung-kacheln.png" });
  // Klassisch 1500 liegt unter der FIDE-Tabelle: „unter 1660“ (seit 0.3.159 statt „–“) und die Grenze.
  await page.goBack();
  await page.getByRole("button", { name: "Einstellungen" }).click();
  await page.getByRole("button", { name: /^Bots und Wertung/ }).click();
  await massstab.getByRole("radio", { name: "FIDE" }).click();
  await page.reload();
  await oeffneProfilseite(page, "wertung");
  await karte.getByTestId("wertung-kachel-classical").click();
  await expect(karte.getByTestId("wertung-zahl-classical")).toHaveText("unter 1660");
  await expect(karte.getByTestId("massstab-ausserhalb")).toHaveText(
    "FIDE erst ab etwa 1730 (Lichess Klassisch)",
  );
  // Die Wahl gilt auch in „Deine Spielstärke“ darunter (seit 22.12.2026 hier statt auf Spielen).
  const kachel = page.getByTestId("letzte-spielstaerke-rapid");
  await expect(kachel).toContainText("FIDE");
  await expect(kachel).toContainText(/Wertung \d{3,4}–\d{3,4}/);
  await page.getByTestId("letzte-spielstaerke").getByRole("radio", { name: "Lichess" }).click();
  await expect(kachel).toContainText("Wertung 1680");
});

test("Profil: ohne gewertete Partie lädt die Wertungskarte zur ersten Partie ein", async ({
  page,
}) => {
  await starteImBrowser(page);
  await oeffneProfilseite(page, "wertung");
  await expect(page.getByTestId("wertung-einladung")).toContainText("Noch keine Wertung.");
  // Weniger Text P2 (31.10.2026): die Regeln stehen im ⓘ neben „Deine Wertung“.
  await expect(page.getByTestId("wertung")).not.toContainText("mindestens zehn Züge");
  await page.getByRole("button", { name: "Erklärung: Deine Wertung" }).click();
  await expect(page.getByTestId("wertung")).toContainText("mindestens zehn Züge");
  await page.getByTestId("wertung").getByRole("button", { name: "Erste Partie" }).click();
  await expect(vorschlagskarte(page).getByRole("button", { name: /^Spielen/ })).toBeVisible();
});
