/**
 * Tests: Im Hintergrund schweigt der Ton (Befund des Autors, 25.12.2026: Musik lief bei gesperrtem
 * iPhone und nach dem Wechsel in eine andere App weiter); beim Zurückkommen läuft er weiter.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

/** So lange (ms) braucht der langsame Tonerzeuger für jeden Wechsel (Safari, N64). */
const TRAEGE_MS = 120;

/** Seite, Tonerzeuger, Ton- und Mediensitzung wie in Safari; `ablauf` merkt sich die Reihenfolge. */
async function stelleBereit(traege = false) {
  const ablauf: string[] = [];
  const seite = Object.assign(new EventTarget(), { visibilityState: "visible" });
  const fenster = new EventTarget();
  class Erzeuger extends EventTarget {
    state = "running";
    currentTime = 0;
    suspend = () => this.wechsle("suspended");
    resume = () => this.wechsle("running");
    private warte: Promise<void> = Promise.resolve();
    private wechsle(neu: string): Promise<void> {
      ablauf.push(neu);
      if (!traege) {
        this.state = neu;
        return Promise.resolve();
      }
      // Der Reihe nach: Der Zustand gilt erst, wenn der Wechsel fertig ist.
      this.warte = this.warte.then(async () => {
        await new Promise((fertig) => setTimeout(fertig, TRAEGE_MS));
        this.state = neu;
      });
      return this.warte;
    }
  }
  const medien = { playbackState: "none", setActionHandler: vi.fn() };
  vi.stubGlobal("document", seite);
  vi.stubGlobal("window", Object.assign(fenster, { AudioContext: Erzeuger }));
  vi.stubGlobal("navigator", {
    mediaSession: medien,
    audioSession: {
      set type(art: string) {
        ablauf.push(art);
      },
    },
  });
  const ton = await import("./ton");
  const { setzeTonsitzung } = await import("./tonruhe");
  const sicht = (stand: "hidden" | "visible") => {
    seite.visibilityState = stand;
    seite.dispatchEvent(new Event("visibilitychange"));
  };
  return { ablauf, seite, fenster, medien, ton, setzeTonsitzung, sicht };
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("Ton im Hintergrund", () => {
  it("gesperrt oder andere App: angehalten und nicht mehr als Musik gemeldet, zurück läuft er weiter", async () => {
    const { ablauf, medien, ton, setzeTonsitzung, sicht } = await stelleBereit();
    setzeTonsitzung("playback");
    const ctx = ton.tonErzeuger();
    sicht("hidden");
    expect(ablauf).toEqual(["playback", "suspended", "auto"]);
    expect(medien.playbackState).toBe("paused");
    // Der Abspielknopf des Sperrbildschirms tut nichts.
    expect(medien.setActionHandler).toHaveBeenLastCalledWith("play", expect.any(Function));
    ablauf.length = 0;
    sicht("visible");
    // Erst wieder als Musik (Bluetooth-Kopfhörer), dann derselbe Tonerzeuger: gleiche Stelle.
    expect(ablauf).toEqual(["playback", "running"]);
    expect(ton.tonErzeuger()).toBe(ctx);
    expect(medien.setActionHandler).toHaveBeenLastCalledWith("play", null);
  });

  it("nichts weckt ihn im Hintergrund: keine Berührung, kein Knopf am Kopfhörer, kein neuer Ton", async () => {
    const { ton, sicht } = await stelleBereit();
    const ctx = ton.tonErzeuger();
    sicht("hidden");
    ton.entsperreTon();
    expect(ctx?.state).toBe("suspended");
    await ctx?.resume(); // so weckt ihn der Browser selbst
    ctx?.dispatchEvent(new Event("statechange"));
    expect(ctx?.state).toBe("suspended");
    ton.verwirfTonerzeuger();
    expect(ton.tonErzeuger()?.state).toBe("suspended");
  });

  it("vorher angehaltener Ton bleibt nach der Rückkehr angehalten", async () => {
    const { ton, sicht } = await stelleBereit();
    const ctx = ton.tonErzeuger();
    await ctx?.suspend();
    sicht("hidden");
    sicht("visible");
    expect(ctx?.state).toBe("suspended");
  });

  it.each([10, 60, 110, 200, 600])(
    "langsames Anhalten: zurück nach %i ms, der Ton läuft wieder (N64)",
    async (ms) => {
      vi.useFakeTimers();
      const { ton, sicht } = await stelleBereit(true);
      const ctx = ton.tonErzeuger();
      sicht("hidden");
      await vi.advanceTimersByTimeAsync(ms);
      sicht("visible");
      await vi.advanceTimersByTimeAsync(1000);
      expect(ctx?.state).toBe("running");
    },
  );

  it("langsames Anhalten, schnell hin und her: am Ende still im Hintergrund, zurück läuft er", async () => {
    vi.useFakeTimers();
    const { ton, sicht } = await stelleBereit(true);
    const ctx = ton.tonErzeuger();
    for (const stand of ["hidden", "visible", "hidden", "visible", "hidden"] as const) {
      sicht(stand);
      await vi.advanceTimersByTimeAsync(50);
    }
    await vi.advanceTimersByTimeAsync(1000);
    expect(ctx?.state).toBe("suspended");
    sicht("visible");
    await vi.advanceTimersByTimeAsync(1000);
    expect(ctx?.state).toBe("running");
  });

  it("langsames Anhalten weckt keinen Ton, der vorher nicht lief", async () => {
    vi.useFakeTimers();
    const { ton, sicht } = await stelleBereit(true);
    const ctx = ton.tonErzeuger();
    void ctx?.suspend();
    await vi.advanceTimersByTimeAsync(TRAEGE_MS);
    sicht("hidden");
    await vi.advanceTimersByTimeAsync(10);
    sicht("visible");
    await vi.advanceTimersByTimeAsync(1000);
    expect(ctx?.state).toBe("suspended");
  });

  it.each(["pagehide", "freeze"])("%s hält ihn auch ohne visibilitychange an", async (art) => {
    const { seite, fenster, ton } = await stelleBereit();
    const ctx = ton.tonErzeuger();
    (art === "freeze" ? seite : fenster).dispatchEvent(new Event(art));
    expect(ctx?.state).toBe("suspended");
  });

  it("ohne Musik des Abenteuers bleiben Ton- und Mediensitzung unberührt", async () => {
    const { ablauf, medien, sicht } = await stelleBereit();
    sicht("hidden");
    sicht("visible");
    expect(ablauf).toEqual([]);
    expect(medien.setActionHandler).not.toHaveBeenCalled();
  });
});
