/**
 * Das Tagebuch mit Karten und feinen Symbolen (Wunsch des Autors, 28.12.2026): Jedes Lesezeichen
 * steht ganz im Bild und zeigt sein Symbol ganz, keine Seite ragt seitlich heraus, der Questtext
 * steht vollständig da, die Hauptquest zuerst, Erklärungen erst nach dem Tipp auf ⓘ.
 * Mit TAGEBUCH_FOTOS=ORDNER entstehen Fotos.
 */
import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { TAGEBUCHSEITEN } from "../../src/abenteuer/oberwelt/tagebuchseiten";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { textfehler } from "./abenteuer-textlage";

const texte = JSON.parse(
  readFileSync(new URL("../../../inhalte/abenteuer/texte/de.json", import.meta.url), "utf-8"),
) as Record<string, string>;
const HAUPT = "mapleFalls.dasBrett";
const NEBEN = "mapleFalls.verlorenesBrett";
const quest = (kennung: string, erledigt = false) => ({
  kennung,
  schritt: 0,
  erledigt,
  angenommen: "2026-12-28T10:00:00.000Z",
  erledigtAm: erledigt ? "2026-12-28T11:00:00.000Z" : null,
});
const STAND = {
  ...GRUNDSTAND,
  clubs: ["mapleFalls", "cedarCreek"].map((kennung) => ({
    kennung,
    nadel: "silber" as const,
    aufgabenreihe: true,
    versuche: 1,
  })),
  quests: [quest(NEBEN), quest(HAUPT), quest("mapleFalls.samsDame", true)],
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    hinweisSteuerkreuz: true,
    hinweisAktion: true,
    muenzenErklaert: true,
  },
};
const FORMATE = [
  [320, 568],
  [390, 844],
  [568, 320],
  [844, 390],
] as const;
const engste = FORMATE.filter(([, h]) => h === 568 || h === 320);
/** So viele Pixel eines Symbols darf das Blatt verdecken (Rand der Zeichnung ist leer). */
const VERDECKT = 3;

/** Lesezeichen außerhalb des Fensters oder mit abgeschnittenem Symbol. */
const bandfehler = (seite: Page) =>
  seite.getByTestId("abenteuer-tagebuch").evaluate((buch, verdeckt) => {
    const blatt = buch.querySelector(".abenteuer-buch-blatt")?.getBoundingClientRect().top ?? 0;
    return [...buch.querySelectorAll("[role=tab]")].flatMap((b) => {
      const r = b.getBoundingClientRect();
      const s = b.firstElementChild?.getBoundingClientRect();
      const fehler = [];
      if (r.left < 0 || r.right > innerWidth) fehler.push("außerhalb");
      if (s && s.bottom > blatt + verdeckt && b.ariaSelected !== "true")
        fehler.push(`Symbol ${String(Math.round(s.bottom - blatt))} px verdeckt`);
      return fehler.map((f) => `${b.id}: ${f}`);
    });
  }, VERDECKT);

const FUNDE = (
  JSON.parse(
    readFileSync(new URL("../../../inhalte/abenteuer/funde.json", import.meta.url), "utf8"),
  ) as { funde: { kennung: string }[] }
).funde;

/** Gegen jeden Gegner eine Partie: Die Galerie zeigt alle Namen mit Bilanz und „Revanche“. */
const PROTOKOLL = (
  JSON.parse(
    readFileSync(new URL("../../../inhalte/abenteuer/gegner.json", import.meta.url), "utf8"),
  ) as { gegner: { kennung: string }[] }
).gegner.map(({ kennung }) => ({
  ergebnis: {
    kennung,
    appPartieId: kennung,
    ausgang: "sieg",
    ende: null,
    halbzuege: 40,
    momente: [],
    pgn: "",
    sekunden: 600,
    gespielteKarten: [],
    ruecknahmen: 0,
    kipppunkt: null,
    genauigkeit: null,
    geschaetzteStaerke: null,
    beendet: "2026-12-28T10:00:00.000Z",
  },
  ort: "mapleFalls",
  gegner: kennung,
}));

/** Sichtbare Elemente, die rechts oder links aus dem rollenden Blatt ragen. */
const ragtHeraus = (blatt: Locator) =>
  blatt.evaluate((wurzel) => {
    const rand = wurzel.getBoundingClientRect();
    return [...wurzel.querySelectorAll("*")]
      .filter((e) => !e.closest("svg") && !e.closest("[aria-hidden=true]"))
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && (r.right > rand.right + 1 || r.left < rand.left - 1);
      })
      .map((e) => `${e.className || e.tagName}: ${(e.textContent ?? "").slice(0, 40)}`);
  });

