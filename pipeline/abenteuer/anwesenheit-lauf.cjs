// Anwesenheit im Spielverlauf: spielt das Schach-Abenteuer mit der Gesamtsimulation und prüft bei
// jeder Dialogzeile, ob der Sprecher auf der Kartenfassung steht, die in diesem Moment gilt.
//
// Zweck: Befund des Autors (7.12.2026): Nach dem Clubkampf in Cedar Creek fragte Mae, ob sie der
// Schlussstellung einen Namen geben darf, obwohl die Partie im Lesesaal spielte, wo sie nicht ist.
// Die statische Prüfung (anwesenheit.py) legt die Figuren aller Fassungen einer Karte zusammen und
// sah Mae deshalb als da. Welche Fassung gilt, hängt am Spielstand; das zeigt nur ein Lauf nach den
// Regeln der App (objekteJetzt, wie oberwelt/kartenfassung.ts).
// Gemeldet wird nur, was die statische Prüfung nicht sieht: Der Sprecher steht in einer Fassung der
// Karte, aber nicht in der, die gerade gilt (sonst meldet ihn schon anwesenheit.py).
// Erster Baustein der Augen-Skripte auf dem Spielprotokoll (Spieltest durch Helfer, 7.12.2026).
//
// Aufruf aus dem Hauptordner:
//   node pipeline/abenteuer/anwesenheit-lauf.cjs [--startwerte 1,2,3] [--spieler gruendlich,eilig,launisch]
//     [--sekunden 300]
// Ausgabe: je Fund Stelle (Datei.Knoten), Karte, Sprecher, Zeile und die Läufe, die ihn fanden;
// Rückgabewert 1, wenn es Funde gibt.
"use strict";
const {
  ladeWelt,
  neuerStand,
  objekteJetzt,
  gilt,
  zufall,
} = require("./gesamtsimulation-regeln.cjs");
const { erkunde, nachholen, rueckkehr, SCHRITTE } = require("./gesamtsimulation.cjs");
const { eiligerSpieler } = require("./ambrose-danach-eilig.cjs");
const { launischerSpieler } = require("./ambrose-danach-launisch.cjs");
const { GEPRUEFT } = require("./anwesenheit-lauf-geprueft.cjs");

const MILLISEKUNDEN = 1000;
/** Sprecher ohne Platz auf der Karte (wie OHNE_PLATZ in anwesenheit.py). */
const OHNE_PLATZ = new Set(["erzaehler", "held", "ambrose"]);
/** Sprecher, die eine Figur unter anderem Namen sind (wie SPRECHER_ALS_FIGUR in anwesenheit.py). */
const SPRECHER_ALS_FIGUR = { joggerin: "tessa" };

/** Der Sprecher aus den Tags. Beispiel: ["sprecher:mae", "stimmung:froh"] → „mae“. */
function sprecherAus(tags) {
  const tag = (tags || []).find((t) => t.trim().startsWith("sprecher:"));
  return tag ? tag.split(":")[1].trim() : "erzaehler";
}

/**
 * Die Sprechernamen der Figuren einer Objektliste: Figur aus orte.json (`figur.coachDelgado.name`
 * → „coachDelgado“), nur wenn ihre Bedingung gilt; sonst der Objektname.
 * Beispiel: Objekt „coachBibliothek“ in Cedar Creek → „coachDelgado“.
 */
function sprecherDer(welt, st, karte, objekte, mitBedingung) {
  const ort = welt.karteZuOrt[karte];
  const namen = new Set();
  for (const o of objekte) {
    if (o.typ !== "figur") continue;
    const figur = ort?.figuren.find((f) => f.kennung === ort.kennung + "." + o.name);
    if (figur && mitBedingung && !gilt(st, figur.wenn)) continue;
    namen.add(figur ? figur.name.split(".")[1] : o.name);
    namen.add(o.name);
  }
  return namen;
}

/** Begleiter: Dialogvariable `begleiter` und Begleiter je Ort aus orte.json (regeln/gefolge.ts). */
function begleiter(welt, st, karte) {
  const namen = String(st.vars.begleiter || "")
    .split(",")
    .map((n) => n.trim())
    .filter(Boolean);
  const ort = welt.karteZuOrt[karte];
  for (const b of ort?.begleiter || []) {
    // `wenn_karte`: auf dieser Karte nur mit dieser Bedingung (regeln/gefolge.ts, begleitetHier).
    const aufKarte = (b.wenn_karte || {})[karte];
    if (gilt(st, b.wenn) && (!aufKarte || gilt(st, aufKarte))) namen.push(b.name);
  }
  return new Set(namen);
}

