/** Tests zu ton/useAbenteuerton.ts, haltAbenteuertonWach: Tonsitzung und Rückkehr ins Spiel. */
import { afterEach, describe, expect, it, vi } from "vitest";

const resume = vi.fn(() => Promise.resolve());

/** Seite mit angehaltenem Tonerzeuger und Tonsitzung wie in Safari. */
function stelleSeiteBereit() {
  const seite = Object.assign(new EventTarget(), { visibilityState: "visible" });
  const sitzung = { type: "auto" };
  vi.stubGlobal("document", seite);
  vi.stubGlobal("navigator", { audioSession: sitzung });
  vi.stubGlobal("window", {
    addEventListener: () => undefined,
    AudioContext: class {
      state = "interrupted";
      resume = resume;
    },
  });
  return { seite, sitzung };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
  vi.restoreAllMocks();
  resume.mockClear();
});

describe("haltAbenteuertonWach", () => {
  it("weckt den Ton beim Zurückkommen, nicht beim Weggehen; nach dem Abmelden nichts mehr", async () => {
    const { seite, sitzung } = stelleSeiteBereit();
    const { tonregie } = await import("./tonregie");
    const nachgeladen = vi.spyOn(tonregie, "nachgeladen").mockImplementation(() => undefined);
    const { haltAbenteuertonWach } = await import("./useAbenteuerton");
    const ende = haltAbenteuertonWach();
    expect(sitzung.type).toBe("playback");
    seite.visibilityState = "hidden";
    seite.dispatchEvent(new Event("visibilitychange"));
    expect(resume).not.toHaveBeenCalled();
    seite.visibilityState = "visible";
    seite.dispatchEvent(new Event("visibilitychange"));
    expect(resume).toHaveBeenCalledTimes(1);
    expect(nachgeladen).toHaveBeenCalledTimes(1);
    ende();
    expect(sitzung.type).toBe("auto");
    seite.dispatchEvent(new Event("visibilitychange"));
    seite.dispatchEvent(new Event("click"));
    expect(resume).toHaveBeenCalledTimes(1);
  });
});
