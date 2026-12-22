/**
 * Barrierefreiheit aller Hauptbildschirme in Hell und Dunkel (Politur 12/2026): axe mit allen
 * Schweregraden (auch „moderate“ wie die Überschriftenfolge), dazu sichtbarer Fokus beim
 * Durchtabben. Was heute noch nicht passt, steht in der Ausnahmeliste AUSNAHMEN; sie darf nur
 * schrumpfen: Ein neuer Verstoß lässt den Test scheitern, ebenso eine Ausnahme, die nicht mehr
 * vorkommt (dann bitte aus der Liste löschen). barrierefreiheit.spec.ts prüft daneben Bedienung
 * ohne Maus und schmale Bildschirme.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import {
  oeffneAbbildung,
  oeffneEinstellungen,
  oeffneTrainer,
  starteImBrowser,
  oeffneProfilseite,
} from "./hilfen";
import { spieleFenGegenStufe } from "./spielenhilfen";

/** Ein Bildschirm: Name für die Ausnahmeliste und der Weg dorthin (nach dem Start im Buch). */
interface Bildschirm {
  name: string;
  oeffnen: (page: Page) => Promise<void>;
}

const ENGINE_FRIST = 60_000;
/** So viele Tab-Schritte prüft der Fokustest je Bildschirm. */
const TAB_SCHRITTE = 12;

/**
 * Verstöße, die es heute noch gibt, als „Bildschirm|Farbschema|Regel“. Nur löschen, nie
 * ergänzen: Ein neuer Verstoß wird behoben, nicht eingetragen.
 */
const AUSNAHMEN: readonly string[] = [];

async function bereich(page: Page, name: string): Promise<void> {
  await page
    .getByRole("navigation", { name: "Hauptbereiche" })
    .getByRole("button", { name, exact: true })
    .click();
}

const BILDSCHIRME: readonly Bildschirm[] = [
  { name: "Buch", oeffnen: async () => {} },
  { name: "Abbildung", oeffnen: (p) => oeffneAbbildung(p, "1.26", "1.26") },
  { name: "Training", oeffnen: (p) => bereich(p, "Training") },
  { name: "Trainer", oeffnen: (p) => oeffneTrainer(p, "taktik") },
  { name: "Spielen", oeffnen: (p) => bereich(p, "Spielen") },
  { name: "Nachschlagen", oeffnen: (p) => bereich(p, "Nachschlagen") },
  {
    name: "Schachvarianten",
    oeffnen: async (p) => {
      await bereich(p, "Spielen");
      await p.getByTestId("spielkachel-varianten").click();
    },
  },
  {
    name: "Abbildung suchen",
    oeffnen: async (p) => {
      await bereich(p, "Nachschlagen");
      await p.getByRole("button", { name: /^Abbildung suchen/ }).click();
      await p.getByRole("searchbox").fill("Fesselung");
      await expect(p.getByText(/^\d+ Abbildungen$/)).toBeVisible();
    },
  },
  { name: "Profil", oeffnen: (p) => bereich(p, "Profil") },
  ...(["wertung", "erfolge", "rekorde", "weg", "aussehen", "partien"] as const).map((seite) => ({
    name: `Profil ${seite}`,
    oeffnen: async (p: Page) => {
      await oeffneProfilseite(p, seite);
    },
  })),
  { name: "Einstellungen", oeffnen: (p) => oeffneEinstellungen(p) },
];

/**
 * Kontrastfälle, die axe nicht entscheiden kann (Verlauf, überlagerte Fläche, ein Zeichen):
 * von Hand nachgerechnet, 12/2026: „Schnell eine Partie“ (Verlauf 14 % Gold) hell 6,8 : 1,
 * dunkel 6,7 : 1; Kapitelnummern Creme auf Navy; Ringzahlen in --text auf der Fläche.
 */
const UNENTSCHIEDEN_ERLAUBT = new Set(["color-contrast"]);

/**
 * Alle axe-Verstöße der Seite als „Bildschirm|Schema|Regel“, dazu die unentschiedenen Fälle
 * außer den Kontrasten (etwa aria-label auf einem Absatz: „aria-prohibited-attr“).
 */
