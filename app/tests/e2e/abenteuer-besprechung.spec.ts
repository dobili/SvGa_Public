/**
 * Partiebesprechung mit Ambrose (Wunsch des Autors, 25.11.2026; docs/spiel/auftraege/
 * partiebesprechung_25-11.md): Im Tagebuch steht bei einer beendeten Partie „Besprechen“, sobald
 * Ambrose es angekündigt hat; die Besprechung zeigt seine Blase über dem Brett, die Marke am Feld
 * und springt zur nächsten wichtigen Stelle; auf Wunsch spielt sie den besseren Weg vor. Hoch und
 * quer. Ohne Ankündigung fehlt der Knopf; im
 * Tiefpunkt bespricht der Held allein (Notiz ohne Porträt).
 * Die Partie liegt schon ausgewertet im Speicher (Werte, beste Züge), damit der Test nicht auf die
 * Engine wartet (mit BESPRECHUNG_FOTOS=ORDNER legt der Test Fotos ab): Schwarz (der Held) verliert durch das Schäfermatt, 3... Sf6?? ist der Patzer.
 */
import { devices, expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND } from "./abenteuer-affe";
import { ladeAbenteuerpaket } from "./abenteuer-paket";
import { starteImBrowser } from "./hilfen";

const PARTIE_ID = "besprechung-probe";
const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const ZUEGE = ["e4", "e5", "Qh5", "Nc6", "Bc4", "Nf6", "Qxf7#"];
/** Wert je Stellung aus Sicht von Weiß; nach 3... Sf6?? ist es Matt (Grenze 10). */
const WERTE = [0.3, 0.3, 0.3, 0, 0.1, 0, 10, 10];
const BESTE = ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "d8e7", "h5f7", ""];

const EINTRAG = {
  partie: {
    id: PARTIE_ID,
    begonnen: "2026-11-24T10:00:00.000Z",
    einstellung: {
      startFen: GRUNDSTELLUNG,
      eigeneFarbe: "black",
      stufe: 2,
      uhr: null,
      ruecknahmeErlaubt: false,
      abbildung: null,
      gegner: "engine",
      bot: null,
      hilfen: { symbole: false, werkzeuge: false },
      gewertet: false,
      eroeffnung: null,
      abenteuer: { kennung: "mapleFalls.clubkampf" },
    },
    zuege: ZUEGE.map((san, i) => ({
      san,
      von: i % 2 === 0 ? "engine" : "leser",
      quelle: i % 2 === 0 ? "engine" : "leser",
      fehler: null,
      verlust: 0,
    })),
    ruecknahmen: 0,
    uhr: null,
    ende: { art: "matt", sieger: "white" },
  },
  werte: WERTE,
  beste: BESTE,
  abstaende: WERTE.map(() => 0),
  varianten: BESTE.map((b) => (b ? [b] : [])),
};

const STAND = {
  ...GRUNDSTAND,
  position: { karte: "mapleFalls.park", x: 25, y: 14, richtung: "oben" },
  dialogvariablen: {
    ...EINLEITUNG_GESEHEN,
    ersteLektionBesprochen: true,
    besprechungAngekuendigt: true,
  },
};

/** Schreibt Spielstand und Partie in die Nutzerdaten (IndexedDB der App); läuft im Browser. */
function schreibeImBrowser(daten: { stand: object; eintrag: object }): Promise<boolean> {
  return new Promise<boolean>((fertig, fehler) => {
    const anfrage = indexedDB.open("schach-von-grund-auf");
    anfrage.onerror = () => fehler(anfrage.error);
    anfrage.onsuccess = () => {
      const db = anfrage.result;
      const bereich = db.transaction("nutzerdaten", "readwrite").objectStore("nutzerdaten");
      const lesen = bereich.get("aktuell");
      lesen.onsuccess = () => {
        const alt = lesen.result as { spiel?: { partien?: unknown[] } } | undefined;
        if (!alt?.spiel) {
          db.close();
          fertig(false);
          return;
        }
        const spiel = { ...alt.spiel, partien: [daten.eintrag, ...(alt.spiel.partien ?? [])] };
        const schreiben = bereich.put({ ...alt, spiel, abenteuer: daten.stand }, "aktuell");
        schreiben.onsuccess = () => {
          db.close();
          fertig(true);
        };
        schreiben.onerror = () => fehler(schreiben.error);
      };
    };
  });
}

