/**
 * Stand des Nachladens (aktton.ts): Die Anzeige darf nie bei 0 % oder 100 % stehen bleiben (Befund
 * des Autors, 28.12.2026). Paketlader, Programmcode und Maia sind hier Nachbauten, die der Test
 * Schritt für Schritt laufen lässt.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Maiazugriff } from "../anbindung/maiapflicht";
import type { Ladefortschritt } from "../schnittstelle/paket";

const paket = vi.hoisted(() => ({
  fehlend: [] as { pfad: string; bytes: number }[],
  ladeNach: (() => Promise.resolve(true)) as (
    waehle: unknown,
    fortschritt: Ladefortschritt,
  ) => Promise<boolean>,
  code: () => Promise.resolve(true),
}));
vi.mock("./paketlader", () => ({
  beiPaketAenderung: () => () => undefined,
  fehlendeDateien: () => Promise.resolve(paket.fehlend),
  paketDa: () => Promise.resolve(true),
  ladeNach: (w: unknown, f: Ladefortschritt) => paket.ladeNach(w, f),
}));
vi.mock("./spielcode", () => ({ sichereSpielcode: () => paket.code() }));

const MB = 1_000_000;
/** Ein Versprechen, das der Test selbst erfüllt. */
function offen<T>() {
  let erfuelle: (wert: T) => void = () => undefined;
  const versprechen = new Promise<T>((f) => (erfuelle = f));
  return { versprechen, erfuelle };
}
/** Maia fehlt; `melde` liefert Bytes, `fertig` beendet das Laden. */
function maiaNachbau() {
  const ende = offen<undefined>();
  let fortschritt: Ladefortschritt = () => undefined;
  let da = false;
  const zugriff: Maiazugriff = {
    geladen: () => Promise.resolve(da),
    groesse: () => Promise.resolve(100 * MB),
    lade: (f) => {
      fortschritt = f;
      return ende.versprechen;
    },
    melde: () => Promise.resolve(),
    online: () => true,
  };
  return {
    zugriff,
    melde: (mb: number) => fortschritt(mb * MB, 100 * MB),
    fertig: () => {
      da = true;
      ende.erfuelle(undefined);
    },
  };
}
/** Lässt alle wartenden Versprechen laufen. */
const ruhe = () => vi.advanceTimersByTimeAsync(1);

describe("Anzeige des Nachladens", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    paket.fehlend = [];
    paket.ladeNach = () => Promise.resolve(true);
    paket.code = () => Promise.resolve(true);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("nicht bei 0 %: Der zweite Lauf zeigt den Fortschritt von Maia, das der erste begann", async () => {
    // So startet das Spiel: erst ohne Spielstand (Figur null), kurz danach mit der Figur.
    const { ladeTonImHintergrund, tonladestand } = await import("./aktton");
    const maia = maiaNachbau();
    void ladeTonImHintergrund(1, null, maia.zugriff);
    await ruhe();
    maia.melde(10);
    const zweiter = ladeTonImHintergrund(2, "held-0", maia.zugriff);
    await ruhe();
    expect(tonladestand()).toEqual({ art: "laedt", geladen: 10 * MB, gesamt: 100 * MB });
    maia.melde(50);
    expect(tonladestand()).toEqual({ art: "laedt", geladen: 50 * MB, gesamt: 100 * MB });
    maia.fertig();
    await zweiter;
    expect(tonladestand().art).toBe("vollstaendig");
  });

  it("nicht bei 0 %: Der zweite Lauf zeigt auch den Fortschritt der Geräusche", async () => {
    const { ladeTonImHintergrund, tonladestand } = await import("./aktton");
    paket.fehlend = [{ pfad: "klang/fluss.m4a", bytes: 10 * MB }];
    const melder: Ladefortschritt[] = [];
    const ende = offen<boolean>();
    paket.ladeNach = (_w, f) => (melder.push(f), ende.versprechen);
    const maia = { ...maiaNachbau().zugriff, geladen: () => Promise.resolve(true) };
    void ladeTonImHintergrund(1, "held-0", maia);
    await ruhe();
    const zweiter = ladeTonImHintergrund(1, "held-0", maia);
    await ruhe();
    expect(melder).toHaveLength(1);
    melder[0]?.(4 * MB, 10 * MB);
    expect(tonladestand()).toEqual({ art: "laedt", geladen: 4 * MB, gesamt: 10 * MB });
    paket.fehlend = [];
    ende.erfuelle(true);
    await zweiter;
    expect(tonladestand()).toEqual({ art: "vollstaendig", frisch: true });
  });

  it("nicht bei 100 %: Antwortet der Service Worker nicht, endet „lädt“; kommt er doch, „vollständig“", async () => {
    const { ladeTonImHintergrund, tonladestand, CODE_FRIST_MS } = await import("./aktton");
    const code = offen<boolean>();
    paket.code = () => code.versprechen;
    const maia = maiaNachbau();
    void ladeTonImHintergrund(1, "held-0", maia.zugriff);
    await ruhe();
    maia.melde(100);
    maia.fertig();
    await vi.advanceTimersByTimeAsync(CODE_FRIST_MS + 1);
    expect(tonladestand().art).toBe("unvollstaendig");
    code.erfuelle(true);
    await ruhe();
    expect(tonladestand().art).toBe("vollstaendig");
  });

  it("hängt der Speicher des Browsers, endet „lädt“ ohne Fortschritt und der nächste Versuch lädt neu", async () => {
    const { ladeTonImHintergrund, tonladestand, STILL_FRIST_MS } = await import("./aktton");
    const haengt = maiaNachbau();
    const lauf = ladeTonImHintergrund(1, "held-0", haengt.zugriff);
    await ruhe();
    haengt.melde(30);
    await vi.advanceTimersByTimeAsync(STILL_FRIST_MS / 2);
    haengt.melde(31);
    await vi.advanceTimersByTimeAsync(STILL_FRIST_MS / 2);
    expect(tonladestand().art).toBe("laedt"); // Fortschritt zählt
    await vi.advanceTimersByTimeAsync(STILL_FRIST_MS * 2);
    await lauf;
    expect(tonladestand().art).toBe("unvollstaendig");
    const neu = maiaNachbau();
    const versuch = ladeTonImHintergrund(1, "held-0", neu.zugriff, true);
    await ruhe();
    neu.melde(60);
    expect(tonladestand()).toMatchObject({ art: "laedt", geladen: 60 * MB });
    neu.fertig();
    await versuch;
    expect(tonladestand().art).toBe("vollstaendig");
  });
});
