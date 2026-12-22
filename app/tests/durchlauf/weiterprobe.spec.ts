/**
 * Weiterprobe (Vorbehalt des Verifizierers teil22, 22.12.2026): „Weiter“ flackerte beim Einsteigen
 * (aktiv, gesperrt, wieder aktiv). Die Probe führt an allen acht Routen mit `>abfahrt` das echte
 * Gespräch bis zur Einsteige-Zeile und schreibt in jedem Bild mit, ob der Knopf aktiv ist.
 * Erwartung: vom Erscheinen der Zeile an gesperrt, dann genau einmal aktiv, nach höchstens
 * FREI_MS; das Fahrzeug steht noch, solange niemand weitertippt.
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand aus aktstand.cjs, etwa --akt 3):
 *   PROBE_STAND=DATEI.json WEITER_ORDNER=ORDNER [WEITER_NUR=riverton,fernbus] [WEITER_TEMPO=eilig] \
 *   CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts weiterprobe
 * Eilig: tippt bis zur Einsteige-Zeile alle 100 ms (die Ankunft kann dann noch laufen).
 * Ergebnis: ORDNER/weiter-TEMPO.json, je Stelle ein Foto. Nicht in CI (Paketbilder).
 * Abhängigkeiten: probe.ts, laufen.ts, lage.ts, welt.ts, eingabe.ts.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { tippe } from "./eingabe";
import { geheAn } from "./laufen";
import { liesLage, liesStand } from "./lage";
import { STAND, starteProbe } from "./probe";
import { kartenwissen } from "./welt";

const ORDNER = process.env.WEITER_ORDNER ?? "/tmp/weiterprobe";
const NUR = (process.env.WEITER_NUR ?? "").split(",").filter(Boolean);
const EILIG = process.env.WEITER_TEMPO === "eilig";
const FREI_MS = 3000;
const BEOBACHTEN_MS = 6000;
const SCHRITTE = 300;

/** Eine Stelle: Karte, Auslöser, Route, Variablen des Stands, Wahl auf dem Weg, Einsteige-Zeile. */
interface Stelle {
  readonly route: string;
  readonly karte: string;
  readonly ding: string;
  readonly vars?: Record<string, unknown>;
  readonly wahl?: string;
  readonly zeile: string;
}

const STELLEN: readonly Stelle[] = [
  {
    route: "bus",
    karte: "cedarCreek.aussen",
    ding: "busZurueck",
    vars: { endeAkt1Gesehen: true },
    wahl: "Nach Maple Falls",
    zeile: "steigst ein",
  },
  { route: "bus", karte: "mapleFalls.park", ding: "bushaltestelle", zeile: "steigst ein" },
  { route: "riverton", karte: "ironwood.aussen", ding: "busRiverton", zeile: "steigst ein" },
  {
    route: "fernbus",
    karte: "ironwood.aussen",
    ding: "busSiliconBay",
    vars: { einladungGesehen: true, weihnachtenGesehen: true, abfahrtSiliconGesehen: false },
    zeile: "steigt ein",
  },
  {
    route: "morgenzug",
    karte: "desertSprings.aussen",
    ding: "bahnhof",
    vars: {
      endeAkt3Gesehen: true,
      abendMotelGesehen: true,
      brueckeCanyonGesehen: true,
      highwayAufbruchGesehen: false,
    },
    wahl: "Port Delacroix",
    zeile: "steigst ein",
  },
  {
    route: "highwayFahrt",
    karte: "desertSprings.aussen",
    ding: "highway",
    vars: { endeAkt3Gesehen: true, brueckeFruehlingGesehen: true, highwayAufbruchGesehen: false },
    zeile: "setzt sich ans Steuer",
  },
  {
    route: "wuestenzugFahrt",
    karte: "portDelacroix.aussen",
    ding: "wuestenzug",
    vars: { nadelPortDelacroix: 1, abschiedPortDelacroixGesehen: false },
    zeile: "steigst ein",
  },
  {
    route: "fernbusFahrt",
    karte: "crossroads.aussen",
    ding: "fernbus",
    wahl: "Maple Falls",
    zeile: "steigt ein",
  },
];

/** Schreibt ab jetzt in jedem Bild mit, sobald sich Zeile oder Zustand des Knopfs ändern. */
async function zeichneAuf(seite: Page): Promise<void> {
  await seite.evaluate(() => {
    const spur: { t: number; text: string; aktiv: boolean }[] = [];
    (globalThis as { __weiter?: typeof spur }).__weiter = spur;
    const bild = () => {
      const text = document.querySelector(".abenteuer-dialog-text")?.textContent ?? "";
      const knopf = document.querySelector<HTMLButtonElement>(
        ".abenteuer-dialog-weiter, .abenteuer-dialog-wahlen button",
      );
      const aktiv = knopf !== null && !knopf.disabled;
      const letzter = spur.at(-1);
      if (text !== letzter?.text || aktiv !== letzter.aktiv)
        spur.push({ t: Math.round(performance.now()), text, aktiv });
      requestAnimationFrame(bild);
    };
    requestAnimationFrame(bild);
  });
}

