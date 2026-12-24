// Schlafende Zielperson: Ein Dialog stellt die Uhr auf Nacht, und wer den Hauptquestschritt danach
// braucht, ist nachts zu Hause (Teil von pfeilziel.cjs, 24.12.2026).
//
// Warum: In Ghost Town endet die Erinnerung in der Nacht, und Ambrose schickt den Spieler in den
// Saloon. Seit der Nachtregel vom 23.12.2026 (regeln/nachtsheim.ts) stand {rivale} dort erst wieder
// um sieben, obwohl ihr Satz „Nicht mehr heute. Morgen, bei Licht.“ für diese Nacht geschrieben ist.
// Der Browserdurchgang fand einen leeren Saloon.
//
// Regel: Hat ein Dialog (`#uhr`) die Nacht gebracht, ist die Zielfigur des laufenden
// Hauptquestschritts wach. Abhilfe: `nachtszene` an der Figur (orte.json) oder ein Text, der den
// Morgen bringt. Nächte, in die der Spieler selbst hineinwartet, zählen nicht (st.uhrVon,
// gesamtsimulation-uhr.cjs): Dann sagt „Was jetzt?“, dass man warten kann (oberwelt/zielruhe.ts).
// Abhängigkeiten: gesamtsimulation-nacht.cjs (wie regeln/nachtsheim.ts), bedingung.cjs.
"use strict";
const { erfuellt } = require("./bedingung.cjs");
const { imBlock, nachtsHeim } = require("./gesamtsimulation-nacht.cjs");
const { uhrdaten } = require("./gesamtsimulation-uhr.cjs");

/** Nacht wie NACHT in regeln/nachtsheim.ts. */
const NACHT = { von: 21, bis: 7 };
/** Ab dieser Stunde sind auch die Erwachsenen zu Hause; `#uhr:nacht` läuft im Spiel dorthin weiter. */
const ALLE_ZU_HAUSE = 23;

/** Bewusst offene Stellen: „quest#schritt“ → Grund. */
const AUSNAHMEN = {};

/** Ort und Name einer Zielfigur aus dem Pfeilziel (`{figur}` oder `{karte, objekt}`), sonst null. */
function zielfigur(welt, z) {
  const kennung = z?.figur ?? (z?.karte && z.objekt ? `${z.karte.split(".")[0]}.${z.objekt}` : null);
  if (!kennung) return null;
  for (const ort of welt.orte) {
    const figur = ort.figuren.find((f) => f.kennung === kennung);
    if (figur) return { ort, figur, name: kennung.slice(kennung.indexOf(".") + 1) };
  }
  return null;
}

/**
 * Schläft die Zielfigur in einer Nacht, die ein Dialog gebracht hat? Eingaben: Welt, Stand mit Uhr,
 * Pfeilziel. Beispiel: Ghost Town, 22 Uhr nach der Erinnerung, Ziel {rivale} → true ohne `nachtszene`.
 * Sonderfall: ohne Uhr, am Tag oder nach „Warten“ immer false.
 */
function schlaeft(welt, st, z) {
  if (st.uhrVon !== "text" || !imBlock(NACHT, st.stunde ?? NACHT.bis)) return false;
  const ziel = zielfigur(welt, z);
  if (!ziel) return false;
  const u = uhrdaten(welt);
  const spaet = { ...st, stunde: imBlock({ von: ALLE_ZU_HAUSE, bis: NACHT.bis }, st.stunde) ? st.stunde : ALLE_ZU_HAUSE };
  const gilt = (s, wenn) => erfuellt(wenn, { ...s.vars, stunde: s.stunde });
  if (ziel.figur.wenn && !gilt(spaet, ziel.figur.wenn)) return false;
  const heim = nachtsHeim(u, spaet, ziel.ort, new Set([ziel.name]), gilt);
  return heim.fehlt.has(ziel.name) || heim.frei.has(u.person[ziel.figur.kennung]);
}

module.exports = { AUSNAHMEN, schlaeft };
