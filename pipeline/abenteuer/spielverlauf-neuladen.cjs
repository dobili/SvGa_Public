// Prüfung P13 im Spielverlauf: Belohnung doppelt durch Neuladen.
// Regel: MENSCHLICHES_AUGE P13 (Ausnutzen: Belohnung zweimal durch Neuladen, Kaufen und Verkaufen im
// Kreis). Spieler: der Chaos-Spieler (gesamtsimulation-chaos.cjs), der Dialoge nach einer Zeile mit
// Neuladen oder Taste Zurück abbricht und zu echten Preisen kauft.
//
// Der Mitleser führt Buch über jede Belohnung, die in einem Dialog entsteht: Karte (Zeitachse),
// Münzen (Fund, Quest, Runde, Straßensieg), Gegenstand (Quest-Wirkung), jeweils mit dem Dialogknoten,
// in dem sie entstand. Ein Dialog, der nicht endet, bevor der nächste beginnt, wurde neu geladen (die
// Simulation ruft dann kein ende()). Funde:
//   neuladen   dieselbe Belohnung entsteht im selben Dialog noch einmal, nachdem dieser Dialog durch
//              Neuladen abgebrochen wurde (Fund-Münzen: Merker gefundenX ging beim Neuladen verloren)
//   wiederholt dieselbe Belohnung entsteht im selben Dialog zum zweiten Mal ohne Neuladen (Ink sperrt
//              sie nicht; gehört nicht zu P13, aber derselbe Fehler)
// Dazu zählt der Bericht je Neuladen Münzen, Karten und Gegenstände vor (letzte Zeile) und nach
// (nächster Dialogbeginn) in `st.neuladenProtokoll` (nur zur Ansicht, kein Fund).
"use strict";

const BELOHNUNGSQUELLEN = new Set(["fund", "quest", "runde", "strasse"]);

/** Münzen, Karten und Gegenstände als Zahl, für das Protokoll vor und nach dem Neuladen. */
function stand(st) {
  return {
    muenzen: st.muenzen,
    karten: Object.values(st.karten).reduce((a, b) => a + b, 0),
    gegenstaende: st.besitz.size,
  };
}

/** Die Prüfung P13. */
function neuladen(ctx) {
  const { st } = ctx;
  st.neuladenProtokoll = [];
  const buch = new Map(); // Belohnungsschlüssel → Zahl
  const geladen = new Set(); // Dialogknoten, die neu geladen wurden
  let zeit = st.zeitachse.length;
  let besitz = new Set(st.besitz);
  let knoten = null; // Dialog, der gerade läuft
  let vorher = null;
  /** Neue Belohnungen seit dem letzten Haken, dem laufenden Dialog zugeschrieben. */
  const lies = (z) => {
    const ab = st.zeitachse.length >= zeit ? zeit : 0;
    const neu = [];
    for (const e of st.zeitachse.slice(ab)) {
      if (e.art === "karte") neu.push(`karte:${e.karte}`);
      if (
        e.art === "muenzen" &&
        e.anzahl > 0 &&
        BELOHNUNGSQUELLEN.has(e.quelle)
      )
        neu.push(`muenzen:${e.quelle}:${e.anzahl}`);
    }
    for (const g of st.besitz) if (!besitz.has(g)) neu.push(`gegenstand:${g}`);
    zeit = st.zeitachse.length;
    besitz = new Set(st.besitz);
    if (!knoten) return;
    for (const was of neu) {
      const schluessel = `${was}@${knoten}`;
      const n = (buch.get(schluessel) || 0) + 1;
      buch.set(schluessel, n);
      if (n < 2) continue;
      const nach = geladen.has(knoten);
      ctx.melde({
        pruefung: "P13",
        typ: nach ? "neuladen" : "wiederholt",
        schluessel,
        stelle: knoten,
        karte: z?.karte || st.karte,
        text: `Belohnung ${was} entsteht zum ${n}. Mal in diesem Dialog${nach ? ", nachdem er neu geladen wurde" : ""}`,
      });
    }
  };
  return {
    beginn(z) {
      if (z.abgebrochen) {
        geladen.add(z.abgebrochen);
        st.neuladenProtokoll.push({
          knoten: z.abgebrochen,
          vorher,
          nachher: stand(st),
        });
      }
      lies(null); // was zwischen den Dialogen entstand, gehört keinem Dialog
      knoten = z.knoten;
      vorher = stand(st);
    },
    zeile(z) {
      lies(z);
      vorher = stand(st);
    },
    ende(z) {
      lies(z);
      knoten = null;
    },
  };
}

module.exports = { neuladen };
