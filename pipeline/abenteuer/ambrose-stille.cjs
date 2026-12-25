// Ambrose schweigt zwischen Tiefpunkt und Versöhnung: spielt in Ständen direkt nach dem Vorwurf in
// Port Delacroix alle Gespräche der schon besuchten Orte und meldet jede Zeile, die er dort spricht.
//
// Zweck: Durchsicht vom 22.12.2026, Entscheidung des Hauptchats am selben Tag: Wer mit der
// Monatskarte in dieser Zeit in alte Orte zurückkehrt, hörte Ambrose dort weiter plaudern (elf
// Stellen, etwa Mr. Kettering, Carla, das Plakat in Cedar Creek), obwohl er schweigt. Die Dialoge
// fragen seither `ambroseDa()` (wie ambroseSprichtJetzt in app/src/abenteuer/regeln/abwesenheit.ts).
// Verfahren: je Stand (pipeline/tests/altstaende/tiefpunkt-*.json, erspielt von der Gesamtsimulation:
// ein gründlicher und ein eiliger Spieler) auf jeder Karte der besuchten Orte RUNDEN-mal jede Figur
// und jeden Auslöser, mit Partien, Nachgesprächen und Partiemomenten wie nach dem Abschied
// (ambrose-danach-beobachter.cjs). Das Schweigen hält an: Vor jedem Gespräch gelten seine Merker neu.
// Nicht gemeldet wird ERLAUBT: wo er in der Geschichte zum ersten Mal wieder spricht.
//
// Aufruf aus dem Hauptordner: node pipeline/abenteuer/ambrose-stille.cjs [--hinweise] [STAND.json …]
// --hinweise: dazu Zeilen anderer Sprecher, die Ambrose nennen (zum Nachlesen).
// Ausgabe: je Fund Knoten und Text, zuletzt „N Funde“; Rückgabewert 1 bei Funden.
// Dauertest: pipeline/tests/test_abenteuer_ambrose_stille.py. Grenze: Reisen werden nicht angetreten,
// Statisten, Karten und Rätsel der Hülle prüft abwesenheit.test.ts.
// Abhängigkeiten: gesamtsimulation-*.cjs, altstand-lauf.cjs, ambrose-danach-beobachter.cjs.
"use strict";
const fs = require("fs");
const path = require("path");
const { ladeWelt, objekteJetzt, gilt } = require("./gesamtsimulation-regeln.cjs");
const { dialog, wendeFolgenAn } = require("./gesamtsimulation-dialoge.cjs");
const { ladeStand } = require("./altstand-lauf.cjs");
const { neuerBeobachter } = require("./ambrose-danach-beobachter.cjs");

const STAENDE = path.resolve(__dirname, "..", "tests", "altstaende");
/** So oft wird jede Figur und jedes Ding angesprochen: erstes Treffen, Partie, Nachgespräch, Alltag. */
const RUNDEN = 6;
/** Die Zeit zwischen Tiefpunkt und seinem ersten Wort danach. */
const STILLE = {
  tiefpunktGesehen: true,
  ambroseSprichtWieder: false,
  versoehnungGesehen: false,
  abschiedGesehen: false,
};
/** Knoten, in denen er sprechen darf, mit Grund. */
const ERLAUBT = {
  "port-delacroix-turnhalle.odile_clubkampf":
    "„Spiel deine Partie.“ vor dem Clubkampf: sein einziger Satz in diesen Tagen (Lektorat 20.11.2026).",
  "port-delacroix-werkstatt.henri_foto":
    "Henris Foto in der Werkstatt: Hier bricht er sein Schweigen („das erste Mal seit der Turnhalle“).",
  "port-delacroix-werkstatt.werkbank_flashback": "Die Werkbank, gleiche Szene in der Werkstatt.",
  "port-delacroix-werkstatt.werkbank_nach_flashback": "Nach der Erinnerung an der Werkbank.",
  "port-delacroix-werkstatt.celeste_nach_partie":
    "Nach der Partie mit Céleste; der Knoten setzt ambroseSprichtWieder.",
};

/** Alles Ansprechbare einer Karte: [Objekt, Dialogknoten]; Ambroses eigene Figur blendet die App aus. */
function gespraeche(welt, st, ort, karte) {
  return objekteJetzt(welt, st, karte).flatMap((o) => {
    if (o.name === "ambrose") return [];
    const figur = ort.figuren.find((f) => f.kennung === `${ort.kennung}.${o.name}`);
    const ding = (ort.ausloeser || []).find(
      (a) => a.name === o.name && (!a.karte || a.karte === karte),
    );
    const x = figur || ding;
    return x?.dialog && gilt(st, x.wenn) ? [x.dialog] : [];
  });
}

/** Spielt einen Stand durch und gibt den Beobachter zurück (Funde, Hinweise, gelesene Knoten). */
function pruefe(datei) {
  const welt = ladeWelt();
  const st = ladeStand(datei);
  const beobachter = neuerBeobachter(welt, st);
  const orte = welt.orte.filter((o) => st.besucht.has(o.kennung) && o.art !== "erinnerung");
  for (let runde = 0; runde < RUNDEN; runde++)
    for (const ort of orte)
      for (const { kennung: karte } of ort.karten) {
        for (const knoten of gespraeche(welt, st, ort, karte)) {
          Object.assign(st, { karte });
          Object.assign(st.vars, STILLE, { amplatz: true, angesprochen: true, hierKarte: karte });
          wendeFolgenAn(welt, st, dialog(welt, st, knoten), null, () => false);
        }
        Object.assign(st.vars, STILLE);
        beobachter.spieleMomente();
      }
  return beobachter;
}

/** Funde ohne die erlaubten Knoten, als „datei.knoten: Text“. */
function offeneFunde(beobachter) {
  return [...beobachter.funde.values()]
    .filter((f) => !(f.wo in ERLAUBT))
    .map((f) => `${f.art} ${f.wo}: ${f.text}`);
}

function hauptprogramm(liste) {
  const dateien = liste.filter((x) => x.endsWith(".json"));
  const staende = dateien.length
    ? dateien
    : fs
        .readdirSync(STAENDE)
        .filter((d) => /^tiefpunkt-.*\.json$/.test(d))
        .map((d) => path.join(STAENDE, d));
  const alle = new Set();
  for (const datei of staende) {
    const b = pruefe(datei);
    console.log(`${path.basename(datei)}: ${b.dialoge} Gespräche, ${b.gelesen.size} Knoten`);
    for (const f of offeneFunde(b)) alle.add(f);
    if (liste.includes("--hinweise")) for (const h of b.hinweise) console.log(`  Hinweis ${h}`);
  }
  for (const f of alle) console.log(f);
  console.log(`${alle.size} Funde`);
  if (alle.size || !staende.length) process.exitCode = 1;
}

if (require.main === module) hauptprogramm(process.argv.slice(2));

module.exports = { pruefe, offeneFunde, STILLE };
