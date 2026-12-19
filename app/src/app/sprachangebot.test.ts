/**
 * Tests des Sprachangebots (app/sprachangebot.ts): Es erscheint auf einem nicht deutschen Gerät
 * nur, solange die App Deutsch zeigt. Auf chess-from-the-ground-up.com startet sie schon auf
 * Englisch; dort fragte sie nach 0.4.0 trotzdem „Keep German“ (Prüfung 19.12.2026).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ladeSprache, setzeSprache } from "../i18n/sprache";
import { sprachangebotFaellig } from "./sprachangebot";

/** Gerätespeicher ohne Einträge (kein Merker gesetzt). */
const leererSpeicher = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

describe("Sprachangebot", () => {
  beforeEach(() => {
    vi.stubGlobal("window", { localStorage: leererSpeicher });
    vi.stubGlobal("navigator", { languages: ["en-US"], language: "en-US" });
  });
  afterEach(() => {
    setzeSprache("de");
    vi.unstubAllGlobals();
  });

  it("englisches Gerät, App auf Deutsch: Angebot erscheint", () => {
    setzeSprache("de");
    expect(sprachangebotFaellig()).toBe(true);
  });

  it("englisches Gerät, App schon auf Englisch (englische Domain): kein Angebot", async () => {
    await ladeSprache("en");
    expect(setzeSprache("en")).toBe(true);
    expect(sprachangebotFaellig()).toBe(false);
  });

  it("deutsches Gerät: kein Angebot", () => {
    vi.stubGlobal("navigator", { languages: ["de-AT"], language: "de-AT" });
    expect(sprachangebotFaellig()).toBe(false);
  });
});
