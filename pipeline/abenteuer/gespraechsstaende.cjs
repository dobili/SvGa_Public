// Gesprächsstände: ein Stand der Gesamtsimulation vor jedem Gespräch, für den Gesprächslauf im
// Browser (app/tests/durchlauf/gespraechslauf.spec.ts).
//
// Warum (Fund N78, 25.12.2026): Vor dem Halbfinale in der Capital Arena kam „Weiter“ nicht mehr, weil
// ein Weg im Gespräch nie endete. Die Simulation liest nur die Dialoge, sie führt keine Wege aus; im
// Browser hatte seit der letzten Änderung niemand die Szene gespielt. Der Gesprächslauf spielt jedes
// Gespräch mit dem Stand, den die Simulation davor hatte; kein Wert wird von Hand gesetzt.
//
// Aufruf aus dem Hauptordner:
//   node pipeline/abenteuer/gespraechsstaende.cjs --ziel ORDNER [--startwert 1] [--sekunden 600]
// Ausgabe: ORDNER/<nr>.json in der Form von aktstand.cjs je Gespräch,
// das etwas Neues erzählt, und ORDNER/liste.json in der Reihenfolge des Spiels: Nummer, Knoten,
// Karte, die besuchten Knoten und ob die Hauptquest danach weiter ist (`haupt`).
"use strict";
const fs = require("fs");
const path = require("path");
const { ladeWelt, neuerStand } = require("./gesamtsimulation-regeln.cjs");
const { erkunde } = require("./gesamtsimulation.cjs");
const { mitEinfuehrung } = require("./aktstand.cjs");

/** Liest --name wert aus der Befehlszeile. */
function wert(liste, name, vorgabe) {
  const i = liste.indexOf(name);
  return i >= 0 && liste[i + 1] !== undefined ? liste[i + 1] : vorgabe;
}

/** Der Stand in der Form von aktstand.cjs, als Text (die Simulation ändert ihn danach weiter). */
function standAlsText(st) {
  return JSON.stringify({
    akt: Number(st.vars.akt ?? 4) || 4,
    vars: mitEinfuehrung(st.vars),
    besitz: [...st.besitz],
    karten: st.karten,
    muenzen: st.muenzen,
    staende: st.staende,
    karte: st.karte,
    besucht: [...st.besucht],
    runden: st.runden,
    partien: st.partien,
  });
}

/**
 * Sammelt die Stände; Ausgabe: der Mitleser für `st.vorDialog` und die Liste. Ein Gespräch zählt, wenn
 * es einen Knoten besucht, den noch keines davor besucht hat: Der Pressetisch der Arena sagt vor der
 * Vorrunde einen Satz, danach beginnt dort Novas Aussage; nur das zweite Mal ist die Szene.
 */
function sammler(welt, ziel) {
  const haupt = new Set(
    welt.quests.filter((q) => q.haupt).map((q) => q.kennung),
  );
  const lage = (st) => JSON.stringify(st.staende.filter((s) => haupt.has(s.k)));
  const liste = [];
  const gesehen = new Set();
  let laufend = null;
  const schliesse = (st) => {
    if (!laufend) return;
    const { knoten, karte, stand, vorher } = laufend;
    laufend = null;
    const besucht = st.folgen?.besucht ?? [];
    const neu = besucht.filter((k) => !gesehen.has(k));
    if (neu.length === 0) return;
    for (const k of neu) gesehen.add(k);
    const nr = String(liste.length + 1).padStart(4, "0");
    fs.writeFileSync(path.join(ziel, `${nr}.json`), stand);
    liste.push({ nr, knoten, karte, haupt: lage(st) !== vorher, besucht });
  };
  const vorDialog = (st, knoten) => {
    schliesse(st);
    laufend = {
      knoten,
      karte: st.karte,
      stand: standAlsText(st),
      vorher: lage(st),
    };
  };
  return { vorDialog, schliesse, liste };
}

function hauptprogramm(argumente) {
  const ziel = wert(argumente, "--ziel", "");
  if (!ziel) {
    console.error(
      "Aufruf: node pipeline/abenteuer/gespraechsstaende.cjs --ziel ORDNER",
    );
    process.exitCode = 1;
    return;
  }
  fs.mkdirSync(ziel, { recursive: true });
  const welt = ladeWelt();
  const st = neuerStand(Number(wert(argumente, "--startwert", "1")));
  const s = sammler(welt, ziel);
  st.vorDialog = s.vorDialog;
  const frist =
    Date.now() + Number(wert(argumente, "--sekunden", "600")) * 1000;
  erkunde(welt, st, frist);
  s.schliesse(st);
  fs.writeFileSync(
    path.join(ziel, "liste.json"),
    JSON.stringify(s.liste, null, 1),
  );
  const haupt = s.liste.filter((e) => e.haupt).length;
  console.log(
    `${s.liste.length} Gespräche, ${haupt} bringen die Hauptquest weiter → ${ziel}`,
  );
}

module.exports = { standAlsText, wert };

if (require.main === module) hauptprogramm(process.argv.slice(2));
