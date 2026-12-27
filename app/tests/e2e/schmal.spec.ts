/**
 * Schmale Handys und große Schrift: Bei 320 Pixeln Breite, mit normaler Schrift und mit 150 %, ragt
 * auf keinem Bildschirm etwas über den Rand, kein Knopf und keine Überschrift ist schmaler als sein
 * Text, kein Knopf ist abgeschnitten, und nichts liegt übereinander (Punkt vor dem ersten Stand auf
 * main, 25.12.2026).
 * Gemessen wird an der gebauten App. Reihen zum Wischen dürfen breiter sein, sie rollen für sich.
 */
import { expect, test, type Page } from "@playwright/test";
import { bereich, HAUPTBILDSCHIRME, type Bildschirm } from "./bildschirme";
import { oeffneEinstellungen, oeffneEinstellungsseite, starteImBrowser } from "./hilfen";

test.use({ locale: "de-DE", viewport: { width: 320, height: 640 }, actionTimeout: 15_000 });

/** Reiter der Einstellungen und die Seiten dahinter. */
const EINSTELLUNGSREITER = ["Anzeige", "Töne"] as const;
const EINSTELLUNGSSEITEN = ["Bots und Wertung", "Deine Daten", "Über die App"] as const;

/** Öffnet den Kurs „Erste Schritte“ wie der Link der Webseite. */
async function kurs(page: Page): Promise<void> {
  await page.goto("/app/?start=lernen");
  await expect(page.getByTestId("ersteschritte")).toBeVisible();
}

const STARTWAHL: Bildschirm = {
  name: "Startwahl",
  oeffnen: (p) => starteImBrowser(p, { tourAngebot: true }),
};
const WEITERE: readonly Bildschirm[] = [
  { name: "Kurs", oeffnen: kurs },
  ...["turm", "rochade", "eroeffnen"].map((l) => ({
    name: `Kurs ${l}`,
    oeffnen: async (p: Page) => {
      await kurs(p);
      await p.getByTestId(`lektion-${l}`).click();
      await expect(p.getByTestId("lektion")).toBeVisible();
    },
  })),
  {
    name: "Kapitel 6",
    oeffnen: async (p) => {
      await p.getByRole("button", { name: /Mittelspielstrategie/ }).click();
      await expect(p.locator(".abschnittsklappe").first()).toBeVisible();
    },
  },
  ...EINSTELLUNGSREITER.map((r) => ({
    name: `Einstellungen ${r}`,
    oeffnen: async (p: Page) => {
      await oeffneEinstellungen(p);
      const reiter = p.getByRole("tab", { name: r });
      if ((await reiter.count()) > 0) await reiter.click();
    },
  })),
  ...EINSTELLUNGSSEITEN.map((s) => ({
    name: s,
    oeffnen: (p: Page) => oeffneEinstellungsseite(p, s),
  })),
];

/** Alles, was über den Rand ragt oder nicht in seinen Knopf passt (leer: nichts). */
function ueberstaende(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const breite = document.documentElement.clientWidth;
    const rollt = (e: Element): boolean => {
      for (let v = e.parentElement; v && v !== document.body; v = v.parentElement)
        if (getComputedStyle(v).overflowX !== "visible") return true;
      return false;
    };
    const text = (e: Element) =>
      `${e.tagName.toLowerCase()}.${(e.getAttribute("class") ?? "").split(" ")[0] ?? ""} „${(e.textContent ?? "").trim().slice(0, 40)}“`;
    const funde: string[] = [];
    const mehr = document.documentElement.scrollWidth - breite;
    // Handys verbreitern die ganze Ansicht (innerWidth), dann liegt auch die Leiste unten daneben.
    if (mehr > 0 || innerWidth > breite + 1)
      funde.push(`Seite ${Math.max(mehr, innerWidth - breite)} px zu breit`);
    for (const e of document.querySelectorAll("body *")) {
      const r = e.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || e.closest("svg, .nur-vorlesen") !== null) continue;
      if (getComputedStyle(e).visibility === "hidden") continue;
      if ((r.right > breite + 1 || r.left < -1) && !rollt(e))
        funde.push(`${text(e)} von ${Math.round(r.left)} bis ${Math.round(r.right)}`);
      // Ein Knopf, der aus seiner Reihe in den Rand der Karte ragt („30 + 20“ im Vorschlag, N49).
      // Zeichen ohne Text haben nur eine größere, unsichtbare Tippfläche (Tour in der Kopfzeile).
      const beschriftet = e.matches("button") && (e.textContent ?? "").trim() !== "";
      const reihe = e.parentElement?.getBoundingClientRect();
      if (beschriftet && reihe && r.right > reihe.right + 1 && !rollt(e))
        funde.push(`${text(e)} ragt ${Math.round(r.right - reihe.right)} px aus seiner Reihe`);
      const fest = e.matches("button, h1, h2, h3, a, .chip, [role=tab]");
      if (fest && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0 && !e.matches("a"))
        funde.push(`${text(e)}: Inhalt ${e.scrollWidth} in ${e.clientWidth} px`);
    }
    return [...new Set(funde)].slice(0, 8);
  });
}

