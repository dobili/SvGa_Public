/**
 * Kameraprobe für Story-Fahrzeuge (Wunsch des Autors, 23.12.2026): Führt ein Gespräch bis zu einer
 * Fahrzeugankunft, nimmt sie als Film auf und misst, ob man das Fahrzeug sieht, auf das der Dialog
 * wartet (oberwelt/fahrzeugkamera.ts).
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand aus aktstand.cjs):
 *   PROBE_STAND=DATEI.json PROBE_KARTE=ironwood.aussen PROBE_DING=busRiverton \
 *   FAHRT_AB="Der Bus nach Riverton" FAHRT_ORDNER=ORDNER FAHRT_NAME=ironwood [PROBE_FORMAT=quer] \
 *   [FAHRT_ABBRECHEN_MS=1500] [FAHRT_REISE_MS=20000] CHROMIUM_PFAD=… npx playwright test \
 *   --config playwright.durchlauf.config.ts fahrzeugkameraprobe
 * Ergebnis: ORDNER/NAME.mp4 (braucht ffmpeg) und eine Zeile mit den Zeiten: Front zuerst im freien
 * Bild, „Weiter“ frei, größter Sprung der Kamera je Bild, Bilder ohne Fahrzeug danach.
 * FAHRT_REISE_MS: ab der Zeile so lange weitertippen und filmen (Einsteigen, Reise, Ankunft im
 * Fahrzeug auf der nächsten Karte, etwa Raststätte).
 * Nicht in CI (Paketbilder; Filme nur lokal oder im privaten Repository).
 * Abhängigkeiten: probe.ts, laufen.ts, lage.ts, welt.ts, eingabe.ts.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { tippe } from "./eingabe";
import { geheAn } from "./laufen";
import { liesLage, liesStand } from "./lage";
import { KARTE, PROBE_MS, STAND, starteProbe } from "./probe";
import { kartenwissen } from "./welt";

const DING = process.env.PROBE_DING ?? "";
const AB = process.env.FAHRT_AB ?? "";
const ORDNER = process.env.FAHRT_ORDNER ?? "/tmp/fahrzeugkamera";
const NAME = process.env.FAHRT_NAME ?? "fahrt";
const ABBRECHEN_MS = Number(process.env.FAHRT_ABBRECHEN_MS ?? "0");
const REISE_MS = Number(process.env.FAHRT_REISE_MS ?? "0");
const REISE_TAKT_MS = 700;
const SCHRITTE = 400;
const TIPP_MS = 100;
/** So lange läuft der Film nach dem „Weiter“ (Rückkehr zum Helden). */
const NACHLAUF_MS = 2500;
const FRIST_MS = 25_000;
const FILMBILDER_JE_S = 15;

/** Eine Messung je Bild: Zeit, Kameraausschnitt, Front des nächsten Story-Fahrzeugs. */
interface Messbild {
  readonly t: number;
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
  readonly unten: number;
  readonly rechts: number;
  readonly front: { readonly x: number; readonly y: number } | null;
  readonly weiter: boolean;
}

/** Läuft im Browser: legt je Bild ein Messbild in window.__fahrtbilder. */
function messeImBrowser(): void {
  type Wagen = { strecke: number; haltBei: number | null; laenge: number; route: unknown };
  type Schicht = {
    fahrzeuge(): readonly Wagen[];
    szene: { cameras: { main: { worldView: DOMRect; zoomX: number } } };
  };
  const fenster = globalThis as unknown as {
    __verkehrsschicht?: Schicht;
    __fahrtbilder?: object[];
  };
  const bilder: object[] = [];
  fenster.__fahrtbilder = bilder;
  const bild = () => {
    const schicht = fenster.__verkehrsschicht;
    const sicht = schicht?.szene.cameras.main.worldView;
    const zoom = schicht?.szene.cameras.main.zoomX ?? 1;
    if (schicht && sicht) {
      const f = schicht.fahrzeuge().find((w) => w.haltBei !== null);
      const weg = f ? Math.min(f.strecke + f.laenge / 2, f.haltBei ?? 0) : 0;
      const punkte = (f?.route as { punkte: { x: number; y: number }[] } | undefined)?.punkte ?? [];
      let rest = weg;
      let front = null;
      for (let i = 1; f && i < punkte.length; i++) {
        const [a, b] = [punkte[i - 1], punkte[i]];
        if (!a || !b) break;
        const l = Math.hypot(b.x - a.x, b.y - a.y);
        if (rest <= l || i === punkte.length - 1) {
          const n = Math.min(1, rest / l);
          front = { x: (a.x + (b.x - a.x) * n + 0.5) * 16, y: (a.y + (b.y - a.y) * n + 0.5) * 16 };
          break;
        }
        rest -= l;
      }
      const d = document.querySelector("[data-testid='abenteuer-dialog']")?.getBoundingClientRect();
      const quer = d !== undefined && d.left > innerWidth / 2;
      const knopf = document.querySelector<HTMLButtonElement>(".abenteuer-dialog-weiter");
      const wahl = document.querySelector(".abenteuer-dialog-wahlen button:not([disabled])");
      bilder.push({
        t: performance.now(),
        x: sicht.x,
        y: sicht.y,
        breite: sicht.width,
        hoehe: sicht.height,
        unten: d && !quer ? (innerHeight - d.top) / zoom : 0,
        rechts: quer ? (innerWidth - d.left) / zoom : 0,
        front,
        weiter: (knopf !== null && !knopf.disabled) || wahl !== null,
      });
    }
    requestAnimationFrame(bild);
  };
  requestAnimationFrame(bild);
}