/** Startet das Abenteuer mit Stand und Partie und öffnet das Tagebuch. */
async function oeffneTagebuch(
  seite: Page,
  stand: object,
  eintrag: object = EINTRAG,
): Promise<void> {
  await starteImBrowser(seite, { weitermachen: true });
  await expect.poll(() => seite.evaluate(schreibeImBrowser, { stand, eintrag })).toBe(true);
  await seite.reload();
  await seite.goto("/app/#abenteuer");
  const laden = seite.getByTestId("abenteuer-start").getByTestId("abenteuer-laden");
  const welt = seite.locator(".abenteuer-welt canvas");
  await expect(laden.or(welt)).toBeVisible({ timeout: 20000 });
  if (await laden.isVisible()) await ladeAbenteuerpaket(seite, laden);
  await expect(welt).toBeVisible({ timeout: 40000 });
  await seite.getByTestId("abenteuer-tagebuchknopf").click();
  // Das Tagebuch ist ein Buch mit Lesezeichen (29.11.2026): die Partien auf ihrer Seite.
  await seite.getByTestId("abenteuer-tagebuch-reiter-partien").click();
  await expect(seite.getByTestId("abenteuer-meine-partien")).toBeVisible();
}

/** Liegt das Element ganz im Fenster? */
async function imBild(seite: Page, testid: string): Promise<boolean> {
  const r = await seite.getByTestId(testid).boundingBox();
  const f = seite.viewportSize();
  return (
    !!r &&
    !!f &&
    r.y >= 0 &&
    r.x >= 0 &&
    r.y + r.height <= f.height + 1 &&
    r.x + r.width <= f.width + 1
  );
}

/** Was oben oder unten aus der Blase ragt oder als Knopf auf ihr liegt. */
function ausDerBlase(seite: Page): Promise<string[]> {
  return seite.getByTestId("abenteuer-besprechung-blase").evaluate((blase) => {
    const b = blase.getBoundingClientRect();
    // Das unsichtbare Maß (längster Satz) hält nur Platz frei und darf abgeschnitten sein.
    const sichtbar = "p:not(.abenteuer-besprechung-mass), .abenteuer-dialog-portraet";
    const teile = [...blase.querySelectorAll(sichtbar)].filter((e) => {
      const r = e.getBoundingClientRect();
      // Auch in sich ganz lesbar: Ein Absatz, der rollt, endete ohne Zeichen mitten im Satz (N57).
      return r.top < b.top - 1 || r.bottom > b.bottom + 1 || e.scrollHeight > e.clientHeight + 1;
    });
    const knoepfe = [...(blase.parentElement?.querySelectorAll("button") ?? [])].filter(
      (k) => k.getBoundingClientRect().top < b.bottom - 1,
    );
    return [...teile, ...knoepfe].map((e) => e.textContent || e.className);
  });
}

