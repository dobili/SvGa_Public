/**
 * Tests der Variantenengine im Service Worker (sw/variantenengine.ts) beim Update.
 *
 * Anlass: Prüfbericht PWA (4.12.2026). Vorher löschte der neue Service Worker beim Aktivieren die
 * alte Engine-Fassung, ohne die neue zu holen; ohne Netz spielte danach nur der vorläufige Gegner.
 * Jetzt holt das install-Ereignis die neue Fassung, wenn eine alte da war, und activate löscht die
 * alte nur, wenn die neue vollständig ist.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FAIRY_JS, FAIRY_WASM } from "../daten/generiert/fairyfassung";
import {
  feuere,
  HERKUNFT,
  neueFassung,
  richteNachbildungEin,
  rufeAb,
  type Nachbildung,
  type Weg,
} from "./testhilfe/swnachbildung";
import { VARIANTENENGINE_SPEICHER } from "./variantenfassungen";

const { wege } = vi.hoisted(() => ({ wege: [] as Weg[] }));
vi.mock("workbox-routing", () => ({
  registerRoute: (passt: Weg["passt"], bearbeite: Weg["bearbeite"]) =>
    wege.push({ passt, bearbeite }),
}));

const ORDNER = `${HERKUNFT}/engine-varianten/`;
const ALT = [
  `${ORDNER}fairy-stockfish-einkernig-0123456789ab.js`,
  `${ORDNER}fairy-stockfish-einkernig-0123456789ab.wasm`,
];
/** ffish aus der Zeit im Speicher der Engine (bis 4.12.2026). */
const ALTES_FFISH = `${HERKUNFT}/assets/ffish-D953IwtZ.js`;

let n: Nachbildung;

beforeEach(() => {
  n = richteNachbildungEin(wege);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

/** Legt die alte Fassung (und altes ffish) in den Speicher und startet die neue. */
async function updateMitAlterEngine(): Promise<void> {
  const inhalt = new Map<string, Response>();
  for (const adresse of [...ALT, ALTES_FFISH]) inhalt.set(adresse, new Response("alt"));
  n.speicher.set(VARIANTENENGINE_SPEICHER, inhalt);
  neueFassung(n);
  const { richteVariantenengineEin } = await import("./variantenengine");
  richteVariantenengineEin();
  await feuere("install");
  await feuere("activate");
}

function gespeichert(): string[] {
  return [...(n.speicher.get(VARIANTENENGINE_SPEICHER)?.keys() ?? [])];
}

describe("Variantenengine beim Update", () => {
  it("holt die neue Fassung beim Installieren und liefert sie danach offline", async () => {
    await updateMitAlterEngine();
    expect(gespeichert().sort()).toEqual([`${ORDNER}${FAIRY_JS}`, `${ORDNER}${FAIRY_WASM}`]);
    n.netz = false;
    expect((await rufeAb(n, `/engine-varianten/${FAIRY_WASM}`)).ok).toBe(true);
  });

  it("behält ohne Netz die alte Fassung, räumt aber altes ffish weg", async () => {
    n.netz = false;
    await updateMitAlterEngine();
    expect(gespeichert()).toEqual(ALT);
  });

  it("lädt nichts, wenn die Engine nie geladen wurde", async () => {
    neueFassung(n);
    const { richteVariantenengineEin } = await import("./variantenengine");
    richteVariantenengineEin();
    await feuere("install");
    expect(n.abrufe).toEqual([]);
  });
});
