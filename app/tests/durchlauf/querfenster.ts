/**
 * Die Fenster der Querprobe (querprobe.spec.ts): wie man jedes öffnet und welche Zustände es zeigt.
 * Je Eintrag: Karte und Felder des Stands, dann die Tipps; `zeige` fotografiert und vermisst.
 * Abhängigkeiten: e2e/abenteuer-karte.ts (Feld unter einer Figur).
 */
import { expect, type Locator, type Page } from "@playwright/test";
import { feldDarunter } from "../e2e/abenteuer-karte";

type Zeige = (name?: string) => Promise<void>;
export interface Querfenster {
  readonly name: string;
  readonly karte?: string;
  readonly variablen?: Record<string, unknown>;
  /** Statt der Variablen der Simulation nur diese (dazu die gesehene Einleitung). */
  readonly vars?: Record<string, unknown>;
  readonly felder?: Record<string, unknown>;
  readonly oeffne: (seite: Page, zeige: Zeige) => Promise<void>;
}

const LANG = { timeout: 30_000 };
const BEENDET = "2026-12-20T10:00:00.000Z";

/** Tippt Meldungen, Dialoge und neue Karten weg, bis das Steuerkreuz frei liegt. */
async function frei(s: Page): Promise<void> {
  for (let i = 0; i < 25; i++) {
    await s.waitForTimeout(400);
    const knopf = s
      .locator(
        "[data-testid='abenteuer-meldung'] button, [data-testid='abenteuer-neuekarte-weiter'], [data-testid='abenteuer-aktseite'] .knopf-haupt, .abenteuer-dialog-wahlen button, .abenteuer-dialog-weiter",
      )
      .first();
    if (await knopf.isVisible().catch(() => false)) await knopf.click().catch(() => undefined);
    else if (i > 3) return;
  }
}

/** Blättert ein Gespräch (Wahl nach Text, sonst die erste), bis `ziel` erscheint. */
async function bis(s: Page, ziel: Locator, wahltext?: RegExp): Promise<void> {
  for (let i = 0; i < 60 && !(await ziel.first().isVisible()); i++) {
    const wahlen = s.locator(".abenteuer-dialog-wahlen button");
    const passend = wahltext ? wahlen.filter({ hasText: wahltext }).first() : wahlen.first();
    const knopf = (await passend.isVisible().catch(() => false)) ? passend : wahlen.first();
    if (await knopf.isVisible().catch(() => false)) await knopf.click().catch(() => undefined);
    else
      await s
        .locator(".abenteuer-dialog-weiter")
        .first()
        .click({ timeout: 800 })
        .catch(() => undefined);
    await s.waitForTimeout(150);
  }
  await expect(ziel.first()).toBeVisible(LANG);
}

const vor = (karte: string, szene: string, ding: string) => ({
  karte,
  felder: { position: { karte, ...feldDarunter(szene, ding), richtung: "oben" } },
});

async function aktion(s: Page): Promise<void> {
  await frei(s);
  await s.getByTestId("abenteuer-aktion").click(LANG);
}

const partieergebnis = (ausgang: string, ende: string, kipp: boolean) => ({
  laufendePartie: null,
  ergebniskarte: {
    art: "partie",
    ergebnis: {
      kennung: "mapleFalls.clubkampf#1",
      appPartieId: "keine",
      ausgang,
      ende: {
        art: ende,
        sieger: ausgang === "remis" ? null : ausgang === "sieg" ? "white" : "black",
      },
      pgn: '[Event "Schach-Abenteuer"]\n[White "Kim"]\n[Black "Coach Delgado"]\n[Result "1-0"]\n\n1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0',
      halbzuege: 7,
      sekunden: 300,
      gespielteKarten: [],
      ruecknahmen: 0,
      momente: [],
      kipppunkt: kipp
        ? { halbzug: 24, fen: "4k3/8/8/8/8/8/4Q3/4K3 w - - 0 13", verlust: 300, besser: "e2e5" }
        : null,
      genauigkeit: 71,
      geschaetzteStaerke: 900,
      beendet: BEENDET,
    },
    nadel: ausgang === "sieg" ? "gold" : null,
    karten: kipp ? { deck: [], gespielt: [], wiedereinstieg: false, letzterHalbzug: null } : null,
    wiedereinstieg: kipp,
    hinweise: ["revanche", "karte", "app"],
  },
});

const runde = (bestanden: boolean, reiheGeschafft: boolean, tagesraetsel?: object) => ({
  ergebniskarte: {
    art: "runde",
    auftrag: {
      kennung: "mapleFalls.reiheSam#1",
      runde: "mapleFalls.reiheSam",
      steller: "figur.sam.name",
      kapitel: 0,
      buchuebungen: ["ueb:droh-ignorieren"],
      themen: ["haengend"],
      anzahl: 5,
      schwierigkeit: 1,
      versuch: 3,
      zaehltFuerApp: true,
    },
    punkte: bestanden ? 5 : 1,
    moeglich: 5,
    bestanden,
    reiheGeschafft,
    ...(tagesraetsel ? { tagesraetsel } : {}),
  },
});

