/**
 * Ankunftsprobe (Auftrag des Hauptchats 22.12.2026): Leute steigen im Gespräch aus einem Fahrzeug aus
 * (Mama am Morgenzug, Coach, Sam und Mr. Kettering am Bus, {rivale} am Überlandbus). Die Probe führt
 * das echte Gespräch bis zur Ankunftszeile, fotografiert die Folge und schreibt mit, wo Held,
 * Aussteigende und Fahrzeug stehen.
 * Befunde: jemand steht nach dem Aussteigen mit den Füßen im Fahrzeug (`imWagen`), oder „Weiter“ ist
 * länger als FREI_MS gesperrt.
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand passend zur Stelle, aktstand.cjs):
 *   PROBE_STAND=akt3.json ANKUNFT_ORDNER=ORDNER [ANKUNFT_NUR=team-bus] CHROMIUM_PFAD=… npx playwright test
 *   --config playwright.durchlauf.config.ts ankunftsprobe
 * Nicht in CI (Paketbilder). Abhängigkeiten: probe.ts, laufen.ts, lage.ts, welt.ts, eingabe.ts.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test, type Page } from "@playwright/test";
import { tippe } from "./eingabe";
import { geheAn } from "./laufen";
import { liesLage, liesStand } from "./lage";
import { PROBE_MS, STAND, starteProbe } from "./probe";
import { kartenwissen } from "./welt";

const ORDNER = process.env.ANKUNFT_ORDNER ?? "";
const NUR = (process.env.ANKUNFT_NUR ?? "").split(",").filter(Boolean);
const SCHRITTE = 120;
const TAKT_MS = 400;
/** So lange beobachtet die Probe ab der Ankunftszeile (ms). */
const DAUER_MS = 26_000;
const FREI_MS = 15_000;

interface Stelle {
  readonly name: string;
  readonly karte: string;
  readonly ding: string;
  readonly route: string;
  readonly leute: readonly string[];
  readonly zeile: string;
  readonly vars: Record<string, unknown>;
}

const STELLEN: readonly Stelle[] = [
  {
    name: "mama-zug",
    karte: "desertSprings.aussen",
    ding: "bahnhof",
    route: "morgenzug",
    leute: ["mamaZug"],
    zeile: "Mama kommt aus Port Delacroix",
    vars: { abendMotelGesehen: true, brueckeCanyonGesehen: true, endeAkt3Gesehen: false },
  },
  {
    name: "team-bus",
    karte: "cedarCreek.aussen",
    ding: "busZurueck",
    route: "bus",
    leute: ["kettering", "coachCedar", "samCedar"],
    zeile: "den Bus aus Maple Falls",
    vars: { nachtImLesesaal: true, teamAngekommen: false, endeAkt1Gesehen: false },
  },
  {
    name: "rivale-bus",
    karte: "ghostTown.aussen",
    ding: "grab",
    route: "ueberlandbus",
    leute: ["victorBus"],
    zeile: "Überlandbus hält",
    vars: { pruittGetroffen: true, grabGesehen: false, grabBusGekommen: false },
  },
];

/** Lage in Feldern: Fahrzeug (Strecke, Rechtecke), Held und Aussteigende, Knopf, wer im Wagen steht. */
function lage(seite: Page, s: Stelle) {
  return seite.evaluate(
    ([route, leute]) => {
      type Bild = { name: string; x: number; y: number; alpha: number; visible: boolean };
      type R = { x: number; y: number; breite: number; hoehe: number };
      type F = { id: number; route: { name: string }; strecke: number; tempo: number };
      type Schicht = {
        fahrzeuge(): readonly F[];
        koerper: { rechtecke: Map<number, R[]>; held: Bild };
        szene: { children: { list: Bild[] } };
      };
      const v = (globalThis as { __verkehrsschicht?: Schicht }).__verkehrsschicht;
      if (!v) return null;
      const KACHEL = 16;
      const f = v.fahrzeuge().find((x) => x.route.name === route);
      const wagen = f ? (v.koerper.rechtecke.get(f.id) ?? []) : [];
      const namen = [...leute, ...leute.map((l) => `gefolge:${l}`)];
      const personen = v.szene.children.list
        .filter((k) => k.visible && k.alpha > 0.5)
        .filter(
          (k) => k === v.koerper.held || namen.includes(k.name) || k.name?.startsWith("gefolge:"),
        )
        .map((k) => ({
          wer: k === v.koerper.held ? "held" : k.name,
          x: Math.round((k.x / KACHEL - 0.5) * 10) / 10,
          y: Math.round((k.y / KACHEL - 0.5) * 10) / 10,
          // Fußstreifen mehr als 5 Pixel tief im Wagen (Bordstein zählt nicht).
          drin: wagen.some(
            (r) =>
              k.x > r.x + 5 &&
              k.x < r.x + r.breite - 5 &&
              k.y + 8 > r.y + 5 &&
              k.y + 4 < r.y + r.hoehe - 5,
          ),
        }));
      const knopf = document.querySelector<HTMLButtonElement>(
        ".abenteuer-dialog-weiter, .abenteuer-dialog-wahlen button",
      );
      return {
        strecke: f ? Math.round(f.strecke * 10) / 10 : null,
        tempo: f?.tempo ?? null,
        personen,
        frei: knopf !== null && !knopf.disabled,
        text: (document.querySelector(".abenteuer-dialog-text")?.textContent ?? "").slice(0, 40),
      };
    },
    [s.route, s.leute] as const,
  );
}

