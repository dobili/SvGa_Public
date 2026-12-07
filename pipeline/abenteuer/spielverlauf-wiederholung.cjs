// Prüfung G10 im Spielverlauf: dieselbe Zeile zu oft, dieselbe Erklärung von zwei Figuren.
// Regel: MENSCHLICHES_AUGE G10 (Gleicher Satz zu oft: Figur sagt bei jedem Ansprechen dasselbe; zwei
// Figuren erklären dasselbe).
//
// Befunde:
//   zuoft         dieselbe Zeile (ohne Wechselsätze `{~ … | … }` der Ink-Quellen) mehr als MAX_GLEICH-mal
//                 in einem Lauf. Kurze Zeilen („Hm.“, „Ja.“) zählen nicht.
//   zweimalerklaert ein Glossarbegriff wird von zwei verschiedenen Figuren erklärt („X heißt …“,
//                 „X nennt man …“, „X ist …“); Erzähler und Held zählen nicht.
// Die Simulation spricht Figuren häufiger an als ein Mensch; die Zahl im Fund ist die höchste, die ein
// Lauf erreichte. Ein Mensch, der dieselbe Figur viermal anspricht, sieht den Satz aber auch viermal.
"use strict";
const fs = require("fs");
const path = require("path");

const HAUPT = path.join(__dirname, "..", "..");
const MAX_GLEICH = 3;
const MIN_ZEICHEN = 20;
/** So viele Zeichen nach dem Begriff darf das Erklärwort stehen. */
const NAEHE = 45;
/** Wechselsätze kürzer als das zählen nicht als Ausschluss (sonst fiele „Ja.“ überall heraus). */
const MIN_WECHSELSATZ = 12;
/** Wie brettbeispiel.py: Glossarbegriffe, die im Dialog allgemein gemeint sind. */
const ALLGEMEIN = new Set(
  `Figur|Material|Zeit|Linie|Reihe|Matt|Schach|Ruhe|Raum|Spannung|Remis|Motiv|Engine|Notation|Blitz|Studie|Falle|Opfer|Drohung|Tausch|Halbzug|Endspiel|Mittelspiel|Eröffnung|FIDE|Kandidat|Scharf|Haken|Basis|Qualität|Aktivität|Tempo|Schwäche|Initiative|Kombination|Elo-Zahl|Wertungszahl|Repertoire|Partieformular|Schachuhr|Bedenkzeit|Lange Partie|Klassische Partie|Freie Partie|Schnellschach|Kontrollieren|Hängen|Einstellen|Zugrecht|Kurze und lange Seite|Lange Seite|Mattbild|Loch (Bauernloch)|Loch|Flügel|Batterie|Brückenbau`.split(
    "|",
  ),
);
const ERKLAERT =
  /\b(?:heißt|heissen|nennt man|nennen wir|nennt sich|bedeutet|das ist|ist ein|ist eine|ist der|ist die|ist das|so nennt)\b/i;

const normal = (t) => t.toLowerCase().replace(/\s+/g, " ").trim();

/** Alle Wechselsätze der Ink-Quellen (`{~a|b}`, `{&a|b}`, `{!a|b}`), normalisiert, ab MIN_WECHSELSATZ. */
function wechselsaetze() {
  const ordner = path.join(HAUPT, "inhalte", "abenteuer", "dialoge", "de");
  const alle = new Set();
  for (const datei of fs.readdirSync(ordner).filter((d) => d.endsWith(".ink")))
    for (const m of fs
      .readFileSync(path.join(ordner, datei), "utf8")
      .matchAll(/\{[~&!]([^{}\n]*)\}/g))
      for (const alt of m[1].split("|")) {
        const n = normal(alt.replace(/#\S+/g, ""));
        if (n.length >= MIN_WECHSELSATZ) alle.add(n);
      }
  return [...alle];
}

/** Glossarbegriffe als Muster (Wortanfang, wie brettbeispiel.py begriffe). */
function glossarmuster() {
  const g = JSON.parse(
    fs.readFileSync(
      path.join(HAUPT, "app", "public", "daten", "de", "a1", "glossar.json"),
      "utf8",
    ),
  );
  const muster = [];
  for (const e of g.eintraege) {
    const kurz = e.begriff.replace(/\s*\(.*\)/, "");
    if (ALLGEMEIN.has(kurz) || ALLGEMEIN.has(e.begriff)) continue;
    const stamm = kurz.length > 5 ? kurz.replace(/e$/, "") : kurz;
    const maskiert = stamm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    muster.push([
      e.begriff,
      new RegExp("(?<![A-Za-zÄÖÜäöüß])" + maskiert, "i"),
    ]);
  }
  return muster;
}

/** Die Prüfung G10. */
function wiederholung(ctx) {
  const woechsel = wechselsaetze();
  const begriffe = glossarmuster();
  const zeilen = new Map(); // normalisierte Zeile → { n, stelle, karte, text, knoten }
  const oeffnungen = {}; // Dialogknoten → wie oft geöffnet
  const erklaerer = new Map(); // Begriff → Map(Sprecher → { stelle, text })
  const ausgenommen = (n) => woechsel.some((w) => n.includes(w));
  return {
    beginn(z) {
      oeffnungen[z.knoten] = (oeffnungen[z.knoten] || 0) + 1;
    },
    zeile(z) {
      const n = normal(z.text);
      if (n.length >= MIN_ZEICHEN && !ausgenommen(n)) {
        const e = zeilen.get(n) || {
          n: 0,
          stelle: z.stelle,
          karte: z.karte,
          text: z.text,
          knoten: z.knoten,
        };
        e.n += 1;
        zeilen.set(n, e);
      }
      if (
        ["erzaehler", "held", "ambrose"].includes(z.wer) ||
        !ERKLAERT.test(z.text)
      )
        return;
      for (const [begriff, m] of begriffe) {
        // Erklärt wird nur, wenn das Erklärwort kurz nach dem Begriff folgt („Eine Gabel ist …“).
        const treffer = m.exec(z.text);
        if (
          !treffer ||
          !ERKLAERT.test(z.text.slice(treffer.index, treffer.index + NAEHE))
        )
          continue;
        const je = erklaerer.get(begriff) || new Map();
        if (!je.has(z.wer))
          je.set(z.wer, { stelle: z.stelle, karte: z.karte, text: z.text });
        erklaerer.set(begriff, je);
      }
    },
    laufende() {
      for (const e of zeilen.values())
        if (e.n > MAX_GLEICH)
          ctx.melde({
            pruefung: "G10",
            typ: "zuoft",
            schluessel: `${e.stelle}|${normal(e.text).slice(0, 60)}`,
            stelle: e.stelle,
            karte: e.karte,
            text: e.text,
            extra: `${e.n}-mal im Lauf, Dialog ${e.knoten} ${oeffnungen[e.knoten]}-mal geöffnet`,
            zahl: e.n,
          });
      for (const [begriff, je] of erklaerer) {
        if (je.size < 2) continue;
        const stimmen = [...je.entries()];
        ctx.melde({
          pruefung: "G10",
          typ: "zweimalerklaert",
          schluessel: `${begriff}|${stimmen
            .map(([w]) => w)
            .sort()
            .join("+")}`,
          stelle: stimmen.map(([, s]) => s.stelle).join(" / "),
          karte: stimmen[0][1].karte,
          text: stimmen.map(([w, s]) => `${w}: ${s.text}`).join("  ||  "),
          extra: begriff,
        });
      }
    },
  };
}

module.exports = { wiederholung, wechselsaetze, MAX_GLEICH };
