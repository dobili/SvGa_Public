/**
 * Funktion E (5.12.2026): eigene Partien von Lichess oder Chess.com holen. Beide Schnittstellen
 * sind mit page.route nachgestellt (kein echtes Netz, erfundene Namen): Erst der Knopf fragt an,
 * die Liste erscheint mit Gegner, Ergebnis, Datum, Bedenkzeit und Farbe, eine Variante wird
 * übersprungen und gezählt, die Übernahme legt die Partien in „Deine Partien“. Dazu die Meldungen
 * für einen unbekannten Namen (404) und ohne Netz, „Namen vergessen“, der Datenschutzabsatz in
 * „Deine Daten“ und dass der Service Worker keine Antwort der Plattformen zwischenspeichert.
 */
import { expect, test, type Page } from "@playwright/test";
import { eintrag, spielePartienEin } from "./auswertungpartie";
import { oeffneEinstellungsseite, oeffneProfilseite, starteImBrowser } from "./hilfen";

const LICHESS = "https://lichess.org/api/games/user/**";
const CHESSCOM = "https://api.chess.com/pub/player/**";
const ENGINE_FRIST = 60_000;

/** Eine Partie im PGN von Lichess. */
function lichessPartie(
  id: string,
  weiss: string,
  schwarz: string,
  minute: number,
  variante = "Standard",
) {
  const ergebnis = "1-0";
  return `[Event "Rated blitz game"]
[Site "https://lichess.org/game/${id}"]
[Date "2026.11.25"]
[UTCDate "2026.11.25"]
[UTCTime "19:${minute}:00"]
[White "${weiss}"]
[Black "${schwarz}"]
[Result "${ergebnis}"]
[GameId "${id}"]
[Variant "${variante}"]
[TimeControl "180+2"]
[Termination "Normal"]

1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# ${ergebnis}`;
}

const LICHESS_ANTWORT = [
  lichessPartie("cccc3333", "Probe_Leser", "Gegner_Drei", 58, "Chess960"),
  lichessPartie("bbbb2222", "Gegner_Zwei", "probe_leser", 55),
  lichessPartie("aaaa1111", "Probe_Leser", "Gegnerin_Eins", 50),
].join("\n\n\n");

/** Zählt die Anfragen an fremde Server, damit nichts ohne Knopfdruck hinausgeht. */
function zaehleFremde(seite: Page): { anzahl: number } {
  const zaehler = { anzahl: 0 };
  seite.on("request", (anfrage) => {
    const host = new URL(anfrage.url()).host;
    if (host === "lichess.org" || host === "api.chess.com") zaehler.anzahl += 1;
  });
  return zaehler;
}

/** Öffnet im Profil den Abschnitt „Von Lichess oder Chess.com holen“. */
async function oeffneAbruf(seite: Page) {
  await oeffneProfilseite(seite, "partien");
  await seite
    .getByRole("button", { name: "Von Lichess oder Chess.com holen", exact: true })
    .click();
  return seite.getByTestId("partienabruf");
}

test("Lichess: Liste erst auf Knopfdruck, Variante gezählt, zwei Partien übernommen", async ({
  page,
}) => {
  const fremde = zaehleFremde(page);
  await page.route(LICHESS, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/x-chess-pgn",
      headers: { "access-control-allow-origin": "*" },
      body: LICHESS_ANTWORT,
    }),
  );
  await starteImBrowser(page);
  const abruf = await oeffneAbruf(page);
  await abruf.getByLabel("Dein Benutzername").fill("Probe_Leser");
  expect(fremde.anzahl).toBe(0);
  await abruf.getByRole("button", { name: "Partien holen" }).click();
  const liste = page.getByTestId("abrufliste");
  await expect(liste.getByRole("checkbox")).toHaveCount(2);
  await expect(liste).toContainText("gegen Gegnerin_Eins");
  await expect(liste).toContainText("Sieg · 25.11.2026 · 3+2 · Weiß");
  await expect(liste).toContainText("Niederlage");
  await expect(page.getByTestId("abruf-uebersprungen")).toContainText(
    "1 Partie in einer Variante (etwa Chess960) übersprungen.",
  );
  expect(fremde.anzahl).toBe(1);
  await liste.screenshot({ path: "test-results/bilder/partienabruf.png" });
  await liste.getByRole("button", { name: "Alle wählen" }).click();
  await liste.getByRole("button", { name: "Übernehmen (2)" }).click();
  await expect(liste.getByRole("status")).toContainText("2 Partien übernommen");
  await expect(liste.getByRole("checkbox", { name: /schon in deinen Partien/ })).toHaveCount(2);
  const eintraege = page.locator(".partienliste li.partieeintrag");
  await expect(eintraege).toHaveCount(2);
  await expect(eintraege.first().locator(".partie-wer-name")).toHaveText("Gegner_Zwei");
  // Kein Zwischenspeicher des Service Workers hält eine Antwort der Plattform.
  const gespeichert = await page.evaluate(async () => {
    const adressen: string[] = [];
    for (const name of await caches.keys()) {
      const speicher = await caches.open(name);
      adressen.push(...(await speicher.keys()).map((r) => r.url));
    }
    return adressen.filter((a) => a.includes("lichess.org") || a.includes("chess.com"));
  });
  expect(gespeichert).toEqual([]);
});

