/**
 * Dauertest der Musik (Befund des Autors, 23.12.2026, iPhone: „Ich habe gerade in Riverton den
 * kompletten Turnierkampf, alle Rätsel und so weiter ohne Musik gemacht“): Im Pavillon von Riverton
 * folgen ohne Kartenwechsel eine Rätselrunde und drei Clubkampfpartien. Nach jedem Wechsel und in
 * jeder Ansicht muss am Ausgang wirklich Musik ankommen (Tonmesser, `spitze`), nicht nur verlangt
 * sein. Die zweite Fassung lässt das Laden und Dekodieren jedes Stücks zuerst scheitern.
 * Die CI hat keine Musikdateien: Der Test liefert je Stück einen Dauerton.
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { feldDarunter } from "./abenteuer-karte";

test.use({ serviceWorkers: "block" });

const STAND = {
  ...GRUNDSTAND,
  handlung: { akt: 2, szene: "akt2.start", liga: null, durchlauf: 1 },
  position: {
    karte: "riverton.pavillon",
    ...feldDarunter("riverton-pavillon", "slick"),
    richtung: "oben",
  },
  besuchteOrte: ["mapleFalls", "cedarCreek", "riverton"],
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    slickGetroffen: true,
    reiheTamsinBestanden: true,
    reiheRayBestanden: true,
    ausgangRivertonRayPartie: "sieg",
    siegeRivertonRayPartie: 1,
    sonntagRivertonGesehen: true,
    slickNiederlageGesehen: true,
    ausgangRivertonClubkampf: "niederlage",
  },
  laufendeAufgaben: {
    kennung: "mapleFalls.reiheSam#e2e",
    runde: "mapleFalls.reiheSam",
    steller: "figur.sam.name",
    kapitel: 0,
    buchuebungen: ["ueb:droh-ignorieren"],
    themen: ["haengend"],
    anzahl: 2,
    schwierigkeit: 1,
    versuch: 1,
    zaehltFuerApp: true,
  },
};
const PARTIEN = 3;
const ENGINE_FRIST = 45_000;
/** Bis dahin (ms) muss Musik ankommen: gleich, oder wenn der erste Versuch scheiterte. */
const GLEICH = 3000;
const NACH_FEHLSCHLAG = 9000;
const HOERBAR = 0.01;
/** So lange (ms) dauert der längste Wechsel (ton/musikblende.ts). */
const NACH_BLENDE = 3000;

/** Dekodieren liefert einen Dauerton; mit `wackelig` scheitern die ersten Versuche. */
function dauerton(wackelig: boolean): void {
  let nummer = 0;
  AudioContext.prototype.decodeAudioData = function (this: AudioContext) {
    if (wackelig && ++nummer % 3 === 1) return Promise.reject(new Error("Decoding failed"));
    const puffer = this.createBuffer(1, this.sampleRate * 2, this.sampleRate);
    const werte = puffer.getChannelData(0);
    for (let i = 0; i < werte.length; i++) werte[i] = 0.3 * Math.sin((i * Math.PI) / 50);
    return Promise.resolve(puffer);
  };
}

/** Jede Musikdatei gibt es; mit `wackelig` bricht der erste Abruf jeder Datei ab. */
async function liefereMusik(page: Page, wackelig: boolean): Promise<void> {
  const gesehen = new Set<string>();
  await page.addInitScript(dauerton, wackelig);
  await page.route(/\/musik\/[^/]+\.(m4a|webm|ogg)/, (weg) => {
    const adresse = weg.request().url();
    if (wackelig && !gesehen.has(adresse)) {
      gesehen.add(adresse);
      return weg.abort();
    }
    return weg.fulfill({ status: 200, contentType: "audio/mp4", body: "ton" });
  });
}

/** Spitze am Ausgang der Musik (ton/tonregie.ts, `messung`). */
function spitze(): number {
  const messer = (globalThis as { __tonmesser?: () => { spitze: number | null } }).__tonmesser;
  return messer?.().spitze ?? 0;
}

