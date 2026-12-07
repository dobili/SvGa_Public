/**
 * Oberflächenprüfung je Fenster (Spieltest P4, Regel: MENSCHLICHES_AUGE B15, B16, P5, P8, P9):
 * Spielmenü, Tagebuch, Monatskarte, Reisebrett und Ladeliste werden hoch (390 × 844) und quer
 * (844 × 390), auf Deutsch und Englisch geöffnet und gemessen (abenteuer-oberflaeche.ts):
 * Überlauf, überlappende oder verdeckte Knöpfe, Tippflächen, Platzhalter, axe.
 *
 * Warum: Ein Mensch sähe abgeschnittene Texte und zu kleine Knöpfe sofort; der Lauf sah sie nur
 * an einzelnen Fenstern. Die Befunde stehen in buch/arbeit/spieltest/p4/ (lokal). Der Test
 * schlägt fehl, wenn die Zahl der harten Befunde (ohne Hinweise) über der Obergrenze OBERGRENZE
 * liegt; die Grenze darf nur sinken. Ausnahmen mit Grund stehen in GEPRUEFT.
 * Abhängigkeiten: abenteuer-oberflaeche.ts, abenteuer-affe.ts, hilfen.ts.
 */
import { expect, test } from "@playwright/test";
import { GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { schreibeBefunde } from "./abenteuer-oberflaeche";
import { messeAlleFenster, stelleAufEnglisch } from "./abenteuer-oberflaeche-fenster";

// Läuft nur in Chromium (CDP, Firefox über eigenen Start); WebKit liefert für die Messung keinen Mehrwert.
test.beforeEach(({ browserName }) => {
  test.skip(browserName !== "chromium", "Oberflächenmessung nur in Chromium");
});

/** Formate: Name und Fenstergröße in CSS-Pixeln. */
const FORMATE = [
  { name: "hoch", groesse: { width: 390, height: 844 } },
  { name: "quer", groesse: { width: 844, height: 390 } },
] as const;
const SPRACHEN = ["de", "en"] as const;

/** Befundarten, die den Test brechen (Hinweise zählen nicht). */
const HART = new Set([
  "ausserhalb",
  "textabschnitt",
  "ueberlappung",
  "verdeckt",
  "klein",
  "platzhalter",
  "axe",
]);

/**
 * Obergrenze der harten Befunde je Lauf; wird nach dem ersten Bericht gesetzt und darf nur sinken.
 * Stand 7.12.2026: 6 (Einstellungszeilen im Spielmenü nur 23 px hoch). Ziel: 0.
 */
const OBERGRENZE = Number(process.env.P4_OBERGRENZE ?? "6");

/** Befunde, die geprüft und in Ordnung sind: „fenster|art|stelle“ → Grund. */
const GEPRUEFT: Readonly<Record<string, string>> = {
  "welt|ueberlappung|button.abenteuer-joystick-marke / button.abenteuer-joystick-marke":
    "Die vier Marken des Joysticks (hoch, runter, links, rechts) liegen absichtlich übereinander; sie sind nur Beschriftung für Vorleser, getippt wird die Fläche.",
  "menue|ueberlappung|button.abenteuer-joystick-marke / button.abenteuer-joystick-marke":
    "wie in der Welt: die vier Marken liegen absichtlich übereinander",
};

for (const format of FORMATE) {
  for (const sprache of SPRACHEN) {
    test(`Fenster ${format.name} ${sprache}: Überlauf, Tippflächen, Platzhalter, axe`, async ({
      page,
    }) => {
      test.slow();
      await page.setViewportSize(format.groesse);
      await starteMitStand(page, GRUNDSTAND);
      if (sprache === "en") await stelleAufEnglisch(page);
      const alle = await messeAlleFenster(page);
      schreibeBefunde(`fenster-${format.name}-${sprache}`, alle);
      const hart = alle.filter(
        (b) => HART.has(b.art) && !GEPRUEFT[`${b.fenster}|${b.art}|${b.stelle}`],
      );
      expect(hart.length, JSON.stringify(hart.slice(0, 12), null, 1)).toBeLessThanOrEqual(
        OBERGRENZE,
      );
    });
  }
}