/** Die globalen Variablen der Geschichte in diesem Moment (wie inkVariablen der Simulation). */
function inkVariablen(geschichte) {
  const werte = {};
  for (const n of geschichte.variablesState._globalVariables.keys())
    werte[n] = geschichte.variablesState.$(n);
  return werte;
}

/** Der Mitleser: merkt sich die Karte beim Beginn eines Dialogs und prüft jede Zeile. */
function neuerPruefer(welt, st, lauf, funde) {
  let offen = null;
  return {
    beginn(knoten, geschichte) {
      const karte = st.karte;
      offen = {
        knoten,
        karte,
        geschichte,
        irgendwann: sprecherDer(welt, st, karte, welt.objekte[karte] || [], false),
        // Die App baut die Figuren erst nach dem Gespräch neu auf: Wer beim Beginn da ist, bleibt
        // bis zum Ende (regeln/auftritt.ts), auch wenn das Gespräch seinen Merker gleich setzt.
        anfang: sprecherDer(welt, st, karte, objekteJetzt(welt, st, karte), true),
        mitAnfang: begleiter(welt, st, karte),
      };
    },
    zeile(text, tags) {
      const sauber = text.trim();
      if (!sauber || !offen || (tags || []).some((t) => t.trim() === "erinnerung")) return;
      const wer = sprecherAus(tags);
      const figur = SPRECHER_ALS_FIGUR[wer] || wer;
      if (OHNE_PLATZ.has(wer)) return;
      if ([wer, figur].some((n) => offen.anfang.has(n) || offen.mitAnfang.has(n))) return;
      if (!offen.irgendwann.has(wer) && !offen.irgendwann.has(figur)) return;
      // Dazu, wer im Gespräch hereinkommt, weil eine Variable umschlägt: Bedingungen der Figuren
      // und Fassungen mit den Variablen dieser Zeile.
      const jetztStand = { ...st, vars: { ...st.vars, ...inkVariablen(offen.geschichte) } };
      const karte = offen.karte;
      const jetzt = sprecherDer(welt, jetztStand, karte, objekteJetzt(welt, jetztStand, karte), true);
      const mit = begleiter(welt, jetztStand, karte);
      if (mit.has(figur) || jetzt.has(wer) || jetzt.has(figur)) return;
      const pfad = offen.geschichte.state.currentPathString || "";
      const stelle = offen.knoten.split(".")[0] + "." + (pfad.split(".")[0] || offen.knoten.split(".")[1]);
      const schluessel = [stelle, offen.karte, wer].join("|");
      if (GEPRUEFT[schluessel]) return;
      const fund = funde.get(schluessel) || { stelle, karte: offen.karte, wer, text: sauber, laeufe: [] };
      if (!fund.laeufe.includes(lauf)) fund.laeufe.push(lauf);
      funde.set(schluessel, fund);
    },
    waehle(antworten) {
      return Math.floor(zufall(st) * antworten.length);
    },
    ende() {
      offen = null;
    },
  };
}

/** Ein Lauf mit Spieler und Startwert bis zum Ende oder zur Frist. */
function lauf(spieler, startwert, sekunden, funde) {
  const welt = ladeWelt();
  const st = neuerStand(startwert);
  st.leser = neuerPruefer(welt, st, `${spieler}/${startwert}`, funde);
  if (spieler === "eilig") eiligerSpieler(welt, st);
  if (spieler === "launisch") launischerSpieler(welt, st, startwert);
  const frist = Date.now() + sekunden * MILLISEKUNDEN;
  erkunde(welt, st, frist);
  nachholen(welt, st, frist, SCHRITTE);
  rueckkehr(welt, st, frist, SCHRITTE);
}

/** Befehlszeile mit Vorgaben. */
function argumente(liste) {
  const wert = (name, vorgabe) => {
    const i = liste.indexOf(name);
    return i >= 0 && liste[i + 1] !== undefined ? liste[i + 1] : vorgabe;
  };
  return {
    startwerte: wert("--startwerte", "1,2,3").split(",").map(Number),
    spieler: wert("--spieler", "gruendlich,eilig,launisch").split(","),
    sekunden: Number(wert("--sekunden", "300")),
  };
}

function hauptprogramm(liste) {
  const arg = argumente(liste);
  const funde = new Map();
  for (const spieler of arg.spieler)
    for (const s of arg.startwerte) lauf(spieler, s, arg.sekunden, funde);
  for (const f of funde.values())
    console.log(`${f.stelle} auf ${f.karte}: ${f.wer} ist nicht da – „${f.text}“ (${f.laeufe.join(", ")})`);
  console.log(`${funde.size} Funde`);
  return funde.size > 0 ? 1 : 0;
}

if (require.main === module) process.exitCode = hauptprogramm(process.argv.slice(2));

module.exports = { lauf, neuerPruefer, sprecherDer, begleiter, inkVariablen };
