/**
 * Bilder für den Play Store: acht Handyfotos (1080 × 1920) mit kurzer Zeile und die
 * Vorstellungsgrafik (1024 × 500), je deutsch und englisch (private Store-Unterlagen).
 *
 * Aufgenommen wird die Fassung „buch“ (die App im Store hat kein Schach-Abenteuer). Google verlangt:
 * Zeile höchstens ein Fünftel des Bildes, kein „Kostenlos“, „Neu“ oder „Beste“, keine
 * Aufforderungen. Aufruf: Kopf von playwright.storebilder.config.ts; ohne STOREBILDER ausgelassen.
 */
import { expect, test, type Browser, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { eintrag, spielePartienEin } from "../e2e/auswertungpartie";

const ZIEL = process.env.STOREBILDER ?? "";
test.skip(ZIEL === "", "STOREBILDER nennt den Ordner für die Bilder");

type Sprache = "de" | "en";
const HANDY = { width: 390, height: 760 };
const PIXELDICHTE = 3;
/** Bis Bilder und Übergänge stehen. */
const RUHE_MS = 1500;
/** Halbzüge vom Matt zurück zum Patzer der eingespielten Partie. */
const ZUEGE_BIS_PATZER = 10;
const KURS = "turm,laeufer,dame,springer";

/** Text je Sprache. */
type Paar = Readonly<Record<Sprache, string>>;

/** Ein Motiv: Zeile und Weg dorthin. */
interface Motiv {
  readonly name: string;
  readonly zeile: Paar;
  readonly dunkel?: boolean;
  readonly weg: (seite: Page, sprache: Sprache) => Promise<void>;
}

const tippe = async (seite: Page, ...felder: string[]) => {
  for (const feld of felder)
    await seite.getByRole("button", { name: new RegExp(`^${feld}\\b`) }).click();
};
const bereich = (seite: Page, name: string) =>
  seite.locator("nav").getByRole("button", { name, exact: true }).click();

/** Profil › Partien, in beiden Sprachen. */
async function oeffnePartienliste(seite: Page, sprache: Sprache): Promise<void> {
  await bereich(seite, sprache === "de" ? "Profil" : "Profile");
  await seite.getByTestId("profilzeile-partien").click();
}

const MOTIVE: readonly Motiv[] = [
  {
    name: "1-lernen",
    zeile: { de: "Schach lernen,\nZug für Zug", en: "Learn chess,\nmove by move" },
    weg: async (seite) => {
      await seite.goto("/app/?fassung=buch&start=lernen");
      await seite.getByTestId("lektion-springer").click();
      await tippe(seite, "b1");
    },
  },
  {
    name: "2-spielen",
    zeile: { de: "Gegner auf\ndeiner Stärke", en: "Opponents\nat your level" },
    weg: async (seite, sprache) => bereich(seite, sprache === "de" ? "Spielen" : "Play"),
  },
  {
    name: "3-auswertung",
    zeile: {
      de: "Verstehen, was\ngut war und was nicht",
      en: "See what went well\nand what didn't",
    },
    weg: async (seite, sprache) => {
      await spielePartienEin(seite, [eintrag()]);
      await oeffnePartienliste(seite, sprache);
      await seite.locator(".partienliste .partiezeile-oeffnen").first().click();
      // Zurück zum Patzer der Partie (12. O-O-O), dort erklärt die App den Fehler.
      const zurueck = seite.getByRole("button", {
        name: sprache === "de" ? /Halbzug zurück/ : /back/i,
      });
      for (let i = 0; i < ZUEGE_BIS_PATZER; i++) await zurueck.first().click();
      await seite
        .locator("svg.brett, .brettbereich")
        .first()
        .evaluate((b) => {
          window.scrollBy(0, b.getBoundingClientRect().top - 12);
        });
    },
  },
  {
    name: "4-tagesaufgabe",
    zeile: { de: "Jeden Tag\neine Aufgabe", en: "A puzzle\nevery day" },
    weg: async (seite) => {
      await seite.goto("about:blank");
      await seite.goto("/app/?fassung=buch#tagesaufgabe");
    },
  },
  {
    name: "5-training",
    zeile: { de: "Üben, was\ndir fehlt", en: "Practice\nwhat you need" },
    weg: async (seite) => bereich(seite, "Training"),
  },
  {
    name: "6-heute",
    zeile: { de: "Jeden Tag ein\nkleiner Schritt", en: "One small step\nevery day" },
    dunkel: true,
    weg: async (seite) => {
      await expect(seite.getByTestId("heute")).toBeVisible();
    },
  },
  {
    name: "7-abbildung",
    zeile: { de: "Pläne sehen,\nnicht raten", en: "See the plan,\nstop guessing" },
    weg: async (seite) => {
      await seite.goto("about:blank");
      await seite.goto("/app/?fassung=buch#abb-1.26");
    },
  },
  {
    name: "8-nachschlagen",
    zeile: { de: "Begriffe und\nEröffnungen griffbereit", en: "Terms and openings\nat hand" },
    dunkel: true,
    weg: async (seite, sprache) => bereich(seite, sprache === "de" ? "Nachschlagen" : "Reference"),
  },
];

/** Startet die Store-App ohne einmalige Hinweise. */
async function starte(browser: Browser, sprache: Sprache, dunkel: boolean): Promise<Page> {
  const kontext = await browser.newContext({
    viewport: HANDY,
    deviceScaleFactor: PIXELDICHTE,
    locale: sprache === "de" ? "de-DE" : "en-US",
    colorScheme: dunkel ? "dark" : "light",
    hasTouch: true,
    // Der Offline-Vorrat würde jede Aufnahme bremsen.
    serviceWorkers: "block",
    baseURL: "http://localhost:" + (process.env.PLAYWRIGHT_PORT ?? "4184"),
  });
  const seite = await kontext.newPage();
  await seite.addInitScript(
    ({ sprache, kurs }) => {
      const merker = {
        startanimation: "aus",
        sprache,
        sprachangebot: "gefragt",
        ersteSchritte: kurs,
        abzeichenStill: "ja",
        startweg: "lernen",
        "tour.angeboten": "ja",
        "tour.symbol": "aus",
        maiaHinweis: "gezeigt",
        sicherungsruhe: "2099-01-01T00:00:00.000Z",
      };
      for (const [name, wert] of Object.entries(merker)) localStorage.setItem(`svga.${name}`, wert);
    },
    { sprache, kurs: KURS },
  );
  await seite.goto("/app/?fassung=buch");
  await expect(seite.locator("nav").first()).toBeVisible();
  return seite;
}

const datei = (pfad: string) => fileURLToPath(new URL(pfad, import.meta.url));
const alsAdresse = (inhalt: Buffer, typ: string) =>
  `data:${typ};base64,${inhalt.toString("base64")}`;
const schrift = (name: string, pfad: string) =>
  `@font-face{font-family:${name};src:url(${alsAdresse(readFileSync(datei(`../../node_modules/@fontsource/${pfad}`)), "font/woff2")})}`;
const SCHRIFTEN =
  schrift("Titel", "source-serif-4/files/source-serif-4-latin-600-normal.woff2") +
  schrift("Text", "source-sans-3/files/source-sans-3-latin-400-normal.woff2");

/** Setzt Foto und Zeile auf den dunkelblauen Grund. */
async function setze(browser: Browser, foto: Buffer, zeile: string, ziel: string): Promise<void> {
  const blatt = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await blatt.setContent(`<style>${SCHRIFTEN}
    body{margin:0;width:1080px;height:1920px;overflow:hidden;background:linear-gradient(#1d3152,#0d1626);text-align:center}
    h1{margin:0;height:330px;display:flex;align-items:center;justify-content:center;font:600 76px/1.2 Titel;color:#F5F0E6;white-space:pre-line}
    img{width:850px;border-radius:44px;border:6px solid #D9A514;box-shadow:0 20px 60px #0008}
  </style><h1></h1><img src="${alsAdresse(foto, "image/png")}">`);
  await blatt.locator("h1").evaluate((h, text) => (h.textContent = text), zeile);
  await blatt.evaluate(() => document.fonts.ready.then(() => undefined));
  await blatt.screenshot({ path: ziel });
  await blatt.close();
}

for (const sprache of ["de", "en"] as const) {
  for (const motiv of MOTIVE) {
    test(`${sprache} ${motiv.name}`, async ({ browser }) => {
      const seite = await starte(browser, sprache, motiv.dunkel === true);
      await motiv.weg(seite, sprache);
      await seite.waitForTimeout(RUHE_MS);
      await seite.evaluate(() => document.fonts.ready.then(() => undefined));
      const foto = await seite.screenshot({ animations: "disabled" });
      await setze(browser, foto, motiv.zeile[sprache], `${ZIEL}/${sprache}-${motiv.name}.png`);
      await seite.context().close();
    });
  }

  test(`${sprache} Vorstellungsgrafik`, async ({ browser }) => {
    const texte = {
      de: ["Schach von Grund auf", "Schach verstehen, nicht nur spielen"],
      en: ["Chess from the Ground Up", "Understand chess, don't just play it"],
    }[sprache];
    const symbol = alsAdresse(
      readFileSync(datei("../../public/symbole/symbol-512.png")),
      "image/png",
    );
    const blatt = await browser.newPage({ viewport: { width: 1024, height: 500 } });
    await blatt.setContent(`<style>${SCHRIFTEN}
      body{margin:0;width:1024px;height:500px;display:flex;align-items:center;gap:56px;box-sizing:border-box;padding:0 72px;color:#F5F0E6;
        background:linear-gradient(90deg,#16253Df2 45%,#16253Dcc),repeating-conic-gradient(#7F8794 0 25%,#F5F0E6 0 50%) 0 0/125px 125px}
      img{width:250px;border-radius:52px;box-shadow:0 12px 40px #0009}
      h1{margin:0 0 18px;font:600 62px/1.1 Titel;text-wrap:balance}p{margin:0;font:400 34px/1.3 Text;color:#D9A514}
    </style><img src="${symbol}"><div><h1>${texte[0]}</h1><p>${texte[1]}</p></div>`);
    await blatt.evaluate(() => document.fonts.ready.then(() => undefined));
    await blatt.screenshot({ path: `${ZIEL}/${sprache}-vorstellungsgrafik.png` });
    await blatt.close();
  });
}
