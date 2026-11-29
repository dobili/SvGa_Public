/*
 * Teile des Oberflächentests (editor.test.cjs) für Editor 2.0: Heldenprobe und Zeichentiefe
 * (js/heldprobe.js, tiefe.js, tiefenfeld.js, tiefenmalen.js; Wunsch des Autors, 29.11.2026).
 * Im Diner: J stellt den Helden auf, Ziehen setzt ihn pixelgenau, das Bedienfeld nennt seine Tiefe.
 * Ein Bild bekommt „nur hier“ eine Sortierlinie (Strg+Z nimmt sie zurück) und einen aufgezogenen
 * Teilbereich, im Katalog eine andere Linie. Der Rücklauf schreibt die Stelle in die Szene und die
 * Katalogtiefe in eine Kopie des Katalogs (--moebel).
 * Dass der Editor dieselbe Tiefe wie das Spiel rechnet, prüfen die App-Tests
 * editortiefe.test.ts und editortiefe.karten.test.ts.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const h = require("./hilfen.cjs");

/** Bildschirmpunkt zu einem Kartenpunkt. */
const schirm = (seite, x, y) =>
  seite.evaluate(
    ([x, y]) => {
      const r = document.getElementById("leinwand").getBoundingClientRect();
      const a = KE.zustand.ansicht;
      return { x: r.left + (x - a.x) * a.zoom, y: r.top + (y - a.y) * a.zoom };
    },
    [x, y],
  );

async function heldprobe(seite, pruefe) {
  await seite.click(`.kartenknopf[data-datei="${h.KARTE}"]`);
  await seite.waitForTimeout(200);
  await seite.keyboard.press("j");
  const probe = await seite.evaluate(() => KE.zustand.heldprobe);
  pruefe(!!probe && (await seite.isVisible("#eigenschaften .heldfeld")), "J stellt den Helden auf");
  const start = await schirm(seite, probe.x, probe.y);
  const zoom = await seite.evaluate(() => KE.zustand.ansicht.zoom);
  await h.ziehe(seite, start, 7 * zoom, 3 * zoom);
  const neu = await seite.evaluate(() => KE.zustand.heldprobe);
  pruefe(neu.x === probe.x + 7 && neu.y === probe.y + 3, "Held zieht pixelgenau (7, 3)");
  const tiefe = await seite.evaluate(() => KE.heldAuswertung(KE.szene(), KE.platziere(KE.szene())));
  pruefe(
    typeof tiefe.tiefe === "number" &&
      /Tiefe des Helden/.test(await seite.textContent(".heldfeld")),
    "Tiefe im Bedienfeld",
  );
  await h.foto(seite, "40-heldprobe");
  await seite.keyboard.press("j");
  pruefe((await seite.evaluate(() => KE.zustand.heldprobe)) === null, "J nimmt den Helden weg");
}

async function tiefe(seite, pruefe) {
  const { uid } = await h.freiesObjekt(seite);
  await seite.evaluate((u) => {
    KE.zustand.auswahl = new Set([u]);
    KE.meldeAenderung();
  }, uid);
  await seite.keyboard.press("t");
  pruefe(await seite.isVisible("#eigenschaften .tiefenfeld"), "Bedienfeld Zeichentiefe");
  await seite.fill("#eigenschaften .tiefenfeld input.sortierlinie", "5");
  await seite.press("#eigenschaften .tiefenfeld input.sortierlinie", "Enter");
  pruefe((await h.eintrag(seite, uid)).sortierlinie === 5, "Linie nur hier: Feld am Objekt");
  await seite.evaluate(() => document.activeElement.blur());
  await seite.keyboard.press("Control+z");
  pruefe((await h.eintrag(seite, uid)).sortierlinie === undefined, "Strg+Z nimmt die Linie zurück");
  await seite.click("#eigenschaften .tiefenfeld button.teilneu");
  const s = await seite.evaluate((u) => KE.platziere(KE.szene()).find((x) => x.uid === u), uid);
  const von = await schirm(seite, s.x + 1, s.y + 1);
  const zoom = await seite.evaluate(() => KE.zustand.ansicht.zoom);
  await h.ziehe(seite, von, 8 * zoom, 6 * zoom);
  const bereiche = (await h.eintrag(seite, uid)).teilbereiche || [];
  pruefe(
    bereiche.length === 1 && bereiche[0].rechteck[2] - bereiche[0].rechteck[0] >= 6,
    "Teilbereich aufgezogen",
  );
  await h.foto(seite, "41-tiefe");
  await seite.click("#eigenschaften .geltung-katalog");
  await seite.fill("#eigenschaften .tiefenfeld input.sortierlinie", "7");
  await seite.press("#eigenschaften .tiefenfeld input.sortierlinie", "Enter");
  const kennung = s.kennung;
  const katalog = await seite.evaluate(() => KE.katalogaenderungen());
  pruefe(katalog[kennung]?.nachher.sortierlinie === 7, "Linie im Katalog: Katalogänderung");
  await seite.click("#eigenschaften .geltung-stelle");
  await seite.evaluate(() => document.activeElement.blur());
  await seite.keyboard.press("t");
  await seite.keyboard.press("Escape");
  return kennung;
}

/** Rücklauf: Stelle im Bericht und in der Szene, Katalog in der Kopie mit tiefe_von_hand. */
function ruecklauf(ausgabe, moebelordner, kennung, pruefe) {
  pruefe(/Tiefe hier: .*teilbereiche/.test(ausgabe), "Bericht nennt die Tiefe der Stelle");
  pruefe(
    new RegExp(`Katalog ${kennung} .*sortierlinie .* → 7`).test(ausgabe),
    "Bericht nennt die Katalogtiefe",
  );
  const eintrag = fs
    .readdirSync(moebelordner)
    .filter((d) => d.endsWith(".json"))
    .map((d) => JSON.parse(fs.readFileSync(path.join(moebelordner, d), "utf8")).moebel[kennung])
    .find(Boolean);
  pruefe(
    eintrag?.sortierlinie === 7 && !!eintrag.tiefe_von_hand,
    "Katalogkopie trägt Linie und Hand",
  );
}

/** Kopie des Katalogs im Testordner (der Rücklauf schreibt die Tiefe nur dorthin). */
function katalogkopie(arbeit) {
  const ziel = path.join(arbeit, "moebel");
  fs.cpSync(path.join(h.HAUPT, "inhalte/abenteuer/moebel"), ziel, { recursive: true });
  return ziel;
}

module.exports = { heldprobe, tiefe, ruecklauf, katalogkopie };
