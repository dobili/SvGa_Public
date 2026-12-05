/**
 * Erzeugt die Bildschirmfotos der Werkzeuge für das Werkzeugverzeichnis (Paket F der
 * Ideensammlung, 26.10.2026): je Werkzeug die Beispiel-Abbildung öffnen, das Werkzeug wie ein
 * Leser wählen und Leiste, Brett und Karte fotografieren. Gold umrandet mit Nummer und Pfeil: was der Leser
 * antippt, in dieser Reihenfolge (Bündel, Reiter, bei „Zählen“ das Feld); gold umrandet ohne
 * Nummer: Brett und Karte mit dem Ergebnis. Aufruf: `npm run bilder:werkzeuge`
 * (playwright.bilder.config.ts). Die Bilder landen als WebP in public/bilder/werkzeuge/.
 * Mit BILDSPRACHE=en entstehen dieselben Bilder in der englischen Oberfläche unter
 * public/bilder/werkzeuge/en/ (Prüfung rv2, 12/2026: vorher sah man in Englisch deutsche Fotos).
 */
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import {
  WERKZEUGBEISPIELE,
  werkzeugbildpfad,
} from "../../src/ui/komponenten/nachschlagen/werkzeugbeispiele";
import de from "../../src/i18n/de.json" with { type: "json" };
import en from "../../src/i18n/en.json" with { type: "json" };
import {
  BUENDEL_DES_WERKZEUGS,
  oeffneAbbildung,
  starteImBrowser,
  waehleWerkzeug,
} from "../e2e/hilfen";

/** Sprache der Bilder: „de“ (Vorgabe) oder „en“. */
const SPRACHE = process.env.BILDSPRACHE === "en" ? "en" : "de";
const deutsch: Readonly<Record<string, string>> = de;
const englisch: Readonly<Record<string, string>> = en;
/** Texte der Bildsprache, Schlüssel → Text. */
const texte = SPRACHE === "en" ? englisch : deutsch;
/**
 * Was die Engine-Karte auf Englisch zeigt, sobald das Bild fertig ist (die deutschen Texte stehen
 * in werkzeugbeispiele.ts).
 */
const ENGINE_TEXT_EN: Readonly<Record<string, string>> = {
  "k4-falle": "Trap: axb4 is followed by mate.",
  "k6-gegner": "Prevention: the move for Black (engine)",
  "k7-ruhe": "Balance: before 0",
  "k12-kandidaten": "Position now",
};

/** Ein deutscher Oberflächentext in der Bildsprache (über seinen Schlüssel in de.json). */
function uebersetzt(deutscherText: string): string {
  const schluessel = Object.keys(deutsch).find(
    (k) => deutsch[k] === deutscherText && !k.startsWith("abenteuer."),
  );
  return (schluessel && texte[schluessel]) ?? deutscherText;
}

/** Start in der Bildsprache: Deutsch wie in den Tests, Englisch über den gemerkten Wunsch. */
async function starte(page: Page): Promise<void> {
  await starteImBrowser(page);
  if (SPRACHE === "de") return;
  await page.evaluate((code) => window.localStorage.setItem("svga.sprache", code), SPRACHE);
  await page.reload();
  await expect(page.getByRole("heading", { name: texte["buch.titel"] })).toBeVisible();
}

/** Öffnet die Beispielabbildung in der Bildsprache. */
async function oeffne(page: Page, nummer: string): Promise<void> {
  if (SPRACHE === "de") return oeffneAbbildung(page, nummer, nummer);
  await page.getByLabel(texte["buch.abbildungOeffnen"] ?? "").fill(nummer);
  await page.getByRole("button", { name: texte["buch.oeffnen"], exact: true }).click();
  await expect(page.locator(".bildschirm-abbildung .brettbereich")).toBeVisible();
}

/** Wählt das Werkzeug wie ein Leser, in der Bildsprache. */
async function waehle(page: Page, deutscherName: string, name: string): Promise<void> {
  if (SPRACHE === "de") return waehleWerkzeug(page, deutscherName);
  const buendelDeutsch = BUENDEL_DES_WERKZEUGS[deutscherName];
  if (!buendelDeutsch) {
    await page.getByRole("button", { name, exact: true }).click();
    return;
  }
  const knopf = page.getByRole("button", { name: uebersetzt(buendelDeutsch) }).first();
  for (const zuschalter of ["werkzeug.frueherName", "werkzeug.spaeterName"]) {
    if ((await knopf.count()) > 0) break;
    const z = page.getByRole("button", { name: texte[zuschalter] });
    if ((await z.count()) > 0 && (await z.getAttribute("aria-pressed")) !== "true") await z.click();
  }
  if ((await knopf.getAttribute("aria-pressed")) !== "true") await knopf.click();
  const reiter = page.getByRole("tab", { name, exact: true });
  if ((await reiter.count()) > 0) await reiter.first().click();
}

