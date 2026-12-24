// Uhrsprung (Verifizierer, 24.12.2026, Teil 128): Stellt ein Gespräch die Uhr (#uhr:morgen) und bleibt der
// Held danach auf derselben Karte, steht dort weiter, wer zur Stunde des Betretens da war: Die App
// stellt Figuren nur beim Kartenwechsel nach der Uhr auf (regeln/auftritt.ts, aufstellungsstunde).
// Warum: In der Capital Arena wartete der Held um drei Uhr nachts bis zum Morgen, und die Halle blieb
// leer, ohne Turnierleiterin. Die Gesamtsimulation rechnet mit der neuen Stunde und merkte es nicht.
//
// Der Lauf spielt die Gesamtsimulation und vergleicht nach jedem Dialog, der die Uhr verstellt und auf
// der Karte endet, die Aufstellung zur alten mit der zur neuen Stunde. Funde:
// - ziel: Eine Person, die ein laufender Questschritt braucht, fehlt nur wegen der alten Stunde.
// - leer: Niemand steht da, obwohl zur neuen Stunde mindestens LEER_AB Personen da wären.
// `--alle` nennt auch die übrigen Fehlenden (Hinweis). Sinnvoll mit einer Ankunft in der Nacht:
//   SIM_STUNDE=3 SIM_ANKUNFT=3 node pipeline/abenteuer/uhrsprung-lauf.cjs [--sekunden 2700] [--alle]
// Der Held sitzt nicht fest: Hinaus und wieder hinein oder „Warten …“ stellt die Karte neu auf.
// Abhilfe: `aufstellung` an der Karte (orte.json: Stunde, zu der die Ankunft endet) oder die Uhr vor dem
// Kartenwechsel stellen (halleTuer: `wenn` mit der Stunde).
// Rückgabewert 1, wenn es Funde gibt. Dauertest: pipeline/tests/test_abenteuer_uhrsprung.py.
"use strict";
const fs = require("fs");
const path = require("path");
const { ladeWelt, neuerStand, objekteJetzt, zufall, gilt, nachBetreten } = require("./gesamtsimulation-regeln.cjs");
const { erkunde, nachholen, rueckkehr, SCHRITTE } = require("./gesamtsimulation.cjs");
const { zielobjekte } = require("./gesamtsimulation-uhr.cjs");

const ORTE = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "..", "inhalte", "abenteuer", "orte.json"), "utf8"),
).orte;
const MILLISEKUNDEN = 1000;
/** Ab so vielen Fehlenden gilt eine sonst leere Karte als Fund. */
const LEER_AB = 3;
/** Geprüfte Stellen „Knoten|Karte“ → Grund. */
const GEPRUEFT = {
  "cedar-creek-bibliothek.lesesaal_morgen|cedarCreek.bibliothek":
    "Der nächste Schritt ist der Bus draußen (Umweg zum Coach); wer zurückkommt, findet Mrs. Okafor am Platz.",
};

/** Dialog eines Übergangs → seine Angaben (Ziel, `nachher`, `wenn`). */
const UEBERGANG = new Map(
  ORTE.flatMap((o) => o.ausloeser.filter((a) => a.art === "uebergang" && a.dialog && a.ziel).map((a) => [a.dialog, a])),
);

/** Stunde, nach der die App eine Karte bei der Ankunft aufstellt (`aufstellung`, regeln/auftritt.ts). */
function ankunftsstunde(st, karte, stunde) {
  const eintrag = ORTE.flatMap((o) => o.karten).find((k) => k.kennung === karte);
  return (eintrag?.aufstellung || []).find((a) => gilt(st, a.wenn))?.stunde ?? stunde;
}

/** Stunde des ersten Betretens mit SIM_ANKUNFT: `nachher` läuft in der Simulation vor dem Wechsel. */
function ankunftUm(st, karte) {
  const wert = process.env.SIM_ANKUNFT;
  return wert && !st.karteBesucht[karte] ? Number(wert) : st.stunde;
}

/** Sichtbare Figuren der Karte zur Stunde. Beispiel: capitalArena.halle, 3 → {} . */
function figurenUm(welt, st, karte, stunde) {
  const jetzt = st.stunde;
  st.stunde = stunde;
  try {
    const ort = welt.karteZuOrt[karte];
    const da = objekteJetzt(welt, st, karte).filter((o) => {
      if (o.typ !== "figur") return false;
      const f = ort.figuren.find((x) => x.kennung === `${ort.kennung}.${o.name}`);
      return !f?.wenn || gilt(st, f.wenn);
    });
    return new Set(da.map((o) => o.name));
  } finally {
    st.stunde = jetzt;
  }
}

