// Wiederholte Erstszenen: Spricht man eine Figur zum zweiten Mal an, spielt dieselbe Szene noch einmal?
//
// Zweck: Befund des Verifizierers (22.12.2026): Die Zwillinge in Cedar Creek spielten bei jedem Ansprechen
// die ganze Szene samt Ambroses Satz neu ab. Ein kurzer Alltagssatz darf sich wiederholen, eine Szene nicht.
// Verfahren: je Stand (pipeline/tests/altstaende/akt1-*.json, erspielt von der Gesamtsimulation) jede
// ansprechbare Figur der Orte von Akt 1 zweimal nacheinander ansprechen, an ihrem Szenenplatz.
// Fund: Im zweiten Gespräch kommen nur Zeilen des ersten vor, und es sind mindestens ZEILEN, oder Ambrose
// sagt darin denselben Satz noch einmal. Gespräche mit Partie, Aufgaben oder Laden zählen nicht
// (Herausforderer fordern jedes Mal mit denselben Worten). Führt das Gespräch in eine Wahl (Busfahrer,
// Schalter), zählt zusätzlich der Einstieg bis dahin, auch wenn eine Reise folgt: ab EINSTIEG gleichen Zeilen.
//
// Aufruf aus dem Hauptordner: node pipeline/abenteuer/wiederholszene.cjs [--alle] [STAND.json …]
// Ausgabe: je Fund Figur, Knoten und Zeilenzahl, zuletzt „N Funde“; Rückgabewert 1 bei Funden ohne Grund.
// Dauertest: pipeline/tests/test_abenteuer_wiederholszene.py. Grenze: Dinge („Ansehen“) prüft es nicht;
// Zufallssätze ({~…}) fallen aus zwei Gesprächen verschieden aus und gelten als Abwechslung.
// Abhängigkeiten: gesamtsimulation-regeln.cjs, gesamtsimulation-dialoge.cjs, altstand-lauf.cjs.
"use strict";
const fs = require("fs");
const path = require("path");
const {
  ladeWelt,
  objekteJetzt,
  gilt,
} = require("./gesamtsimulation-regeln.cjs");
const { dialog } = require("./gesamtsimulation-dialoge.cjs");
const { ladeStand } = require("./altstand-lauf.cjs");

const STAENDE = path.resolve(__dirname, "..", "tests", "altstaende");
const ORTE = [
  "mapleFalls",
  "wegMapleCedar",
  "cedarCreek",
  "wegCedarRiverton",
  "riverton",
];
/** Ab so vielen gleichen Zeilen ist es eine Szene und kein Alltagssatz. */
const ZEILEN = 4;
/** Ab so vielen gleichen Zeilen vor der ersten Wahl muss man die Szene jedes Mal wegtippen. */
const EINSTIEG = 3;
/** Gewollte Wiederholungen, mit Grund. */
const GEPRUEFT = {
  "cedarCreek.kettering cedar-creek-aussen.kettering":
    "Beim zweiten Mal ein kurzer Satz; danach bietet er Fahrt und Fragen jedes Mal an.",
  "wegCedarRiverton.schaffner weg-cedar-riverton.schaffner":
    "Herausforderer: Er bietet die Partie an.",
  "wegMapleCedar.tessaZedern weg-maple-cedar.tessa":
    "Läuft im Spiel von selbst vorbei und steht danach nicht mehr da (tessaZedernGesehen).",
  "wegMapleCedar.tessaFluss weg-maple-cedar.tessa":
    "Läuft im Spiel von selbst vorbei und steht danach nicht mehr da (tessaFlussGesehen).",
  "cedarCreek.coachCedar cedar-creek-aussen.team_kommt":
    "Einmalige Szene: Danach ist das Team in der Bibliothek (teamAngekommen).",
};

