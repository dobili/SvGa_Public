/**
 * Weiterprobe (Vorbehalt des Verifizierers teil22, 22.12.2026): „Weiter“ flackerte beim Einsteigen
 * (aktiv, gesperrt, wieder aktiv). Die Probe führt an allen acht Routen mit `>abfahrt` das echte
 * Gespräch bis zur Einsteige-Zeile und schreibt in jedem Bild mit, ob der Knopf aktiv ist.
 * Erwartung: vom Erscheinen der Zeile an gesperrt, dann genau einmal aktiv, nach höchstens
 * FREI_MS; das Fahrzeug steht noch, solange niemand weitertippt.
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand aus aktstand.cjs, etwa --akt 3):
 *   PROBE_STAND=DATEI.json WEITER_ORDNER=ORDNER [WEITER_NUR=riverton,fernbus] [WEITER_TEMPO=eilig] \
 *   CHROMIUM_PFAD=… npx playwright test --config playwright.durchlauf.config.ts weiterprobe
 * Eilig: tippt bis zur Einsteige-Zeile alle 100 ms (die Ankunft kann dann noch laufen), auf der
 * Zeile selbst doppelt, solange der Knopf gesperrt ist: Die Zeile muss trotzdem stehen bleiben.
 * WEITER_SPUR=0,4,9 stellt Held und Begleiter beim Öffnen des Gesprächs so viele Felder vor dem Halt
 * auf die Spur (Fernbus Ironwood, Verifizierer 22.12.2026), WEITER_RAD=1 den Helden aufs Rad,
 * WEITER_DROSSELUNG=6 bremst die CPU. `rest`: Felder, die das Fahrzeug vor seinem Halt steht (Soll 0).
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
const SPUR = (process.env.WEITER_SPUR ?? "").split(",").filter(Boolean).map(Number);
const RAD = process.env.WEITER_RAD === "1";
const DROSSELUNG = Number(process.env.WEITER_DROSSELUNG ?? "1");
const FREI_MS = 3000;
/** So weit (Felder) vor dem Halt darf das Fahrzeug höchstens stehen (Bögen rechnet `halt` ungenau). */
const REST_HOECHSTENS = 1.5;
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

/** Zugriff auf die Verkehrsschicht im Browser (Felder, die TypeScript privat hält). */
interface Schicht {
  verkehr: {
    fahrzeuge: {
      route: { name: string };
      haltBei: number | null;
      strecke: number;
      tempo: number;
    }[];
    routen: { name: string; punkte: { x: number; y: number }[]; halt: { x: number; y: number } }[];
  };
  szene: { children: { list: { name: string; setPosition(x: number, y: number): unknown }[] } };
  koerper: { held: { setPosition(x: number, y: number): unknown } };
}

/** Felder zwischen Fahrzeug und dem Halt seiner Route, und ob es steht; null ohne Fahrzeug. */
function halt(seite: Page, route: string): Promise<{ rest: number; steht: boolean } | null> {
  return seite.evaluate((r) => {
    const v = (globalThis as { __verkehrsschicht?: Schicht }).__verkehrsschicht;
    const f = v?.verkehr.fahrzeuge.find((x) => x.route.name === r);
    const weg = v?.verkehr.routen.find((x) => x.name === r);
    if (!f || !weg) return null;
    // Strecke bis zum Halt auf dem Linienzug (Bögen kürzen sie um höchstens ein Feld).
    let bis = 0;
    for (const [i, b] of weg.punkte.entries()) {
      const a = weg.punkte[i - 1];
      if (!a) continue;
      const zumHalt = Math.hypot(weg.halt.x - a.x, weg.halt.y - a.y);
      const lang = Math.hypot(b.x - a.x, b.y - a.y);
      if (zumHalt + Math.hypot(b.x - weg.halt.x, b.y - weg.halt.y) - lang < 0.1) {
        bis += zumHalt;
        break;
      }
      bis += lang;
    }
    return { rest: Math.round((bis - f.strecke) * 10) / 10, steht: f.tempo === 0 };
  }, route);
}

