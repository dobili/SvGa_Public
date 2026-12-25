/** Tests zu ton/tonuebergabe.ts: Tonsitzung, Rückkehr ins Spiel, Übergabe zwischen Ansichten. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const resume = vi.fn(() => Promise.resolve());

/** Seite mit angehaltenem Tonerzeuger und Tonsitzung wie in Safari; `gesetzt` merkt jeden Wechsel. */
function stelleSeiteBereit() {
  const seite = Object.assign(new EventTarget(), { visibilityState: "visible" });
  const gesetzt: string[] = [];
  const sitzung = {
    set type(art: string) {
      gesetzt.push(art);
    },
  };
  vi.stubGlobal("document", seite);
  vi.stubGlobal("navigator", { audioSession: sitzung });
  vi.stubGlobal("window", {
    addEventListener: () => undefined,
    localStorage: { getItem: () => null, setItem: () => undefined },
    AudioContext: class {
      state = "interrupted";
      currentTime = 0;
      resume = resume;
    },
  });
  return { seite, gesetzt };
}

/** Übergabe und Regie frisch geladen, die Regie nur als Mitschreiber. */
async function lade() {
  const { tonregie } = await import("./tonregie");
  const nachgeladen = vi.spyOn(tonregie, "nachgeladen").mockImplementation(() => undefined);
  const verlassen = vi.spyOn(tonregie, "verlassen").mockImplementation(() => undefined);
  vi.spyOn(tonregie, "uebergib").mockImplementation(() => undefined);
  const { merkeSichtbareAnsicht } = await import("../../app/sichtbareAnsicht");
  const zeige = (kennung: string) => merkeSichtbareAnsicht({ bildschirm: "zusatz", kennung });
  return { ...(await import("./tonuebergabe")), nachgeladen, verlassen, zeige };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.resetModules();
  vi.restoreAllMocks();
  resume.mockClear();
});

describe("haltTonWach", () => {
  it("weckt den Ton beim Zurückkommen, nicht beim Weggehen; schlafend nichts mehr", async () => {
    const { seite, gesetzt } = stelleSeiteBereit();
    const { haltTonWach, lassTonSchlafen, nachgeladen } = await lade();
    haltTonWach();
    expect(gesetzt).toEqual(["playback"]);
    seite.visibilityState = "hidden";
    seite.dispatchEvent(new Event("visibilitychange"));
    expect(resume).not.toHaveBeenCalled();
    seite.visibilityState = "visible";
    seite.dispatchEvent(new Event("visibilitychange"));
    expect(resume).toHaveBeenCalledTimes(1);
    expect(nachgeladen).toHaveBeenCalledTimes(1);
    // Im Hintergrund keine Musik für das iPhone, danach wieder (app/tonruhe.ts).
    expect(gesetzt).toEqual(["playback", "auto", "playback"]);
    lassTonSchlafen();
    expect(gesetzt).toEqual(["playback", "auto", "playback", "auto"]);
    seite.dispatchEvent(new Event("visibilitychange"));
    seite.dispatchEvent(new Event("click"));
    expect(resume).toHaveBeenCalledTimes(1);
  });
});

describe("Übergabe zwischen den Ansichten", () => {
  it("Karte → Partie: Ton und Tonsitzung bleiben, auch wenn die Partie erst lädt", async () => {
    const { gesetzt } = stelleSeiteBereit();
    const { uebernimmTon, haltTonWach, gibTonAb, tonLaeuft, verlassen, zeige } = await lade();
    uebernimmTon();
    haltTonWach();
    gibTonAb();
    zeige("abenteuer-partie");
    vi.advanceTimersByTime(3000);
    expect(tonLaeuft()).toBe(true);
    uebernimmTon();
    haltTonWach();
    vi.advanceTimersByTime(60_000);
    expect(verlassen).not.toHaveBeenCalled();
    expect(gesetzt).toEqual(["playback"]);
  });

  it("in die Lern-App: sofort aus, die Tonsitzung wieder frei", async () => {
    const { gesetzt } = stelleSeiteBereit();
    const { uebernimmTon, haltTonWach, gibTonAb, tonLaeuft, verlassen, zeige } = await lade();
    uebernimmTon();
    haltTonWach();
    gibTonAb();
    zeige("neuigkeiten");
    vi.advanceTimersByTime(1);
    expect(verlassen).toHaveBeenCalledTimes(1);
    expect(tonLaeuft()).toBe(false);
    expect(gesetzt).toEqual(["playback", "auto"]);
  });

  it("kommt die nächste Ansicht nie, endet der Ton nach der Frist", async () => {
    stelleSeiteBereit();
    const { uebernimmTon, gibTonAb, verlassen, zeige, UEBERGABEFRIST_MS } = await lade();
    uebernimmTon();
    gibTonAb();
    zeige("abenteuer");
    vi.advanceTimersByTime(UEBERGABEFRIST_MS - 1);
    expect(verlassen).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2);
    expect(verlassen).toHaveBeenCalledTimes(1);
  });
});
