// Pfeilziel der Nebenquests: Bringt das Ziel des Pfeils den Schritt voran, auch in einer anderen
// Reihenfolge? (Befund des Autors, 25.12.2026)
//
// Warum: In Port Delacroix zeigte der Pfeil von „Das Benefiz-Simultan spielen“ auf Miss Odile. Sie bot
// es aber erst an, wenn Ambrose nach der Partie gegen Céleste wieder sprach; bis dahin sagte sie nur
// einen Alltagssatz. Wer erst um die Nadel spielte und dann die Bretter sammelte, hing fest.
// pfeilziel.cjs prüft nur Hauptquests und nur den Stand, in dem ein Schritt beginnt.
//
// Vorgehen: Mehrere Spieler (gründlich, eilig, launisch) spielen das Spiel in ihrer Reihenfolge. Je
// Schritt einer Nebenquest merkt sich das Werkzeug den Stand am Anfang und danach weitere, solange der
// Schritt offen ist (alle ABSTAND Gespräche). Mit jedem Stand spricht es das Pfeilziel an, wie
// pfeilziel.cjs. Nach dem Abspann geht jeder Spieler wie die Gesamtsimulation in Nebenorte und zu
// offenen Quests zurück. Fund ist ein Schritt, bei dem das Gespräch in einem dieser Stände nichts voranbringt.
//
// Aufruf aus dem Hauptordner: node pipeline/abenteuer/pfeilneben.cjs [--startwert 1]
// [--spieler gruendlich,eilig,launisch] [--sekunden 600] [--zeige] [--quest KENNUNG]
// Ausgabe: je Fund Quest, Schritt, Ziel, Zahl der Stände und die Spieler; zuletzt „N Funde“.
// Rückgabewert 1 bei Funden. Schritte, die auf die Geschichte warten und deren Ziel das sagt, stehen
// in AUSNAHMEN mit Grund. Rolle: Dauertest in pipeline/tests/test_abenteuer_pfeilneben.py.
"use strict";
const fs = require("fs");
const path = require("path");
const { ladeWelt, neuerStand } = require("./gesamtsimulation-regeln.cjs");
const { erkunde, nachholen, rueckkehr, SCHRITTE } = require("./gesamtsimulation.cjs");
const { eiligerSpieler } = require("./ambrose-danach-eilig.cjs");
const { launischerSpieler } = require("./ambrose-danach-launisch.cjs");
const { pfeilziel, knotenZu, versuche, abzug } = require("./pfeilziel.cjs");

const DATEN = path.join(__dirname, "..", "..", "inhalte", "abenteuer");
/** So viele Gespräche liegen zwischen zwei gemerkten Ständen desselben offenen Schritts. */
const ABSTAND = 30;
/** So viele Stände merkt sich das Werkzeug je Schritt und Spieler höchstens. */
const STAENDE_JE_SCHRITT = 6;
/** So viele Zeilen des Gesprächs zeigt --zeige je Fund. */
const ZEILEN_IM_BERICHT = 8;
/** Schritte mit diesen Ereignissen haben ein Gespräch als Ziel; ein Ort-Ereignis ist ein Weg. */
const MIT_GESPRAECH = ["partie", "aufgaben", "dialog"];

