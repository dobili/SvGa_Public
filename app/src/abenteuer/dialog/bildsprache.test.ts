/**
 * Tests zu dialog/bildsprache.ts: Sprachfassung eines Bildes (`<name>.en.webp`) mit Rückfall auf
 * das Grundbild (Szenenbild sammlungWanderer, Wunsch des Autors 19.12.2026).
 */
import { describe, expect, it } from "vitest";
import { ladeInSprache, sprachfassung } from "./bildsprache";

const GRUND = "bilder/sammlung-wanderer.webp";
const ENGLISCH = "bilder/sammlung-wanderer.en.webp";

/** Lader über eine feste Liste: Adresse „blob:<pfad>“ oder null; merkt die Anfragen. */
function lader(vorhanden: readonly string[]) {
  const gefragt: string[] = [];
  const laden = (pfad: string) => {
    gefragt.push(pfad);
    return Promise.resolve(vorhanden.includes(pfad) ? `blob:${pfad}` : null);
  };
  return { laden, gefragt };
}

describe("Bilder in der Sprache des Spiels", () => {
  it("bildet den Pfad der Sprachfassung, nicht für Deutsch", () => {
    expect(sprachfassung(GRUND, "en")).toBe(ENGLISCH);
    expect(sprachfassung(GRUND, "de")).toBeNull();
    expect(sprachfassung("bilder/brief.png", "en")).toBeNull();
  });

  it("nimmt englisch die Sprachfassung, wenn sie im Paket liegt", async () => {
    const { laden } = lader([GRUND, ENGLISCH]);
    expect(await ladeInSprache(GRUND, "en", laden)).toBe(`blob:${ENGLISCH}`);
  });

  it("fällt englisch auf das Grundbild zurück, wenn die Sprachfassung fehlt", async () => {
    const { laden } = lader([GRUND]);
    expect(await ladeInSprache(GRUND, "en", laden)).toBe(`blob:${GRUND}`);
  });

  it("fragt deutsch nur das Grundbild", async () => {
    const { laden, gefragt } = lader([GRUND, ENGLISCH]);
    expect(await ladeInSprache(GRUND, "de", laden)).toBe(`blob:${GRUND}`);
    expect(gefragt).toEqual([GRUND]);
  });

  it("gibt null, wenn beide fehlen", async () => {
    const { laden } = lader([]);
    expect(await ladeInSprache(GRUND, "en", laden)).toBeNull();
  });
});