/** Texte und Knöpfe, die übereinanderliegen, und Knöpfe, die ein Kasten abschneidet. */
function ueberlappungen(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const SPIEL = 3;
    const KNOPF = "button, input, select, [role=switch]";
    const frei = (e: Element): boolean => {
      // Zugeklapptes (details) hat Maße, ist aber nicht zu sehen.
      if (!e.checkVisibility() || e.closest("svg, .nur-vorlesen, .brett, .leiste") !== null)
        return false;
      for (let v: Element | null = e; v && v !== document.body; v = v.parentElement) {
        const s = getComputedStyle(v);
        if (["absolute", "fixed", "sticky"].includes(s.position) || s.visibility === "hidden")
          return false;
        if (["auto", "scroll"].includes(s.overflowX)) return false;
      }
      return true;
    };
    /** Was von der Fläche zu sehen ist: Gekürzte Texte (line-clamp) ragen nicht in den nächsten. */
    const sichtbar = (e: Element, r: DOMRect): DOMRect => {
      let [l, o, re, u] = [r.left, r.top, r.right, r.bottom];
      for (let v: Element | null = e; v && v !== document.body; v = v.parentElement) {
        if (getComputedStyle(v).overflowY === "visible") continue;
        const k = v.getBoundingClientRect();
        [l, o] = [Math.max(l, k.left), Math.max(o, k.top)];
        [re, u] = [Math.min(re, k.right), Math.min(u, k.bottom)];
      }
      return new DOMRect(l, o, Math.max(0, re - l), Math.max(0, u - o));
    };
    const teile: { e: Element; r: DOMRect; name: string }[] = [];
    const lauf = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let k = lauf.nextNode(); k; k = lauf.nextNode()) {
      const e = k.parentElement;
      const text = (k.textContent ?? "").trim();
      if (!e || text === "" || !frei(e)) continue;
      const bereich = document.createRange();
      bereich.selectNodeContents(k);
      for (const r of bereich.getClientRects())
        teile.push({ e, r: sichtbar(e, r), name: text.slice(0, 30) });
    }
    const funde: string[] = [];
    for (const e of document.querySelectorAll(KNOPF)) {
      const r = e.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || !frei(e)) continue;
      const name = (e.getAttribute("aria-label") ?? e.textContent ?? "").trim().slice(0, 30);
      teile.push({ e, r, name: `[${name}]` });
      for (let v = e.parentElement; v && v !== document.body; v = v.parentElement)
        if (getComputedStyle(v).overflowX !== "visible") {
          const kasten = v.getBoundingClientRect();
          if (r.right > kasten.right + 1 || r.left < kasten.left - 1)
            funde.push(`[${name}] abgeschnitten`);
        }
    }
    teile.forEach((a, i) => {
      for (const b of teile.slice(i + 1)) {
        if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue;
        const breit = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
        const hoch = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
        if (breit > SPIEL && hoch > SPIEL * 2) funde.push(`„${a.name}“ liegt auf „${b.name}“`);
      }
    });
    return [...new Set(funde)].slice(0, 8);
  });
}