async function besprechungAblaufen(seite: Page): Promise<void> {
  await oeffneTagebuch(seite, STAND);
  await seite.getByTestId("abenteuer-partie-besprechen").first().click();
  const blase = seite.getByTestId("abenteuer-besprechung-blase");
  await expect(blase).toBeVisible({ timeout: 20000 });
  // Auftakt in Ambroses Stimme, mit Porträt (Geist).
  await expect(blase).toHaveAttribute("data-erscheinung", "geist");
  await expect(blase).toContainText("Ambrose");
  // Nächste wichtige Stelle bis zum Patzer 3... Sf6 (Halbzug 6), davor höchstens das Ende der
  // bekannten Wege; dort die Marke am Feld f6.
  const stand = seite.getByTestId("abenteuer-besprechung-stand");
  for (let i = 0; i < 3 && !(await stand.textContent())?.startsWith("Halbzug 6 "); i++) {
    await seite.getByTestId("abenteuer-besprechung-naechste").click();
  }
  await expect(stand).toHaveText("Halbzug 6 von 7");
  await expect(seite.getByTestId("zugmarke-brett")).toHaveAttribute("data-klasse", "patzer");
  // Mit BESPRECHUNG_FOTOS=ORDNER ein Foto je Lage (nur lokal, nie ins Repository).
  const fotos = process.env.BESPRECHUNG_FOTOS;
  // „Soll ich es dir zeigen?“ (26.11.2026): Ambrose bietet den besseren Weg an, das Brett spielt
  // ihn vor (Stufe 1: nur 3... De7), danach zurück an dieselbe Stelle der Partie.
  await expect(blase).toContainText(/zeigen|sehen/);
  await seite.getByTestId("abenteuer-besprechung-zeigen").click();
  await expect(seite.getByTestId("abenteuer-besprechung-zeigestand")).toHaveText("Zug 1 von 1");
  await expect(blase).toContainText("De7");
  if (fotos) await seite.screenshot({ path: `${fotos}/zeigen-${seite.viewportSize()?.width}.png` });
  await seite.getByTestId("abenteuer-besprechung-zurueck-zur-partie").click();
  await expect(stand).toHaveText("Halbzug 6 von 7");
  if (fotos)
    await seite.screenshot({ path: `${fotos}/besprechung-${seite.viewportSize()?.width}.png` });
  await expect(blase).not.toBeEmpty();
  expect(await imBild(seite, "abenteuer-besprechung-blase")).toBe(true);
  expect(await imBild(seite, "abenteuer-besprechung-naechste")).toBe(true);
  // Text und Porträt bleiben in der Blase, der Knopf steht darunter (Prüfer, 25.12.2026).
  expect(await ausDerBlase(seite)).toEqual([]);
  // Blase über dem Brett (hoch) oder rechts daneben (quer), nie darauf.
  const b = await blase.boundingBox();
  const brett = await seite.locator(".abenteuer-huelle .brett").first().boundingBox();
  expect(b && brett && (b.y + b.height <= brett.y + 1 || b.x >= brett.x + brett.width - 1)).toBe(
    true,
  );
  // Feste Höhe (8.12.2026): Das Brett springt beim Blättern nicht, auch an Halbzügen ohne Satz
  // und ohne „Soll ich es dir zeigen?“.
  // Lage im Dokument: Playwright rollt vor einem Klick die Knöpfe ins Bild, das zählt nicht.
  const brettOben = async () =>
    ((await seite.locator(".abenteuer-huelle .brett").first().boundingBox())?.y ?? -1) +
    (await seite.evaluate(() => window.scrollY));
  const obenMitSatz = await brettOben();
  const schritte = [
    ["zurueck", "Halbzug 5 von 7"],
    ["zurueck", "Halbzug 4 von 7"],
    ["vor", "Halbzug 5 von 7"],
    ["vor", "Halbzug 6 von 7"],
  ] as const;
  for (const [knopf, ziel] of schritte) {
    await seite.getByTestId(`abenteuer-besprechung-${knopf}`).click();
    await expect(stand).toHaveText(ziel);
    await expect(blase).toBeVisible();
    expect(Math.abs((await brettOben()) - obenMitSatz)).toBeLessThan(1);
  }
  // Bis zum Ende: Schluss nach der Niederlage, dann „Fertig“ zurück in die Welt.
  await seite.getByTestId("abenteuer-besprechung-vor").click();
  await expect(stand).toHaveText("Halbzug 7 von 7");
  await seite.getByTestId("abenteuer-besprechung-ende").click();
  await expect(seite.locator(".abenteuer-welt canvas")).toBeVisible({ timeout: 20000 });
}

test("Besprechung aus dem Tagebuch, hoch", async ({ page }) => {
  test.slow();
  await besprechungAblaufen(page);
});

test.describe("quer", () => {
  const d = devices["Pixel 7 landscape"];
  test.use({
    viewport: d.viewport,
    deviceScaleFactor: d.deviceScaleFactor,
    isMobile: d.isMobile,
    hasTouch: d.hasTouch,
  });
  test("Besprechung aus dem Tagebuch, quer", async ({ page }) => {
    test.slow();
    await besprechungAblaufen(page);
  });
});

