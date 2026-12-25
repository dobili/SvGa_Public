/**
 * Querprobe (Lücken der Prüfrunde, 25.12.2026): öffnet jedes Fenster des Abenteuers einmal quer
 * (844 × 390 und 667 × 375), fotografiert und vermisst es: Überlauf, Überlappung, Tippflächen, axe
 * (e2e/abenteuer-oberflaeche.ts), dazu Knöpfe, die auch nach dem Rollen nicht zu treffen sind, und
 * die Größe des Bretts gegen den Platz.
 *
 * Aufruf (nach npm run build; Stand aus aktstand.cjs --akt 4):
 *   PROBE_STAND=/tmp/akt4.json QUERPROBE_ORDNER=/tmp/quer [QUERPROBE_NUR=menue,laden] \
 *     CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts querprobe
 * Ergebnis: je Format ein Ordner mit Fotos und befunde.json (Fotos zeigen Paketbilder: nur lokal).
 * Abhängigkeiten: querfenster.ts (die Fenster), e2e/abenteuer-affe.ts, e2e/abenteuer-oberflaeche.ts.
 */
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, starteMitStand } from "../e2e/abenteuer-affe";
import { messeFenster, type Befund } from "../e2e/abenteuer-oberflaeche";
import { STAND, standFuer } from "./probe";
import { FENSTER } from "./querfenster";
import { ladeSpieldaten } from "./welt";

const ORDNER = process.env.QUERPROBE_ORDNER ?? "";
const NUR = (process.env.QUERPROBE_NUR ?? "").split(",").filter(Boolean);
const FORMATE = [
  { width: 844, height: 390 },
  { width: 667, height: 375 },
  // Zum Vergleich hochkant, nur auf Wunsch (-g „hoch“).
  ...(process.env.QUERPROBE_HOCH ? [{ width: 390, height: 844 }] : []),
] as const;
/** So lange beruhigt sich ein Fenster nach dem Öffnen (ms). */
const RUHE_MS = 900;
const FRIST_MS = 4 * 60 * 60_000;

/** Knöpfe des obersten Fensters, die auch nach dem Hinrollen niemand treffen kann. */
function unerreichbar(seite: Page): Promise<string[]> {
  return seite.evaluate(() => {
    const fenster = [
      ...document.querySelectorAll<HTMLElement>(
        ".abenteuer-menue, [data-testid='abenteuer-tagebuch'], [data-testid='abenteuer-dialog'], .abenteuer-ergebnis, [role=dialog]",
      ),
    ].filter((e) => e.checkVisibility());
    const wurzel: ParentNode = fenster.at(-1) ?? document;
    const funde: string[] = [];
    for (const k of wurzel.querySelectorAll<HTMLElement>("button, a[href], input, select")) {
      if (!k.checkVisibility() || (k as HTMLButtonElement).disabled) continue;
      if (k.closest(".abenteuer-joystick, [aria-hidden=true], .nur-vorlesen, .brett")) continue;
      k.scrollIntoView({ block: "nearest", inline: "nearest" });
      const r = (k.closest("label") ?? k).getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const oben = document.elementFromPoint(x, y);
      const text = (k.getAttribute("aria-label") ?? k.textContent ?? "").trim().slice(0, 40);
      if (!oben || !(k.contains(oben) || oben.contains(k) || k.closest("label")?.contains(oben)))
        funde.push(`${text} (${Math.round(x)}, ${Math.round(y)}) unter ${oben?.className ?? "—"}`);
      else if (r.top < -2 || r.bottom > innerHeight + 2 || r.right > innerWidth + 2 || r.left < -2)
        funde.push(`${text} ragt aus dem Bild (${Math.round(r.top)} bis ${Math.round(r.bottom)})`);
    }
    return funde;
  });
}

/** Größe des Bretts und der Platz, den das Bild höchstens hergibt. */
function brettmass(seite: Page): Promise<string | null> {
  return seite.evaluate(() => {
    const r = [...document.querySelectorAll(".brett")].at(-1)?.getBoundingClientRect();
    if (!r) return null;
    return `${Math.round(r.width)} × ${Math.round(r.height)}, oben ${Math.round(r.top)}, unten frei ${Math.round(innerHeight - r.bottom)}`;
  });
}

for (const format of FORMATE)
  test(`Fenster quer ${format.width} × ${format.height}`, async () => {
    test.skip(!STAND || !ORDNER, "nur mit PROBE_STAND und QUERPROBE_ORDNER");
    test.setTimeout(FRIST_MS);
    const ziel = join(ORDNER, `${format.width}`);
    mkdirSync(ziel, { recursive: true });
    const daten = ladeSpieldaten();
    const pfad = process.env.CHROMIUM_PFAD;
    const browser = await chromium.launch(pfad ? { executablePath: pfad } : {});
    const temp = mkdtempSync(join(tmpdir(), "querprobe-"));
    const alle: (Befund | { fenster: string; art: string; text: string })[] = [];
    for (const f of FENSTER.filter((x) => NUR.length === 0 || NUR.includes(x.name))) {
      const kontext = await browser.newContext({
        viewport: format,
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
        baseURL: `http://localhost:${process.env.PLAYWRIGHT_PORT ?? "4183"}`,
      });
      kontext.setDefaultTimeout(8000);
      const seite = await kontext.newPage();
      try {
        const stand = standFuer(daten, temp, f.karte ?? "mapleFalls.aussen", f.variablen);
        const vars = f.vars ? { dialogvariablen: { ...EINLEITUNG_GESEHEN, ...f.vars } } : {};
        await starteMitStand(seite, { ...stand, ...vars, ...f.felder });
        await f.oeffne(seite, async (name) => {
          await seite.waitForTimeout(RUHE_MS);
          const voll = name ? `${f.name}-${name}` : f.name;
          await seite.screenshot({ path: join(ziel, `${voll}.png`) });
          const mass = await brettmass(seite);
          if (mass) alle.push({ fenster: voll, art: "brett", text: mass });
          alle.push(...(await messeFenster(seite, voll)));
          for (const text of await unerreichbar(seite))
            alle.push({ fenster: voll, art: "unerreichbar", text });
        });
      } catch (fehler) {
        alle.push({ fenster: f.name, art: "PROBE", text: String(fehler).slice(0, 300) });
        await seite.screenshot({ path: join(ziel, `${f.name}-FEHLER.png`) }).catch(() => undefined);
      }
      writeFileSync(join(ziel, "befunde.json"), JSON.stringify(alle, null, 1));
      console.log(`${format.width} ${f.name} fertig`);
      await kontext.close();
    }
    await browser.close();
  });