/** Bewusst offene Stellen: „quest#schritt“ (ab 0) → Grund. */
const AUSNAHMEN = {
  "mapleFalls.samsDame#0":
    "Sam will zuerst die Pflichtpartie des Clubs spielen und beginnt sie; danach folgen die Aufgaben.",
  "mapleFalls.samsDame#1":
    "Sam will zuerst die Pflichtpartie des Clubs spielen und beginnt sie; danach folgt die Revanche.",
  "wegGhostCapital.finchJagd#0":
    "Sammelquest: Odette nennt die Zahl und den nächsten Fundort oder wo man sucht.",
  "capitalArena.verloreneSeiten#1":
    "Sammelquest: Der Wanderer nennt die Zahl der Seiten, die er hat, und wo die anderen liegen.",
  "capitalArena.spurenPerfectMove#0":
    "Lin sagt, wann sie reden kann: nach der Vorrunde (Hauptquest).",
  "siliconBay.fehlendeSeite#1":
    "Der Rivale will an der Bergstation noch nicht reden; das Gespräch kommt mit der Hauptquest in Summit City.",
  "portDelacroix.wiederaufbau#3":
    "Der Zettel am Bauzaun sagt, worauf es ankommt: nach der Wüste wiederkommen.",
  "summitCity.studie#0":
    "Ward gibt zuerst die Hauptquest weiter; die Studie bekommt sie nach dem Abendessen, wie es im Schritt steht.",
  "summitCity.erinnerungHastings#0":
    "Ward erzählt zuerst die Hauptquest weiter; danach liegt das Heft wieder bereit.",
};

/**
 * Dialogknoten des Pfeilziels wie knotenZu; dazu Steller, die ein Ding sind (Tafel am Weg,
 * „wegCedarRiverton.tafel“ ist ein Auslöser, keine Figur).
 */
function knotenVon(welt, z) {
  const knoten = knotenZu(welt, z);
  if (knoten || !z.figur) return knoten;
  const [ort, name] = z.figur.split(".");
  const a = welt.orte.find((o) => o.kennung === ort)?.ausloeser?.find((x) => x.name === name);
  return a?.dialog || null;
}

/** Merkt sich je offenem Nebenquestschritt die Stände eines Spielers. */
function sammle(welt, startwert, spieler, sekunden) {
  const neben = new Map(welt.quests.filter((q) => !q.haupt).map((q) => [q.kennung, q]));
  const staende = new Map();
  let gespraech = 0;
  const merke = (s) => {
    gespraech += 1;
    for (const q of s.staende) {
      if (q.fertig || !neben.has(q.k)) continue;
      const schluessel = `${q.k}#${q.i}`;
      const e = staende.get(schluessel) || { k: q.k, i: q.i, liste: [], zuletzt: -ABSTAND };
      staende.set(schluessel, e);
      if (e.liste.length >= STAENDE_JE_SCHRITT || gespraech - e.zuletzt < ABSTAND) continue;
      e.zuletzt = gespraech;
      e.liste.push(abzug(s));
    }
    return false;
  };
  const st = neuerStand(startwert);
  if (spieler === "eilig") eiligerSpieler(welt, st);
  if (spieler === "launisch") launischerSpieler(welt, st, startwert);
  st.vorDialog = merke;
  const frist = Date.now() + sekunden * 1000;
  erkunde(welt, st, frist, 0, merke);
  // Danach wie die Gesamtsimulation: Nebenorte (Bayou) und offene Quests. Ohne das blieben alle
  // Aufträge ungeprüft, die erst nach dem Abspann beginnen (Kiste sieben, der Name im Stein).
  nachholen(welt, st, frist, SCHRITTE);
  rueckkehr(welt, st, frist, SCHRITTE);
  const abgebrochen = [...st.meldungen].some((m) => m.startsWith("Zeitbudget"));
  // Schritte, die im selben Gespräch beginnen und enden, stehen vor keinem Gespräch an.
  const erledigt = new Set(
    st.staende.flatMap((q) =>
      neben.has(q.k)
        ? neben.get(q.k).schritte.flatMap((_, i) => (q.fertig || q.i > i ? [`${q.k}#${i}`] : []))
        : [],
    ),
  );
  return { staende, abgebrochen, erledigt };
}

