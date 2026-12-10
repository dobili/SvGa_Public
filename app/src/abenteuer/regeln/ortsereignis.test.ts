/** Tests zu ortsereignis.ts: Ort-Ereignis beim Berühren nur ohne Dialog (Lockport, 9.12.2026). */
import { describe, expect, it } from "vitest";
import { meldetBeimBeruehren } from "./ortsereignis";

describe("meldetBeimBeruehren", () => {
  it("Auslöser mit Dialog meldet erst beim Öffnen des Dialogs", () => {
    expect(meldetBeimBeruehren({ dialog: "lockport-aussen.tafel_schleuse" })).toBe(false);
  });
  it("Auslöser ohne Dialog meldet beim Berühren", () => {
    expect(meldetBeimBeruehren({})).toBe(true);
    expect(meldetBeimBeruehren(undefined)).toBe(true);
  });
});
