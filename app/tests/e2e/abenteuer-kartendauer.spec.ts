/**
 * Karten mit Wirkdauer und Einsätzen (Wünsche des Autors, 7.12.2026, regeln/kartendauer.ts): Das
 * Gefahrenradar markiert in einer festen Stellung nur den hängenden Springer und bleibt nach dem
 * eigenen Zug aktiv („4 Züge“), die Waage zeigt nach dem Ausspielen „2/3“, die Endspielfibel bietet
 * drei Seiten zur Wahl, Abzählen zählt auf der angetippten Figur, der Röntgenblick lässt sich aus-
 * und einblenden. Hochformat 390 × 844.
 * Weg in die Partie: Deckwahl am Reisebrett, dann werden Deck, Startstellung und eigene Farbe der
 * laufenden Partie im Speicher gesetzt und die Partie fortgesetzt.
 * Mit KARTENDAUER_FOTOS=ORDNER legt der Test Fotos dorthin (nur lokal, nie ins Repository).
 */
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { brettbild, waehleZug } from "./abenteuer-brettzug";

/** Das Deck der Partie (fünf Karten, R24). */
const DECK = ["gefahrenradar", "waage", "endspielfibel", "abzaehlen", "roentgenblick"];
/** Alle schon erklärt: Die Kartenlehre steht nicht vor der Wirkung. */
const standMit = (deck: string[]) => ({
  ...GRUNDSTAND,
  karten: deck.map((kennung) => ({ kennung, anzahl: 1, erhalten: "2026-12-07T10:00:00.000Z" })),
  erklaerteKarten: deck,
});
/**
 * Weiß am Zug: Der schwarze Läufer b4 greift den ungedeckten Springer c3 an (und fesselt ihn), der
 * Springer f6 den Bauern e4, der deshalb auch hängt. Kapitel 1: Angreifer und Verteidiger zählen.
 */
const STELLUNG = "r1bqk2r/pppp1ppp/2n2n2/8/1b1PP3/1PN5/P4PPP/R1BQKBNR w KQkq - 0 6";
/** Züge des Spielers, der erste, der geht, wird gespielt (die Antworten des Bots sind offen). */
const ZUEGE: readonly (readonly [string, string])[] = [
  // Erst entwickeln: Nur mit Randbauern war der Held nach vier Zügen matt (Dxf2, 23.12.2026).
  ["g1", "f3"],
  ["f1", "e2"],
  ["a2", "a3"],
  ["h2", "h3"],
  ["g2", "g3"],
  ["a3", "a4"],
  ["h3", "h4"],
  ["g3", "g4"],
  // Im Schach (etwa nach Lxc3+): dazwischenziehen oder den König ziehen.
  ["c1", "d2"],
  ["d1", "d2"],
  ["e1", "e2"],
  ["e1", "f2"],
];
const FOTOS = process.env.KARTENDAUER_FOTOS;
/** Der Notstand der App im Gerätespeicher (Vorsilbe aus app/merker.ts, Name aus notstand.ts). */
const NOTSTAND = "svga.notstand";
/** Die Engine des Gegners rechnet; so lange darf sie für einen Zug brauchen. */
const ENGINE_FRIST = 30000;
const TESTFRIST_MS = 300_000;

test.describe.configure({ timeout: TESTFRIST_MS });
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

