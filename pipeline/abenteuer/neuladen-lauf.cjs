// Neuladen mitten im Gespräch (Auftrag 24.12.2026): Was geht verloren, wenn die Seite in Zeile N neu lädt?
//
// Warum: Nach dem Finale stand finaleBesprochen schon am Anfang des Gesprächs auf wahr. Wer mittendrin neu
// lud (oder wem das iPhone die Seite aus dem Speicher warf), fand {rivale} nicht mehr und verlor die
// Siegerehrung. Dasselbe Muster kann überall stehen, wo ein Gespräch zuerst merkt und dann erzählt.
//
// Verfahren: Die Gesamtsimulation spielt das Spiel; von jedem Gespräch merkt sich der Lauf den Stand beim
// Öffnen (bis zu PROBEN je Knoten). Danach spielt er jedes für sich zu Ende (ungestört) und für jede Zeile
// noch einmal: Dort lädt die Seite neu, es gilt der Stand, den die App bis dahin gesichert hat, und der
// Spieler beginnt das Gespräch wieder, wenn es sich noch öffnet. Verglichen werden die Zeilen nach der
// Störung und die Folgen (Partie, Runde, Reise, Fund, Karte, Laden, Abspann …).
// Funde:
//   zu       Das Gespräch öffnet sich nicht mehr; der Rest ist verloren.
//   folge    Es öffnet sich, aber eine Folge kommt nicht mehr.
//   doppelt  Eine Folge kommt ein zweites Mal (Karte, Münzen, Partie).
//   zeilen   Es öffnet sich, aber mindestens ZEILEN_AB Zeilen des Rests kommen nicht mehr.
//   stand    Alles kommt, aber am Ende steht eine Variable anders als ohne Störung.
//
// Aufruf aus dem Hauptordner:
//   node pipeline/abenteuer/neuladen-lauf.cjs [--startwerte 1] [--sekunden 3600] [--alt] [--proben DATEI] [--aus DATEI]
// Gesichert wird wie in der App (oberwelt/offenesgespraech.ts): der Stand vor dem Gespräch oder am letzten
// Zwischenpunkt. --alt rechnet wie bis 0.4.26 (Sichern bei jedem Knoten): 172 Gespräche mit Fund.
// --aus DATEI prüft Stände, die ein Lauf mit --proben DATEI abgelegt hat. Dauertest:
// pipeline/tests/test_abenteuer_neuladen.py (kurzer Lauf, 0 Funde).
"use strict";
const fs = require("fs");
const path = require("path");
const R = require("./gesamtsimulation-regeln.cjs");
const { erkunde, nachholen, rueckkehr, SCHRITTE } = require("./gesamtsimulation.cjs");
const { Story } = require(R.APP);

const MILLISEKUNDEN = 1000;
/** Höchstens so viele verschiedene Stände je Knoten. */
const PROBEN = 4;
/** Ab so vielen verlorenen Zeilen zählt ein Gespräch, das sich wieder öffnet, als Fund. */
const ZEILEN_AB = 3;
/** Menüs („Noch eine Frage?“) laufen im Kreis; danach gilt das Gespräch als gelesen. */
const SCHRITTE_JE_GESPRAECH = 60;
/** Folgen, die während des Gesprächs sofort wirken; alle anderen kommen erst am Ende. */
const SOFORT = new Set(["gibFund", "gibKarte", "zahle", "setzeZustand", "schalteSteckbrief", "schreibeTagebuch"]);
const FOLGEN = [...SOFORT, "beginnePartie", "beginneLehrpartie", "beginneTagespartie", "beginneAufgaben", "beginneLebendschach",
  "beginneGedaechtnis", "beginneSimultan", "reise", "oeffneLaden", "zeigeAbspann", "zeigeFensterbank", "zeigeReisen",
  "zeigeVorfuehrung"];
const STUMM = ["setzeSzene", "setzeToenung", "schaetzeStaerke", "schaetzeEinsteiger"];