/** Ein Gespräch: gesagte Zeilen als { sprecher, text } und ob es in eine Partie oder Runde führt. */
function gespraech(welt, st, knoten) {
  const zeilen = [];
  let bisWahl = null;
  st.leser = {
    beginn() {},
    zeile(text, tags) {
      const marke = (tags || []).find((t) => t.trim().startsWith("sprecher:"));
      zeilen.push({
        text: text.trim(),
        sprecher: marke ? marke.trim().slice("sprecher:".length) : "",
      });
    },
    waehle() {
      bisWahl ??= zeilen.length;
      return 0;
    },
    ende() {},
  };
  const folgen = dialog(welt, st, knoten);
  st.leser = undefined;
  const spiel = ["partie", "runde", "laden", "lebendschach"].some(
    (x) => folgen[x],
  );
  return {
    zeilen,
    einstieg: zeilen.slice(0, bisWahl ?? 0),
    spiel,
    fort: spiel || Boolean(folgen.reise),
  };
}

/** Wiederholt das zweite Gespräch die Szene des ersten? Rückgabe: Zahl der Zeilen oder 0. */
function wiederholt(erstes, zweites, ab = ZEILEN) {
  const alt = new Set(erstes.map((z) => z.text));
  if (!zweites.length || !zweites.every((z) => alt.has(z.text))) return 0;
  const ambrose = zweites.some((z) => z.sprecher === "ambrose");
  return ambrose || zweites.length >= ab ? zweites.length : 0;
}

/**
 * Alle Funde eines Stands: Map „figur knoten“ → Zeilen. `vergessen` nur für die Gegenprobe im Test: Diese
 * Merker gelten vor dem zweiten Gespräch wieder als nicht gesetzt, so wie vor der Korrektur.
 */
function pruefe(datei, funde = new Map(), vergessen = []) {
  const welt = ladeWelt();
  for (const ort of welt.orte.filter((o) => ORTE.includes(o.kennung)))
    for (const { kennung: karte } of ort.karten) {
      const st = ladeStand(datei);
      for (const objekt of objekteJetzt(welt, st, karte)) {
        const figur = ort.figuren.find(
          (f) => f.kennung === `${ort.kennung}.${objekt.name}`,
        );
        if (
          !figur?.dialog ||
          objekt.name === "ambrose" ||
          !gilt(st, figur.wenn)
        )
          continue;
        Object.assign(st, { karte });
        Object.assign(st.vars, {
          amplatz: true,
          angesprochen: true,
          hierKarte: karte,
        });
        const erstes = gespraech(welt, st, figur.dialog);
        for (const merker of vergessen) st.vars[merker] = false;
        const zweites = gespraech(welt, st, figur.dialog);
        if (erstes.spiel || zweites.spiel) continue;
        const wo = `${figur.kennung} ${figur.dialog}`;
        const vorne = wiederholt(erstes.einstieg, zweites.einstieg, EINSTIEG);
        if (vorne)
          funde.set(`${wo} (Einstieg)`, {
            zahl: vorne,
            text: zweites.einstieg[0].text,
          });
        if (erstes.fort || zweites.fort) continue;
        const zahl = wiederholt(erstes.zeilen, zweites.zeilen);
        if (zahl) funde.set(wo, { zahl, text: zweites.zeilen[0].text });
      }
    }
  return funde;
}

function hauptprogramm(liste) {
  const dateien = liste.filter((x) => x.endsWith(".json"));
  const staende = dateien.length
    ? dateien
    : fs
        .readdirSync(STAENDE)
        .filter((d) => /^akt1-.*\.json$/.test(d))
        .map((d) => path.join(STAENDE, d));
  const funde = new Map();
  for (const datei of staende) pruefe(datei, funde);
  const offen = [...funde].filter(([wo]) => !(wo in GEPRUEFT));
  for (const [wo, f] of liste.includes("--alle") ? funde : offen)
    console.log(`${wo}: ${f.zahl} Zeilen, „${f.text}“`);
  console.log(`${offen.length} Funde`);
  if (offen.length || !staende.length) process.exitCode = 1;
}

if (require.main === module) hauptprogramm(process.argv.slice(2));

module.exports = { pruefe, wiederholt, GEPRUEFT };
