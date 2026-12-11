/**
 * Tests für reise.ts: Der Durchlauf reist mit der Monatskarte nur in besuchte Städte, nicht in die
 * aktuelle, nicht auf Wege und nicht bei kurzem Fußweg (Auftrag Spielende, 11.12.2026).
 */
import { describe, expect, it } from "vitest";
import { leererAbenteuerstand } from "../../src/abenteuer/regeln/spielstand";
import { REISE_AB_AUSGAENGEN, Reiseplan, reiseort } from "./reise";
import { ladeSpieldaten } from "./welt";

const daten = ladeSpieldaten();

function stand(karte: string, besucht: readonly string[]) {
  const s = leererAbenteuerstand(new Date(0), "Kim", null, false);
  return { ...s, position: { ...s.position, karte }, besuchteOrte: [...besucht] };
}

describe("reiseort", () => {
  const besucht = ["mapleFalls", "cedarCreek", "siliconBay", "wegMapleCedar"];
  it("Maple Falls nach Silicon Bay bei langem Fußweg: reisen", () => {
    const s = stand("mapleFalls.park", besucht);
    expect(reiseort(daten, s, "siliconBay.kellerclub", REISE_AB_AUSGAENGEN)).toBe("siliconBay");
    expect(reiseort(daten, s, "siliconBay.kellerclub", null)).toBe("siliconBay");
  });
  it("kurzer Fußweg, gleiche Stadt, Weg oder unbesucht: zu Fuß", () => {
    const s = stand("mapleFalls.park", besucht);
    expect(reiseort(daten, s, "cedarCreek.aussen", REISE_AB_AUSGAENGEN - 1)).toBeNull();
    expect(reiseort(daten, s, "mapleFalls.diner", 9)).toBeNull();
    expect(reiseort(daten, s, "wegMapleCedar.zedernpfad", 9)).toBeNull();
    expect(reiseort(daten, s, "riverton.aussen", 9)).toBeNull();
  });
});

describe("Reiseplan", () => {
  it("gibt die Städte im Abstand nacheinander, danach null", () => {
    let jetzt = 0;
    const plan = new Reiseplan(["portDelacroix", "summitCity"], 1000, () => jetzt);
    expect(plan.faellig()).toBe("portDelacroix");
    expect(plan.faellig()).toBeNull();
    jetzt = 1000;
    expect(plan.faellig()).toBe("summitCity");
    jetzt = 5000;
    expect(plan.faellig()).toBeNull();
  });
});