/** Name eines Feldes mit Figur in der Bildsprache, etwa „d4, Pawn (White)“. */
function feldname(deutsch: string): string {
  if (SPRACHE === "de") return deutsch;
  const [feld, rest] = deutsch.split(", ");
  const treffer = /^(\S+) \((\S+)\)$/.exec(rest ?? "");
  if (!treffer) return deutsch;
  return `${feld}, ${uebersetzt(treffer[1] ?? "")} (${uebersetzt(treffer[2] ?? "")})`;
}

/** Zielbreite der Bilder in Bildpunkten. */
const BILDBREITE = 480;
/** Qualität der WebP-Bilder (0–100): klein genug für den Offline-Speicher, scharf genug für Text. */
const WEBP_QUALITAET = 72;
/** Höchstens so lange darf die Engine für ein Bild rechnen. */
const ENGINE_FRIST_MS = 45_000;
/** Ruhe nach dem Ergebnis, bis Pfeile und Übergänge stehen. */
const RUHE_MS = 800;
/** Rand um den fotografierten Bereich in CSS-Pixeln. */
const RAND = 16;
/** Höchstens so hoch wird das Bild (CSS-Pixel), damit lange Karten nicht ausufern. */
const HOECHSTE_HOEHE = 1100;
/** Wurzel der App-Dateien, in die die Bilder geschrieben werden. */
const OEFFENTLICH = new URL("../../public/", import.meta.url);

/** Was der Leser antippt, in der Reihenfolge der Seite (Leiste, Reiter). */
const SCHRITTE = [
  '.bildschirm-abbildung [role="group"] [aria-pressed="true"]',
  '.bildschirm-abbildung [role="toolbar"] [aria-pressed="true"]',
  '.bildschirm-abbildung [role="tab"][aria-selected="true"]',
].join(", ");

/**
 * Legt die goldenen Rahmen über die Seite und liefert den Ausschnitt fürs Foto. Läuft im Browser;
 * `feld` ist der Name eines angetippten Feldes (nur „Zählen“).
 */
function rahmenImBrowser(a: {
  schritte: string;
  feld: string | null;
  engine: string | null;
  rand: number;
  hoehe: number;
}) {
  const GOLD = "#c9a227";
  const boxen: { y: number; h: number }[] = [];
  const rahmen = (ziel: Element, nummer: number | null) => {
    const r = ziel.getBoundingClientRect();
    const box = { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height };
    boxen.push({ y: box.y, h: box.h });
    const el = document.createElement("div");
    Object.assign(el.style, {
      position: "absolute",
      left: `${box.x - 3}px`,
      top: `${box.y - 3}px`,
      width: `${box.w + 6}px`,
      height: `${box.h + 6}px`,
      border: `3px solid ${GOLD}`,
      borderRadius: "8px",
      pointerEvents: "none",
      zIndex: "9999",
    });
    if (nummer !== null) {
      const marke = document.createElement("span");
      marke.textContent = String(nummer);
      Object.assign(marke.style, {
        position: "absolute",
        right: "-13px",
        top: "-13px",
        width: "26px",
        height: "26px",
        borderRadius: "50%",
        background: GOLD,
        color: "#14213d",
        font: "700 16px/26px sans-serif",
        textAlign: "center",
      });
      el.append(marke);
      // Auf dem Brett kein Pfeil: Er sähe aus wie ein Pfeil des Werkzeugs.
      if (!ziel.closest(".brett")) pfeil(box);
    }
    document.body.append(el);
  };
  // Seit 0.3.13 (Wunsch des Autors „mit Pfeilen“): ein goldener Pfeil schräg von unten auf jeden
  // Schritt; von links, wenn dort Platz ist, sonst von rechts.
  const PFEIL = 40;
  const pfeil = (box: { x: number; y: number; w: number; h: number }) => {
    const vonLinks = box.x >= PFEIL;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", String(PFEIL));
    svg.setAttribute("height", String(PFEIL));
    const [x1, x2] = vonLinks ? [2, PFEIL - 6] : [PFEIL - 2, 6];
    svg.innerHTML =
      `<defs><marker id="spitze" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">` +
      `<path d="M0,0 L6,3 L0,6 z" fill="${GOLD}"/></marker></defs>` +
      `<line x1="${x1}" y1="${PFEIL - 2}" x2="${x2}" y2="6" stroke="${GOLD}" stroke-width="4" ` +
      `stroke-linecap="round" marker-end="url(#spitze)"/>`;
    Object.assign(svg.style, {
      position: "absolute",
      left: `${vonLinks ? box.x - PFEIL + 4 : box.x + box.w - 4}px`,
      top: `${box.y + box.h - 4}px`,
      pointerEvents: "none",
      zIndex: "10001",
    });
    boxen.push({ y: box.y + box.h, h: PFEIL });
    document.body.append(svg);
  };
  for (const kachel of document.querySelectorAll('[data-testid="werkzeug-erklaerung"]')) {
    (kachel as HTMLElement).style.display = "none";
  }
  // Leiste unten und klebende Kopfzeilen stünden im Ganzseitenfoto mitten im Bild.
  for (const el of document.querySelectorAll("body *")) {
    const lage = getComputedStyle(el).position;
    if (lage === "fixed" || lage === "sticky") (el as HTMLElement).style.visibility = "hidden";
  }
  const schritte = [...document.querySelectorAll(a.schritte)];
  const feld = a.feld ? document.querySelector(`[aria-label="${a.feld}"]`) : null;
  [...schritte, ...(feld ? [feld] : [])].forEach((ziel, i) => rahmen(ziel, i + 1));
  for (const ziel of [
    document.querySelector(".bildschirm-abbildung .brett"),
    document.querySelector('[data-testid="werkzeugkarte"]'),
    a.engine ? document.querySelector(`[data-testid="${a.engine}"]`) : null,
  ]) {
    // Eine Engine-Karte in der Werkzeugkarte bekommt keinen eigenen Rahmen.
    const innen = ziel?.parentElement?.closest('[data-testid="werkzeugkarte"]');
    if (ziel && !innen) rahmen(ziel, null);
  }
  const oben = Math.max(0, Math.min(...boxen.map((b) => b.y)) - a.rand);
  const unten = Math.max(...boxen.map((b) => b.y + b.h)) + a.rand;
  const hoehe = Math.min(a.hoehe, unten - oben);
  if (unten - oben > a.hoehe) {
    // Abgeschnittene Karte: unten weich ausblenden.
    const blende = document.createElement("div");
    Object.assign(blende.style, {
      position: "absolute",
      left: "0",
      right: "0",
      top: `${oben + hoehe - 80}px`,
      height: "80px",
      background: `linear-gradient(transparent, ${getComputedStyle(document.body).backgroundColor})`,
      zIndex: "10000",
    });
    document.body.append(blende);
  }
  return { x: 0, y: oben, width: document.documentElement.clientWidth, height: hoehe };
}

