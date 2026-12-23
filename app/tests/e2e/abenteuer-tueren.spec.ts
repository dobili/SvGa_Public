/**
 * Türen, die sich öffnen (Wunsch des Autors 13.12.2026, Foto 16): Die Glastür zwischen Halle und
 * Bahnsteig der Bergstation in Summit City gleitet auf, die Innentür im Gang der Bibliothek von
 * Cedar Creek schwingt auf, sobald der Held davorsteht, und beide schließen wieder, wenn er geht
 * (oberwelt/tuerschicht.ts, Katalogfelder tuer_bewegung, tuer_offen, tuer_zwischen).
 * Gelesen wird der gezeigte Rahmen über den Prüfhaken `__tueren`; gelaufen wird mit gehaltener
 * Taste wie ein Spieler. Mit QUER_FOTOS=ORDNER entstehen Fotos zu und offen (abenteuer-quer.ts).
 */
import { expect, test, type Page } from "@playwright/test";
import { EINLEITUNG_GESEHEN, GRUNDSTAND, starteMitStand } from "./abenteuer-affe";
import { foto } from "./abenteuer-quer";

interface Tuerstand {
  readonly name: string;
  readonly stufe: number;
  readonly rahmen: string;
}

/** So lange darf die Tür zum Öffnen oder Schließen brauchen (ms), samt Laufen. */
const FRIST_MS = 6000;

/** Stand der Tür `name` aus dem Prüfhaken, oder null. */
async function tuer(seite: Page, name: string): Promise<Tuerstand | null> {
  return seite.evaluate((n) => {
    const haken = (globalThis as { __tueren?: () => Tuerstand[] }).__tueren;
    return haken?.().find((t) => t.name === n) ?? null;
  }, name);
}

/**
 * Hält eine Taste, bis die Tür den erwarteten Rahmen zeigt; dann los. Gesehen wird in jedem Bild:
 * Mit wachsenden Pausen zwischen den Blicken lief der Held unter Last durch die Tür bis ans
 * Geländer, und sie war schon wieder zu (Lauf vom 23.12.2026).
 */
async function laufeBis(seite: Page, taste: string, name: string, rahmen: RegExp): Promise<void> {
  await seite.keyboard.down(taste);
  await seite.waitForFunction(
    ({ n, muster }) => {
      const haken = (globalThis as { __tueren?: () => Tuerstand[] }).__tueren;
      const stand = haken?.().find((t) => t.name === n);
      return stand !== undefined && new RegExp(muster).test(stand.rahmen);
    },
    { n: name, muster: rahmen.source },
    { polling: "raf", timeout: FRIST_MS },
  );
  await seite.keyboard.up(taste);
}

const FAELLE = [
  {
    name: "Glastür der Bergstation",
    tuer: "rv8GlastuerNord",
    offen: /^rv8GlastuerNordOffen$/,
    position: { karte: "summitCity.bergstation", x: 8, y: 13, richtung: "oben" },
    hin: "ArrowUp",
    weg: "ArrowDown",
    orte: ["mapleFalls", "cedarCreek", "summitCity"],
  },
  {
    name: "Innentür der Bibliothek",
    tuer: "mf12InnentuerHolzDurchgang",
    offen: /Offen$/,
    // Im kleinen Raum über dem Gang, zwei Felder rechts der Tür (unten steht ein Sessel im Weg,
    // darüber ein Tisch mit Globus); nach links bis vor die Tür und zurück.
    position: { karte: "cedarCreek.bibliothek", x: 22, y: 7, richtung: "links" },
    hin: "ArrowLeft",
    weg: "ArrowRight",
    orte: ["mapleFalls", "cedarCreek"],
  },
] as const;

for (const f of FAELLE) {
  test(`${f.name}: öffnet vor dem Helden und schließt wieder`, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Laufen mit gehaltener Taste nur in Chromium");
    test.slow();
    await starteMitStand(page, {
      ...GRUNDSTAND,
      handlung: { akt: 3, szene: "akt3.start", liga: null, durchlauf: 1 },
      position: f.position,
      besuchteOrte: f.orte,
      dialogvariablen: EINLEITUNG_GESEHEN,
    });
    await expect.poll(() => tuer(page, f.tuer), { timeout: FRIST_MS }).not.toBeNull();
    expect((await tuer(page, f.tuer))?.rahmen).toBe(f.tuer);
    await foto(page, `${f.tuer}-zu`, "hoch");
    await laufeBis(page, f.hin, f.tuer, f.offen);
    await foto(page, `${f.tuer}-offen`, "hoch");
    await laufeBis(page, f.weg, f.tuer, new RegExp(`^${f.tuer}$`));
    expect((await tuer(page, f.tuer))?.stufe).toBe(0);
  });
}