/** Prüft einen Schritt mit allen gemerkten Ständen; Ausgabe: Funde je Ziel. */
function pruefeSchritt(welt, daten, eintrag, startwert) {
  const schritt = welt.quests.find((q) => q.kennung === eintrag.k).schritte[eintrag.i];
  if (!MIT_GESPRAECH.includes(schritt.ereignis.art)) return [];
  const funde = new Map();
  for (const stand of eintrag.liste) {
    const z = pfeilziel(schritt, stand.vars, daten);
    const knoten = z && knotenVon(welt, z);
    // Ohne Zielangabe leitet die App das Ziel aus dem Knoten des Ereignisses ab (zielsuche.ts,
    // dialogangabe): Es führt dann zum Ereignis selbst oder es gibt keinen Pfeil, nichts Falsches.
    if (!z) continue;
    const wo = z.figur || `${z.karte}.${z.objekt}`;
    const zeilen = knoten ? versuche(welt, stand, knoten, schritt.ereignis, startwert, z.umweg) : ["(kein Gespräch)"];
    if (!zeilen) continue;
    const f = funde.get(wo) || { wo, knoten, zahl: 0, zeilen };
    f.zahl += 1;
    funde.set(wo, f);
  }
  return [...funde.values()];
}

function hauptprogramm(liste) {
  const wert = (name, vorgabe) => (liste.includes(name) ? liste[liste.indexOf(name) + 1] : vorgabe);
  const lies = (datei) => JSON.parse(fs.readFileSync(path.join(DATEN, datei), "utf8"));
  const daten = { begegnungen: lies("begegnungen.json").begegnungen, runden: lies("runden.json").runden };
  const startwert = Number(wert("--startwert", "1"));
  const nur = wert("--quest", "");
  const funde = new Map();
  const gesehen = new Set();
  const ohneHalt = new Set();
  let alle = [];
  for (const spieler of wert("--spieler", "gruendlich,eilig,launisch").split(",")) {
    const welt = ladeWelt();
    alle = welt.quests.filter((q) => !q.haupt).flatMap((q) => q.schritte.map((_, i) => `${q.kennung}#${i}`));
    const { staende, abgebrochen, erledigt } = sammle(welt, startwert, spieler, Number(wert("--sekunden", "600")));
    console.log(`${spieler}: ${staende.size} Schritte${abgebrochen ? ", Zeitbudget erreicht (nicht zu Ende)" : ""}`);
    for (const schluessel of erledigt) ohneHalt.add(schluessel);
    for (const [schluessel, eintrag] of staende) {
      gesehen.add(schluessel);
      if (AUSNAHMEN[schluessel] || (nur && eintrag.k !== nur)) continue;
      for (const f of pruefeSchritt(welt, daten, eintrag, startwert)) {
        const alt = funde.get(`${schluessel} ${f.wo}`) || { ...f, schluessel, spieler: [] };
        alt.spieler.push(`${spieler} ${f.zahl}/${eintrag.liste.length}`);
        funde.set(`${schluessel} ${f.wo}`, alt);
      }
    }
  }
  const nie = alle.filter((s) => !gesehen.has(s));
  console.log(`Nebenquestschritte gesehen: ${gesehen.size} von ${alle.length}`);
  const sofort = nie.filter((s) => ohneHalt.has(s));
  const fehlt = nie.filter((s) => !ohneHalt.has(s));
  if (sofort.length) console.log(`Im selben Gespräch erledigt: ${sofort.join(", ")}`);
  if (fehlt.length) console.log(`Nie angestanden: ${fehlt.join(", ")}`);
  for (const f of funde.values()) {
    console.log(`${f.schluessel}: Pfeil auf ${f.wo} (${f.knoten}) bringt nichts voran [${f.spieler.join(", ")}]`);
    if (liste.includes("--zeige")) console.log(`    ${f.zeilen.slice(0, ZEILEN_IM_BERICHT).join("\n    ")}`);
  }
  console.log(`${funde.size} Funde`);
  if (funde.size > 0) process.exitCode = 1;
}

if (require.main === module) hauptprogramm(process.argv.slice(2));

module.exports = { sammle, pruefeSchritt, AUSNAHMEN };
