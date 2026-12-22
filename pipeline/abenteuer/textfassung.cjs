// Textfassungen: spielt einen Ink-Knoten mit gesetzten Merkern und prüft, was er sagt und was nicht.
//
// Warum: Viele Funde sind Sätze, die nur in einer bestimmten Lage falsch sind (Probelauf Akt 1,
// 22.12.2026: „Selbst Juno redet leiser“, obwohl {held} allein kommt). Solche Lagen kommen in der
// Gesamtsimulation oft nicht vor; hier steht je Fund ein Fall mit den Merkern dieser Lage.
//
// Aufruf:  node pipeline/abenteuer/textfassung.cjs FAELLE.json [--ordner DIALOGE]
// Eingabe: Liste von { fund, knoten: "datei.knoten", vars: {…}, sagt: […], sagt_nicht: […] }.
//          Gespielt wird mit der ersten Antwort, höchstens MAX_WAHLEN Antworten.
// Ausgabe: je Fehler eine Zeile, am Ende „20 Fälle, 0 Fehler“; Rückgabewert 1 bei Fehlern.
// Sonderfall: Ein Merker, den die Datei nicht deklariert, ist ein Fehler (Tippfehler im Fall).
"use strict";

const fs = require("fs");
const path = require("path");

const HAUPTORDNER = path.join(__dirname, "..", "..");
const INKJS = path.join(HAUPTORDNER, "app", "node_modules", "inkjs");
const DIALOGE = path.join(HAUPTORDNER, "inhalte", "abenteuer", "dialoge", "de");
const MAX_WAHLEN = 12;

const uebersetzt = new Map();

/** Übersetzt eine Dialogdatei einmal. Beispiel: ("…/de", "weg-maple-cedar") → JSON der Geschichte. */
function geschichteJson(ordner, datei) {
  const pfad = path.join(ordner, `${datei}.ink`);
  if (!uebersetzt.has(pfad)) {
    const { Compiler } = require(path.join(INKJS, "compiler", "Compiler"));
    const { CompilerOptions } = require(
      path.join(INKJS, "compiler", "CompilerOptions"),
    );
    const quelle = fs.readFileSync(pfad, "utf8");
    const optionen = new CompilerOptions(null, [], true);
    uebersetzt.set(pfad, new Compiler(quelle, optionen).Compile().ToJson());
  }
  return uebersetzt.get(pfad);
}

/**
 * Spielt den Knoten mit den Merkern und gibt alle gesagten Zeilen zurück.
 * Beispiel: ("…/de", {knoten: "weg-maple-cedar.schild_cedar", vars: {}}) → ["Hier wird es still. …"].
 */
function spiele(ordner, fall) {
  const { Story } = require(path.join(INKJS, "engine", "Story"));
  const [datei, knoten] = fall.knoten.split(".");
  const s = new Story(geschichteJson(ordner, datei));
  s.allowExternalFunctionFallbacks = true;
  // Funktionen der App (beginnePartie, reise …) tun hier nichts.
  const externe = fs
    .readFileSync(path.join(ordner, `${datei}.ink`), "utf8")
    .matchAll(/^EXTERNAL (\w+)\(/gm);
  for (const [, name] of externe)
    s.BindExternalFunctionGeneral(name, () => 0, false);
  const fehlend = [];
  for (const [name, wert] of Object.entries(fall.vars || {})) {
    if (s.variablesState[name] === null) fehlend.push(name);
    else s.variablesState[name] = wert;
  }
  s.ChoosePathString(knoten);
  const zeilen = fehlend.map((name) => `Merker ${name} fehlt`);
  for (let i = 0; i <= MAX_WAHLEN; i++) {
    while (s.canContinue) zeilen.push(s.Continue().trim());
    if (s.currentChoices.length === 0) break;
    s.ChooseChoiceIndex(0);
  }
  return zeilen.filter(Boolean);
}

/** Die Fehler eines Falls als Text. */
function pruefe(ordner, fall) {
  const text = spiele(ordner, fall).join("\n");
  const kopf = `${fall.fund} ${fall.knoten}`;
  return [
    ...(text.match(/^Merker \w+ fehlt$/gm) || []).map((t) => `${kopf}: ${t}`),
    ...(fall.sagt || [])
      .filter((t) => !text.includes(t))
      .map((t) => `${kopf}: sagt nicht „${t}“`),
    ...(fall.sagt_nicht || [])
      .filter((t) => text.includes(t))
      .map((t) => `${kopf}: sagt „${t}“`),
  ];
}

if (require.main === module) {
  const argumente = process.argv.slice(2);
  const stelle = argumente.indexOf("--ordner");
  const ordner = stelle < 0 ? DIALOGE : argumente[stelle + 1];
  const faelle = JSON.parse(fs.readFileSync(argumente[0], "utf8"));
  const fehler = faelle.flatMap((fall) => pruefe(ordner, fall));
  for (const zeile of fehler) console.log(zeile);
  console.log(`${faelle.length} Fälle, ${fehler.length} Fehler`);
  process.exitCode = fehler.length > 0 ? 1 : 0;
}

module.exports = { pruefe, spiele };
