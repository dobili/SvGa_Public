// Alte Spielstände weiterspielen: lädt einen Stand der Gesamtsimulation aus einer früheren Fassung
// (aktstand.cjs) und spielt ihn mit den heutigen Daten weiter, bis eine Dialogvariable steht.
//
// Zweck: Seit das Buch erschienen ist, bleiben Spielstände bei jeder Version erhalten (CLAUDE.md,
// Regel 9, 22.12.2026). Nach dem Ende von Akt 1 begleitet Juno {held} bis Riverton; in Ständen bis
// 0.4.16 ist `begleiter` dort schon leer. Der Lauf prüft nach jedem Schritt, dass sie mitgeht.
// Aufruf aus dem Hauptordner:
//   node pipeline/abenteuer/altstand-lauf.cjs STAND.json --bis ankunftRivertonGesehen [--sekunden 300]
// Ausgabe: erreichte Karte und die Karten, auf denen Juno nach Akt 1 fehlte; Rückgabewert 1, wenn der
// Lauf das Ziel nicht erreicht oder Juno fehlt. Dauertest: pipeline/tests/test_abenteuer_altstand.py.
// Abhängigkeiten: gesamtsimulation.cjs, gesamtsimulation-regeln.cjs, anwesenheit-lauf.cjs (begleiter).
"use strict";
const fs = require("fs");
const { ladeWelt, neuerStand } = require("./gesamtsimulation-regeln.cjs");
const { erkunde } = require("./gesamtsimulation.cjs");
const { begleiter } = require("./anwesenheit-lauf.cjs");

const MILLISEKUNDEN = 1000;

/** Der Stand aus der Datei, auf einen frischen Stand der Simulation gelegt. */
function ladeStand(datei) {
  const alt = JSON.parse(fs.readFileSync(datei, "utf8"));
  return Object.assign(neuerStand(1), {
    vars: { ...neuerStand(1).vars, ...alt.vars },
    besitz: new Set(alt.besitz),
    karten: alt.karten,
    muenzen: alt.muenzen,
    staende: alt.staende,
    karte: alt.karte,
    besucht: new Set(alt.besucht),
    runden: alt.runden,
    partien: alt.partien,
  });
}

/** Begleitet Juno gerade nicht, obwohl die Geschichte sie zwischen Akt 1 und Riverton mitnimmt? */
function junoFehlt(welt, st) {
  const unterwegs = st.vars.endeAkt1Gesehen === true && st.vars.ankunftRivertonGesehen !== true;
  return unterwegs && !begleiter(welt, st, st.karte).has("juno");
}

function hauptprogramm([datei, ...liste]) {
  const wert = (name, vorgabe) => {
    const i = liste.indexOf(name);
    return i >= 0 && liste[i + 1] !== undefined ? liste[i + 1] : vorgabe;
  };
  const ziel = wert("--bis", "ankunftRivertonGesehen");
  const welt = ladeWelt();
  const st = ladeStand(datei);
  const ohneJuno = new Set();
  const pruefe = () => {
    if (junoFehlt(welt, st)) ohneJuno.add(st.karte);
    return st.vars[ziel] === true;
  };
  pruefe();
  const frist = Date.now() + Number(wert("--sekunden", "300")) * MILLISEKUNDEN;
  const erreicht = erkunde(welt, st, frist, 0, pruefe);
  console.log(`${ziel} ${erreicht ? "erreicht" : "NICHT erreicht"} auf ${st.karte}`);
  console.log(`Juno fehlt auf: ${[...ohneJuno].sort().join(", ") || "keiner Karte"}`);
  return erreicht && ohneJuno.size === 0 ? 0 : 1;
}

if (require.main === module) process.exitCode = hauptprogramm(process.argv.slice(2));

module.exports = { ladeStand, junoFehlt };
