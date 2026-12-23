// Pfeil in den Lücken zwischen zwei Hauptquests („Was jetzt?“), Teil von pfeilziel.cjs.
//
// Warum: Probelauf Akt 2 (23.12.2026). Nach der Einladung zeigten „Was jetzt?“ und Pfeil auf den Bus
// nach Silicon Bay; wer von der Brücke kam, stand aber zuerst am Halt nach Riverton zwei Felder
// daneben und bekam nur diesen Bus angeboten. pfeilziel.cjs sah das nicht: Es prüfte nur
// Questschritte, keine Lücken, und nur das Ziel selbst, nicht die Haltestelle auf dem Weg dorthin.
//
// Geprüft je Lücke (HAUPTLUECKEN in app/src/abenteuer/oberwelt/wasjetzt.ts), deren Ziel auf einem Weg
// liegt, zu dem eine Haltestelle führt (Dialogauslöser, an dem ein Übergang dieses Wegs ankommt, wie
// oberwelt/zielwege.ts): Der Auslöser des Pfeils und jeder andere Reiseauslöser im Umkreis NAH müssen
// mit dem Stand der Lücke in wenigen Gesprächen zum Ziel fahren.
// Abhängigkeiten: gesamtsimulation-dialoge.cjs, bedingung.cjs; der Prüfstand kommt von pfeilziel.cjs.
"use strict";
const fs = require("fs");
const path = require("path");
const { erfuellt } = require("./bedingung.cjs");

const WASJETZT = path.join(
  __dirname,
  "../../app/src/abenteuer/oberwelt/wasjetzt.ts",
);
const EINTRAG =
  /\[\s*"([\w.]+)",\s*"([\w.]+)",\s*"(\w+)",\s*"([\w.]+)",?\s*\]/g;
const KACHEL = 16;
/** So nah (Felder) liegt ein zweiter Halt, den man für den des Pfeils halten kann. */
const NAH = 4;

/** Die Lücken aus wasjetzt.ts: [{ vor, nach, text, karte }]. */
function liesLuecken(quelle = fs.readFileSync(WASJETZT, "utf8")) {
  return [...quelle.matchAll(EINTRAG)].map(([, vor, nach, text, karte]) => ({
    vor,
    nach,
    text,
    karte,
  }));
}

/** Steht der Spieler in dieser Lücke? Wie hauptluecke in wasjetzt.ts. */
function inLuecke(st, l) {
  const q = (k) => st.staende.find((s) => s.k === k);
  return q(l.vor)?.fertig === true && q(l.nach) === undefined;
}

/** Der Auslöser eines Orts auf einer Karte: der mit passender Karte vor dem ohne Karte. */
function ausloeserAuf(ort, karte, name) {
  const passende = ort.ausloeser.filter((a) => a.name === name);
  return (
    passende.find((a) => a.karte === karte) || passende.find((a) => !a.karte)
  );
}

/** Haltestellen zur Karte `ziel`: Dialogauslöser, an denen ein Übergang von dort ankommt. */
function haltestellenZu(welt, ziel) {
  const ort = welt.karteZuOrt[ziel];
  return (ort?.ausloeser || []).flatMap((a) => {
    if (a.art !== "uebergang" || a.karte !== ziel || !a.ziel) return [];
    const dort = welt.karteZuOrt[a.ziel.karte];
    const halt = dort && ausloeserAuf(dort, a.ziel.karte, a.ziel.ausloeser);
    return halt?.art === "dialog" ? [{ karte: a.ziel.karte, halt }] : [];
  });
}

/** Fährt der Dialog des Knotens irgendwohin (reise(…) im Knoten oder einem, zu dem er springt)? */
function faehrt(quelle, knoten, tiefe = 2) {
  const teil = quelle.split(new RegExp(`^=== ${knoten} ===$`, "m"))[1];
  const text = teil?.split(/^=== /m)[0] || "";
  if (/~ reise\(/.test(text)) return true;
  if (tiefe === 0) return false;
  return [...text.matchAll(/-> (\w+)/g)].some(
    ([, k]) => k !== "END" && faehrt(quelle, k, tiefe - 1),
  );
}

/** Der Halt des Pfeils und die Reiseauslöser in seiner Nähe: [{ name, dialog }]. */
function halteBei(welt, karte, halt, lies) {
  const ort = welt.karteZuOrt[karte];
  const felder = (name) =>
    welt.objekte[karte]
      .filter((o) => o.name === name)
      .map((o) => [o.x / KACHEL, o.y / KACHEL]);
  const eigene = felder(halt.name);
  const nah = (name) =>
    felder(name).some(([x, y]) =>
      eigene.some(
        ([a, b]) => Math.max(Math.abs(a - x), Math.abs(b - y)) <= NAH,
      ),
    );
  const namen = new Set(welt.objekte[karte].map((o) => o.name));
  return [...namen].flatMap((name) => {
    const a = ausloeserAuf(ort, karte, name);
    if (a?.art !== "dialog" || !nah(name)) return [];
    const [datei, knoten] = a.dialog.split(".");
    return name === halt.name || faehrt(lies(datei), knoten) ? [a] : [];
  });
}

/**
 * Die Funde aller Lücken. `staende`: Stand je Lücke (text → Stand); `gespraeche(stand, dialog, fertig)`
 * spricht den Auslöser mehrmals an und sagt, ob `fertig(folgen)` je eintrat.
 */
function pruefeLuecken(welt, staende, lies, gespraeche) {
  const funde = [];
  for (const l of liesLuecken()) {
    const stand = staende.get(l.text);
    if (!stand) continue;
    for (const { karte, halt } of haltestellenZu(welt, l.karte))
      for (const a of halteBei(welt, karte, halt, lies)) {
        if (a.wenn && !erfuellt(a.wenn, stand.vars)) continue;
        if (!gespraeche(stand, a.dialog, (f) => f.reise?.karte === l.karte))
          funde.push(
            `wasJetzt.${l.text}: ${karte}.${a.name} (${a.dialog}) fährt nicht nach ${l.karte}, der Pfeil zeigt aber dorthin`,
          );
      }
  }
  return funde;
}

module.exports = {
  liesLuecken,
  inLuecke,
  haltestellenZu,
  halteBei,
  pruefeLuecken,
};
