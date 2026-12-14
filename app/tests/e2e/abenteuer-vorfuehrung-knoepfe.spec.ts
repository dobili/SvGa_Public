/**
 * Knöpfe der Vorführung im echten Fenster (Befund des Autors 13.12.2026, Foto 20: „Schirows
 * Läuferopfer, Linares 1998“ in Summit City). Die runden Knöpfe ◀ ▶ standen übereinander und mitten
 * im Erklärtext des Zuges; davor waren sie abgeschnitten oder kamen dem Text in die Quere.
 *
 * Gewünscht und hier gemessen: Der Erklärtext steht in voller Breite an festem Platz (auch mit drei
 * bis vier Zeilen), darunter ◀ und ▶ nebeneinander, darunter „Weiter“; Knöpfe und „Weiter“
 * linksbündig; nichts überdeckt etwas. Hoch (Pixel 7, 390 breit) und quer (iPhone 15). Der Test
 * öffnet die Vorführung wie ein Spieler (Blitzspieler ansprechen, „Zeigen“) und blättert alle
 * Züge durch; für den langen Text wird der Satz im Fenster verlängert (die Lage macht das CSS).
 * Mit QUER_FOTOS=ORDNER entstehen Fotos je Gerät (abenteuer-quer.ts, foto).
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { foto, geraet } from "./abenteuer-quer";

const MINUTEN_JE_STUNDE = 60;
const MITTAG = 12;
/** Blitzspieler auf (31, 33), Tag (summit-city-aussen.json); der Held steht darunter. */
const STAND = {
  ...GRUNDSTAND,
  handlung: { akt: 4, szene: "akt4.summitCity", liga: null, durchlauf: 1 },
  position: { karte: "summitCity.aussen", x: 31, y: 34, richtung: "oben" },
  besuchteOrte: ["mapleFalls", "cedarCreek", "summitCity"],
  dialogvariablen: { ...EINLEITUNG_GESEHEN, summitCityAngekommen: true },
  spieluhr: 24 * MINUTEN_JE_STUNDE + MITTAG * MINUTEN_JE_STUNDE,
};
/** Ein Erklärtext über vier Zeilen auf dem Handy hoch. */
const LANG =
  "Der Läufer pendelt nur hin und her, während der schwarze König ruhig zum Bauern geht. " +
  "Weiß kann nichts mehr tun: Jeder Zug des Läufers kommt zu spät, und der Bauer läuft durch.";
/** Spielraum in CSS-Pixeln für Rundung und Rahmen. */
const LUFT = 2;

interface Kasten {
  readonly links: number;
  readonly oben: number;
  readonly rechts: number;
  readonly unten: number;
}

/** Rechtecke von Satz, ◀, ▶ und „Weiter“ im Fenster. */
async function lage(seite: Page): Promise<Record<"satz" | "zurueck" | "vor" | "weiter", Kasten>> {
  return seite.getByTestId("abenteuer-vorfuehrung").evaluate((f) => {
    const k = (e: Element | null) => {
      const r = (e ?? f).getBoundingClientRect();
      return { links: r.left, oben: r.top, rechts: r.right, unten: r.bottom };
    };
    const steuer = f.querySelector(".abenteuer-vorfuehrung-steuer");
    const pfeile = steuer?.querySelectorAll(".chip") ?? [];
    return {
      satz: k(f.querySelector("[data-testid='abenteuer-vorfuehrung-satz']")),
      zurueck: k(pfeile[0] ?? null),
      vor: k(pfeile[1] ?? null),
      weiter: k(f.querySelector(".knopf-zweit")),
    };
  });
}

/** Überdecken sich zwei Rechtecke (mehr als LUFT)? */
function ueberdeckt(a: Kasten, b: Kasten): boolean {
  return (
    Math.min(a.rechts, b.rechts) - Math.max(a.links, b.links) > LUFT &&
    Math.min(a.unten, b.unten) - Math.max(a.oben, b.oben) > LUFT
  );
}