/**
 * Musik kommt in der Frist an und ist nach der Blende immer noch da (zuerst klingt oft noch das
 * vorige Stück aus).
 */
async function erwarteMusik(page: Page, wo: string, frist: number): Promise<void> {
  const kommtAn = (wann: string) =>
    expect
      .poll(() => page.evaluate(spitze), {
        message: `Musik: ${wo}, ${wann}`,
        timeout: frist,
        intervals: [50],
      })
      .toBeGreaterThan(HOERBAR);
  await kommtAn("gleich");
  await page.waitForTimeout(NACH_BLENDE);
  await kommtAn("nach der Blende");
}

/** Spricht Slick an und geht durch das Gespräch bis in die Partie. */
async function indiePartie(page: Page): Promise<void> {
  const los = page.getByTestId("abenteuer-deck-los");
  const knoepfe = [
    los,
    page.locator(".abenteuer-dialog-wahlen button").first(),
    page.locator(".abenteuer-dialog-weiter"),
    page.locator(".abenteuer-ergebnis button").first(),
    page.getByTestId("abenteuer-aktion"),
  ];
  const partie = page.getByTestId("partiestatus");
  for (let i = 0; i < 300 && !(await partie.isVisible()); i++) {
    for (const knopf of knoepfe) {
      if (!(await knopf.isVisible())) continue;
      await knopf.click({ timeout: 1000 }).catch(() => undefined);
      break;
    }
    await page.waitForTimeout(100);
  }
  await expect(partie).toBeVisible({ timeout: ENGINE_FRIST });
}

for (const wackelig of [false, true]) {
  test(`Musik in jeder Ansicht${wackelig ? ", auch wenn das Laden erst scheitert" : ""}`, async ({
    page,
  }) => {
    test.setTimeout(420_000);
    const frist = wackelig ? NACH_FEHLSCHLAG : GLEICH;
    await liefereMusik(page, wackelig);
    await starteMitStand(page, STAND);
    await page.getByRole("button", { name: "Weitermachen" }).click();
    await expect(page.getByTestId("trainerrunde")).toBeVisible({ timeout: 20_000 });
    await erwarteMusik(page, "Rätsel", NACH_FEHLSCHLAG);
    await page.getByTestId("abenteuer-test-bestehen").click();
    await page.getByTestId("abenteuer-aufgaben-zurueck").click();
    await expect(page.locator(".abenteuer-welt canvas")).toBeVisible({ timeout: 40_000 });
    await erwarteMusik(page, "Karte nach dem Rätsel", frist);
    for (let i = 1; i <= PARTIEN; i++) {
      await indiePartie(page);
      await erwarteMusik(page, `Partie ${i}`, frist);
      const einstieg = page.getByTestId("abenteuer-erzaehlung-weiter");
      if (await einstieg.isVisible()) await einstieg.click();
      await page.getByTestId("abenteuer-test-niederlage").click();
      await page.getByTestId("partie-zurueck-zur-stadt").click();
      await expect(page.locator(".abenteuer-welt canvas")).toBeVisible({ timeout: 40_000 });
      await erwarteMusik(page, `Karte nach Partie ${i}`, frist);
    }
    // Das Tonprotokoll überlebt das Neuladen und steht auf der Aufgabenseite des Autors.
    await page.goto("/app/#aufgaben");
    await page.reload();
    const protokoll = page.getByTestId("abenteuer-tonprotokoll");
    await expect(page.getByTestId("abenteuer-tonprotokoll-text")).toContainText("Musik beginnt");
    if (wackelig)
      await expect(page.getByTestId("abenteuer-tonprotokoll-text")).toContainText(
        "Laden gescheitert",
      );
    await page.getByTestId("abenteuer-tonprotokoll-kopieren").click();
    await expect(protokoll.getByRole("status")).toBeVisible();
  });
}
