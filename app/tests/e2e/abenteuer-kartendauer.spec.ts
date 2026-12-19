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
import { expect, test, type Page } from "@playwright/test";
import { GRUNDSTAND, starteMitStand } from "./abenteuer-affe";

/** Das Deck der Partie (fünf Karten, R24). */
const DECK = ["gefahrenradar", "waage", "endspielfibel", "abzaehlen", "roentgenblick"];
/** Alle schon erklärt: Die Kartenlehre steht nicht vor der Wirkung. */
const STAND = {
  ...GRUNDSTAND,
  karten: DECK.map((kennung) => ({ kennung, anzahl: 1, erhalten: "2026-12-07T10:00:00.000Z" })),
  erklaerteKarten: DECK,
};
/**
 * Weiß am Zug: Der schwarze Läufer b4 greift den ungedeckten Springer c3 an (und fesselt ihn), der
 * Springer f6 den Bauern e4, der deshalb auch hängt. Kapitel 1: Angreifer und Verteidiger zählen.
 */
const STELLUNG = "r1bqk2r/pppp1ppp/2n2n2/8/1b1PP3/1PN5/P4PPP/R1BQKBNR w KQkq - 0 6";
/** Züge des Spielers, der erste, der geht, wird gespielt (die Antworten des Bots sind offen). */
const ZUEGE: readonly (readonly [string, string])[] = [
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
async function partieMitDeck(seite: Page): Promise<void> {
  await starteMitStand(seite, STAND);
  const hinweis = seite.getByTestId("abenteuer-meldung").getByRole("button", { name: "Weiter" });
  await expect(seite.getByTestId("abenteuer-reisebrettknopf")).toBeVisible({ timeout: 20000 });
  if (await hinweis.isVisible()) await hinweis.click();
  await seite.getByTestId("abenteuer-reisebrettknopf").click();
  await expect(seite.getByTestId("abenteuer-deckwahl")).toBeVisible();
  await seite.getByTestId(`abenteuer-deckkarte-${DECK[0]}`).click();
  await seite.getByTestId("abenteuer-deck-los").click();
  await expect(seite.getByTestId("abenteuer-kartenleiste")).toBeVisible({ timeout: 30000 });
  const angaben = { deck: DECK, fen: STELLUNG };
  // Erst die App verlassen, dann schreiben: Sonst speichert die laufende App ihren Stand danach
  // noch einmal und überschreibt das Deck (Lauf in Actions 19.12.2026: 1 statt 5 Karten im Fächer).
  // Die Lizenzdatei liegt auf derselben Herkunft, also mit derselben IndexedDB.
  await seite.goto("/lizenzen/gpl-3.0.txt");
  await expect.poll(() => seite.evaluate(setzePartieImBrowser, angaben)).toBe(true);
  await seite.goto("/app/#abenteuer");
  await seite.reload();
  const weiter = seite.getByRole("button", { name: "Weiterspielen" });
  const leiste = seite.getByTestId("abenteuer-kartenleiste");
  await expect(weiter.or(leiste)).toBeVisible({ timeout: 30000 });
  if (await weiter.isVisible()) await weiter.click();
  await expect(seite.locator(".abenteuer-faecher li")).toHaveCount(DECK.length, { timeout: 30000 });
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

/** Wartet, bis der Spieler am Zug ist, und spielt den ersten Zug der Liste, der geht. */
async function ziehe(seite: Page): Promise<void> {
  const status = seite.getByTestId("partiestatus");
  await expect(status).toHaveText("Du bist am Zug.", { timeout: ENGINE_FRIST });
  const bild = () =>
    seite.locator(".brett [aria-label]").evaluateAll((k) => k.map((e) => e.ariaLabel).join("|"));
  const vorher = await bild();
  for (const [von, nach] of ZUEGE) {
    const figur = seite.getByRole("button", { name: new RegExp(`^${von}, `) });
    if (!(await figur.isVisible().catch(() => false))) continue;
    await figur.click();
    const ziel = seite.getByRole("button", { name: nach, exact: true });
    if (await ziel.isVisible().catch(() => false)) await ziel.click();
    await seite.waitForTimeout(300);
    if ((await bild()) !== vorher) {
      await expect(status).toHaveText("Du bist am Zug.", { timeout: ENGINE_FRIST });
      return;
    }
  }
  // Keiner der festen Züge geht (die Antworten des Bots sind offen, Lauf in Actions 19.12.2026):
  // irgendeine eigene Figur mit einem Zielfeld ziehen.
  if (await zieheIrgendwie(seite, vorher, bild)) {
    await expect(status).toHaveText("Du bist am Zug.", { timeout: ENGINE_FRIST });
    return;
  }
  throw new Error("Kein Zug ging");
}

/** Probiert jede weiße Figur und ihr erstes Zielfeld; true, sobald sich das Brett ändert. */
async function zieheIrgendwie(
  seite: Page,
  vorher: string,
  bild: () => Promise<string>,
): Promise<boolean> {
  const figuren = seite.getByRole("button", { name: /^[a-h][1-8], .+ \(Weiß\)$/ });
  const anzahl = await figuren.count();
  for (let i = 0; i < anzahl; i += 1) {
    await figuren.nth(i).click();
    const ziele = seite.getByRole("button", { name: /^[a-h][1-8]$/ });
    if ((await ziele.count()) === 0) continue;
    await ziele.first().click();
    await seite.waitForTimeout(300);
    if ((await bild()) !== vorher) return true;
  }
  return false;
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
  await page.getByTestId("abenteuer-karte-zurueck").click();

  // Gefahrenradar: nur die hängenden Figuren, 5 Züge aktiv.
  await knopf(page, "gefahrenradar", "abenteuer-karte-ausspielen");
  await expect(page.getByTestId("abenteuer-karte-rest-gefahrenradar")).toHaveText("5 Züge");
  await foto(page, "2-gefahrenradar");
  await ziehe(page);
  await expect(page.getByTestId("abenteuer-karte-rest-gefahrenradar")).toHaveText("4 Züge");

  // Waage: einmal ausgespielt, dann „2/3“.
  await knopf(page, "waage", "abenteuer-karte-ausspielen");
  await expect(page.getByTestId("abenteuer-karte-rest-waage")).toHaveText("2/3");
  await foto(page, "3-waage-2von3");
  await oeffne(page, "waage");
  // In derselben Stellung zeigte ein zweiter Einsatz dasselbe: aus.
  await expect(page.getByTestId("abenteuer-karte-einsetzen")).toBeDisabled();
  await page.getByTestId("abenteuer-karte-zurueck").click();
  await ziehe(page);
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