/** Zeiten und Auffälligkeiten aus den Messbildern. */
function werteAus(bilder: readonly Messbild[]) {
  const t0 = bilder[0]?.t ?? 0;
  const zuSehen = (b: Messbild) =>
    b.front !== null &&
    b.front.x >= b.x - 1 &&
    b.front.x <= b.x + b.breite - b.rechts + 1 &&
    b.front.y >= b.y - 1 &&
    b.front.y <= b.y + b.hoehe - b.unten + 1;
  const erste = bilder.findIndex(zuSehen);
  const frei = bilder.findIndex((b, i) => i > 5 && b.weiter);
  const zeit = (i: number) => (bilder[i] ? Math.round(bilder[i].t - t0) : null);
  const warten = bilder.slice(0, frei < 0 ? undefined : frei);
  const schnellstes = Math.max(
    0,
    ...bilder.slice(1).map((b, i) => {
      const a = bilder[i] ?? b;
      return Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, b.t - a.t);
    }),
  );
  return {
    fahrzeugImBildMs: zeit(erste),
    weiterFreiMs: zeit(frei),
    danachOhneFahrzeug: erste < 0 ? null : warten.slice(erste).filter((b) => !zuSehen(b)).length,
    bilder: warten.length,
    kameraFelderJeS: Math.round((schnellstes * 1000) / 16),
  };
}

test("Kameraprobe: die Kamera begleitet das erwartete Fahrzeug", async () => {
  test.skip(!STAND || !KARTE || !DING || !AB, "nur mit PROBE_STAND, PROBE_KARTE, PROBE_DING");
  test.setTimeout(PROBE_MS);
  const roh = join(ORDNER, `${NAME}-bilder`);
  mkdirSync(roh, { recursive: true });
  const { lauf, daten, browser } = await starteProbe("fahrzeugkameraprobe");
  const { seite, cdp } = lauf;
  const wissen = kartenwissen(daten, KARTE, await liesStand(seite));
  const ding = wissen.dinge.find((d) => d.name === DING);
  expect(ding, `${DING} auf ${KARTE}`).toBeTruthy();
  const gang = await geheAn(lauf, wissen, ding?.felder ?? [], ding?.name);
  if (gang === "aktion") await tippe(lauf, seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
  const film: { zeit: number; daten: string }[] = [];
  cdp.on("Page.screencastFrame", (b) => {
    film.push({ zeit: b.metadata.timestamp ?? 0, daten: b.data });
    void cdp.send("Page.screencastFrameAck", { sessionId: b.sessionId });
  });
  let gefunden = false;
  for (let i = 0; i < SCHRITTE && !gefunden; i++) {
    const text = (await liesLage(seite)).dialog?.text ?? "";
    gefunden = text.startsWith(AB);
    if (gefunden) break;
    if (text) console.log(`  „${text.slice(0, 60)}“`);
    const wahlen = seite.locator(".abenteuer-dialog-wahlen button");
    const knopf = (await wahlen.count())
      ? wahlen.first()
      : seite.locator(".abenteuer-dialog-weiter");
    await knopf.click({ timeout: 500 }).catch(() => undefined);
    await seite.waitForTimeout(TIPP_MS);
  }
  expect(gefunden, `Zeile „${AB}“`).toBe(true);
  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 70,
    maxWidth: 915,
    maxHeight: 915,
  });
  await seite.evaluate(messeImBrowser);
  if (ABBRECHEN_MS) {
    await seite.waitForTimeout(ABBRECHEN_MS);
    await seite.getByTestId("abenteuer-dialog-abbrechen").click();
  }
  for (let t = 0; t < REISE_MS; t += REISE_TAKT_MS) {
    const knopf = seite
      .locator(".abenteuer-dialog-wahlen button:enabled, .abenteuer-dialog-weiter:enabled")
      .first();
    await knopf.click({ timeout: TIPP_MS }).catch(() => undefined);
    await seite.waitForTimeout(REISE_TAKT_MS);
  }
  const bereit = seite
    .locator(".abenteuer-dialog-weiter:enabled, .abenteuer-dialog-wahlen button:enabled")
    .first();
  await bereit.waitFor({ timeout: FRIST_MS }).catch(() => undefined);
  await seite.waitForTimeout(NACHLAUF_MS);
  await cdp.send("Page.stopScreencast");
  const bilder = await seite.evaluate(
    () => (globalThis as unknown as { __fahrtbilder: Messbild[] }).__fahrtbilder,
  );
  writeFileSync(join(ORDNER, `${NAME}.json`), JSON.stringify(bilder));
  console.log(`Kameraprobe ${NAME}: ${JSON.stringify(werteAus(bilder))}`);
  // Gleichmäßige Bildfolge aus den Aufnahmen mit Zeitstempel.
  const beginn = film[0]?.zeit ?? 0;
  const anzahl = Math.ceil(((film.at(-1)?.zeit ?? 0) - beginn) * FILMBILDER_JE_S);
  let k = 0;
  for (let i = 0; i < anzahl; i++) {
    while ((film[k + 1]?.zeit ?? Infinity) - beginn <= i / FILMBILDER_JE_S) k++;
    writeFileSync(
      join(roh, `${String(i).padStart(4, "0")}.jpg`),
      Buffer.from(film[k]?.daten ?? "", "base64"),
    );
  }
  const quelle = ["-framerate", String(FILMBILDER_JE_S), "-i", join(roh, "%04d.jpg")];
  const gerade = ["-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-pix_fmt", "yuv420p"];
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    ...quelle,
    ...gerade,
    join(ORDNER, `${NAME}.mp4`),
  ]);
  await browser.close();
});
