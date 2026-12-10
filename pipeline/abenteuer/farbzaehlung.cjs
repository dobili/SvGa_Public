// Farbzählung über die Gesamtsimulation (Befund des Autors, 10.12.2026: „fast immer Weiß“).
//
// Spielt das Schach-Abenteuer mit der Gesamtsimulation und zählt je Akt, wie oft der Held Weiß
// spielt: einmal wie bisher (Farbe „zufall“ würfelt jedes Mal neu) und einmal mit dem Ausgleich
// der App (app/src/abenteuer/regeln/farbausgleich.ts: Je mehr Weiß vorn liegt, desto
// wahrscheinlicher Schwarz, ab GRENZE Partien Vorsprung sicher). Feste Farben aus
// begegnungen.json zählen mit; Vorratsstellungen (Seite am Zug erst beim Start) zählen mit ihrer
// festen Farbe. Der Akt folgt den Hauptorten (gesamtsimulation-aktkasse.cjs, akt), Nebenorte
// zählen zum zuletzt erreichten Akt. Gezählt wird jede Begegnung beim ersten Mal (der Weg durch
// die Geschichte); die Simulation spielt manche hundertfach erneut (Revanchen bis zum Sieg), das
// zählt nur mit `--alle`.
//
// Aufruf aus dem Hauptordner:
//   node pipeline/abenteuer/farbzaehlung.cjs [--startwerte 1,2,3] [--sekunden 300]
// Ausgabe: eine Zeile je Akt mit Partien, Anteil Weiß bisher und mit Ausgleich, dazu die längste
// Serie einer Farbe.
"use strict";
const fs = require("fs");
const path = require("path");
const { ladeWelt, neuerStand } = require("./gesamtsimulation-regeln.cjs");
const { erkunde, nachholen, rueckkehr, SCHRITTE } = require("./gesamtsimulation.cjs");
const { akt } = require("./gesamtsimulation-aktkasse.cjs");

const MILLISEKUNDEN = 1000;
/** Wie GRENZE in regeln/farbausgleich.ts. */
const GRENZE = 2;
const HAUPTORTE = new Set([
  "mapleFalls", "cedarCreek", "riverton", "ironwood", "siliconBay", "portDelacroix",
  "desertSprings", "summitCity", "ghostTown", "capitalArena",
]);
const PROZENT = 100;
/** Fester Zufall wie die Simulation (lineare Kongruenz). */
function zufallsquelle(saat) {
  let stand = saat;
  return () => {
    stand = (stand * 48271) % 2147483647;
    return stand / 2147483647;
  };
}

/** Wie ausgleichsfarbe in regeln/farbausgleich.ts. */
function ausgleich(bilanz, zufall) {
  const weiss = Math.min(1, Math.max(0, 0.5 - bilanz / (2 * GRENZE)));
  return zufall() < weiss ? "white" : "black";
}

function schalter(liste, name, vorgabe) {
  const i = liste.indexOf(name);
  return i >= 0 && liste[i + 1] ? liste[i + 1] : vorgabe;
}

/** Die Partienfolge eines Laufs mit dem Akt je Partie. */
function partienfolge(welt, startwert, sekunden, alle) {
  welt.geschichten = {};
  const st = neuerStand(startwert);
  const frist = Date.now() + sekunden * MILLISEKUNDEN;
  erkunde(welt, st, frist);
  nachholen(welt, st, frist, SCHRITTE);
  rueckkehr(welt, st, frist, SCHRITTE);
  let aktJetzt = 1;
  const folge = (st.partienfolge || []).map((p) => {
    const ort = (p.karte || "").split(".")[0];
    if (HAUPTORTE.has(ort)) aktJetzt = Math.max(aktJetzt, akt(ort));
    return { begegnung: p.begegnung, akt: aktJetzt };
  });
  if (alle) return folge;
  const schon = new Set();
  return folge.filter((p) => !schon.has(p.begegnung) && schon.add(p.begegnung));
}

/** Zählt je Akt Weiß bisher und mit Ausgleich; dazu die längste Serie mit Ausgleich. */
function zaehle(folgen, farbeDer, saat) {
  const je = {};
  let laengste = 0;
  for (const folge of folgen) {
    const alt = zufallsquelle(saat);
    const neu = zufallsquelle(saat + 1);
    let bilanz = 0;
    let serie = 0;
    let vorher = null;
    for (const p of folge) {
      const fest = farbeDer(p.begegnung);
      const bisher = fest !== "zufall" ? fest : alt() < 0.5 ? "white" : "black";
      const jetzt = fest !== "zufall" ? fest : ausgleich(bilanz, neu);
      bilanz += jetzt === "white" ? 1 : -1;
      serie = jetzt === vorher ? serie + 1 : 1;
      laengste = Math.max(laengste, serie);
      vorher = jetzt;
      const z = (je[p.akt] = je[p.akt] || { n: 0, bisher: 0, jetzt: 0, fest: 0 });
      z.n += 1;
      z.bisher += bisher === "white" ? 1 : 0;
      z.jetzt += jetzt === "white" ? 1 : 0;
      z.fest += fest !== "zufall" ? 1 : 0;
    }
  }
  return { je, laengste };
}

function hauptprogramm(liste) {
  const startwerte = schalter(liste, "--startwerte", "1,2,3").split(",").map(Number);
  const sekunden = Number(schalter(liste, "--sekunden", "300"));
  const datei = path.join(__dirname, "..", "..", "inhalte", "abenteuer", "begegnungen.json");
  const begegnungen = JSON.parse(fs.readFileSync(datei, "utf8")).begegnungen;
  const farbe = new Map(begegnungen.map((b) => [b.kennung, b.farbe || "zufall"]));
  const welt = ladeWelt();
  const alle = liste.includes("--alle");
  const folgen = startwerte.map((s) => partienfolge(welt, s, sekunden, alle));
  const { je, laengste } = zaehle(folgen, (b) => farbe.get(b) || "zufall", startwerte[0] || 1);
  const anteil = (x, n) => `${Math.round((PROZENT * x) / Math.max(1, n))} %`;
  for (const a of Object.keys(je).sort()) {
    const z = je[a];
    console.log(
      `Akt ${a}: ${z.n} Partien (${z.fest} mit fester Farbe), Weiß bisher ${anteil(z.bisher, z.n)}, ` +
        `mit Ausgleich ${anteil(z.jetzt, z.n)}`,
    );
  }
  console.log(`Längste Serie einer Farbe mit Ausgleich: ${laengste}`);
}

if (require.main === module) hauptprogramm(process.argv.slice(2));
module.exports = { ausgleich, zaehle };