async function verstoesse(page: Page, name: string, schema: string): Promise<Map<string, string>> {
  const ergebnis = await new AxeBuilder({ page }).analyze();
  const offen = ergebnis.incomplete.filter((i) => !UNENTSCHIEDEN_ERLAUBT.has(i.id));
  return new Map(
    [...ergebnis.violations, ...offen].map((v) => [
      `${name}|${schema}|${v.id}`,
      v.nodes
        .slice(0, 3)
        .map((n) => `${n.target.join(" ")} ${n.failureSummary ?? ""}`)
        .join(" ¦ "),
    ]),
  );
}

/**
 * Tabbt durch die Seite und meldet Elemente, deren Fokus nicht sichtbar ist (weder Umriss noch
 * Schatten). Gerechnet wird mit den berechneten Stilen im Zustand :focus-visible.
 */
async function unsichtbarerFokus(page: Page): Promise<string[]> {
  const funde: string[] = [];
  await page.locator("body").focus();
  for (let i = 0; i < TAB_SCHRITTE; i++) {
    await page.keyboard.press("Tab");
    const fund = await page.evaluate(() => {
      const el = document.activeElement;
      if (!(el instanceof HTMLElement) || el === document.body) return null;
      const stil = getComputedStyle(el);
      const umriss = stil.outlineStyle !== "none" && parseFloat(stil.outlineWidth) > 0;
      const schatten = stil.boxShadow !== "none";
      if (umriss || schatten) return null;
      return `${el.tagName.toLowerCase()}.${el.className.toString().split(" ")[0] ?? ""} „${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 30)}“`;
    });
    if (fund) funde.push(fund);
  }
  return [...new Set(funde)];
}

for (const schema of ["light", "dark"] as const) {
  test(`axe und Fokus, alle Hauptbildschirme (${schema})`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.emulateMedia({ colorScheme: schema });
    const gefunden = new Map<string, string>();
    const fokus: string[] = [];
    await page.goto("/");
    for (const [k, v] of await verstoesse(page, "Start", schema)) gefunden.set(k, v);
    for (const b of BILDSCHIRME) {
      await starteImBrowser(page);
      await b.oeffnen(page);
      for (const [k, v] of await verstoesse(page, b.name, schema)) gefunden.set(k, v);
      for (const f of await unsichtbarerFokus(page)) fokus.push(`${b.name}: ${f}`);
    }
    await pruefePartie(page, schema, gefunden);
    const neu = [...gefunden.keys()].filter((k) => !AUSNAHMEN.includes(k));
    const erledigt = AUSNAHMEN.filter((k) => k.includes(`|${schema}|`) && !gefunden.has(k));
    expect(
      neu.map((k) => `${k}: ${gefunden.get(k)}`),
      "neue Verstöße",
    ).toEqual([]);
    expect(erledigt, "Ausnahmen, die nicht mehr vorkommen: bitte löschen").toEqual([]);
    expect(fokus, "Fokus nicht sichtbar").toEqual([]);
  });
}

/** Partie (Stufe 10 setzt nach 2. g4?? matt, gezogen mit der Tastatur) und die Auswertung. */
async function pruefePartie(page: Page, schema: string, gefunden: Map<string, string>) {
  await starteImBrowser(page);
  await bereich(page, "Spielen");
  await spieleFenGegenStufe(
    page,
    "rnbqkbnr/pppp1ppp/8/4p3/8/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 2",
    10,
  );
  for (const [k, v] of await verstoesse(page, "Partie", schema)) gefunden.set(k, v);
  // Brett mit der Tastatur: Felder sind Knöpfe, Eingabetaste wählt Figur und Ziel.
  await page.getByRole("button", { name: /^g2, Bauer/ }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "g4", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("partieende")).toBeVisible({ timeout: ENGINE_FRIST });
  await expect(page.getByTestId("spielstaerke")).toBeVisible({ timeout: ENGINE_FRIST });
  for (const [k, v] of await verstoesse(page, "Auswertung", schema)) gefunden.set(k, v);
}
