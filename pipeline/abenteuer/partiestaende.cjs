// Partiestände: ein Stand der Gesamtsimulation vor jedem Gespräch, das eine Partie beginnt, für den
// Partienlauf im Browser (app/tests/durchlauf/partienlauf.spec.ts).
//
// Warum (Auftrag vom 26.12.2026): Der Gesprächslauf tippt Gespräche durch, spielt aber keine Partie. Ob
// das Spiel nach Sieg, Niederlage, Remis und Aufgeben ins Gespräch zurückfindet, sah im Browser bisher
// nur der stundenlange Spieler-Durchlauf, und der gewinnt fast immer.
//
// Aufruf aus dem Hauptordner:
//   node pipeline/abenteuer/partiestaende.cjs --ziel ORDNER [--startwert 1] [--sekunden 600]
// Ausgabe: ORDNER/<begegnung>.json in der Form von aktstand.cjs beim ersten Mal, das die Simulation die
// Begegnung spielt, und ORDNER/liste.json: Begegnung, Knoten, Karte, besuchte Knoten, die gewählten
// Antworten bis zur Partie und ob eine Hauptquest auf sie wartet (`haupt`).
"use strict";
const fs = require("fs");
const path = require("path");
const { ladeWelt, neuerStand, zufall } = require("./gesamtsimulation-regeln.cjs");
const { PFLICHT_OHNE_QUESTNAMEN } = require("./gesamtsimulation-welt.cjs");
const { erkunde } = require("./gesamtsimulation.cjs");
const { standAlsText, wert } = require("./gespraechsstaende.cjs");

/** Partien, auf die eine Hauptquest wartet: ihre Partieschritte und PFLICHT_OHNE_QUESTNAMEN. */
function pflichtpartien(quests) {
  const schritte = quests.filter((q) => q.haupt).flatMap((q) => q.schritte);
  const partien = schritte.map((s) => s.ereignis).filter((e) => e?.art === "partie");
  return new Set([...PFLICHT_OHNE_QUESTNAMEN, ...partien.map((e) => e.begegnung)]);
}

/** Leser der Simulation: schreibt je Begegnung den Stand vor ihrem ersten Gespräch. */
function sammler(welt, st, ziel) {
  const pflicht = pflichtpartien(welt.quests);
  const liste = [];
  const gehabt = new Set();
  let laufend = null;
  return {
    liste,
    mitVorschau: true,
    beginn(knoten) {
      if (st.vorschau) return;
      laufend = { knoten, karte: st.karte, stand: standAlsText(st), antworten: [] };
    },
    zeile() {},
    waehle(texte) {
      const i = Math.floor(zufall(st) * texte.length);
      laufend.antworten.push(texte[i]);
      return i;
    },
    ende(_knoten, folgen) {
      const begegnung = folgen.partie;
      if (!begegnung || gehabt.has(begegnung) || !laufend) return;
      gehabt.add(begegnung);
      const { stand, ...rest } = laufend;
      fs.writeFileSync(path.join(ziel, `${begegnung}.json`), stand);
      const besucht = folgen.besucht ?? [];
      liste.push({ begegnung, ...rest, besucht, haupt: pflicht.has(begegnung) });
    },
  };
}

function hauptprogramm(argumente) {
  const ziel = wert(argumente, "--ziel", "");
  if (!ziel) {
    console.error("Aufruf: node pipeline/abenteuer/partiestaende.cjs --ziel ORDNER");
    process.exitCode = 1;
    return;
  }
  fs.mkdirSync(ziel, { recursive: true });
  const welt = ladeWelt();
  const st = neuerStand(Number(wert(argumente, "--startwert", "1")));
  st.leser = sammler(welt, st, ziel);
  const frist = Date.now() + Number(wert(argumente, "--sekunden", "600")) * 1000;
  erkunde(welt, st, frist);
  const { liste } = st.leser;
  fs.writeFileSync(path.join(ziel, "liste.json"), JSON.stringify(liste, null, 1));
  const haupt = liste.filter((e) => e.haupt).length;
  const fehlt = [...pflichtpartien(welt.quests)].filter((b) => !liste.some((e) => e.begegnung === b));
  console.log(`${liste.length} Partien, ${haupt} Pflichtpartien → ${ziel}`);
  if (fehlt.length > 0) console.log(`Pflichtpartien ohne Stand: ${fehlt.join(", ")}`);
}

if (require.main === module) hauptprogramm(process.argv.slice(2));