/** Prüft die gewünschte Ordnung: Satz, darunter ◀ ▶ nebeneinander, darunter „Weiter“, links. */
async function pruefeOrdnung(seite: Page, wo: string): Promise<void> {
  const l = await lage(seite);
  // Der Text bleibt in seinem Kasten (quer schnitt ein Raster den Kasten auf die Mindesthöhe zu,
  // die letzte Zeile lief dann über ◀, obwohl die Kästen sich nicht berührten).
  const ueberlauf = await seite
    .getByTestId("abenteuer-vorfuehrung-satz")
    .evaluate((p) => p.scrollHeight - p.clientHeight);
  expect(ueberlauf, `${wo}: Text läuft aus seinem Kasten`).toBeLessThanOrEqual(LUFT);
  // „Weiter“ liegt ohne Rollen ganz im Fenster (Wunsch des Autors, 25.11.2026).
  const fenster = await seite.getByTestId("abenteuer-vorfuehrung").evaluate((f) => {
    const r = f.getBoundingClientRect();
    return { links: r.left, oben: r.top, rechts: r.right, unten: r.bottom };
  });
  expect(l.weiter.unten, `${wo}: „Weiter“ unten abgeschnitten`).toBeLessThanOrEqual(
    fenster.unten + LUFT,
  );
  expect(ueberdeckt(l.satz, l.zurueck), `${wo}: ◀ über dem Satz`).toBe(false);
  expect(ueberdeckt(l.satz, l.vor), `${wo}: ▶ über dem Satz`).toBe(false);
  expect(ueberdeckt(l.zurueck, l.vor), `${wo}: ◀ und ▶ überdecken sich`).toBe(false);
  expect(l.zurueck.oben, `${wo}: Knöpfe unter dem Satz`).toBeGreaterThanOrEqual(
    l.satz.unten - LUFT,
  );
  expect(Math.abs(l.zurueck.oben - l.vor.oben), `${wo}: ◀ ▶ nebeneinander`).toBeLessThan(LUFT);
  expect(l.vor.links, `${wo}: ▶ rechts neben ◀`).toBeGreaterThanOrEqual(l.zurueck.rechts - LUFT);
  expect(l.weiter.oben, `${wo}: „Weiter“ unter ◀ ▶`).toBeGreaterThanOrEqual(l.vor.unten - LUFT);
  expect(Math.abs(l.zurueck.links - l.satz.links), `${wo}: ◀ linksbündig`).toBeLessThan(LUFT * 2);
  expect(Math.abs(l.weiter.links - l.satz.links), `${wo}: „Weiter“ linksbündig`).toBeLessThan(
    LUFT * 2,
  );
}

/** Spricht den Blitzspieler an und öffnet seine Vorführung. */
async function oeffneVorfuehrung(seite: Page): Promise<void> {
  await starteMitStand(seite, STAND);
  await seite.getByTestId("abenteuer-aktion").click();
  await seite.getByTestId("abenteuer-vorfuehrung-zeigen").click();
  await expect(seite.getByTestId("abenteuer-vorfuehrung-vor")).toBeVisible();
}

for (const g of [
  { name: "hoch", geraet: null },
  { name: "quer", geraet: geraet("iPhone 15 landscape") },
] as const) {
  test.describe(`Vorführung ${g.name}`, () => {
    if (g.geraet) test.use(g.geraet);
    test("Erklärtext, darunter ◀ ▶ nebeneinander, darunter „Weiter“, nichts überdeckt", async ({
      page,
      browserName,
    }) => {
      test.skip(browserName !== "chromium", "Welt mit gehaltener Taste nur in Chromium");
      await oeffneVorfuehrung(page);
      const vor = page.getByTestId("abenteuer-vorfuehrung-vor");
      for (let zug = 1; await vor.isEnabled(); zug++) {
        await vor.click();
        await pruefeOrdnung(page, `${g.name}, Zug ${zug}`);
      }
      await foto(page, "vorfuehrung-ende", g.name);
      await page.getByTestId("abenteuer-vorfuehrung-satz").evaluate((p, text) => {
        p.lastChild?.replaceWith(document.createTextNode(text));
      }, LANG);
      await pruefeOrdnung(page, `${g.name}, langer Text`);
      await foto(page, "vorfuehrung-lang", g.name);
    });
  });
}