/** Alle Stellen, an denen ein Knoten beginnt: Knoten → Bedingungen (Eingang, Figur, Auslöser). */
function einstiege(welt) {
  const wo = new Map();
  const dazu = (knoten, wenn, art) => {
    if (!knoten) return;
    if (!wo.has(knoten)) wo.set(knoten, []);
    wo.get(knoten).push({ wenn: wenn || null, art });
  };
  for (const ort of welt.orte) {
    for (const k of ort.karten) if (k.eingang) dazu(k.eingang.dialog, k.eingang.wenn, "eingang");
    for (const f of ort.figuren) dazu(f.dialog, f.wenn, "figur");
    for (const a of ort.ausloeser || []) {
      // Am Übergang prüft die App `wenn` erst nach dem Gespräch; mit `nachher` läuft es nach dem Wechsel.
      if (a.art === "uebergang") dazu(a.dialog, null, a.nachher ? "ankunft" : "uebergang");
      else dazu(a.dialog, a.wenn, "ding");
    }
  }
  return wo;
}

/** Merkt sich als Leser der Simulation den Stand beim Öffnen jedes Gesprächs. */
function sammler(welt, st, proben) {
  return {
    mitVorschau: true,
    beginn(knoten, s) {
      if (st.vorschau) return;
      const datei = knoten.split(".")[0];
      const vars = { ...st.vars, ...R.besitzvariablen(st) };
      const eigene = {};
      for (const n of s.variablesState._globalVariables.keys()) if (n in vars) eigene[n] = vars[n];
      const { muenzen: _m, stunde: _s, ...rest } = eigene;
      const schluessel = JSON.stringify(rest);
      if (!proben.has(knoten)) proben.set(knoten, new Map());
      const p = proben.get(knoten);
      if (!p.has(schluessel) && p.size < PROBEN)
        p.set(schluessel, { knoten, datei, vars, karte: st.karte, saat: 1 + (p.size % 7) });
    },
    zeile() {},
    ende() {},
    waehle: (texte) => Math.floor(R.zufall(st) * texte.length),
  };
}

/** Variablen, die ein Fund setzt (regeln/dialogvariablen.ts). */
const fundvariable = (f) => "gefunden" + R.gross(f);

/**
 * Spielt ein Gespräch: Zeilen, Folgen und je Zeile, was die App bis dahin gesichert hat.
 * `wahl(texte, nr)` wählt; Rückgabe { zeilen, folgen: [{name, wert, bei}], sicher: [vars je Zeile], ende }.
 */
function spiele(welt, probe, vars, wahl) {
  welt.eigene = welt.eigene || {};
  const s = (welt.eigene[probe.datei] = welt.eigene[probe.datei] || new Story(welt.ink[probe.datei]));
  if (!s.gebunden) {
    for (const f of FOLGEN) s.BindExternalFunction(f, (...w) => s.melde(f, w.join(",")), false);
    for (const f of STUMM) s.BindExternalFunction(f, () => {}, false);
    s.gebunden = true;
  }
  s.ResetState();
  s.state.storySeed = probe.saat;
  const lauf = { zeilen: [], folgen: [], sicher: [], punkte: [] };
  const huelle = {};
  s.melde = (name, wert) => {
    lauf.folgen.push({ name, wert, bei: lauf.zeilen.length });
    if (name === "gibFund") huelle[fundvariable(wert)] = true;
  };
  const bekannt = s.variablesState._globalVariables;
  for (const [n, w] of Object.entries(vars))
    if (bekannt.has(n)) try { s.variablesState.$(n, w); } catch { /* anderer Typ in dieser Datei */ }
  s.ChoosePathString(probe.knoten.split(".")[1]);
  const stand = () => {
    const v = {};
    for (const n of bekannt.keys()) v[n] = s.variablesState.$(n);
    return { ...vars, ...v, ...huelle };
  };
  const besuche = new Map();
  let gesichert = vars;
  let nr = 0;
  for (let i = 0; i < SCHRITTE_JE_GESPRAECH; i++) {
    while (s.canContinue) {
      const text = (s.Continue() ?? "").trim();
      const neu = welt.knoten[probe.datei].filter((k) => {
        const n = s.state.VisitCountAtPathString(k);
        const ja = n > (besuche.get(k) || 0);
        besuche.set(k, n);
        return ja;
      });
      // Die erste Zeile sichert erst das erste „Weiter“ (Dialog.tsx, weiter).
      if (neu.length) gesichert = stand();
      else gesichert = { ...gesichert, ...huelle };
      for (const k of neu.map((k) => `${probe.datei}.${k}`))
        if (welt.zwischenpunkte.has(k) && k !== probe.knoten)
          lauf.punkte.push({ knoten: k, vars: stand(), zeile: lauf.zeilen.length, folgen: lauf.folgen.length, wahlen: nr });
      if (text) {
        lauf.zeilen.push(text);
        lauf.sicher.push(gesichert);
      }
    }
    if (!s.currentChoices.length) break;
    s.ChooseChoiceIndex(wahl(s.currentChoices.map((c) => c.text), nr++));
  }
  lauf.ende = stand();
  return lauf;
}

