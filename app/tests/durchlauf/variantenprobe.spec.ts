/**
 * Variantenprobe (Befund des Autors 13.12.2026, Drachenfest: „Drache“ gewählt, kein Drache): spielt
 * je Variante des Varianten-Tischs in der Raststätte von Crossroads eine Partie im echten Brett der
 * Spielhülle, nur mit Tipps wie ein Leser, und fotografiert vor und nach jedem Zug, bei dem eine
 * Extraregel greift (Einsetzen aus der Tasche, Schlag im Atomschach, Schach im Drei-Schach …).
 *
 * Aufruf (nach npm run build mit ABENTEUER_PRIVAT; Stand aus aktstand.cjs --akt 4):
 *   PROBE_STAND=/tmp/akt4.json VARIANTENPROBE_ORDNER=../buch/arbeit/variantenprobe \
 *   [VARIANTENPROBE_NUR=drache,atomschach] CHROMIUM_PFAD=… \
 *   npx playwright test --config playwright.durchlauf.config.ts variantenprobe
 * Ergebnis: Fotos NAME_NN_vorher.png / _nachher.png und bericht.json im Ordner (nur lokal oder
 * privat, nie ins öffentliche Repository); im Testbericht eine Zeile je Variante.
 * Abhängigkeiten: probe.ts, laufen.ts, welt.ts, lage.ts, variantenplan.ts (Züge je Variante).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { tippe, type Lauf } from "./eingabe";
import { geheAn } from "./laufen";
import { liesLage } from "./lage";
import { PROBE_MS, standFuer, starteProbe, zurueckAufKarte } from "./probe";
import { TISCH_KARTE, TISCH_VARIABLEN, VARIANTENPLAENE, type Variantenplan } from "./variantenplan";
import { spieleVariante, type Variantenbefund } from "./variantenspiel";
import { kartenwissen, type Kartenwissen } from "./welt";

/** Nur diese Varianten (Komma-Liste der Kennungen), leer: alle. */
const NUR = new Set((process.env.VARIANTENPROBE_NUR ?? "").split(",").filter(Boolean));
const ORDNER = process.env.VARIANTENPROBE_ORDNER ?? "";
/** So lange darf die Probe je Variante laufen (ms). */
const JE_VARIANTE_MS = 6 * 60_000;
/** So lange tippt die Probe den Dialog des Tischs höchstens durch (ms). */
const DIALOG_MS = 20_000;
const TAKT_MS = 200;

/** Tippt den Dialog durch, wählt die Variante (am Tisch) und startet die Partie. */
async function waehleAmTisch(lauf: Lauf, plan: Variantenplan): Promise<boolean> {
  const seite = lauf.seite;
  const dialog = seite.getByTestId("abenteuer-dialog");
  const ende = Date.now() + DIALOG_MS;
  while (Date.now() < ende) {
    const lage = await liesLage(seite);
    if (lage.bild === "partie") return true;
    const los = seite.getByTestId("abenteuer-deck-los");
    if (await los.isVisible().catch(() => false)) {
      await tippe(lauf, los, "Los");
      continue;
    }
    const wahl = plan.angebot ? dialog.getByRole("button", { name: plan.angebot }) : null;
    if (wahl && (await wahl.isVisible().catch(() => false))) {
      await tippe(lauf, wahl, plan.angebot?.source ?? "");
      continue;
    }
    const weiter = dialog.getByRole("button", { name: "Weiter" });
    if (await weiter.isVisible().catch(() => false)) await weiter.click().catch(() => undefined);
    await seite.waitForTimeout(TAKT_MS);
  }
  return false;
}

/** Geht zum Ort der Variante, startet die Partie und spielt sie. */
async function probiere(
  lauf: Lauf,
  plan: Variantenplan,
  wissen: Kartenwissen,
  name: string,
): Promise<Variantenbefund> {
  const ding = wissen.dinge.find((d) => d.name === name);
  if (!ding) throw new Error(`${name} nicht auf der Karte`);
  const weg = await geheAn(lauf, wissen, ding.felder, ding.name);
  if (weg === "aktion") await tippe(lauf, lauf.seite.getByTestId("abenteuer-aktion"), name);
  // Ein Auslöser der Art „dialog“ öffnet sich beim Betreten (Funkschach am Diner).
  const gestartet = (weg === "aktion" || weg === "fenster") && (await waehleAmTisch(lauf, plan));
  if (gestartet) return spieleVariante(lauf, plan, ORDNER);
  return { kennung: plan.kennung, extrazuege: 0, funde: [`kein Start (${weg})`], fotos: [] };
}

test("Variantenprobe am Varianten-Tisch", async () => {
  test.skip(!process.env.PROBE_STAND || !ORDNER, "nur mit PROBE_STAND und VARIANTENPROBE_ORDNER");
  const plaene = VARIANTENPLAENE.filter((p) => NUR.size === 0 || NUR.has(p.kennung));
  test.setTimeout(PROBE_MS + plaene.length * JE_VARIANTE_MS);
  mkdirSync(ORDNER, { recursive: true });
  const probe = await starteProbe("variantenprobe", {
    karte: TISCH_KARTE,
    variablen: { ...TISCH_VARIABLEN },
  });
  const { daten, browser } = probe;
  const befunde: Variantenbefund[] = [];
  for (const [i, plan] of plaene.entries()) {
    const lauf: Lauf = { ...probe.lauf, frist: Date.now() + JE_VARIANTE_MS };
    const ort = plan.ort ?? { karte: TISCH_KARTE, ding: "variantenTisch", variablen: {} };
    const stand = standFuer(daten, probe.ordner, ort.karte, {
      ...TISCH_VARIABLEN,
      ...ort.variablen,
    });
    // Jede Variante beginnt frisch auf ihrer Karte (die erste ist schon dort, wenn sie am Tisch spielt).
    if (i > 0 || plan.ort) await zurueckAufKarte(lauf.seite, stand);
    const befund = await probiere(lauf, plan, kartenwissen(daten, ort.karte, stand), ort.ding);
    befunde.push(befund);
    console.log(
      `${plan.kennung}: ${befund.extrazuege} Extrazüge, ${befund.funde.join("; ") || "in Ordnung"}`,
    );
  }
  writeFileSync(join(ORDNER, "bericht.json"), JSON.stringify(befunde, null, 2));
  await browser.close();
  expect(befunde.filter((b) => b.funde.length > 0)).toEqual([]);
});
