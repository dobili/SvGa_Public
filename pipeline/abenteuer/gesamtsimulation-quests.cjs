// Quests der Gesamtsimulation (gesamtsimulation-regeln.cjs): Ereignisse, Schritte und Belohnungen wie
// in der App (regeln/quests.ts); eigene Datei, damit jede unter 400 Zeilen bleibt (CLAUDE.md, Regel 4).
"use strict";

const gross = (s) => s[0].toUpperCase() + s.slice(1);
const variablenname = (kennung) => kennung.split(".").map(gross).join("");

function passt(e, x) {
  if (e.art !== x.art) return false;
  if (e.art === "dialog") return e.knoten === x.knoten;
  if (e.art === "aufgaben") return e.runde === x.runde;
  if (e.art === "partie")
    return (
      e.begegnung === x.begegnung &&
      x.ausgang.some((a) => e.ausgang.includes(a))
    );
  return (
    e.karte === x.karte &&
    (e.ausloeser === undefined || e.ausloeser === x.ausloeser)
  );
}

function wirke(st, wirkungen) {
  for (const w of wirkungen || []) {
    if (w.art === "karte") {
      st.karten[w.karte] = (st.karten[w.karte] || 0) + 1;
      st.zeitachse.push({ art: "karte", karte: w.karte });
    }
    if (w.art === "gegenstand") st.besitz.add(w.gegenstand);
    if (w.art === "gegenstandWeg") st.besitz.delete(w.gegenstand);
    if (w.art === "muenzen") {
      verdiene(st, w.anzahl, "quest");
    }
  }
}

/**
 * Schon eingetreten (wie schonEingetreten in regeln/quests.ts): Runde bestanden oder Partie mit
 * passendem Ausgang, ablesbar an den Variablen `<ort><Name>Bestanden` und `ausgang<Begegnung>`;
 * Dialogschritt mit `variable`, sobald sie wahr ist.
 */
function schonEingetreten(st, e) {
  if (e.art === "dialog")
    return e.variable !== undefined && st.vars[e.variable] === true;
  if (e.art === "aufgaben") {
    const teile = e.runde.split(".");
    const name = teile.pop();
    return Boolean(st.vars[teile.join("") + gross(name) + "Bestanden"]);
  }
  if (e.art === "partie")
    return e.ausgang.includes(st.vars["ausgang" + variablenname(e.begegnung)]);
  return false;
}

/** Rückt über Schritte vor, deren Ereignis schon eingetreten ist (außer dem gemeldeten). */
function holeNach(st, q, s, x) {
  while (!s.fertig) {
    const e = q.schritte[s.i].ereignis;
    if (passt(e, x) || !schonEingetreten(st, e)) return;
    wirke(st, q.schritte[s.i].wirkungen);
    s.i++;
    s.fertig = s.i >= q.schritte.length;
  }
}

/** Ein Ereignis der Welt: Schritte laufender Quests, dann neue Quests (wie regeln/quests.ts). */
function melde(welt, st, x) {
  for (const s of st.staende) {
    if (s.fertig) continue;
    const q = welt.quests.find((q) => q.kennung === s.k);
    if (!passt(q.schritte[s.i].ereignis, x)) {
      // Hängende Dialogschritte lösen sich beim Betreten einer Karte (wie werteEreignisAus).
      if (x.art === "ort" && q.schritte[s.i].ereignis.art === "dialog")
        holeNach(st, q, s, x);
      continue;
    }
    wirke(st, q.schritte[s.i].wirkungen);
    s.i++;
    s.fertig = s.i >= q.schritte.length;
    holeNach(st, q, s, x);
  }
  for (const q of welt.quests) {
    if (st.staende.some((s) => s.k === q.kennung) || !passt(q.start, x))
      continue;
    if (
      !(q.voraussetzung || []).every((v) =>
        st.staende.some((s) => s.k === v && s.fertig),
      )
    )
      continue;
    const neu = { k: q.kennung, i: 0, fertig: false };
    st.staende.push(neu);
    holeNach(st, q, neu, x);
  }
}

/** Münzen gutschreiben: im Stand (für die Dialogvariable `muenzen`) und in der Zeitachse. */
function verdiene(st, anzahl, quelle) {
  st.muenzen += anzahl;
  st.zeitachse.push({ art: "muenzen", anzahl, quelle });
}

module.exports = { gross, variablenname, melde, verdiene };