/** Stellt Held und Begleiter `davor` Felder vor dem Halt hintereinander auf die Spur. */
function stelleAufSpur(seite: Page, route: string, davor: number): Promise<void> {
  return seite.evaluate(
    ([r, d]) => {
      const KACHEL = 16;
      const v = (globalThis as { __verkehrsschicht?: Schicht }).__verkehrsschicht;
      const weg = v?.verkehr.routen.find((x) => x.name === r);
      if (!v || !weg) return;
      const nah = weg.punkte.findIndex((b, i) => {
        const a = weg.punkte[i - 1];
        if (!a) return false;
        const lang = Math.hypot(b.x - a.x, b.y - a.y);
        const ueber = Math.hypot(weg.halt.x - a.x, weg.halt.y - a.y);
        return ueber + Math.hypot(b.x - weg.halt.x, b.y - weg.halt.y) - lang < 0.1;
      });
      const [a, b] = [weg.punkte[nah - 1], weg.punkte[nah]];
      if (!a || !b) return;
      const lang = Math.hypot(b.x - a.x, b.y - a.y);
      const auf = (n: number) => ({
        x: (weg.halt.x + ((a.x - b.x) / lang) * n + 0.5) * KACHEL,
        y: (weg.halt.y + ((a.y - b.y) / lang) * n + 0.5) * KACHEL,
      });
      const gruppe = v.szene.children.list.filter((k) => k.name.startsWith("gefolge:"));
      [v.koerper.held, ...gruppe].forEach((g, i) => {
        const p = auf(d + i);
        g.setPosition(p.x, p.y);
      });
    },
    [route, davor] as const,
  );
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

/** Doppeltipps auf den gesperrten Knopf und das Fenster, bis kurz bevor er frei werden kann. */
async function tippeGesperrt(seite: Page): Promise<void> {
  const knopf = seite.locator(".abenteuer-dialog-weiter").first();
  const kasten = await knopf.boundingBox().catch(() => null);
  if (!kasten || (await knopf.isEnabled().catch(() => true))) return;
  const [x, y] = [kasten.x + kasten.width / 2, kasten.y + kasten.height / 2];
  await seite.mouse.dblclick(x, y);
}

interface Ergebnis {
  readonly route: string;
  readonly karte: string;
  readonly davor?: number | null;
  readonly wechsel?: (readonly [number, boolean])[];
  readonly amHalt?: { rest: number; steht: boolean } | null;
  readonly fehler?: string;
  readonly zuletzt?: object[];
}

/** Eine Stelle: Wechsel des Knopfs auf der Einsteige-Zeile (ms seit ihrem Erscheinen). */
async function messe(s: Stelle, davor: number | null): Promise<Ergebnis> {
  const { lauf, daten, browser } = await starteProbe("weiterprobe", {
    karte: s.karte,
    variablen: { ...s.vars, ...(RAD ? { radAbgestiegen: false } : {}) },
  });
  try {
    const seite = lauf.seite;
    const wissen = kartenwissen(daten, s.karte, await liesStand(seite));
    const ding = wissen.dinge.find((d) => d.name === s.ding);
    if (!ding) return { ...s, fehler: `${s.ding} fehlt` };
    const gang = await geheAn(lauf, wissen, ding.felder, ding.name);
    if (gang === "aktion") await tippe(lauf, seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
    await seite.getByTestId("abenteuer-dialog").waitFor({ timeout: 10_000 });
    if (davor !== null) await stelleAufSpur(seite, s.route, davor);
    if (DROSSELUNG > 1) {
      const cdp = await seite.context().newCDPSession(seite);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: DROSSELUNG });
    }
    await zeichneAuf(seite);
    if (!(await bisZurZeile(seite, s))) {
      // Wo es hing: ein Foto und die letzten Zeilen (einmal am Highway, 22.12.2026, nie wiederholt).
      await seite.screenshot({ path: join(ORDNER, `haengt-${s.route}-${davor ?? "frei"}.png`) });
      const zuletzt = await seite.evaluate(() =>
        ((globalThis as { __weiter?: object[] }).__weiter ?? []).slice(-3),
      );
      return { ...s, davor, zuletzt, amHalt: await halt(seite, s.route), fehler: "Zeile fehlt" };
    }
    if (EILIG) await tippeGesperrt(seite);
    await seite.waitForTimeout(BEOBACHTEN_MS);
    const amHalt = await halt(seite, s.route);
    const lage = davor === null ? "" : `-spur${davor}`;
    await seite.screenshot({ path: join(ORDNER, `${s.karte}-${s.route}${lage}.png`) });
    const spur = await seite.evaluate(
      () =>
        (globalThis as { __weiter?: { t: number; text: string; aktiv: boolean }[] }).__weiter ?? [],
    );
    const zeile = spur.filter((e) => e.text.includes(s.zeile));
    const wechsel = zeile.map((e) => [e.t - (zeile[0]?.t ?? 0), e.aktiv] as const);
    return { route: s.route, karte: s.karte, davor, wechsel, amHalt };
  } finally {
    await browser.close();
  }
}

test("Weiterprobe: „Weiter“ wird beim Einsteigen genau einmal aktiv", async () => {
  test.skip(!STAND, "nur mit PROBE_STAND");
  test.setTimeout(25 * 60_000);
  mkdirSync(ORDNER, { recursive: true });
  const ergebnis: Ergebnis[] = [];
  for (const s of STELLEN.filter((x) => !NUR.length || NUR.includes(x.route))) {
    for (const davor of SPUR.length > 0 ? SPUR : [null]) {
      const e = await messe(s, davor).catch((f: Error) => ({
        ...s,
        davor,
        fehler: f.message.slice(0, 200),
      }));
      console.log(`Weiterprobe: ${JSON.stringify(e)}`);
      ergebnis.push(e);
    }
  }
  writeFileSync(
    join(ORDNER, `weiter-${EILIG ? "eilig" : "ruhig"}.json`),
    JSON.stringify(ergebnis, null, 1),
  );
  const falsch = ergebnis.filter((e) => {
    if (!e.wechsel) return true;
    const [gesperrt, frei] = e.wechsel;
    const einmal = e.wechsel.length === 2 && gesperrt?.[1] === false && frei?.[1] === true;
    return !einmal || (frei?.[0] ?? Infinity) > FREI_MS || (e.amHalt?.rest ?? 0) > REST_HOECHSTENS;
  });
  expect(falsch).toEqual([]);
});