const REITER = [
  "aufgaben",
  "geschichte",
  "clubs",
  "karten",
  "gegner",
  "funde",
  "sammlung",
  "notizen",
  "partien",
] as const;

const ergebnis = (name: string, felder: Record<string, unknown>, id: string): Querfenster => ({
  name,
  felder,
  oeffne: async (s, zeige) => {
    await expect(s.getByTestId(id)).toBeVisible(LANG);
    await zeige();
  },
});

export const FENSTER: readonly Querfenster[] = [
  {
    name: "menue",
    oeffne: async (s, zeige) => {
      await frei(s);
      await zeige("welt");
      await s.getByTestId("abenteuer-menueknopf").click();
      await zeige("oben");
      await s.getByTestId("abenteuer-menue").evaluate((e) => e.scrollTo(0, e.scrollHeight));
      await zeige("unten");
      await s.getByTestId("abenteuer-menue-einstellungen").click();
      await zeige("einstellungen");
      await s.getByTestId("abenteuer-menue-zurueck").click();
      await s.getByTestId("abenteuer-menue-hilfe").click();
      await zeige("hilfe");
      const melden = s.getByTestId("abenteuer-menue-melden");
      if (await melden.isVisible()) {
        await melden.click();
        await zeige("melden");
      }
    },
  },
  {
    name: "hauptmenue",
    oeffne: async (s, zeige) => {
      await frei(s);
      await s.getByTestId("abenteuer-menueknopf").click();
      await s.getByTestId("abenteuer-zum-hauptmenue").click();
      await expect(s.getByTestId("abenteuer-hauptmenue")).toBeVisible(LANG);
      await zeige();
      for (const id of ["ladeliste-knopf", "hauptmenue-erfolge", "hauptmenue-einstellungen"]) {
        const knopf = s.getByTestId(`abenteuer-${id}`);
        if (!(await knopf.isVisible().catch(() => false))) continue;
        await knopf.click();
        await zeige(id);
        await s.goBack();
        await s.waitForTimeout(600);
      }
      const neu = s.getByTestId("abenteuer-neues-spiel");
      if (await neu.isVisible().catch(() => false)) {
        await neu.click();
        await zeige("heldwahl");
      }
    },
  },
  {
    name: "tagebuch",
    oeffne: async (s, zeige) => {
      await frei(s);
      await s.getByTestId("abenteuer-tagebuchknopf").click();
      for (const r of REITER) {
        await s.getByTestId(`abenteuer-tagebuch-reiter-${r}`).click();
        await zeige(r);
      }
    },
  },
  {
    name: "reisen",
    oeffne: async (s, zeige) => {
      await frei(s);
      await s.getByTestId("abenteuer-reisenknopf").click();
      await zeige();
    },
  },
  {
    name: "partie",
    oeffne: async (s, zeige) => {
      await frei(s);
      await s.getByTestId("abenteuer-reisebrettknopf").click();
      await zeige("deckwahl");
      await s.getByTestId("abenteuer-deck-los").click();
      await expect(s.getByTestId("partie")).toBeVisible(LANG);
      await s.waitForTimeout(2500);
      await zeige("brett");
      const karte = s.getByTestId("abenteuer-karte-knopf").first();
      if (await karte.isVisible().catch(() => false)) {
        await karte.click();
        await zeige("kartenblick");
        const zurueck = s.getByTestId("abenteuer-karte-zurueck");
        if (await zurueck.isVisible().catch(() => false)) await zurueck.click();
      }
      await s.getByTestId("abenteuer-partie-aufgeben").click();
      await zeige("aufgeben");
      await s.getByRole("button", { name: "Ja, aufgeben" }).click();
      await zeige("ende");
      await s.getByTestId("partie-zurueck-zur-stadt").click();
      await expect(s.getByTestId("abenteuer-ergebnis")).toBeVisible(LANG);
      await zeige("ergebnis");
      await s.getByTestId("abenteuer-ergebnis").getByRole("button", { name: "Weiter" }).click();
      await frei(s);
      await s.getByTestId("abenteuer-tagebuchknopf").click();
      await s.getByTestId("abenteuer-tagebuch-reiter-partien").click();
      await zeige("meine-partien");
      const besprechen = s.getByTestId("abenteuer-partie-besprechen").first();
      await besprechen.click(LANG);
      await expect(s.getByTestId("abenteuer-besprechung-blase")).toBeVisible({ timeout: 60_000 });
      await zeige("besprechung");
    },
  },
  {
    name: "laden",
    ...vor("mapleFalls.park", "maple-falls-park", "kiosk"),
    oeffne: async (s, zeige) => {
      await aktion(s);
      await zeige("dialog");
      await bis(s, s.getByTestId("abenteuer-laden"));
      await zeige();
    },
  },
  ergebnis("sieg", partieergebnis("sieg", "matt", false), "abenteuer-ergebnis"),
  ergebnis("niederlage", partieergebnis("niederlage", "matt", true), "abenteuer-ergebnis"),
  ergebnis("remis", partieergebnis("remis", "patt", false), "abenteuer-ergebnis"),
  ergebnis("runde-bestanden", runde(true, true), "abenteuer-rundenergebnis"),
  ergebnis("runde-verfehlt", runde(false, false), "abenteuer-rundenergebnis"),
  {
    name: "raetsel",
    felder: {
      laufendeAufgaben: {
        ...runde(false, false).ergebniskarte.auftrag,
        anzahl: 2,
        versuch: 1,
      },
    },
    oeffne: async (s, zeige) => {
      await expect(s.getByRole("button", { name: "Weitermachen" })).toBeVisible(LANG);
      await zeige("frage");
      await s.getByRole("button", { name: "Weitermachen" }).click();
      await expect(s.getByTestId("abenteuer-aufgaben")).toBeVisible(LANG);
      await s.waitForTimeout(2500);
      await zeige();
      for (const feld of ["f3", "e1"])
        await s.getByRole("button", { name: new RegExp(`^${feld}(,|$)`) }).click();
      await s.waitForTimeout(1500);
      await zeige("fehlversuch");
    },
  },
  {
    name: "simultan",
    ...vor("mapleFalls.diner", "maple-falls-diner", "hector"),
    vars: { epilogGesehen: true, pachtBegonnen: true, mapleFallsPachtSetsBestanden: true },
    oeffne: async (s, zeige) => {
      await aktion(s);
      await bis(s, s.getByTestId("partie").or(s.getByTestId("abenteuer-deckwahl")), /beginnen/);
      await s.waitForTimeout(2500);
      await zeige();
    },
  },
  {
    name: "lebendschach",
    felder: {
      position: { karte: "wegCrossroadsPinewood.riesenbaeume", x: 18, y: 92, richtung: "links" },
    },
    variablen: {
      lebendschachGesehen: true,
      lebendschachLaeuft: "lichtung",
      lebendschachHalbzug: 0,
    },
    oeffne: async (s, zeige) => {
      await expect(s.getByTestId("abenteuer-lebendschach")).toBeVisible(LANG);
      await zeige("beginn");
    },
  },
  {
    name: "vorfuehrung",
    ...vor("summitCity.bergladen", "summit-city-bergladen", "kunde"),
    oeffne: async (s, zeige) => {
      await aktion(s);
      await zeige("sprechblase");
      await s.getByTestId("abenteuer-vorfuehrung-zeigen").click();
      await zeige();
    },
  },
  {
    name: "gedaechtnis",
    ...vor("wegDelacroixDesert.felsbogen", "weg-delacroix-desert-felsbogen", "ereignisSeilschaft"),
    vars: { versoehnungGesehen: true, seilschaftBegonnen: true },
    oeffne: async (s, zeige) => {
      await aktion(s);
      await bis(s, s.getByTestId("abenteuer-gedaechtnis"));
      await s.waitForTimeout(1500);
      await zeige();
    },
  },
  {
    name: "fensterbank",
    karte: "mapleFalls.zimmer",
    felder: { position: { karte: "mapleFalls.zimmer", x: 9, y: 4, richtung: "oben" } },
    oeffne: async (s, zeige) => {
      await aktion(s);
      await bis(s, s.getByTestId("abenteuer-fensterbank"));
      await zeige();
    },
  },
  {
    name: "varianten",
    karte: "crossroads.raststaette",
    felder: {
      position: {
        karte: "crossroads.raststaette",
        ...feldDarunter("crossroads-raststaette", "variantenTisch"),
        richtung: "oben",
      },
    },
    oeffne: async (s, zeige) => {
      await aktion(s);
      await zeige("dialog");
      await bis(s, s.getByTestId("abenteuer-deck-los"));
      await zeige("deckwahl");
      await s.getByTestId("abenteuer-deck-los").click();
      await expect(s.locator(".brett").first()).toBeVisible(LANG);
      await s.waitForTimeout(2500);
      await zeige("partie");
    },
  },
  {
    name: "neuekarte",
    felder: {
      karten: [{ kennung: "fingerzeig", anzahl: 1, erhalten: "2026-11-08T05:00:00.000Z" }],
      vorgestellteKarten: [],
      muenzen: 0,
    },
    oeffne: async (s, zeige) => {
      await expect(s.getByTestId("abenteuer-neuekarte-weiter")).toBeVisible(LANG);
      await zeige();
      await s.getByTestId("abenteuer-karte-erklaeren").click();
      await zeige("lehre");
    },
  },
];