/** Vergleicht beide Aufstellungen: { art, fehlen } oder null. */
function vergleiche(welt, st, karte, alt, neu) {
  const vorher = figurenUm(welt, st, karte, alt);
  const fehlen = [...figurenUm(welt, st, karte, neu)].filter((n) => !vorher.has(n));
  if (!fehlen.length) return null;
  const ziele = zielobjekte(welt, st, gilt);
  if (fehlen.some((n) => ziele.has(n))) return { art: "ziel", fehlen };
  return { art: vorher.size === 0 && fehlen.length >= LEER_AB ? "leer" : "hinweis", fehlen };
}

/** Der Mitleser: merkt die Stunde beim Betreten und prüft am Ende jedes Dialogs. */
function neuerPruefer(welt, st, funde) {
  let anfang = null;
  let betreten = { karte: st.karte, stunde: st.stunde };
  const merke = (w, s, karte) => {
    if (s === st) betreten = { karte, stunde: ankunftsstunde(s, karte, s.stunde) };
  };
  nachBetreten.unshift(merke);
  return {
    mitVorschau: true,
    beginn(knoten) {
      const u = UEBERGANG.get(knoten);
      const nachher = u?.nachher && (!u.wenn || gilt(st, u.wenn));
      // Mit `nachher` läuft der Dialog in der App schon auf der Zielkarte.
      anfang = nachher
        ? {
            knoten,
            karte: u.ziel.karte,
            stunde: ankunftsstunde(st, u.ziel.karte, ankunftUm(st, u.ziel.karte)),
            uebergang: null,
          }
        : { knoten, karte: st.karte, stunde: betreten.stunde, uebergang: u };
      anfang.uhr = st.stunde;
    },
    zeile() {},
    waehle(antworten) {
      return Math.floor(zufall(st) * antworten.length);
    },
    ende(knoten, folgen) {
      if (!anfang || st.vorschau || anfang.uhr === st.stunde || folgen.reise) return;
      const u = anfang.uebergang;
      if (u && (!u.wenn || gilt(st, u.wenn))) return; // wechselt danach die Karte
      const fund = vergleiche(welt, st, anfang.karte, anfang.stunde, st.stunde);
      const schluessel = `${knoten}|${anfang.karte}`;
      if (!fund || GEPRUEFT[schluessel]) return;
      const alt = funde.get(schluessel);
      if (!alt || (alt.art === "hinweis" && fund.art !== "hinweis"))
        funde.set(schluessel, { ...fund, schluessel, von: anfang.stunde, bis: st.stunde });
    },
  };
}

/** Ein Lauf bis zum Ende oder zur Frist; Rückgabe: Funde je Stelle. */
function lauf(startwert, sekunden) {
  const welt = ladeWelt();
  const st = neuerStand(startwert);
  const funde = new Map();
  st.leser = neuerPruefer(welt, st, funde);
  const frist = Date.now() + sekunden * MILLISEKUNDEN;
  erkunde(welt, st, frist);
  nachholen(welt, st, frist, SCHRITTE);
  rueckkehr(welt, st, frist, SCHRITTE);
  return { funde: [...funde.values()], abspann: st.abspann };
}

function hauptprogramm(liste) {
  const i = liste.indexOf("--sekunden");
  const ergebnis = lauf(1, i >= 0 ? Number(liste[i + 1]) : 2700);
  const offen = ergebnis.funde.filter((f) => f.art !== "hinweis");
  for (const f of liste.includes("--alle") ? ergebnis.funde : offen)
    console.log(`${f.art} ${f.schluessel}: ${f.von} → ${f.bis} Uhr, es fehlen ${f.fehlen.join(", ")}`);
  console.log(`Abspann: ${ergebnis.abspann ? "ja" : "nein"}`);
  console.log(`${offen.length} Funde`);
  return offen.length > 0 ? 1 : 0;
}

if (require.main === module) process.exitCode = hauptprogramm(process.argv.slice(2));

module.exports = { lauf, vergleiche, figurenUm };