test.describe("quer auf einem kleinen Handy", () => {
  test.use({ viewport: { width: 667, height: 375 }, isMobile: true, hasTouch: true });
  test("Besprechung: alle vier Blätterknöpfe ganz im Bild (Querprobe, 25.12.2026)", async ({
    page,
  }) => {
    test.slow();
    await oeffneTagebuch(page, STAND);
    await page.getByTestId("abenteuer-partie-besprechen").first().click();
    const reihe = page.getByTestId("abenteuer-besprechung-bedienung");
    await expect(reihe).toBeVisible({ timeout: 20000 });
    // An jeder Stelle: Knöpfe im Bild, und der Satz lässt sich bis zur letzten Zeile über sie rollen.
    const stand = page.getByTestId("abenteuer-besprechung-stand");
    const satz = page.locator("p:has(> .abenteuer-besprechung-satz)");
    for (let halbzug = 0; ; halbzug += 1) {
      await expect(stand).toHaveText(`Halbzug ${halbzug} von 7`);
      for (const knopf of await reihe.getByRole("button").all())
        await expect(knopf).toBeInViewport({ ratio: 1 });
      await expect(satz).toBeInViewport(); // nach dem Rollen steht der nächste Satz wieder oben
      expect(await satz.evaluate((e) => e.scrollHeight <= e.clientHeight + 1)).toBe(true);
      await satz.evaluate((e) => {
        const rolle = e.closest(".abenteuer-partie-seite");
        if (rolle) rolle.scrollTop = rolle.scrollHeight;
      });
      const [s, r] = [await satz.boundingBox(), await reihe.boundingBox()];
      expect((s?.y ?? 0) + (s?.height ?? 0)).toBeLessThanOrEqual((r?.y ?? 0) + 1);
      if (halbzug === 7) break;
      await page.getByTestId("abenteuer-besprechung-vor").click();
    }
    // Kein Knopf ragt aus der Spalte neben dem Brett, die ihn sonst abschneidet.
    expect(
      await reihe.evaluate((e) => {
        const spalte = e.closest(".abenteuer-partie-seite, .abenteuer-huelle-seite") ?? e;
        const s = spalte.getBoundingClientRect();
        return [...e.querySelectorAll("button")].every((k) => {
          const r = k.getBoundingClientRect();
          return r.left >= s.left - 1 && r.right <= s.right + 1;
        });
      }),
    ).toBe(true);
  });
});

/**
 * Schmales Querformat (iPhone SE, 568 × 320; Fund N68, 25.12.2026): Der Satz lief hinter die Knöpfe zum
 * Blättern, und die Knopfreihe war breiter als ihre Spalte, „ans Ende“ fehlte zur Hälfte.
 */
test.describe("schmal quer", () => {
  test.use({ viewport: { width: 568, height: 320 }, isMobile: true, hasTouch: true });
  test("Satz und Knöpfe überdecken sich nicht und bleiben in ihrer Spalte", async ({ page }) => {
    test.slow();
    await oeffneTagebuch(page, STAND);
    await page.getByTestId("abenteuer-partie-besprechen").first().click();
    const blase = page.getByTestId("abenteuer-besprechung-blase");
    await expect(blase).toBeVisible({ timeout: 20000 });
    await expect(page.getByTestId("abenteuer-besprechung-naechste")).toBeAttached();
    const fotos = process.env.BESPRECHUNG_FOTOS;
    if (fotos) await page.screenshot({ path: `${fotos}/besprechung-568.png` });
    const lage = await page.evaluate(() => {
      const r = (e: Element | null) => e?.getBoundingClientRect() ?? new DOMRect();
      const spalte = r(document.querySelector(".abenteuer-partie-seite"));
      const satz = r(document.querySelector(".abenteuer-besprechung-blase"));
      const knoepfe = [...document.querySelectorAll(".abenteuer-partie-seite button")].map(r);
      return {
        rechts: Math.max(...knoepfe.map((k) => k.right)) - spalte.right,
        // Finger brauchen Platz: jeder Blätterknopf mindestens 32 Pixel breit.
        schmal: Math.min(
          ...[...document.querySelectorAll(".abenteuer-huelle-blaettern button")].map(
            (k) => r(k).width,
          ),
        ),
        oben: Math.min(...knoepfe.map((k) => k.top)) - satz.bottom,
        rollt: (() => {
          const e = document.querySelector(".abenteuer-partie-seite");
          return e ? e.scrollWidth - e.clientWidth : 0;
        })(),
      };
    });
    expect(lage.rechts).toBeLessThanOrEqual(0);
    expect(lage.schmal).toBeGreaterThanOrEqual(32);
    expect(lage.rollt).toBeLessThanOrEqual(0);
    expect(lage.oben).toBeGreaterThanOrEqual(0);
    // Auch die lange Frage ist ganz zu lesen, ohne zu rollen (Fund N81).
    const satz = page.locator(".abenteuer-besprechung-blase p").filter({ visible: true });
    for (let i = 0; i < 4 && !(await satz.innerText()).includes("besseren Weg zeigen"); i += 1)
      await page.getByTestId("abenteuer-besprechung-naechste").click();
    await expect(satz).toContainText("besseren Weg zeigen");
    expect(await satz.evaluate((e) => e.scrollHeight - e.clientHeight)).toBeLessThanOrEqual(1);
    // Dabei bleiben die Blätterknöpfe ohne Rollen im Bild.
    const letzter = page.locator(".abenteuer-huelle-blaettern button").last();
    await expect(letzter).toBeInViewport({ ratio: 0.99 });
    if (fotos) await page.screenshot({ path: `${fotos}/besprechung-568-frage.png` });
  });
});