/** Steht das Fahrzeug der Route am Halt? null ohne Zugang zur Verkehrsschicht. */
function steht(seite: Page, route: string): Promise<boolean | null> {
  return seite.evaluate((r) => {
    type F = { route: { name: string }; haltBei: number | null; tempo: number };
    const v = (globalThis as { __verkehrsschicht?: { fahrzeuge(): readonly F[] } })
      .__verkehrsschicht;
    if (!v) return null;
    return v.fahrzeuge().some((f) => f.route.name === r && f.haltBei !== null && f.tempo === 0);
  }, route);
}

/** Tippt bis zur Einsteige-Zeile; false, wenn sie nicht kommt. */
async function bisZurZeile(seite: Page, s: Stelle): Promise<boolean> {
  for (let i = 0; i < SCHRITTE; i++) {
    const text = (await liesLage(seite)).dialog?.text ?? "";
    if (text.includes(s.zeile)) return true;
    const wahlen = seite.locator(".abenteuer-dialog-wahlen button");
    const passend = s.wahl ? wahlen.filter({ hasText: s.wahl }) : wahlen;
    const knopf = (await wahlen.count())
      ? ((await passend.count()) ? passend : wahlen).first()
      : seite.locator(".abenteuer-dialog-weiter");
    await knopf.click({ timeout: EILIG ? 100 : 500 }).catch(() => undefined);
    await seite.waitForTimeout(EILIG ? 50 : 400);
  }
  return false;
}

/** Eine Stelle: Wechsel des Knopfs auf der Einsteige-Zeile (ms seit ihrem Erscheinen). */
async function messe(s: Stelle) {
  const { lauf, daten, browser } = await starteProbe("weiterprobe", {
    karte: s.karte,
    variablen: s.vars ?? {},
  });
  try {
    const seite = lauf.seite;
    const wissen = kartenwissen(daten, s.karte, await liesStand(seite));
    const ding = wissen.dinge.find((d) => d.name === s.ding);
    if (!ding) return { ...s, fehler: `${s.ding} fehlt` };
    const gang = await geheAn(lauf, wissen, ding.felder, ding.name);
    if (gang === "aktion") await tippe(lauf, seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
    await seite.getByTestId("abenteuer-dialog").waitFor({ timeout: 10_000 });
    await zeichneAuf(seite);
    if (!(await bisZurZeile(seite, s))) return { ...s, fehler: "Zeile nicht erreicht" };
    await seite.waitForTimeout(BEOBACHTEN_MS);
    const amHalt = await steht(seite, s.route);
    await seite.screenshot({ path: join(ORDNER, `${s.karte}-${s.route}.png`) });
    const spur = await seite.evaluate(
      () =>
        (globalThis as { __weiter?: { t: number; text: string; aktiv: boolean }[] }).__weiter ?? [],
    );
    const zeile = spur.filter((e) => e.text.includes(s.zeile));
    const wechsel = zeile.map((e) => [e.t - (zeile[0]?.t ?? 0), e.aktiv] as const);
    return { route: s.route, karte: s.karte, wechsel, amHalt };
  } finally {
    await browser.close();
  }
}

test("Weiterprobe: „Weiter“ wird beim Einsteigen genau einmal aktiv", async () => {
  test.skip(!STAND, "nur mit PROBE_STAND");
  test.setTimeout(25 * 60_000);
  mkdirSync(ORDNER, { recursive: true });
  const ergebnis = [];
  for (const s of STELLEN.filter((x) => !NUR.length || NUR.includes(x.route))) {
    const e = await messe(s).catch((f: Error) => ({ ...s, fehler: f.message.slice(0, 200) }));
    console.log(`Weiterprobe: ${JSON.stringify(e)}`);
    ergebnis.push(e);
  }
  writeFileSync(
    join(ORDNER, `weiter-${EILIG ? "eilig" : "ruhig"}.json`),
    JSON.stringify(ergebnis, null, 1),
  );
  const falsch = ergebnis.filter((e) => {
    if (!("wechsel" in e)) return true;
    const [gesperrt, frei] = e.wechsel;
    const einmal = e.wechsel.length === 2 && gesperrt?.[1] === false && frei?.[1] === true;
    return !einmal || (frei?.[0] ?? Infinity) > FREI_MS || e.amHalt === false;
  });
  expect(falsch).toEqual([]);
});