/** Rahmen setzen und den Ausschnitt fürs Foto holen. */
function markiere(seite: Page, feld: string | null, engine: string | null) {
  return seite.evaluate(rahmenImBrowser, {
    schritte: SCHRITTE,
    feld,
    engine,
    rand: RAND,
    hoehe: HOECHSTE_HOEHE,
  });
}

for (const [kennung, beispiel] of Object.entries(WERKZEUGBEISPIELE)) {
  const name = de[`werkzeug.${kennung}.name` as keyof typeof de];
  const nameInSprache = texte[`werkzeug.${kennung}.name`] ?? name;
  const feld = beispiel.feld ? feldname(beispiel.feld) : null;
  test(`Bild ${kennung} (${name}, ${SPRACHE}) an Abb. ${beispiel.abbildung}`, async ({ page }) => {
    test.setTimeout(ENGINE_FRIST_MS * 2);
    await starte(page);
    await oeffne(page, beispiel.abbildung);
    if (feld) {
      const amBrett = page.getByRole("group", { name: texte["abbildung.brettwerkzeuge"] });
      await amBrett.getByRole("button", { name: nameInSprache, exact: true }).click();
      await page.getByRole("button", { name: feld }).click();
    } else {
      await waehle(page, name, nameInSprache);
    }
    const karte = page.getByTestId("werkzeugkarte");
    await expect(karte).toBeVisible();
    if (beispiel.engine) {
      const text = SPRACHE === "en" ? (ENGINE_TEXT_EN[kennung] ?? "") : beispiel.engine.text;
      await expect(page.getByTestId(beispiel.engine.karte)).toContainText(text, {
        timeout: ENGINE_FRIST_MS,
      });
    }
    await page.waitForTimeout(RUHE_MS);
    const ausschnitt = await markiere(page, feld, beispiel.engine?.karte ?? null);
    const roh = await page.screenshot({ clip: ausschnitt, fullPage: true });
    const ziel = new URL(
      werkzeugbildpfad(kennung as keyof typeof WERKZEUGBEISPIELE, SPRACHE),
      OEFFENTLICH,
    );
    mkdirSync(new URL(".", ziel), { recursive: true });
    await sharp(roh)
      .resize({ width: BILDBREITE })
      .webp({ quality: WEBP_QUALITAET })
      .toFile(ziel.pathname);
  });
}
