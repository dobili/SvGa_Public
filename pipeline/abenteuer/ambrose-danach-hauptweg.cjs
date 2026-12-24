// Ambrose nach dem Abschied, der Spieler auf dem Hauptweg: spricht bis zum Abschied nur an, was ein
// Schritt einer Hauptquest braucht, und lässt jede andere Figur, jede Nebenquest und jedes Ding liegen.
//
// Zweck: Wer nur der Hauptquest folgt, trifft Nebenfiguren erst nach dem Abspann zum ersten Mal.
// Warum neben dem eiligen Spieler (ambrose-danach-eilig.cjs): Der spricht in Orten mit offener
// Hauptquest jede Figur an, sobald er nicht vorankommt. Er kannte Dash in Silicon Bay deshalb schon,
// und Ambroses Satz beim ersten Treffen („Im Park redet man.“) fiel nach dem Abschied niemandem auf
// (Prüfplan A10, 24.12.2026).
// Grenze: Was er liegen lässt, bestimmen Dateinamen und Namen der Knoten (NEBENDATEI, NEBENDING) und
// die Quests; nötige Figuren ohne eigenen Questschritt stehen in NOETIG.
"use strict";
const fs = require("fs");
const path = require("path");
const { eiligerSpieler } = require("./ambrose-danach-eilig.cjs");

const DIALOGE = path.join(__dirname, "../../inhalte/abenteuer/dialoge/de");
/** Dialogdateien, die keine Hauptquest braucht. */
const NEBENDATEI =
  /^(herausforderer|ansehen|bullies|bayou|jahrmarkt|kuerbishof|lockport|steinbruch|sternwarte|pelikaninsel|goldmine|hochebene|saisonturniere|clubpartien)/;
/** Knoten am Wegrand: Funde, Buchseiten, Finch-Figuren, Tafeln, Ereignisse, Läden. */
const NEBENDING =
  /\.(fund|seite|finch|kreide|spur|tafel|raetsel|ereignis|kiosk|laden|zeitnot|blaeser|gebaeck)/;
/** Figuren ohne eigenen Questschritt, die den Hauptweg öffnen: Abe gibt den Weg zur Capital Arena frei. */
const NOETIG = new Set(["weg-ghost-capital.abe"]);
/** Orte aus SPAETER des eiligen Spielers, durch die der Hauptweg doch führt. */
const AUF_DEM_HAUPTWEG = /^wegPinewoodGhost\./;

/** Knoten, Begegnungen und Runden aus den Schritten der Quests einer Sorte (Haupt- oder Nebenquest). */
function ausQuests(welt, haupt) {
  const knoten = new Set();
  const spiele = new Set();
  const ziele = new Set();
  for (const q of welt.quests) {
    if (Boolean(q.haupt) !== haupt) continue;
    if (q.start?.knoten) knoten.add(q.start.knoten);
    for (const s of q.schritte || []) {
      const e = s.ereignis || {};
      if (e.knoten) knoten.add(e.knoten);
      if (e.begegnung) spiele.add(e.begegnung);
      if (e.runde) spiele.add(e.runde);
      for (const z of [s.ziel, ...(s.umwege || []).map((u) => u.ziel)])
        if (z?.objekt) ziele.add(z.karte + "." + z.objekt);
    }
  }
  return { knoten, spiele, ziele };
}

/**
 * Knoten, die eine dieser Partien oder Runden starten (`beginnePartie("…")`, `beginneAufgaben("…")`).
 * Beispiel: siliconBay.theoPartie → silicon-bay-akademie.theo_partie.
 */
function startknoten(spiele) {
  const liste = new Set();
  for (const datei of fs.readdirSync(DIALOGE)) {
    let knoten = "";
    const text = fs.readFileSync(path.join(DIALOGE, datei), "utf8");
    for (const zeile of text.split("\n")) {
      const kopf = /^===\s*(?:function\s+)?(\w+)/.exec(zeile);
      if (kopf) knoten = kopf[1];
      const start = /beginne\w+\("([\w.]+)"/.exec(zeile);
      if (start && !zeile.trim().startsWith("//") && spiele.has(start[1]))
        liste.add(datei.replace(".ink", "") + "." + knoten);
    }
  }
  return liste;
}

/** Ob ein Knoten der Menge zu diesem Dialog gehört. Beispiel: „…akademie.lin“ passt zu „…lin_schweigen“. */
function gehoertZu(menge, dialog) {
  return [...menge].some((k) => k === dialog || k.startsWith(dialog + "_"));
}

/**
 * Macht aus dem Stand einen Spieler, der nur der Hauptquest folgt.
 * Eingaben: Welt und frischer Stand. Ausgabe: `oeffne()`, das ihn nach dem Abschied wieder gründlich
 * macht und die Wege öffnet (wie eiligerSpieler).
 * Beispiel: Dash auf der Bank in Silicon Bay bleibt bis nach dem Abspann unangesprochen.
 * Sonderfall: Übergänge sperrt er nicht; der Canyonrand bei Pinewood Camp bleibt offen.
 */
function hauptwegSpieler(welt, st) {
  const offen = welt.orte
    .flatMap((o) => o.ausloeser || [])
    .filter((a) => a.ziel && AUF_DEM_HAUPTWEG.test(a.ziel.karte))
    .map((a) => ({ a, wenn: a.wenn }));
  const oeffne = eiligerSpieler(welt, st);
  for (const { a, wenn } of offen) {
    if (wenn === undefined) delete a.wenn;
    else a.wenn = wenn;
  }
  const haupt = ausQuests(welt, true);
  const gebraucht = new Set([...haupt.knoten, ...startknoten(haupt.spiele)]);
  const neben = ausQuests(welt, false).knoten;
  const eilig = st.auslassen;
  st.auslassen = (w, s, karte, o) => {
    if (eilig(w, s, karte, o)) return true;
    if (haupt.ziele.has(karte + "." + o.name)) return false;
    const ort = w.karteZuOrt[karte];
    const figur = ort.figuren.find(
      (f) => f.kennung === ort.kennung + "." + o.name,
    );
    const ding = (ort.ausloeser || []).find(
      (a) => a.name === o.name && (!a.karte || a.karte === karte),
    );
    const dialog = figur?.dialog || ding?.dialog;
    if (!dialog || NOETIG.has(dialog) || gehoertZu(gebraucht, dialog))
      return false;
    return (
      Boolean(figur) ||
      NEBENDATEI.test(dialog) ||
      NEBENDING.test(dialog) ||
      gehoertZu(neben, dialog)
    );
  };
  return oeffne;
}

module.exports = { hauptwegSpieler };
