/**
 * Tests der Touren weiterer Zusatzbildschirme: Die Kennungen stimmen mit den Bildschirmen überein.
 */
import { describe, expect, it } from "vitest";
import { ANSICHT_DRUCK } from "../druck/druckwahl";
import { BOTALBUM } from "../ui/komponenten/botalbum/botalbum";
import { ANSICHT_KAPITELTEST } from "../ui/komponenten/kapiteltest/kapiteltestansicht";
import { ANSICHT_STECKBRIEF } from "../ui/bildschirme/Steckbriefe";
import { tourFuerAnsicht } from "./touren";

describe("Touren der Zusatzbildschirme", () => {
  it("gehören zu den Bildschirmen Drucken, Steckbrief, Kapiteltest und Bot-Album", () => {
    for (const kennung of [ANSICHT_DRUCK, ANSICHT_STECKBRIEF, ANSICHT_KAPITELTEST, BOTALBUM]) {
      expect(tourFuerAnsicht({ bildschirm: "zusatz", kennung })).toBe(kennung);
    }
  });

  it("lassen das Fundstückalbum bewusst ohne Tour", () => {
    expect(tourFuerAnsicht({ bildschirm: "zusatz", kennung: "fundstuecke" })).toBeNull();
  });
});
