// Prüfung G5 im Spielverlauf: erledigter Questschritt, der noch verlangt wird.
// Regel: MENSCHLICHES_AUGE G5 (Figur bittet um etwas, das der Held längst gebracht hat).
//
// Ablauf: Der Mitleser kennt für jede Quest die Schritte, die der Held schon erledigt hat
// (`st.staende`: Schritt i erledigt, wenn die Quest über i hinaus ist). Sagt danach eine Auftraggeberin
// oder ein Auftraggeber der Quest einen Auftragssatz („Bringst du …“, „Kannst du …“, „Vergiss nicht
// …“), der ein Hauptwort aus dem Text des erledigten Schritts aufgreift, ist das ein Fund.
// Auftraggeber einer Quest: Sprecher der Dialogknoten ihres Starts und ihrer Schritte (aus den
// Ink-Quellen), dazu die Zielfigur der Schritte (`ziel.objekt`).
// Grenzen: Der Bezug ist ein Wortvergleich, kein Verstehen; Funde brauchen einen Blick (Gewissheit
// „mittel“). Zeilen im selben Dialog, der den Schritt erledigt, zählen erst ab dem Schritt.
"use strict";
const fs = require("fs");
const path = require("path");

const DATEN = path.join(__dirname, "..", "..", "inhalte", "abenteuer");
const MINDESTLAENGE = 5;
const STAMMLAENGE = 5;
/** Hauptwörter, die in vielen Schritten vorkommen und nichts über den Schritt sagen. */
const ALLGEMEIN = new Set(
  [
    "Karte",
    "Spiel",
    "Partie",
    "Brett",
    "Aufgaben",
    "Figuren",
    "Stellung",
    "Schach",
    "Ambrose",
  ].map((w) => w.slice(0, STAMMLAENGE).toLowerCase()),
);
const AUFTRAGSSATZ =
  /\b(?:bringst du|bringt ihr|kannst du|könntest du|würdest du|vergiss nicht|denk daran|du musst noch|du solltest noch|bring (?:mir|ihm|ihr|uns)|hol (?:mir|uns)|findest du|suchst du|hilfst du|hilf mir|sollst du|schaust du|schau (?:mal )?nach|brauche ich noch|fehlt (?:mir )?noch)\b/i;

const lesen = (datei) =>
  JSON.parse(fs.readFileSync(path.join(DATEN, datei), "utf8"));
const quelltexte = {};

/** Sprecher eines Dialogknotens („datei.knoten“) aus der Ink-Quelle; leer, wenn es sie nicht gibt. */
function sprecherDesKnotens(knoten) {
  const [datei, name] = knoten.split(".");
  if (!(datei in quelltexte)) {
    const pfad = path.join(DATEN, "dialoge", "de", datei + ".ink");
    quelltexte[datei] = fs.existsSync(pfad)
      ? fs.readFileSync(pfad, "utf8")
      : "";
  }
  const bloecke = quelltexte[datei]
    .split(/^===\s*/m)
    .filter((b) => b.startsWith(name));
  const wer = new Set();
  for (const b of bloecke)
    for (const m of b.matchAll(/#sprecher:(\w+)/g)) wer.add(m[1]);
  return wer;
}

/** Die Auftraggeber je Quest: Sprecher der Dialogereignisse und Zielfiguren. */
function auftraggeber(quests) {
  const je = {};
  for (const q of quests) {
    const wer = new Set();
    const ereignisse = [q.start, ...q.schritte.map((s) => s.ereignis)];
    for (const e of ereignisse)
      if (e?.art === "dialog")
        for (const s of sprecherDesKnotens(e.knoten)) wer.add(s);
    for (const s of q.schritte) if (s.ziel?.objekt) wer.add(s.ziel.objekt);
    for (const w of ["erzaehler", "held", "ambrose"]) wer.delete(w);
    je[q.kennung] = wer;
  }
  return je;
}

/** Stammformen der Hauptwörter eines Schritttextes (groß geschrieben, ab 5 Buchstaben). */
function hauptwoerter(text) {
  const stamm = new Set();
  for (const w of text.match(/[A-ZÄÖÜ][a-zäöüß]{4,}/g) || []) {
    const s = w.slice(0, STAMMLAENGE).toLowerCase();
    if (w.length >= MINDESTLAENGE && !ALLGEMEIN.has(s)) stamm.add(s);
  }
  return stamm;
}

/** Die Prüfung G5. */
function auftraege(ctx) {
  const { welt, st } = ctx;
  const texte = lesen("texte/de.json");
  const je = auftraggeber(welt.quests);
  const woerter = {};
  const schritttext = (q, i) => {
    const schluessel = `${q.kennung}|${i}`;
    return (woerter[schluessel] ||= hauptwoerter(
      texte[q.schritte[i].text] || "",
    ));
  };
  return {
    zeile(z) {
      if (!AUFTRAGSSATZ.test(z.text) || ["erzaehler", "held"].includes(z.wer))
        return;
      const klein = z.text.toLowerCase();
      for (const s of st.staende) {
        const q = welt.quests.find((x) => x.kennung === s.k);
        if (!je[q.kennung].has(z.wer)) continue;
        for (let i = 0; i < Math.min(s.i, q.schritte.length); i++) {
          const treffer = [...schritttext(q, i)].filter((w) =>
            klein.includes(w),
          );
          if (!treffer.length) continue;
          ctx.melde({
            pruefung: "G5",
            typ: "verlangt",
            schluessel: `${z.stelle}|${q.kennung}.${i + 1}`,
            stelle: z.stelle,
            karte: z.karte,
            text: z.text,
            extra: `${q.kennung} Schritt ${i + 1} erledigt (${treffer.join(", ")})`,
          });
        }
      }
    },
  };
}

module.exports = { auftraege, auftraggeber, hauptwoerter, AUFTRAGSSATZ };