/** Die Zwischenpunkte langer Gespräche aus der App (oberwelt/offenesgespraech.ts). */
function zwischenpunkte() {
  const datei = path.join(__dirname, "../../app/src/abenteuer/oberwelt/offenesgespraech.ts");
  const liste = fs.readFileSync(datei, "utf8").match(/ZWISCHENPUNKTE[^[]*\[([^\]]*)\]/);
  return new Set([...liste[1].matchAll(/"([^"]+)"/g)].map((t) => t[1]));
}

/** Zählt gleiche Folgen: „gibKarte(x)“ → Anzahl. */
const gezaehlt = (folgen) => {
  const m = new Map();
  for (const f of folgen) m.set(`${f.name}(${f.wert})`, (m.get(`${f.name}(${f.wert})`) || 0) + 1);
  return m;
};

/**
 * Vergleicht zwei Läufe: `ganz` ungestört, `teile` das bis zum Neuladen Gesicherte und der neue Anlauf.
 * Rückgabe: Fund oder null; Reihenfolge wie im Dateikopf.
 */
function vergleiche(ganz, teile, n) {
  const soll = gezaehlt(ganz.folgen);
  const ist = gezaehlt(teile.folgen);
  const fehlt = [...soll].filter(([k, z]) => (ist.get(k) || 0) < z).map(([k]) => k);
  const doppelt = [...ist].filter(([k, z]) => z > (soll.get(k) || 0)).map(([k]) => k);
  const verloren = ganz.zeilen.slice(n + 1).filter((z) => !teile.zeilen.includes(z)).length;
  if (fehlt.length) return { art: "folge", was: fehlt.join(" "), verloren };
  if (doppelt.length) return { art: "doppelt", was: doppelt.join(" "), verloren };
  if (verloren >= ZEILEN_AB) return { art: "zeilen", was: "", verloren };
  const anders = Object.keys(ganz.ende).filter((k) => ganz.ende[k] !== teile.ende[k]);
  return anders.length ? { art: "stand", was: anders.join(" "), verloren } : null;
}

const RANG = { zu: 4, folge: 3, doppelt: 2, zeilen: 1, stand: 0 };

/** Der neue Anlauf nach dem Neuladen in Zeile n; null, wenn sich das Gespräch nicht mehr öffnet. */
function neuerAnlauf(welt, probe, erst, n, wahl, wo, alt) {
  if (!alt) {
    const ab = erst.punkte.filter((p) => p.zeile <= n).at(-1);
    const noch = ab
      ? spiele(welt, { ...probe, knoten: ab.knoten }, ab.vars, wahl(ab.wahlen))
      : spiele(welt, probe, probe.vars, wahl(0));
    const davor = ab ? erst.folgen.slice(0, ab.folgen) : [];
    return { zeilen: noch.zeilen, folgen: [...davor, ...noch.folgen], ende: noch.ende };
  }
  const vars = erst.sicher[n];
  const stellen = wo.get(probe.knoten) || [];
  const vorher = stellen.filter((e) => R.gilt({ ...LEER, vars: probe.vars }, e.wenn));
  const offen = stellen.length === 0 || vorher.some((e) => R.gilt({ ...LEER, vars }, e.wenn));
  // Die Ankunft zu Fuß merkte sich die Seite nur im Arbeitsspeicher.
  if (!offen || (vorher.length > 0 && vorher.every((e) => e.art === "ankunft"))) return null;
  const noch = spiele(welt, probe, vars, wahl(0));
  const davor = erst.folgen.filter((f) => SOFORT.has(f.name) && f.bei <= n);
  const dazu = noch.folgen.filter((f) => f.name !== "gibFund" || !davor.some((g) => g.wert === f.wert));
  return { zeilen: noch.zeilen, folgen: [...davor, ...dazu], ende: noch.ende };
}

/** Lädt eine Probe in jeder Zeile einmal neu; gibt den schwersten Fund zurück oder null. */
function pruefeProbe(welt, probe, wo, alt) {
  const gewaehlt = [];
  const erst = spiele(welt, probe, probe.vars, (texte, nr) => {
    const i = (probe.saat + nr) % texte.length;
    gewaehlt.push(texte[i]);
    return i;
  });
  // Dieselben Antworten noch einmal, der Reihe nach; `ab`: so viele stehen schon vor dem Zwischenpunkt.
  const wahl = (ab) => (texte, nr) => {
    const i = texte.indexOf(gewaehlt[ab + nr]);
    return i >= 0 ? i : (probe.saat + nr) % texte.length;
  };
  let schwerster = null;
  let zuletzt = null;
  for (let n = 1; n < erst.zeilen.length; n++) {
    // Zeilen mit demselben gesicherten Stand enden gleich; die erste von ihnen verliert am meisten.
    const gesichert = alt ? erst.sicher[n] : erst.punkte.filter((p) => p.zeile <= n).length;
    if (gesichert === zuletzt) continue;
    zuletzt = gesichert;
    const anlauf = neuerAnlauf(welt, probe, erst, n, wahl, wo, alt);
    const f = anlauf
      ? vergleiche(erst, anlauf, n)
      : { art: "zu", was: erst.folgen.map((x) => `${x.name}(${x.wert})`).join(" "), verloren: erst.zeilen.length - n - 1 };
    if (!f || (schwerster && RANG[f.art] <= RANG[schwerster.art])) continue;
    schwerster = { ...f, knoten: probe.knoten, karte: probe.karte, zeile: n + 1, von: erst.zeilen.length,
      bei: erst.zeilen[n].slice(0, 70) };
  }
  return schwerster;
}
const LEER = { besitz: new Set(), karten: {}, muenzen: 0, stunde: null, karte: "" };

function hauptprogramm(liste) {
  const wert = (name, vorgabe) => {
    const i = liste.indexOf(name);
    return i >= 0 ? liste[i + 1] : vorgabe;
  };
  const proben = new Map();
  let welt;
  for (const saat of wert("--startwerte", "1").split(",").map(Number)) {
    welt = R.ladeWelt();
    const st = R.neuerStand(saat);
    st.leser = sammler(welt, st, proben);
    const frist = Date.now() + Number(wert("--sekunden", "3600")) * MILLISEKUNDEN;
    erkunde(welt, st, frist);
    nachholen(welt, st, frist, SCHRITTE);
    rueckkehr(welt, st, frist, SCHRITTE);
    console.log(`Startwert ${saat}: Abspann ${st.abspann ? "ja" : "nein"}${Date.now() > frist ? ", ZEITLIMIT" : ""}`);
  }
  const roh = [...proben.values()].flatMap((p) => [...p.values()]);
  if (wert("--proben", "")) fs.writeFileSync(wert("--proben", ""), JSON.stringify(roh));
  return werte(welt, roh, liste.includes("--alt"));
}

/** Prüft alle Proben und schreibt je Gespräch den ersten Fund. Rückgabewert 1 bei Funden. */
function werte(welt, roh, alt) {
  const wo = einstiege(welt);
  welt.zwischenpunkte = zwischenpunkte();
  const funde = new Map();
  for (const probe of roh) {
    let f;
    try { f = pruefeProbe(welt, probe, wo, alt); } catch (e) { f = { art: "fehler", knoten: probe.knoten, was: e.message.slice(0, 100) }; }
    if (f && !funde.has(f.knoten)) funde.set(f.knoten, f);
  }
  for (const f of [...funde.values()].sort((a, b) => (a.art + a.knoten).localeCompare(b.art + b.knoten)))
    console.log(`${f.art} ${f.knoten} auf ${f.karte}: Zeile ${f.zeile} von ${f.von} „${f.bei}“, verloren ${f.verloren} Zeilen ${f.was}`);
  const zahl = {};
  for (const f of funde.values()) zahl[f.art] = (zahl[f.art] || 0) + 1;
  console.log(`${roh.length} Proben, ${funde.size} Gespräche mit Fund ${JSON.stringify(zahl)}`);
  return funde.size ? 1 : 0;
}
if (require.main === module) {
  const liste = process.argv.slice(2);
  const i = liste.indexOf("--aus");
  const proben = i >= 0 && JSON.parse(fs.readFileSync(liste[i + 1], "utf8"));
  process.exitCode = proben ? werte(R.ladeWelt(), proben, liste.includes("--alt")) : hauptprogramm(liste);
}