for (const schrift of ["100", "150"])
  test(`320 px, Schrift ${schrift} %: nichts ragt hinaus`, async ({ page }) => {
    test.setTimeout(400_000);
    await page.addInitScript(
      (wert) => window.localStorage.setItem("svga.schriftgroesse", wert),
      schrift,
    );
    const funde: string[] = [];
    const messe = async (name: string) => {
      await page.waitForTimeout(250);
      for (const f of [...(await ueberstaende(page)), ...(await ueberlappungen(page))]) {
        funde.push(`${name}: ${f}`);
        if (process.env.SCHMAL_FOTOS) console.log(`FUND ${schrift} ${name}: ${f}`);
      }
      if (process.env.SCHMAL_FOTOS)
        await page.screenshot({
          path: `${process.env.SCHMAL_FOTOS}/${schrift}-${name.replace(/\W+/g, "_")}.png`,
          fullPage: true,
        });
    };
    for (const b of [STARTWAHL, ...HAUPTBILDSCHIRME, ...WEITERE]) {
      if (b.name !== "Startwahl") await starteImBrowser(page);
      await b.oeffnen(page);
      await messe(b.name);
    }
    // Die Startkarte jedes Trainers.
    await starteImBrowser(page);
    await bereich(page, "Training");
    // Die Liste lädt nach; ohne Warten war sie in WebKit manchmal noch leer.
    const kacheln = page.locator('[data-testid^="trainer-"]');
    await expect.poll(() => kacheln.count()).toBeGreaterThan(5);
    const trainer = await kacheln.evaluateAll((e) => [
      ...new Set(e.map((x) => x.getAttribute("data-testid") ?? "")),
    ]);
    expect(trainer.length).toBeGreaterThan(5);
    for (const kennung of trainer) {
      await bereich(page, "Training");
      await expect(page.getByTestId(kennung).first()).toBeVisible();
      const knopf = page.getByTestId(kennung).first().getByRole("button");
      if ((await knopf.count()) === 0) continue;
      await knopf.first().click();
      await expect(page.getByTestId("trainer")).toBeVisible();
      await messe(kennung);
    }
    expect(funde).toEqual([]);
  });

/**
 * Wörter in Titeln, die über zwei Zeilen gehen; am Bindestrich darf umbrochen werden. In den schmalen
 * Trainerkacheln dürfen lange Wörter ab 12 Buchstaben getrennt werden.
 */
function getrennteWoerter(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const titel = document.querySelectorAll(
      ".rekord-text, .spielkachel-titel, .startkopf-satz, .startzeile-wert, .trainerkachel-name",
    );
    const funde: string[] = [];
    for (const e of titel) {
      const lauf = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let knoten = lauf.nextNode(); knoten; knoten = lauf.nextNode()) {
        for (const wort of (knoten.textContent ?? "").matchAll(/[\p{L}\d]+/gu)) {
          const bereich = document.createRange();
          bereich.setStart(knoten, wort.index);
          bereich.setEnd(knoten, wort.index + wort[0].length);
          const zeilen = new Set([...bereich.getClientRects()].map((r) => Math.round(r.top)));
          const lang = e.matches(".trainerkachel-name") && wort[0].length >= 12;
          if (zeilen.size > 1 && !lang) funde.push(wort[0]);
        }
      }
    }
    return funde;
  });
}

for (const breite of [360, 375, 390, 412])
  test(`${breite} px, normale Schrift: Titel trennen keine kurzen Wörter`, async ({ page }) => {
    await page.setViewportSize({ width: breite, height: 800 });
    const funde: string[] = [];
    for (const b of HAUPTBILDSCHIRME) {
      await starteImBrowser(page);
      await b.oeffnen(page);
      await page.waitForTimeout(250);
      if (process.env.SCHMAL_FOTOS && b.name === "Training")
        await page.screenshot({
          path: `${process.env.SCHMAL_FOTOS}/training-${breite}.png`,
          fullPage: true,
        });
      funde.push(...(await getrennteWoerter(page)).map((w) => `${b.name}: ${w}`));
    }
    expect(funde).toEqual([]);
  });
