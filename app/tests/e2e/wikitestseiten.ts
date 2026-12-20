/**
 * Testseiten und Fotostellen für wiki-bedienung.spec.ts (Wunsch des Autors 20.12.2026).
 * TESTSEITEN sind klein und frei erfunden (Baum, Verlauf, Diagramm, breite Tabelle, Code, Link).
 * FOTOSTELLEN nennen echte Seiten aus pipeline.wiki und gelten nur mit WIKI_DATEN.
 */
import { expect, type Page } from "@playwright/test";

/** Eine Seite, wie /api/admin/wiki/seite sie liefert. */
export interface Testseite {
  readonly pfad: string;
  readonly bereich: string;
  readonly titel: string;
  readonly quelle: string;
  readonly inhalt: string;
  readonly laenge: number;
  readonly stand: string | null;
  readonly zeit: string;
  readonly geaendert?: string;
}

const seite = (pfad: string, bereich: string, titel: string, inhalt: string): Testseite => ({
  pfad,
  bereich,
  titel,
  quelle: "docs/ARCHITEKTUR.md",
  inhalt,
  laenge: inhalt.length,
  stand: null,
  zeit: "2026-12-20 10:00:00",
  geaendert: "2026-12-19",
});

const BREIT = "eine ziemlich lange Zelle mit vielen Wörtern, die nicht umbrechen soll";
const TABELLE = [
  "| Befehl | Zweck | Wann | Ergebnis |",
  "| --- | --- | --- | --- |",
  `| npm run pruefen | ${BREIT} | vor jedem Commit | ${BREIT} |`,
].join("\n");
const CODE =
  "```bash\nWEGSPERRE=S17 WEGSPERRE_E=1200 npx vitest run --config vitest.messung.config.ts src/abenteuer/wegsperren.messung.ts\n```";

export const TESTSEITEN: Record<string, Testseite[]> = {
  app: [
    seite(
      "start/hier-anfangen",
      "start",
      "Hier anfangen",
      "Lies zuerst das [Regelwerk](wiki:projekt/regelwerk#tabelle).\n\n```mermaid\nflowchart TD\n  A[Buch] --> B[Pipeline] --> C[App]\n```",
    ),
    seite(
      "projekt/regelwerk",
      "projekt",
      "Regelwerk",
      `Einleitung.\n\n## Tabelle\n\n${TABELLE}\n\n## Code\n\n${CODE}\n\n## Abschnitte\n\n- [Wege](wiki:projekt/regelwerk/wege)`,
    ),
    seite("projekt/regelwerk/wege", "projekt", "Regelwerk: Wege", "Wege enden an Türen."),
    seite("projekt/fortschritt", "verlauf", "Fortschritt", "## 20.12.2026\n\nWiki gebaut."),
  ],
  spiel: [],
};

/** Eine Fotostelle: Adresse, Name der Datei, Handgriffe davor. */
export interface Fotostelle {
  readonly name: string;
  readonly adresse: string;
  readonly vorher?: (page: Page) => Promise<void>;
  readonly warten?: number;
}

/** Wartet auf das gezeichnete Diagramm. */
const diagramm = async (page: Page) => {
  await expect(page.getByTestId("wiki-diagramm").locator("svg").first()).toBeVisible({
    timeout: 15_000,
  });
};

/** Rollt das erste passende Element in den Blick. */
const rolle = (auswahl: string) => async (page: Page) => {
  await page.getByTestId("wiki-seite").locator(auswahl).first().scrollIntoViewIfNeeded();
};

export const FOTOSTELLEN: readonly Fotostelle[] = [
  { name: "1-liste", adresse: "/admin/?wiki=app" },
  { name: "2-hier-anfangen", adresse: "/admin/?wiki=app&seite=start%2Fhier-anfangen" },
  {
    name: "3-lange-seite",
    adresse: "/admin/?wiki=spiel&seite=projekt%2Fwelt",
  },
  { name: "4-rezept", adresse: "/admin/?wiki=app&seite=rezepte%2Ftext-der-app" },
  {
    name: "5-diagramm",
    adresse: "/admin/?wiki=spiel&seite=start%2Fhier-anfangen",
    vorher: async (page) => {
      await diagramm(page);
      await page.getByTestId("wiki-diagramm").first().scrollIntoViewIfNeeded();
    },
  },
  {
    name: "6-tabelle",
    adresse: "/admin/?wiki=spiel&seite=projekt%2Fregelwerk%2F1-spielstaerke",
    vorher: rolle(".admin-tabelle"),
  },
  { name: "7-code", adresse: "/admin/?wiki=app&seite=rezepte%2Ftests", vorher: rolle("pre") },
  {
    name: "8-suche",
    adresse: "/admin/?wiki=app",
    vorher: async (page) => {
      await page.getByLabel("Im Wiki suchen").fill("Größenbudget");
      await page.getByRole("button", { name: "Suchen" }).click();
      await page.getByTestId("wiki-treffer").scrollIntoViewIfNeeded();
    },
  },
  {
    name: "9-nach-link",
    adresse: "/admin/?wiki=app&seite=start%2Fhier-anfangen",
    vorher: async (page) => {
      await page.getByTestId("wiki-seite").getByRole("link", { name: "Architektur" }).click();
      await expect(page).toHaveURL(/seite=projekt%2Farchitektur/);
    },
  },
  {
    name: "10-nach-zurueck",
    adresse: "/admin/?wiki=app&seite=start%2Fhier-anfangen",
    vorher: async (page) => {
      await page.getByTestId("wiki-seite").getByRole("link", { name: "Architektur" }).click();
      await expect(page).toHaveURL(/seite=projekt%2Farchitektur/);
      await page.goBack();
      await expect(page).toHaveURL(/seite=start%2Fhier-anfangen/);
    },
  },
];
