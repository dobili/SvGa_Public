/**
 * Tests der Zoomsperre im Vollbild (Wunsch des Autors, 19.12.2026): Viewport, touch-action und
 * Safari-Gesten werden gesperrt und danach genau wiederhergestellt.
 */
import { describe, expect, it } from "vitest";
import { sperreZoom, type Zoomdokument } from "./ohneBrowserzoom";

const VIEWPORT = "width=device-width, initial-scale=1, viewport-fit=cover";

function nachbau() {
  const meta = { content: VIEWPORT };
  const wurzel = { style: { touchAction: "" } };
  const lauscher = new Map<string, EventListener>();
  const dokument = {
    querySelector: () => meta,
    documentElement: wurzel,
    addEventListener: (art: string, fn: EventListener) => lauscher.set(art, fn),
    removeEventListener: (art: string) => lauscher.delete(art),
  } as unknown as Zoomdokument;
  return { meta, wurzel, lauscher, dokument };
}

describe("sperreZoom", () => {
  it("sperrt Viewport-Zoom, Doppeltipp und Safari-Gesten", () => {
    const { meta, wurzel, lauscher, dokument } = nachbau();
    sperreZoom(dokument);
    expect(meta.content).toBe(`${VIEWPORT}, maximum-scale=1, user-scalable=no`);
    expect(wurzel.style.touchAction).toBe("manipulation");
    expect([...lauscher.keys()]).toEqual(["gesturestart", "gesturechange"]);
    let abgebrochen = false;
    lauscher.get("gesturestart")?.({
      preventDefault: () => (abgebrochen = true),
    } as unknown as Event);
    expect(abgebrochen).toBe(true);
  });

  it("gibt danach alles frei, wie es vorher war", () => {
    const { meta, wurzel, lauscher, dokument } = nachbau();
    sperreZoom(dokument)();
    expect(meta.content).toBe(VIEWPORT);
    expect(wurzel.style.touchAction).toBe("");
    expect(lauscher.size).toBe(0);
  });
});
