// Zeitbrücken in der Gesamtsimulation (Auftrag 9.12.2026, docs/spiel/auftraege/zeitbruecken_09-12.md).
//
// Warum: Die App startet die Ereignisse aus inhalte/abenteuer/zeitbruecken.json (Joes Anruf, Mamas
// Weihnachtsfrage, Sams Einladung) erst nach etwa einer Minute freiem Spiel. Die Simulation kennt
// keine Spielzeit; ohne diesen Haken liefe sie nach den Studientagen in Ironwood im Kreis, bis sie
// zufällig zu Mama nach Hause käme (erster Lauf 9.12.2026: Akt 3 nie erreicht).
// Näherung: Beim Betreten einer Karte gilt die Minute als vergangen; gilt dann die Bedingung eines
// Eintrags, läuft sein Dialog an Ort und Stelle, mit seinen Folgen (Reise, Variablen).
//
// Abhängigkeiten: gesamtsimulation-regeln.cjs (gilt, nachBetreten), gesamtsimulation-dialoge.cjs
// (dialog, wendeFolgenAn; Kreis, deshalb wie die Blickpunkte am Ende von -dialoge.cjs geladen).
"use strict";
const fs = require("fs");
const path = require("path");
const { betrete, gilt, nachBetreten } = require("./gesamtsimulation-regeln.cjs");
const { dialog, wendeFolgenAn } = require("./gesamtsimulation-dialoge.cjs");

const DATEI = path.join(__dirname, "..", "..", "inhalte", "abenteuer", "zeitbruecken.json");

/** Die Einträge der Zeitbrücken (leer, wenn die Datei fehlt). */
function eintraege() {
  if (!fs.existsSync(DATEI)) return [];
  return JSON.parse(fs.readFileSync(DATEI, "utf8")).eintraege || [];
}
const EINTRAEGE = eintraege();

/**
 * Nach dem Betreten von `karte`: der erste fällige Eintrag läuft (höchstens einer je Betreten, wie
 * die App, die nach dem Dialog neu zählt). Beispiel: studientageGesehen, nicht joeAngerufen →
 * ironwood-aussen.joe_ruft_an, danach reist {held} mit Mama nach Ironwood.
 */
function zeitbruecke(welt, st, karte) {
  // Feld „karte“ (S4, regeln/zeitbruecken.ts): gezählt und ausgelöst wird dann nur dort.
  // Feld „orte“ (Befund des Autors 20.12.2026): nur auf Karten dieser Orte.
  const ortOk = (e) => !e.orte || e.orte.includes(String(karte).split(".")[0]);
  const faellig = EINTRAEGE.find((e) => (!e.karte || e.karte === karte) && ortOk(e) && gilt(st, e.wenn));
  if (!faellig) return;
  const folgen = dialog(welt, st, faellig.dialog);
  wendeFolgenAn(welt, st, folgen, null, () => true);
}
nachBetreten.push(zeitbruecke);

/** So viele Schritte ohne Fortschritt, dann folgt der Spieler dem Zielhinweis. */
const RUHE_ZIELHINWEIS = 300;

/**
 * Wartet ein Eintrag mit `orte` und der Spieler läuft woanders im Kreis, geht er an den ersten Ort.
 * Warum (1.1.2027): Nach den Studientagen fuhr er gleich zurück nach Ironwood. Joes Anruf kommt dort
 * nicht, und er holte Akt 3 und 4 vor dem Ende von Akt 2 nach. Im Spiel zeigt der Pfeil nach Hause
 * (quests.json, Umweg „studientageGesehen und nicht joeAngerufen“).
 */
function folgeZielhinweis(welt, st) {
  if (st.ruhe !== RUHE_ZIELHINWEIS) return;
  const ort = String(st.karte).split(".")[0];
  const e = EINTRAEGE.find((x) => x.orte && !x.orte.includes(ort) && gilt(st, x.wenn));
  const ziel = e && welt.orte.find((o) => o.kennung === e.orte[0]);
  if (ziel) betrete(welt, st, (ziel.karten.find((k) => !k.innen) || ziel.karten[0]).kennung);
}

module.exports = { zeitbruecke, folgeZielhinweis, EINTRAEGE };
