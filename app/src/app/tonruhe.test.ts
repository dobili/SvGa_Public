/**
 * Tests: Im Hintergrund schweigt der Ton (Befund des Autors, 25.12.2026: Musik lief bei gesperrtem
 * iPhone und nach dem Wechsel in eine andere App weiter); beim Zurückkommen läuft er weiter.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

/** Seite, Tonerzeuger, Ton- und Mediensitzung wie in Safari; `ablauf` merkt sich die Reihenfolge. */
async function stelleBereit() {
  const ablauf: string[] = [];
  const seite = Object.assign(new EventTarget(), { visibilityState: "visible" });
  const fenster = new EventTarget();
  class Erzeuger extends EventTarget {
    state = "running";
    currentTime = 0;
    suspend = () => this.wechsle("suspended");
    resume = () => this.wechsle("running");
    private wechsle(neu: string): Promise<void> {
      ablauf.push(neu);
      this.state = neu;
      return Promise.resolve();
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
