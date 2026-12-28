/**
 * Lebendschach auf der Lichtung (Befund 14 des Autors, 14.12.2026): Auf dem Rasenbrett der Karte
 * weg-crossroads-pinewood-riesenbaeume wird eine feste Partie nachgespielt (lebendschach.json).
 * Der Held ist eine Figur und geht nach Ansage auf sein Zielfeld; die anderen ziehen von selbst.
 *
 * Geprüft wird wie ein Spieler mit gehaltenen Tasten: Ansage mit Namen des Feldherrn, falsches Feld
 * → freundliche Korrektur, Held wieder auf seinem Feld, dann das richtige Feld → der Gegner zieht,
 * und nach dem Neuladen geht es am selben Zug weiter. Stand wie nach `beginneLebendschach`.
 * Mit QUER_FOTOS=ORDNER entstehen Fotos (Beginn, Korrektur, dritter Zug; abenteuer-quer.ts).
 * Partie von S2: Lasker gegen Thomas, London 1912 (Königsjagd), der Held ist der schwarze König.
 * Dialoge zwischen den Zügen (oder die Meldung, dass ein Knoten noch fehlt) klickt der Test weiter.
 */
import { expect, test } from "@playwright/test";
import { starteMitStand } from "./abenteuer-affe";
import {
  FRIST_MS,
  G7,
  G8,
  geheBis,
  H7,
  probe,
  schliesseDialog,
  STAND,
  weiterBis,
} from "./abenteuer-lebendbrett";
import { foto } from "./abenteuer-quer";

test("Lebendschach: Ansage, Korrektur auf falschem Feld, Zug, Neuladen", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Laufen mit gehaltener Taste nur in Chromium");
  test.slow();
  await starteMitStand(page, STAND);
  const ansage = page.getByTestId("abenteuer-lebendschach");
  // Erst zieht Weiß von selbst, dann ist der Held dran.
  await weiterBis(page, "Ezra: „König schlägt h7“");
  await expect(ansage).toContainText("Das bist du");
  expect((await probe(page))?.held).toEqual(G8);
  await foto(page, "lebendschach-beginn", "hoch");

  // Falsches Feld g7: stehen bleiben → Korrektur, zurück auf g8.
  await geheBis(page, "ArrowDown", G7);
  await weiterBis(page, "Du stehst auf g7");
  await schliesseDialog(page);
  await expect.poll(async () => (await probe(page))?.held, { timeout: FRIST_MS }).toEqual(G8);
  await foto(page, "lebendschach-falsch", "hoch");

  // Richtig: h7 (über h8). Danach zieht Weiß „Sxf6+“, dann wieder der Held.
  await geheBis(page, "ArrowRight", { x: H7.x });
  await geheBis(page, "ArrowDown", { y: H7.y });
  await weiterBis(page, "Ezra: „König h6“");
  expect((await probe(page))?.halbzug).toBe(3);
  await foto(page, "lebendschach-zug4", "hoch");

  // Neuladen: Es geht am selben Zug weiter.
  await page.reload();
  await weiterBis(page, "König h6");
  expect(await probe(page)).toMatchObject({ halbzug: 3, held: H7 });
});