test("Chess.com: eine Partie übernehmen öffnet sie zur Auswertung; Name gemerkt und vergessen", async ({
  page,
}) => {
  test.setTimeout(ENGINE_FRIST * 2);
  const archiv = "https://api.chess.com/pub/player/probe_leser/games/2026/12";
  const pgn = lichessPartie("x", "Probe_Leser", "Gegner_Cc", 40).replace(/\[GameId.*\n/, "");
  await page.route(CHESSCOM, (route) => {
    const adresse = route.request().url();
    const body = adresse.endsWith("/archives")
      ? { archives: [archiv] }
      : {
          games: [
            { uuid: "probe-1", rules: "chess", url: "https://www.chess.com/game/live/1", pgn },
          ],
        };
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "access-control-allow-origin": "*" },
      body: JSON.stringify(body),
    });
  });
  await starteImBrowser(page);
  let abruf = await oeffneAbruf(page);
  await abruf.getByRole("radio", { name: "Chess.com" }).click();
  await abruf.getByLabel("Dein Benutzername").fill("Probe_Leser");
  await abruf.getByLabel("Dein Benutzername").press("Enter");
  const liste = page.getByTestId("abrufliste");
  await liste.getByRole("checkbox", { name: /gegen Gegner_Cc/ }).check();
  await liste.getByRole("button", { name: "Übernehmen (1)" }).click();
  await expect(page.getByTestId("partieende")).toContainText("Matt", { timeout: ENGINE_FRIST });
  abruf = await oeffneAbruf(page);
  await expect(abruf.getByRole("radio", { name: "Chess.com" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  await expect(abruf.getByLabel("Dein Benutzername")).toHaveValue("Probe_Leser");
  await abruf.getByRole("button", { name: "Namen vergessen" }).click();
  await expect(abruf.getByLabel("Dein Benutzername")).toHaveValue("");
  expect(await page.evaluate(() => localStorage.getItem("svga.partienabruf.name"))).toBeNull();
});

test("Fehlermeldungen: unbekannter Name (404) und offline", async ({ page, context }) => {
  await page.route(LICHESS, (route) =>
    route.fulfill({ status: 404, headers: { "access-control-allow-origin": "*" }, body: "" }),
  );
  await starteImBrowser(page);
  const abruf = await oeffneAbruf(page);
  await abruf.getByLabel("Dein Benutzername").fill("niemand_xy");
  await abruf.getByRole("button", { name: "Partien holen" }).click();
  await expect(page.getByTestId("abruf-fehler")).toHaveText(
    "Lichess kennt keinen Spieler „niemand_xy“. Stimmt die Schreibweise?",
  );
  await context.setOffline(true);
  await abruf.getByRole("button", { name: "Partien holen" }).click();
  await expect(page.getByTestId("abruf-fehler")).toContainText("Du bist offline.");
  await context.setOffline(false);
});

test("Deine Daten: Datenschutzabsatz zum Holen der Partien mit beiden Links", async ({ page }) => {
  await starteImBrowser(page);
  await oeffneEinstellungsseite(page, "Deine Daten");
  const absatz = page.getByTestId("datenschutz-abruf");
  await expect(absatz).toContainText("Gesendet wird dabei nur der Benutzername");
  await expect(absatz.getByRole("link", { name: "Datenschutz bei Lichess" })).toHaveAttribute(
    "href",
    "https://lichess.org/privacy",
  );
  await expect(absatz.getByRole("link", { name: "Datenschutz bei Chess.com" })).toHaveAttribute(
    "href",
    "https://www.chess.com/legal/privacy",
  );
});

test("Grenze von 50 Partien: Hinweis, wenn die Auswahl ältere Partien verdrängt", async ({
  page,
}) => {
  await page.route(LICHESS, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/x-chess-pgn",
      headers: { "access-control-allow-origin": "*" },
      body: LICHESS_ANTWORT,
    }),
  );
  await starteImBrowser(page);
  const SCHON_GESPEICHERT = 49;
  const alt = Array.from({ length: SCHON_GESPEICHERT }, (_, i) => {
    const e = eintrag();
    return { ...e, partie: { ...e.partie, id: `alt-${i}` } };
  });
  await spielePartienEin(page, alt);
  const abruf = await oeffneAbruf(page);
  await abruf.getByLabel("Dein Benutzername").fill("Probe_Leser");
  await abruf.getByRole("button", { name: "Partien holen" }).click();
  const liste = page.getByTestId("abrufliste");
  await liste.getByRole("checkbox").first().check();
  await expect(page.getByTestId("abruf-grenze")).toHaveCount(0);
  await liste.getByRole("button", { name: "Alle wählen" }).click();
  await expect(page.getByTestId("abruf-grenze")).toContainText(
    "höchstens 50 Partien gespeichert: Dafür fällt eine ältere weg",
  );
});