test("ohne Ankündigung kein „Besprechen“", async ({ page }) => {
  test.slow();
  const ohne = {
    ...STAND,
    dialogvariablen: { ...EINLEITUNG_GESEHEN, ersteLektionBesprochen: true },
  };
  await oeffneTagebuch(page, ohne);
  await expect(page.getByTestId("abenteuer-partie-besprechen")).toHaveCount(0);
});

test("im Tiefpunkt bespricht der Held allein", async ({ page }) => {
  test.slow();
  const tief = { ...STAND, dialogvariablen: { ...STAND.dialogvariablen, tiefpunktGesehen: true } };
  await oeffneTagebuch(page, tief);
  await page.getByTestId("abenteuer-partie-besprechen").first().click();
  const blase = page.getByTestId("abenteuer-besprechung-blase");
  await expect(blase).toHaveAttribute("data-erscheinung", "notiz", { timeout: 20000 });
  await expect(blase).toContainText(/Ambrose ist nicht da|Niemand flüstert/);
});

test("Schach960 wird nicht besprochen, „Ansehen“ bleibt", async ({ page }) => {
  test.slow();
  // Wunsch des Autors (26.11.2026): Partien mit eigenen Regeln bespricht Ambrose nicht.
  const einstellung = {
    ...EINTRAG.partie.einstellung,
    abenteuer: { kennung: "mapleFalls.clubkampf", variante: "schach960" },
  };
  const eintrag = { ...EINTRAG, partie: { ...EINTRAG.partie, einstellung } };
  await oeffneTagebuch(page, STAND, eintrag);
  const liste = page.getByTestId("abenteuer-meine-partien");
  await expect(liste.getByRole("button", { name: /^Ansehen/ })).toBeVisible();
  await expect(page.getByTestId("abenteuer-partie-besprechen")).toHaveCount(0);
});

test("Partienliste: kleine Knöpfe, Momente aus Mamas Turnierheft unter ihrer Partie (1.1.2027)", async ({
  page,
}) => {
  test.slow();
  const momente = [9, 20, 31].map((halbzug) => ({
    halbzug,
    fen: "",
    gespielt: "Sxe5",
    besser: "Ld3",
    klasse: "fehler",
    verlust: 2,
    buchbezug: null,
    wessen: "leser",
  }));
  const ergebnis = { ausgang: "niederlage", momente, ende: null, halbzuege: 40 };
  const gegner = "mapleFalls.coachDelgado";
  const stand = {
    ...STAND,
    gegenstaende: [...STAND.gegenstaende, "notizbuch"],
    // Die zweite Partie des Hefts ist in der App schon gelöscht: Sie steht ohne Knöpfe da.
    protokoll: [
      { ergebnis: { ...ergebnis, appPartieId: "weg", momente: [] }, ort: "mapleFalls", gegner },
      { ergebnis: { ...ergebnis, appPartieId: EINTRAG.partie.id }, ort: "mapleFalls", gegner },
    ],
  };
  await oeffneTagebuch(page, stand);
  const liste = page.getByTestId("abenteuer-meine-partien");
  await expect(liste.locator(":scope > li")).toHaveCount(2);
  const erste = liste.locator(":scope > li").first();
  await erste.getByText("3 Momente").click();
  await expect(erste).toContainText("Aus Mamas Turnierheft");
  await expect(erste).toContainText("Zug 5…: Sxe5, besser war Ld3");
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
  ] as const) {
    await page.setViewportSize({ width, height });
    for (const id of ["abenteuer-partie-besprechen", "abenteuer-partie-ansehen"]) {
      const r = await erste.getByTestId(id).boundingBox();
      expect(r?.width).toBeGreaterThanOrEqual(44);
      expect(r?.height).toBeGreaterThanOrEqual(44);
    }
    const rolle = page.locator(".abenteuer-buch-rolle");
    expect(await rolle.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0);
    if (process.env.TAGEBUCH_FOTOS)
      await page.screenshot({ path: `${process.env.TAGEBUCH_FOTOS}/heft_${String(width)}.png` });
  }
});
