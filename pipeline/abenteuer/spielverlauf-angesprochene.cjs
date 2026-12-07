// Prüfung X1 im Spielverlauf: Angesprochene, die nicht da sind.
// Regel: MENSCHLICHES_AUGE X1 (Angesprochene da? „Ihr beide“, „alle zusammen“, „Danke, Coach“, wenn nur
// einer da ist). Ergänzt anwesenheit-lauf.cjs, das nur die Sprecher prüft.
//
// Befunde:
//   mehrzahl  Eine Zeile spricht mehrere an („ihr beide“, „euch“, „alle zusammen“), aber auf der
//             geltenden Kartenfassung hören höchstens eine Person zu: Held und anwesende Figuren (ohne
//             die Sprecherin oder den Sprecher), dazu Begleiter (Dialogvariable `begleiter`, orte.json).
//   name      Eine Zeile redet eine Figur mit Namen an („Danke, Coach“, „Coach, …“), die nicht auf der
//             geltenden Kartenfassung steht und kein Begleiter ist.
// Erzähler, Held und Ambrose sprechen nicht an (Ambrose ist nur für den Helden da).
"use strict";
const fs = require("fs");
const path = require("path");
const {
  sprecherDer,
  begleiter,
  inkVariablen,
} = require("./anwesenheit-lauf.cjs");
const { objekteJetzt } = require("./gesamtsimulation-regeln.cjs");
const { OHNE_PLATZ } = require("./spielverlauf-kern.cjs");

const DATEN = path.join(__dirname, "..", "..", "inhalte", "abenteuer");
/** Mindestens so viele Hörende braucht eine Anrede im Plural (Held und mindestens eine weitere Person). */
const MIN_HOERENDE = 2;
/** Namensteile, die keine Anrede sind (Titel). */
const TITEL = new Set([
  "Mr.",
  "Mrs.",
  "Miss",
  "Ms.",
  "Dr.",
  "Herr",
  "Frau",
  "Big",
  "Old",
  "Fall",
  "Dime",
  "Bell",
  "Blitz",
  "Sol",
]);
const PLURAL =
  /\b(?:ihr\s+(?:beide|beiden|zwei|alle|seid|habt|könnt|müsst|wollt|werdet|kommt|geht|solltet|dürft|wart|hattet)|euch|euer|eure[mnrs]?|alle zusammen)\b/i;

/** Anredeformen je Figurenkennung aus texte/de.json (`figur.<kennung>.name`), ohne Platzhalter und Titel. */
function anredeformen() {
  const texte = JSON.parse(
    fs.readFileSync(path.join(DATEN, "texte", "de.json"), "utf8"),
  );
  const je = {};
  for (const [k, v] of Object.entries(texte)) {
    const m = /^figur\.(\w+)\.name$/.exec(k);
    if (!m || m[1] === "held") continue;
    for (const teil of v.replace(/\{[^}]*\}/g, "").split(/\s+/)) {
      if (!/^[A-ZÄÖÜ][a-zäöüéß]{2,}$/.test(teil) || TITEL.has(teil)) continue;
      (je[teil] ||= new Set()).add(m[1]);
    }
  }
  // Nur eindeutige Namensteile (zwei Figuren mit „Hale“ wären keine Anrede einer von beiden).
  return Object.fromEntries(
    Object.entries(je)
      .filter(([, s]) => s.size === 1)
      .map(([t, s]) => [t, [...s][0]]),
  );
}

/** Die Prüfung X1. */
function angesprochene(ctx) {
  const { welt, st } = ctx;
  const formen = anredeformen();
  const namen = Object.keys(formen).map((n) =>
    n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  );
  const anrede = namen.length
    ? new RegExp(
        `(?:,\\s*(${namen.join("|")})(?=\\s*[.!?…]|\\s*$)|^(${namen.join("|")}),)`,
        "g",
      )
    : null;
  return {
    zeile(z) {
      if (OHNE_PLATZ.has(z.wer)) return;
      // Bedingungen der Figuren mit den Ink-Variablen dieser Zeile (wer im Gespräch hereinkommt, ist da).
      const jetztStand = {
        ...st,
        vars: { ...st.vars, ...inkVariablen(z.geschichte) },
      };
      const jetzt = sprecherDer(
        welt,
        jetztStand,
        z.karte,
        objekteJetzt(welt, jetztStand, z.karte),
        true,
      );
      const mit = begleiter(welt, jetztStand, z.karte);
      // „Und Juno sagt, ihr geht schon Freitag“: Nennt die Zeile eine andere Figur mit Namen, ist
      // „ihr“ der Held und diese Figur, auch wenn sie nicht da ist (kein Fund).
      const nennt = Object.keys(formen).some(
        (n) => formen[n] !== z.wer && new RegExp(`\\b${n}\\b`).test(z.text),
      );
      if (PLURAL.test(z.text) && !nennt) {
        const andere = new Set([...jetzt, ...mit].filter((n) => n !== z.wer));
        const hoerende = 1 + andere.size; // der Held und wer sonst da ist
        if (hoerende < MIN_HOERENDE)
          ctx.melde({
            pruefung: "X1",
            typ: "mehrzahl",
            schluessel: `${z.stelle}|${z.karte}`,
            stelle: z.stelle,
            karte: z.karte,
            text: z.text,
          });
      }
      for (const m of anrede ? z.text.matchAll(anrede) : []) {
        const name = m[1] || m[2];
        const figur = formen[name];
        if (figur === z.wer || jetzt.has(figur) || mit.has(figur)) continue;
        ctx.melde({
          pruefung: "X1",
          typ: "name",
          schluessel: `${z.stelle}|${z.karte}|${figur}`,
          stelle: z.stelle,
          karte: z.karte,
          text: z.text,
          extra: `${name} (${figur}) nicht da`,
        });
      }
    },
  };
}

module.exports = { angesprochene, anredeformen, PLURAL };
