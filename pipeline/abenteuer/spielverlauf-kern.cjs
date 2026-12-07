// Prüfungen im Spielverlauf, gemeinsamer Kern (Paket P2b des Spieltests, 7.12.2026).
//
// Zweck: Die Gesamtsimulation (gesamtsimulation.cjs) spielt das Abenteuer mit einem Spieler durch.
// Dieser Kern hängt sich an ihren Haken `st.leser` (wie anwesenheit-lauf.cjs) und reicht jede
// Dialogzeile an mehrere Prüfungen weiter: G7 Gegenstände, G5 erledigt aber verlangt, G10
// Wiederholung, X1 Angesprochene, X8 Reaktion nach Kauf und Fund (docs/spiel/MENSCHLICHES_AUGE.md).
// Warum ein Kern: Ein Lauf dauert Minuten; alle Prüfungen lesen denselben Lauf mit.
//
// Eine Prüfung ist eine Funktion `(ctx) => Mitleser` mit den Haken
//   beginn(z), zeile(z), ende(z), laufende()   (alle optional)
// z = { knoten, karte, stelle, wer, text, tags, st, welt }:
//   knoten  "datei.knoten", mit dem der Dialog begann;  stelle  "datei.knoten" der Zeile
//   (Ink-Pfad, also der Knoten, in dem die Zeile steht); wer  Sprecher aus den Tags.
// Funde meldet die Prüfung über ctx.melde({ pruefung, typ, schluessel, stelle, karte, text, extra }).
"use strict";
const { zufall } = require("./gesamtsimulation-regeln.cjs");

/** Sprecher ohne Platz auf der Karte (wie OHNE_PLATZ in anwesenheit.py). */
const OHNE_PLATZ = new Set(["erzaehler", "held", "ambrose"]);

/** Der Sprecher aus den Tags. Beispiel: ["sprecher:mae", "stimmung:froh"] → „mae“; ohne Tag „erzaehler“. */
function sprecherAus(tags) {
  const tag = (tags || []).find((t) => t.trim().startsWith("sprecher:"));
  return tag ? tag.split(":")[1].trim() : "erzaehler";
}

/**
 * Die Stelle einer Zeile als „Datei.Knoten“: Datei aus dem Dialog, Knoten aus dem Ink-Pfad der Zeile
 * (der Dialog kann in einen anderen Knoten derselben Datei springen).
 * Beispiel: Dialog „cedar-creek-aussen.mae“, Pfad „mae_danach.0.3“ → „cedar-creek-aussen.mae_danach“.
 */
function stelleAus(knoten, geschichte) {
  const pfad = geschichte.state.currentPathString || "";
  return (
    knoten.split(".")[0] + "." + (pfad.split(".")[0] || knoten.split(".")[1])
  );
}

/** Sammelt Funde; GEPRUEFT (Schlüssel → Grund) nimmt bekannte Ausnahmen heraus. */
function neueFundsammlung(geprueft) {
  const funde = new Map();
  return {
    funde,
    melde(lauf, f) {
      const schluessel = `${f.pruefung}|${f.typ}|${f.schluessel}`;
      if (geprueft[schluessel]) return;
      const fund = funde.get(schluessel) || {
        ...f,
        schluessel,
        laeufe: [],
        anzahl: 0,
      };
      fund.anzahl += 1;
      if (!fund.laeufe.includes(lauf)) fund.laeufe.push(lauf);
      funde.set(schluessel, fund);
    },
  };
}

/**
 * Der Mitleser für alle Prüfungen: merkt sich Beginn und Karte des Dialogs und ruft die Haken der
 * Prüfungen auf. Zeilen mit Tag `erinnerung` (Rückblenden) und leere Zeilen gehen nicht weiter.
 * Die Wahl der Antwort ist zufällig nach dem Startwert (wie anwesenheit-lauf.cjs).
 */
function neuerMitleser(welt, st, lauf, sammlung, pruefungen) {
  const ctx = {
    welt,
    st,
    lauf,
    melde: (f) => sammlung.melde(lauf, f),
  };
  const leser = pruefungen.map((p) => p(ctx));
  let offen = null;
  const alle = (haken, z) => leser.forEach((l) => l[haken]?.(z));
  const grund = (geschichte) => ({ geschichte, st, welt });
  return {
    beginn(knoten, geschichte) {
      const abgebrochen = offen; // kein ende() vor diesem beginn: Neuladen mitten im Dialog
      offen = { knoten, karte: st.karte, geschichte };
      alle("beginn", {
        ...offen,
        ...grund(geschichte),
        abgebrochen: abgebrochen?.knoten || null,
      });
    },
    zeile(text, tags) {
      const sauber = text.trim();
      if (
        !sauber ||
        !offen ||
        (tags || []).some((t) => t.trim() === "erinnerung")
      )
        return;
      alle("zeile", {
        ...offen,
        ...grund(offen.geschichte),
        stelle: stelleAus(offen.knoten, offen.geschichte),
        wer: sprecherAus(tags),
        text: sauber,
        tags: tags || [],
      });
    },
    waehle(antworten) {
      return Math.floor(zufall(st) * antworten.length);
    },
    ende(knoten, folgen) {
      if (offen) alle("ende", { ...offen, ...grund(offen.geschichte), folgen });
      offen = null;
    },
    laufende() {
      alle("laufende", { st, welt });
    },
  };
}

/** Wert einer Option der Befehlszeile (`--name wert`) mit Vorgabe. */
function option(liste, name, vorgabe) {
  const i = liste.indexOf(name);
  return i >= 0 && liste[i + 1] !== undefined ? liste[i + 1] : vorgabe;
}

module.exports = {
  OHNE_PLATZ,
  sprecherAus,
  stelleAus,
  neueFundsammlung,
  neuerMitleser,
  option,
};