/** So viel Platz bleibt neben dem längsten Wort eines Titels: Schriften messen je Gerät anders. */
const LUFT_PX = 4;

/**
 * Wie viel Platz das längste ungeteilte Wort der Erfolgstitel in der ganzen Karte übrig lässt (Pixel).
 * Neben dem Stern darf es knapp sein: Passt es dort nicht, rückt der Text darunter.
 */
const luftImKnappsten = (erfolge: Locator) =>
  erfolge.evaluate((wurzel) => {
    const luft: number[] = [];
    for (const titel of wurzel.querySelectorAll(".abenteuer-erfolg-text strong")) {
      const knoten = titel.firstChild;
      const karte = titel.closest("li");
      if (!knoten || !karte) continue;
      const stil = getComputedStyle(karte);
      const platz =
        karte.clientWidth - parseFloat(stil.paddingLeft) - parseFloat(stil.paddingRight);
      for (const m of (knoten.textContent ?? "").matchAll(/\S+/g)) {
        const bereich = document.createRange();
        bereich.setStart(knoten, m.index);
        bereich.setEnd(knoten, m.index + m[0].length);
        if (bereich.getClientRects().length === 1)
          luft.push(platz - bereich.getBoundingClientRect().width);
      }
    }
    return Math.min(...luft);
  });

for (const [sprache, schrift] of [
  ["de", "100"],
  ["de", "150"],
  ["en", "150"],
] as const)
  test(`Tagebuch passt in jedes Format: ${sprache}, Schrift ${schrift} %`, async ({ page }) => {
    test.slow();
    await page.addInitScript((g) => localStorage.setItem("svga.schriftgroesse", g), schrift);
    await starteMitStand(page, STAND);
    if (sprache === "en") {
      await page.evaluate(() => localStorage.setItem("svga.sprache", "en"));
      await page.reload();
    }
    await page.getByTestId("abenteuer-tagebuchknopf").click({ timeout: 40_000 });
    // Die große Schrift nur in den beiden engsten Formaten (Laufzeit).
    for (const [width, height] of schrift === "100" ? FORMATE : engste) {
      await page.setViewportSize({ width, height });
      for (const name of TAGEBUCHSEITEN) {
        await page.getByTestId(`abenteuer-tagebuch-reiter-${name}`).click();
        const blatt = page.getByTestId(`abenteuer-tagebuch-seite-${name}`);
        await expect(blatt).toBeVisible();
        await page.waitForTimeout(150); // das Band gleitet 0,12 s
        const wo = `${name}_${sprache}${schrift}_${String(width)}x${String(height)}`;
        if (process.env.TAGEBUCH_FOTOS)
          await page.screenshot({ path: `${process.env.TAGEBUCH_FOTOS}/${wo}.png` });
        expect(await bandfehler(page), wo).toEqual([]);
        expect(await textfehler(blatt), wo).toEqual([]);
        const rolle = page.locator(".abenteuer-buch-rolle");
        expect(await rolle.evaluate((e) => e.scrollWidth - e.clientWidth), wo).toBeLessThanOrEqual(
          0,
        );
      }
    }
    const befund = await new AxeBuilder({ page })
      .include("[data-testid=abenteuer-tagebuch]")
      .analyze();
    expect(befund.violations.map((v) => `${v.id}: ${v.nodes[0]?.html ?? ""}`)).toEqual([]);
  });

// Befunde N158, N164, N165 (1.1.2027): Der Stand oben hat keine Funde und nichts war aufgeklappt.
for (const schrift of ["100", "150"] as const)
  test(`Volles Tagebuch aufgeklappt: nichts ragt aus dem Blatt, Schrift ${schrift} %`, async ({
    page,
  }) => {
    test.slow();
    await page.addInitScript((g) => localStorage.setItem("svga.schriftgroesse", g), schrift);
    const gefunden = "2026-12-28T10:00:00.000Z";
    await starteMitStand(page, {
      ...STAND,
      funde: FUNDE.map(({ kennung }) => ({ kennung, gefunden })),
      dialogvariablen: { ...STAND.dialogvariablen, finchKarte: true },
      gegenstaende: [...GRUNDSTAND.gegenstaende, "notizbuch"],
      protokoll: PROTOKOLL,
      besuchteOrte: ["mapleFalls", "cedarCreek", "riverton", "ironwood"],
    });
    await page.getByTestId("abenteuer-tagebuchknopf").click({ timeout: 40_000 });
    for (const [width, height] of [
      [320, 568],
      [390, 844],
    ] as const) {
      await page.setViewportSize({ width, height });
      for (const name of TAGEBUCHSEITEN) {
        await page.getByTestId(`abenteuer-tagebuch-reiter-${name}`).click();
        const blatt = page.getByTestId(`abenteuer-tagebuch-seite-${name}`);
        await blatt.evaluate((b) => b.querySelectorAll("details").forEach((d) => (d.open = true)));
        await page.waitForTimeout(500); // Bilder und Bretter der geöffneten Orte
        const wo = `${name}, ${schrift} %, ${String(width)} px`;
        if (process.env.TAGEBUCH_FOTOS)
          await blatt.screenshot({
            path: `${process.env.TAGEBUCH_FOTOS}/voll_${name}_${schrift}_${String(width)}.png`,
          });
        expect(await ragtHeraus(blatt), wo).toEqual([]);
        if (name === "clubs") {
          const erfolge = blatt.getByTestId("abenteuer-erfolge");
          expect(await textfehler(erfolge), wo).toEqual([]);
          expect(await luftImKnappsten(erfolge), wo).toBeGreaterThanOrEqual(LUFT_PX);
        }
        if (name === "gegner")
          expect(await blatt.getByRole("button", { name: /Revanche/ }).count()).toBeGreaterThan(50);
      }
    }
  });

