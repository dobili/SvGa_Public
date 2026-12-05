/**
 * Tests der Sprachpakete im Service Worker (sw/sprachpakete.ts) beim Update.
 *
 * Anlass: Prüfbericht PWA (4.12.2026). Vorher räumte der neue Service Worker beim Aktivieren alle
 * Dateien weg, die nicht mehr in seiner Liste standen, lud die neuen aber nicht nach. Nach einem
 * Update ohne Netz fehlten der Code des Schach-Abenteuers (assets/abenteuer-<hash>.js) und geänderte
 * Dateien des englischen Pakets. Jetzt lädt das install-Ereignis nach; activate löscht nur, wenn die
 * neue Fassung vollständig ist.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Paketdatei } from "./dateiliste";
import {
  feuere,
  frage,
  neueFassung,
  richteNachbildungEin,
  rufeAb,
  type Nachbildung,
  type Weg,
} from "./testhilfe/swnachbildung";

const { wege } = vi.hoisted(() => ({ wege: [] as Weg[] }));
vi.mock("workbox-routing", () => ({
  registerRoute: (passt: Weg["passt"], bearbeite: Weg["bearbeite"]) =>
    wege.push({ passt, bearbeite }),
}));

let n: Nachbildung;

beforeEach(() => {
  n = richteNachbildungEin(wege);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

/** Startet eine Fassung des Service Workers mit diesen Paketen. */
async function starteFassung(pakete: Record<string, Paketdatei[]>): Promise<void> {
  neueFassung(n);
  const { richteSprachpaketeEin } = await import("./sprachpakete");
  richteSprachpaketeEin(pakete);
}

/** Update auf eine neue Fassung: installieren und aktivieren. */
async function update(pakete: Record<string, Paketdatei[]>): Promise<void> {
  await starteFassung(pakete);
  await feuere("install");
  await feuere("activate");
}

const abenteuer = (hash: string): Paketdatei => ({
  url: `assets/abenteuer-${hash}.js`,
  revision: null,
});
const kapitel = (revision: string): Paketdatei => ({ url: "daten/en/a1/kap01.json", revision });

/** Alle Schlüssel eines Speichers. */
function schluessel(name: string): string[] {
  return [...(n.speicher.get(name)?.keys() ?? [])];
}

describe("Sprachpakete beim Update", () => {
  it("hält den Code des Abenteuers nach dem Update offline bereit", async () => {
    await starteFassung({ abenteuer: [abenteuer("alt111")] });
    await frage({ type: "SPRACHPAKET_LADEN", sprache: "abenteuer" });

    await update({ abenteuer: [abenteuer("neu222")] });
    n.netz = false;

    expect((await rufeAb(n, "/assets/abenteuer-neu222.js")).ok).toBe(true);
    // Die alte Fassung ist weg, sobald die neue vollständig ist.
    expect(schluessel("sprachpaket-abenteuer")).toEqual([
      "https://beispiel.de/assets/abenteuer-neu222.js",
    ]);
  });

  it("hält eine geänderte Datei des englischen Pakets nach dem Update offline bereit", async () => {
    n.serverstand = "alt";
    await starteFassung({ en: [kapitel("alt")] });
    await frage({ type: "SPRACHPAKET_LADEN", sprache: "en" });

    n.serverstand = "neu";
    await update({ en: [kapitel("neu")] });
    n.netz = false;

    expect(await (await rufeAb(n, "/daten/en/a1/kap01.json")).text()).toContain("@neu");
  });

  it("lädt kein Paket nach, das der Leser nie gebraucht hat", async () => {
    await starteFassung({ en: [kapitel("alt")] });
    await update({ en: [kapitel("neu")] });
    expect(n.abrufe).toEqual([]);
    expect(n.speicher.has("sprachpaket-en")).toBe(false);
  });

  it("behält ohne Netz beim Update die alte Fassung und liefert sie offline", async () => {
    n.serverstand = "alt";
    await starteFassung({ en: [kapitel("alt")] });
    await frage({ type: "SPRACHPAKET_LADEN", sprache: "en" });

    n.netz = false;
    await update({ en: [kapitel("neu")] });

    expect(schluessel("sprachpaket-en")).toEqual([
      "https://beispiel.de/daten/en/a1/kap01.json?__rev=alt",
    ]);
    expect(await (await rufeAb(n, "/daten/en/a1/kap01.json")).text()).toContain("@alt");

    // Mit Netz kommt die neue Revision, und die alte wird weggeräumt.
    n.netz = true;
    n.serverstand = "neu";
    expect(await (await rufeAb(n, "/daten/en/a1/kap01.json")).text()).toContain("@neu");
    expect(schluessel("sprachpaket-en")).toEqual([
      "https://beispiel.de/daten/en/a1/kap01.json?__rev=neu",
    ]);
  });

  it("löscht in der alten Fassung nicht, was die wartende neue schon abgelegt hat", async () => {
    await starteFassung({ en: [kapitel("alt")] });
    await frage({ type: "SPRACHPAKET_LADEN", sprache: "en" });
    const alteWege = [...wege];

    // Die neue Fassung installiert (und lädt nach), wartet dann auf das Tippen des Lesers.
    await starteFassung({ en: [kapitel("neu")] });
    await feuere("install");
    n.neuereWartet = true;

    // Die alte App fragt beim Start wieder nach ihrem Paket (app/sprachwahl.ts).
    wege.splice(0, wege.length, ...alteWege);
    vi.resetModules();
    const { richteSprachpaketeEin } = await import("./sprachpakete");
    richteSprachpaketeEin({ en: [kapitel("alt")] });
    await frage({ type: "SPRACHPAKET_LADEN", sprache: "en" });

    expect(schluessel("sprachpaket-en")).toContain(
      "https://beispiel.de/daten/en/a1/kap01.json?__rev=neu",
    );
  });
});