async function pruefe(s: Stelle): Promise<object> {
  const { lauf, daten, browser } = await starteProbe("ankunftsprobe", {
    karte: s.karte,
    variablen: s.vars,
  });
  try {
    const seite = lauf.seite;
    const wissen = kartenwissen(daten, s.karte, await liesStand(seite));
    const ding = wissen.dinge.find((d) => d.name === s.ding);
    if (!ding) return { name: s.name, fehler: `${s.ding} fehlt` };
    const gang = await geheAn(lauf, wissen, ding.felder, ding.name);
    if (gang === "aktion") await tippe(lauf, seite.getByTestId("abenteuer-aktion"), "Aktionsknopf");
    await seite.getByTestId("abenteuer-dialog").waitFor({ timeout: 10_000 });
    const knopf = seite
      .locator(".abenteuer-dialog-wahlen button, .abenteuer-dialog-weiter")
      .first();
    for (let i = 0; i < SCHRITTE; i++) {
      if (((await liesLage(seite)).dialog?.text ?? "").includes(s.zeile)) break;
      await knopf.click({ timeout: 500 }).catch(() => undefined);
      await seite.waitForTimeout(200);
    }
    const beginn = Date.now();
    const folge: object[] = [];
    const gesperrt = new Map<string, number>();
    const imWagen = new Set<string>();
    for (let i = 0; Date.now() - beginn < DAUER_MS; i++) {
      const l = await lage(seite, s);
      const t = Date.now() - beginn;
      folge.push({ t, ...l });
      await seite.screenshot({ path: join(ORDNER, `${s.name}-${String(i).padStart(2, "0")}.png`) });
      for (const p of l?.personen ?? []) if (p.drin) imWagen.add(`${p.wer}@${t}`);
      if (l?.text === "") break; // das Gespräch ist zu Ende
      if (l && !l.frei) gesperrt.set(l.text, (gesperrt.get(l.text) ?? t * -1) + 0);
      if (l?.frei) {
        const seit = gesperrt.get(l.text);
        if (seit !== undefined && seit <= 0) gesperrt.set(l.text, t + seit);
        await seite.waitForTimeout(TAKT_MS);
        await knopf.click({ timeout: 300 }).catch(() => undefined);
      }
      await seite.waitForTimeout(TAKT_MS);
    }
    writeFileSync(join(ORDNER, `${s.name}.json`), JSON.stringify(folge, null, 1));
    const sperren = Object.fromEntries(gesperrt);
    const zuLang = [...gesperrt.values()].filter((ms) => ms < 0 || ms > FREI_MS).length;
    return { name: s.name, imWagen: [...imWagen], gesperrtMs: sperren, zuLang };
  } finally {
    await browser.close();
  }
}

test("Ankunftsprobe: Aussteigende kommen heraus und zum Helden", async () => {
  test.skip(!STAND || !ORDNER, "nur mit PROBE_STAND und ANKUNFT_ORDNER");
  test.setTimeout(PROBE_MS);
  mkdirSync(ORDNER, { recursive: true });
  for (const s of STELLEN.filter((x) => !NUR.length || NUR.includes(x.name))) {
    const e = await pruefe(s).catch((f: Error) => ({
      name: s.name,
      fehler: f.message.slice(0, 200),
    }));
    console.log(`Ankunftsprobe: ${JSON.stringify(e)}`);
  }
});
