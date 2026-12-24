/**
 * Krone und Weste des Helden im Lebendschach (oberwelt/lebendschachschicht.ts).
 * Warum: Mit einem Namen zählte das Bild als fremde Figur auf dem Feld des Helden (feldfrei.ts); nach
 * dem Neuladen wich er vor der eigenen Krone aus (24.12.2026). Nur mit Bildpaket zu sehen, deshalb hier.
 */
import { expect, it, vi } from "vitest";
import type { Auffuehrung } from "../regeln/lebendschach";
import { Lebendschachschicht } from "./lebendschachschicht";

vi.mock("phaser", () => ({ default: {} }));

/** Ein Sprite, das nur Name und Lage merkt; jeder andere Aufruf gibt es selbst zurück. */
function sprite() {
  const s: Record<string, unknown> = { name: "", x: 0, y: 0, depth: 0, originX: 0, originY: 0 };
  s.frame = { name: "0", height: 32 };
  s.texture = { has: () => true };
  s.setName = (n: string) => ((s.name = n), s);
  for (const f of ["Position", "Scale", "FlipX", "Frame", "Origin", "Depth", "Visible", "Alpha"])
    s[`set${f}`] = () => s;
  return s;
}

it("die Überlagerung des Helden trägt keinen Namen, sonst gilt sein Feld als besetzt", () => {
  const ueber = sprite();
  const szene = { add: { sprite: () => ueber }, events: { on: vi.fn() } };
  const schicht = new Lebendschachschicht(
    szene as never,
    {} as Auffuehrung,
    [],
    { w: [], b: [] },
    16,
  );
  schicht.ueberlagere(sprite() as never, "krone");
  expect(szene.events.on).toHaveBeenCalled();
  expect(ueber.name).toBe("");
});