/** Setzt Deck, Stellung und Farbe der laufenden Partie im Speicher; läuft im Browser. */
function setzePartieImBrowser(angaben: { deck: string[]; fen: string }): Promise<boolean> {
  return new Promise<boolean>((fertig, fehler) => {
    const anfrage = indexedDB.open("schach-von-grund-auf");
    anfrage.onerror = () => fehler(anfrage.error);
    anfrage.onsuccess = () => {
      const db = anfrage.result;
      const bereich = db.transaction("nutzerdaten", "readwrite").objectStore("nutzerdaten");
      const lesen = bereich.get("aktuell");
      lesen.onsuccess = () => {
        type Roh = Record<string, Record<string, unknown> | undefined>;
        const alt = lesen.result as Roh | undefined;
        const karten = alt?.abenteuer?.partiekarten as Record<string, unknown> | undefined;
        const partie = alt?.spiel?.laufend as Record<string, unknown> | undefined;
        if (!alt?.abenteuer || !karten || !partie) {
          db.close();
          fertig(false);
          return;
        }
        const einstellung = partie.einstellung as Record<string, unknown>;
        const neu = {
          ...alt,
          abenteuer: {
            ...alt.abenteuer,
            partiekarten: { ...karten, deck: angaben.deck, gespielt: [], letzterHalbzug: null },
          },
          spiel: {
            ...alt.spiel,
            laufend: {
              ...partie,
              zuege: [],
              einstellung: { ...einstellung, startFen: angaben.fen, eigeneFarbe: "white" },
            },
          },
        };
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

/** In die Partie mit dem Deck und der festen Stellung. */
async function partieMitDeck(seite: Page, deck: string[] = DECK): Promise<void> {
  await starteMitStand(seite, standMit(deck));
  const hinweis = seite.getByTestId("abenteuer-meldung").getByRole("button", { name: "Weiter" });
  await expect(seite.getByTestId("abenteuer-reisebrettknopf")).toBeVisible({ timeout: 20000 });
  if (await hinweis.isVisible()) await hinweis.click();
  await seite.getByTestId("abenteuer-reisebrettknopf").click();
  await expect(seite.getByTestId("abenteuer-deckwahl")).toBeVisible();
  await seite.getByTestId(`abenteuer-deckkarte-${deck[0]}`).click();
  await seite.getByTestId("abenteuer-deck-los").click();
  await expect(seite.getByTestId("abenteuer-kartenleiste")).toBeVisible({ timeout: 30000 });
  const angaben = { deck, fen: STELLUNG };
  // Erst die App verlassen, dann schreiben: Sonst speichert die laufende App ihren Stand danach
  // noch einmal und überschreibt das Deck (Lauf in Actions 19.12.2026: 1 statt 5 Karten im Fächer).
  // Die Lizenzdatei liegt auf derselben Herkunft, also mit derselben IndexedDB.
  await seite.goto("/lizenzen/gpl-3.0.txt");
  await expect.poll(() => seite.evaluate(setzePartieImBrowser, angaben)).toBe(true);
  // Zieht der Gegner genau beim Verlassen, rettet die App seinen Zug als Notstand
  // (speicher/notstand.ts) und holt beim Laden die ausgeloste Partie zurück (23.12.2026).
  await seite.evaluate((merker) => localStorage.removeItem(merker), NOTSTAND);
  // Von der Lizenzseite aus lädt das die App; ein zweites Laden träfe manchmal mitten in den Sprung.
  await seite.goto("/app/#abenteuer");
  const weiter = seite.getByRole("button", { name: "Weiterspielen" });
  const leiste = seite.getByTestId("abenteuer-kartenleiste");
  await expect(weiter.or(leiste)).toBeVisible({ timeout: 30000 });
  if (await weiter.isVisible()) await weiter.click();
  await expect(seite.locator(".abenteuer-faecher li")).toHaveCount(deck.length, { timeout: 30000 });
  // Es ist wirklich die feste Stellung, nicht die ausgeloste Partie.
  await expect(seite.locator('.brett [data-feld="c3"]')).toHaveAttribute(
    "aria-label",
    "c3, Springer (Weiß)",
  );
}

/** Ein Foto (nur mit KARTENDAUER_FOTOS). */
async function foto(seite: Page, name: string): Promise<void> {
  if (FOTOS) await seite.screenshot({ path: join(FOTOS, `${name}.png`) });
}

/** Öffnet eine Karte im Fächer (Tipp auf ihren sichtbaren Streifen). */
async function oeffne(seite: Page, kennung: string): Promise<void> {
  const karte = seite.getByTestId(`abenteuer-karte-${kennung}`);
  const kiste = await karte.boundingBox();
  if (!kiste) throw new Error(`Karte ${kennung} nicht sichtbar`);
  await seite.mouse.click(kiste.x + 20, kiste.y + kiste.height / 2);
  await expect(seite.getByTestId("abenteuer-karte-gross")).toHaveAttribute("data-karte", kennung);
}

/** Öffnet eine Karte und drückt einen Knopf des Kartenblicks. */
async function knopf(seite: Page, kennung: string, testid: string): Promise<void> {
  await oeffne(seite, kennung);
  await seite.getByTestId(testid).click();
  await expect(seite.getByTestId("abenteuer-karte-gross")).toHaveCount(0);
}

/**
 * Tippt eine aktive Karte mit Schalter an: Sie schaltet direkt um, ohne herausgehoben zu werden
 * (Wunsch des Autors, 7.12.2026).
 */
async function schalte(seite: Page, kennung: string): Promise<void> {
  const kiste = await seite.getByTestId(`abenteuer-karte-${kennung}`).boundingBox();
  if (!kiste) throw new Error(`Karte ${kennung} nicht sichtbar`);
  await seite.mouse.click(kiste.x + 20, kiste.y + kiste.height / 2);
  await expect(seite.getByTestId("abenteuer-karte-gross")).toHaveCount(0);
}

/** Lädt die Seite neu und setzt die laufende Partie fort. */
async function ladeNeu(seite: Page): Promise<void> {
  await seite.reload();
  const weiter = seite.getByRole("button", { name: "Weiterspielen" });
  const leiste = seite.getByTestId("abenteuer-kartenleiste");
  await expect(weiter.or(leiste)).toBeVisible({ timeout: 30000 });
  if (await weiter.isVisible()) await weiter.click();
  await expect(leiste).toBeVisible({ timeout: 30000 });
}

/** Tippt den ersten spielbaren Zug aus ZUEGE, ohne zu warten, ob er gespielt wird. */
async function tippeZug(seite: Page): Promise<readonly [string, string]> {
  const [von, nach] = waehleZug(await brettbild(seite), "white", ZUEGE);
  const figur = seite.locator(`.brett [data-feld="${von}"]`);
  await figur.click();
  await expect(figur).toHaveAttribute("aria-pressed", "true");
  await seite.locator(`.brett [data-feld="${nach}"]`).click();
  return [von, nach];
}

/** Wartet, bis der Spieler am Zug ist, zieht und wartet auf die Antwort des Gegners. */
async function ziehe(seite: Page): Promise<void> {
  const status = seite.getByTestId("partiestatus");
  await expect(status).toHaveText("Du bist am Zug.", { timeout: ENGINE_FRIST });
  const [von, nach] = await tippeZug(seite);
  const figur = seite.locator(`.brett [data-feld="${von}"]`);
  await expect(figur, `Zug ${von} nach ${nach}`).toHaveAttribute("aria-label", von);
  await expect(status).toHaveText("Du bist am Zug.", { timeout: ENGINE_FRIST });
}

/**
 * Der Satz des Gefahrenradars gehört zur gezeigten Stellung: „Rot mit „!““ nur, wenn auf dem Brett
 * ein „!“ steht, sonst „keine deiner Figuren in Gefahr“ (bis 25.12.2026 blieb der alte stehen).
 */
async function pruefeRadarsatz(seite: Page): Promise<void> {
  const zeile = seite.getByTestId("abenteuer-gefahrenradar-zeile");
  await expect(zeile).toBeVisible();
  const gefahr =
    (await seite.locator('[data-karte="gefahrenradar"].abenteuer-brettzeichen-zeile').count()) > 0;
  await expect(zeile).toContainText(gefahr ? "Rot mit „!“" : "keine deiner Figuren in Gefahr");
}

test("Karten wirken über mehrere Züge, mit Einsätzen und Wahl", async ({ page }) => {
  await partieMitDeck(page);
  await expect(page.getByTestId("partiestatus")).toHaveText("Du bist am Zug.", {
    timeout: ENGINE_FRIST,
  });

  // Endspielfibel: drei Seiten zur Wahl, noch nicht gespielt.
  await oeffne(page, "endspielfibel");
  for (const w of ["k9-turmbegriffe", "k8-opposition", "k8-schluesselfelder"])
    await expect(page.getByTestId(`abenteuer-karte-ausspielen-${w}`)).toBeEnabled();
  await expect(page.getByTestId("abenteuer-karte-ausspielen-k8-opposition")).toHaveText(
    "Opposition",
  );
  // Das Einblenden der Karte abwarten (sonst ist sie auf dem Foto halb durchsichtig).
  await page.waitForTimeout(600);
  await foto(page, "1-endspielfibel-wahl");
  // „Hier nicht“ (R24, 25.12.2026): Mit Figuren am Brett gibt es keine Opposition. Die Karte sagt
  // nur das, bleibt ungespielt, und im selben Zug darf gleich eine andere folgen.
  await page.getByTestId("abenteuer-karte-ausspielen-k8-opposition").click();
  await expect(page.getByTestId("abenteuer-karte-meldung")).toContainText("Hier nicht:");
  await expect(page.getByTestId("abenteuer-karte-rest-endspielfibel")).toHaveCount(0);
  await expect(page.getByTestId("abenteuer-karte-endspielfibel")).toHaveAttribute(
    "data-ansicht",
    "hell",
  );
  await foto(page, "1b-hier-nicht");

  // Gefahrenradar: nur die hängenden Figuren, 5 Züge aktiv.
  await knopf(page, "gefahrenradar", "abenteuer-karte-ausspielen");
  await expect(page.getByTestId("abenteuer-karte-rest-gefahrenradar")).toHaveText("5 Züge");
  await expect(page.getByTestId("abenteuer-gefahrenradar-zeile")).toContainText("Rot mit „!“");
  // Die Zeichenerklärung steht in der Schriftfarbe der Leiste (Kartenprobe 25.12.2026: dunkel auf
  // dunkel, nicht zu lesen).
  const farbe = (ort: Locator) => ort.evaluate((e) => getComputedStyle(e).color);
  expect(await farbe(page.locator(".abenteuer-brettzeichen .pfeillegende"))).toBe(
    await farbe(page.getByTestId("abenteuer-brettzeichen")),
  );
  await foto(page, "2-gefahrenradar");
  await ziehe(page);
  await expect(page.getByTestId("abenteuer-karte-rest-gefahrenradar")).toHaveText("4 Züge");
  await pruefeRadarsatz(page);

  // Waage: einmal ausgespielt, dann „2/3“.
  await knopf(page, "waage", "abenteuer-karte-ausspielen");
  await expect(page.getByTestId("abenteuer-karte-rest-waage")).toHaveText("2/3");
  await foto(page, "3-waage-2von3");
  await oeffne(page, "waage");
  // In derselben Stellung zeigte ein zweiter Einsatz dasselbe: aus.
  await expect(page.getByTestId("abenteuer-karte-einsetzen")).toBeDisabled();
  await page.getByTestId("abenteuer-karte-zurueck").click();
  // Der Satz der Waage gilt nur für diese Stellung und geht mit dem eigenen Zug.
  await expect(page.getByTestId("abenteuer-karte-meldung")).toBeVisible();
  await ziehe(page);
  await expect(page.getByTestId("abenteuer-karte-meldung")).toHaveCount(0);
  await pruefeRadarsatz(page);
  await knopf(page, "waage", "abenteuer-karte-einsetzen");
  await expect(page.getByTestId("abenteuer-karte-rest-waage")).toHaveText("1/3");

  // Abzählen: die ganze Partie aktiv, zählt auf der angetippten Figur.
  await ziehe(page);
  await knopf(page, "abzaehlen", "abenteuer-karte-ausspielen");
  await expect(page.getByTestId("abenteuer-karte-rest-abzaehlen")).toHaveText("aktiv");
  // Eine eigene Figur im Feld antippen; welche, hängt von den Zügen des Gegners ab (Lauf 8.12.2026:
  // der Bauer e4 war schon geschlagen, der Test wartete bis zur Frist).
  const eigeneFigur = page
    .getByRole("button", { name: /^[a-h][2-7], (Bauer|Springer|Läufer) \(Weiß\)$/ })
    .first();
  await eigeneFigur.click();
  await expect(page.getByTestId("abenteuer-abzaehlen-zeile")).toBeVisible();
  await foto(page, "4-abzaehlen-e4");
  // Ein Tipp auf die Karte schaltet das Zählen aus und wieder an.
  await schalte(page, "abzaehlen");
  await expect(page.getByTestId("abenteuer-karte-rest-abzaehlen")).toHaveText("aus");
  await eigeneFigur.click();
  await expect(page.getByTestId("abenteuer-abzaehlen-zeile")).toHaveCount(0);
  await schalte(page, "abzaehlen");
  await expect(page.getByTestId("abenteuer-karte-rest-abzaehlen")).toHaveText("aktiv");

  // Röntgenblick: an, aus, wieder an.
  await ziehe(page);
  await knopf(page, "roentgenblick", "abenteuer-karte-ausspielen");
  await expect(page.getByTestId("abenteuer-karte-rest-roentgenblick")).toHaveText("5 Züge");
  await foto(page, "5-roentgen-an");
  await schalte(page, "roentgenblick");
  await expect(page.getByTestId("abenteuer-karte-roentgenblick")).toHaveAttribute(
    "data-ansicht",
    "hell",
  );
  await expect(page.getByTestId("abenteuer-karte-rest-roentgenblick")).toHaveText("aus");
  await foto(page, "6-roentgen-aus");
  await schalte(page, "roentgenblick");
  await expect(page.getByTestId("abenteuer-karte-roentgenblick")).toHaveAttribute(
    "data-ansicht",
    "glanz",
  );
});

test("Neuladen, Schutzengel, Zweite Chance und Mentor-Zug (Kartenprobe 25.12.2026)", async ({
  page,
}) => {
  await partieMitDeck(page, [
    "schutzengel",
    "klaresFluestern",
    "zweiteChance",
    "mentorzug",
    "waage",
  ]);
  const amBrett = page.getByTestId("abenteuer-brettzeichen");
  const satz = page.getByTestId("abenteuer-karte-meldung");

  // Klares Flüstern: Die Pfeile stehen nach dem Neuladen wieder da, die Karte bleibt verbraucht.
  await knopf(page, "klaresFluestern", "abenteuer-karte-ausspielen");
  await expect(amBrett).toBeVisible({ timeout: ENGINE_FRIST });
  await foto(page, "7-klares-fluestern");
  await ladeNeu(page);
  await expect(amBrett).toBeVisible({ timeout: ENGINE_FRIST });
  await expect(page.getByTestId("abenteuer-karte-klaresFluestern")).toHaveAttribute(
    "data-ansicht",
    "rueckseite",
  );
  await foto(page, "8-nach-neuladen");
  await ziehe(page);
  await expect(amBrett).toHaveCount(0);

  // Zweite Chance: In der zurückgeholten Stellung gilt „eine Karte je Zug“, nach dem neuen Zug
  // ist wieder eine frei (bis 25.12.2026 war es umgekehrt).
  await knopf(page, "zweiteChance", "abenteuer-karte-ausspielen");
  const waage = page.getByTestId("abenteuer-karte-waage");
  await expect(waage).toHaveAttribute("data-ansicht", "gedaempft");
  await ziehe(page);
  await expect(waage).toHaveAttribute("data-ansicht", "hell");

  // Mentor-Zug: Ambrose nennt seinen Zug, der Pfeil bleibt bis zum nächsten eigenen Zug.
  await knopf(page, "mentorzug", "abenteuer-karte-ausspielen");
  await expect(satz).toHaveText(/^Ich spiele .+\.$/, { timeout: ENGINE_FRIST });
  await expect(page.getByTestId("partiestatus")).toHaveText("Du bist am Zug.", {
    timeout: ENGINE_FRIST,
  });
  await expect(amBrett).toContainText("Ambroses Zug");
  await foto(page, "9-mentorzug");
  await ladeNeu(page);
  await expect(satz).toHaveText(/^Ich spiele .+\.$/, { timeout: ENGINE_FRIST });
  await expect(amBrett).toContainText("Ambroses Zug");
  await ziehe(page);
  await expect(satz).toHaveCount(0);
  await expect(amBrett).toHaveCount(0);

  // Schutzengel zuletzt: Rest auf der Karte wie bei den anderen Karten mit Dauer. Ist der nächste
  // Zug ein grober Fehler (die Züge des Gegners sind offen), hält Ambrose ihn auf, und die Karte
  // ist verbraucht; sonst zählt sie herunter.
  await knopf(page, "schutzengel", "abenteuer-karte-ausspielen");
  await expect(page.getByTestId("abenteuer-karte-rest-schutzengel")).toHaveText("5 Züge");
  await tippeZug(page);
  const rest = page.getByTestId("abenteuer-karte-rest-schutzengel");
  const engel = page.getByTestId("abenteuer-karte-schutzengel");
  // `allTextContents` wartet nicht: Ist die Karte verbraucht, gibt es den Rest nicht mehr, und
  // `textContent` hing daran, wenn das zwischen den beiden Abfragen geschah.
  await expect
    .poll(
      async () =>
        (await engel.getAttribute("data-ansicht")) === "rueckseite" ||
        (await rest.allTextContents())[0] === "4 Züge",
      { timeout: ENGINE_FRIST },
    )
    .toBe(true);
});
