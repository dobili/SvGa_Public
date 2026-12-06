/**
 * Tests für das Warten auf einen wirklich aktiven Service Worker (V1) und den Takt der
 * Update-Suche (V3, beide Nutzungsprüfung 25.10.2026), dazu wann ein Tab nach einem Update
 * neu lädt (Prüfbericht PWA, 4.12.2026).
 */
import { describe, expect, it } from "vitest";
import {
  neuLadenNachAktivierung,
  sofortNeuLaden,
  updateFaellig,
  warteAufAktivenWorker,
  type WorkerContainer,
} from "./workerbereit";

/** Ein nachgebildeter Worker, dessen Zustand der Test weiterschaltet. */
function falscherWorker(anfang: ServiceWorkerState) {
  const hoerer = new Set<() => void>();
  const worker = {
    state: anfang,
    addEventListener: (_art: string, hoeren: () => void) => hoerer.add(hoeren),
    removeEventListener: (_art: string, hoeren: () => void) => hoerer.delete(hoeren),
  };
  const wechsle = (zustand: ServiceWorkerState) => {
    worker.state = zustand;
    [...hoerer].forEach((hoeren) => hoeren());
  };
  return { worker: worker as unknown as ServiceWorker, wechsle, hoerer };
}

function container(worker: ServiceWorker | null): WorkerContainer {
  return { ready: Promise.resolve({ active: worker }) };
}

describe("warteAufAktivenWorker", () => {
  it("ist bei einem schon aktivierten Worker sofort fertig", async () => {
    const { worker } = falscherWorker("activated");
    await expect(warteAufAktivenWorker(container(worker))).resolves.toBe(true);
  });

  it("wartet bei „activating“ auf „activated“ und meldet sich danach ab", async () => {
    const { worker, wechsle, hoerer } = falscherWorker("activating");
    let fertig: boolean | null = null;
    const warten = warteAufAktivenWorker(container(worker)).then((wert) => (fertig = wert));
    await Promise.resolve();
    await Promise.resolve();
    expect(fertig).toBeNull();
    wechsle("activated");
    await warten;
    expect(fertig).toBe(true);
    expect(hoerer.size).toBe(0);
  });

  it("meldet false, wenn der Worker unterwegs ersetzt wird", async () => {
    const { worker, wechsle } = falscherWorker("activating");
    const warten = warteAufAktivenWorker(container(worker));
    await Promise.resolve();
    wechsle("redundant");
    await expect(warten).resolves.toBe(false);
  });

  it("meldet false ohne aktiven Worker", async () => {
    await expect(warteAufAktivenWorker(container(null))).resolves.toBe(false);
  });
});

describe("updateFaellig", () => {
  const NEUN_UHR = Date.UTC(2026, 9, 25, 9, 0);
  const MINUTE = 60_000;

  it("sucht höchstens einmal je Stunde", () => {
    expect(updateFaellig(NEUN_UHR, NEUN_UHR + 40 * MINUTE)).toBe(false);
    expect(updateFaellig(NEUN_UHR, NEUN_UHR + 60 * MINUTE)).toBe(true);
    expect(updateFaellig(NEUN_UHR, NEUN_UHR + 65 * MINUTE)).toBe(true);
  });

  it("zählt eine zurückgestellte Uhr als fällig", () => {
    expect(updateFaellig(NEUN_UHR, NEUN_UHR - MINUTE)).toBe(true);
  });
});

describe("Neuladen nach einem Update", () => {
  it("lädt den Tab sofort neu, in dem der Leser getippt hat", () => {
    expect(sofortNeuLaden(true, "visible")).toBe(true);
  });

  it("lädt einen anderen sichtbaren Tab nicht ungefragt neu (etwa mitten in einer Partie)", () => {
    expect(sofortNeuLaden(false, "visible")).toBe(false);
  });

  it("lädt einen unsichtbaren Tab gleich neu", () => {
    expect(sofortNeuLaden(false, "hidden")).toBe(true);
  });
});

describe("Neuladen beim allerersten Besuch (N2971)", () => {
  it("ungesteuert: lädt neu, sobald der wartende Worker aktiv ist, und meldet sich ab", () => {
    const { worker, wechsle, hoerer } = falscherWorker("installed");
    let geladen = 0;
    expect(neuLadenNachAktivierung(false, worker, () => (geladen += 1))).toBe(true);
    wechsle("activating");
    expect(geladen).toBe(0);
    wechsle("activated");
    expect(geladen).toBe(1);
    expect(hoerer.size).toBe(0);
  });

  it("gesteuert oder ohne wartenden Worker: nichts (das übernimmt vite-plugin-pwa)", () => {
    const { worker, hoerer } = falscherWorker("installed");
    expect(neuLadenNachAktivierung(true, worker, () => undefined)).toBe(false);
    expect(neuLadenNachAktivierung(false, null, () => undefined)).toBe(false);
    expect(hoerer.size).toBe(0);
  });
});