test("Aufgaben: Hauptquest zuerst, Text vollständig, Erledigtes und ⓘ klappen auf", async ({
  page,
}) => {
  await starteMitStand(page, STAND);
  await page.getByTestId("abenteuer-tagebuchknopf").click({ timeout: 40_000 });
  const blatt = page.getByTestId("abenteuer-tagebuch-seite-aufgaben");
  const karten = blatt.locator(".abenteuer-aufgabe");
  await expect(karten.first()).toHaveAttribute("data-ziel", "ja");
  for (const text of [texte["quest.dasBrett.schritt1"], texte["quest.verlorenesBrett.schritt1"]]) {
    await expect(blatt.getByText(text ?? "fehlt", { exact: true })).toBeVisible();
  }
  const fertig = blatt.getByTestId("abenteuer-buch-erledigt");
  await expect(fertig.locator("li")).toBeHidden();
  await fertig.locator("summary").click();
  await expect(fertig.locator("li")).toBeVisible();

  await page.getByTestId("abenteuer-tagebuch-reiter-clubs").click();
  const muenzen = page.getByText(texte["tagebuch.muenzenErklaerung"] ?? "", { exact: true });
  await expect(muenzen).toBeHidden();
  await page.getByRole("button", { name: "Erklärung: Meine Hilfskarten" }).click();
  await expect(muenzen).toBeVisible();
});

test("Reisen: Ziele als Kacheln mit Symbol, Erklärung nach dem Tipp auf ⓘ", async ({ page }) => {
  await starteMitStand(page, {
    ...STAND,
    gegenstaende: [...GRUNDSTAND.gegenstaende, "monatskarte"],
    besuchteOrte: ["mapleFalls", "cedarCreek", "riverton", "ironwood"],
    position: { karte: "mapleFalls.aussen", x: 20, y: 20, richtung: "unten" },
  });
  await page.getByTestId("abenteuer-reisenknopf").click({ timeout: 40_000 });
  const fenster = page.getByTestId("abenteuer-reisen");
  await expect(fenster.locator(".abenteuer-kachel")).toHaveCount(3);
  // Jede Stadt mit ihrem eigenen Zeichen (Rückmeldung des Autors, 28.12.2026).
  const zeichen = await fenster
    .locator(".abenteuer-kachel .spielsymbol")
    .evaluateAll((s) => s.map((e) => e.getAttribute("data-symbol")));
  expect(zeichen).toEqual(["cedarCreek", "riverton", "ironwood"]);
  const satz = fenster.getByText(texte["reisen.hinweis"] ?? "", { exact: true });
  await expect(satz).toBeHidden();
  if (process.env.TAGEBUCH_FOTOS)
    await page.screenshot({ path: `${process.env.TAGEBUCH_FOTOS}/reisen.png` });
  for (const [width, height] of FORMATE) {
    await page.setViewportSize({ width, height });
    for (const groesse of ["100%", "150%"]) {
      await page.evaluate((g) => (document.documentElement.style.fontSize = g), groesse);
      await page.waitForTimeout(200);
      const wo = `reisen_${groesse}_${String(width)}x${String(height)}`;
      if (process.env.TAGEBUCH_FOTOS)
        await page.screenshot({ path: `${process.env.TAGEBUCH_FOTOS}/${wo}.png` });
      expect(await textfehler(fenster), wo).toEqual([]);
    }
  }
  await fenster.getByRole("button", { name: /^Erklärung/ }).click();
  await expect(satz).toBeVisible();
  await page.goBack();
  await expect(fenster).toHaveCount(0);
});
