/**
 * Tests zu dialog/bildsprache.ts: Sprachfassung eines Bildes (`<name>.en.webp`) mit Rückfall auf
 * das Grundbild (Szenenbild sammlungWanderer, Wunsch des Autors 19.12.2026) und die Fassung für Held
 * oder Heldin (23.12.2026).
 */
import { describe, expect, it } from "vitest";
import { mitHeldenfassung } from "../../../skripte/grossbilder.mjs";
import { bildfassungen, ladeFassung, sprachfassung } from "./bildsprache";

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
    expect(await ladeFassung(GRUND, "en", null, laden)).toBe(`blob:${ENGLISCH}`);
  });

  it("fällt englisch auf das Grundbild zurück, wenn die Sprachfassung fehlt", async () => {
    const { laden } = lader([GRUND]);
    expect(await ladeFassung(GRUND, "en", null, laden)).toBe(`blob:${GRUND}`);
  });

  it("fragt deutsch nur das Grundbild", async () => {
    const { laden, gefragt } = lader([GRUND, ENGLISCH]);
    expect(await ladeFassung(GRUND, "de", null, laden)).toBe(`blob:${GRUND}`);
    expect(gefragt).toEqual([GRUND]);
  });

  it("gibt null, wenn beide fehlen", async () => {
    const { laden } = lader([]);
    expect(await ladeFassung(GRUND, "en", null, laden)).toBeNull();
  });
});

describe("Bilder mit der gewählten Figur", () => {
  const HELDIN = "bilder/sammlung-wanderer.heldin.webp";

  it("sucht das genaueste Bild zuerst", () => {
    expect(bildfassungen(GRUND, "en", "heldin-0")).toEqual([
      "bilder/sammlung-wanderer.heldin.en.webp",
      HELDIN,
      ENGLISCH,
      GRUND,
    ]);
    expect(bildfassungen(GRUND, "de", "held-0")).toEqual([
      "bilder/sammlung-wanderer.held.webp",
      GRUND,
    ]);
    expect(bildfassungen(GRUND, "de", null)).toEqual([GRUND]);
    expect(bildfassungen("bilder/brief.png", "en", "held-0")).toEqual(["bilder/brief.png"]);
  });

  it("zeigt der Heldin ihre Fassung, dem Helden das Grundbild, wenn seine fehlt", async () => {
    const { laden, gefragt } = lader([GRUND, HELDIN]);
    expect(await ladeFassung(GRUND, "de", "heldin-0", laden)).toBe(`blob:${HELDIN}`);
    expect(gefragt).toEqual([HELDIN]);
    expect(await ladeFassung(GRUND, "de", "held-0", laden)).toBe(`blob:${GRUND}`);
  });

  it("kennt beim Paketbau die Grundbilder mit beiden Fassungen", () => {
    const namen = ["bus.webp", "bus.held.webp", "bus.heldin.webp", "bus.en.webp", "see.webp"];
    expect(mitHeldenfassung("bus.webp", namen)).toBe(true);
    // Die englische Schrift gibt es hier nicht je Figur: Das Bild lädt weiter mit.
    expect(mitHeldenfassung("bus.en.webp", namen)).toBe(false);
    expect(mitHeldenfassung("bus.held.webp", namen)).toBe(false);
    expect(mitHeldenfassung("see.webp", namen)).toBe(false);
  });
});
