// Gesamtsimulation, Ergebnisse der Folgen eines Dialogs (aus gesamtsimulation-dialoge.cjs,
// Größengrenze 400 Zeilen, 8.12.2026): Partie, Runde, Partieform (Gedächtnisstellung, Simultan) und
// Einkauf, jeweils mit den Variablen, die die App danach setzt (regeln/dialogvariablen.ts,
// regeln/simultan.ts, regeln/muenzen.ts), dazu der Knoten der Rückmeldung nach dem Ergebnis
// (oberwelt/nachergebnis.ts). gesamtsimulation-dialoge.cjs ruft spieleFolge, rueckmeldeknoten und
// kaufeEin aus wendeFolgenAn.
"use strict";
const {
  gross,
  variablenname,
  melde,
  verdiene,
} = require("./gesamtsimulation-regeln.cjs");

const MUENZEN_STRASSENSIEG = 10;
const MUENZEN_BULLYSIEG = 40;
const MUENZEN_CLIQUE = 100;
const MUENZEN_RUNDE = 10;
const AUSGAENGE = ["abgebrochen", "niederlage", "remis", "sieg"];
// Wiederholpartien ohne Questbezug (Auftrag Hauptchat 11.12.2026): Die Simulation wählte bei Gus
// „Noch eine“ bei jedem Besuch, im Akt-3-Stand standen 171 Partien. Nach so vielen Siegen gegen
// einen Gegner, den keine Quest nennt und der kein Bully ist, wählt sie eine andere Antwort, wenn
// es eine gibt (wie ein Spieler, der „Guten Appetit“ sagt; gesamtsimulation-dialoge.cjs,
// erlaubteWahlen). Der erste Sieg kommt ohne Chaos erst in der vierten Partie (AUSGAENGE), deshalb
// zählt die Grenze Siege und nicht Partien. Die Partie einfach auszulassen ging nicht: Ink setzt
// beim Wählen schon Merker (buckSpielt), die erst Partie und Rückmeldung zurücksetzen.
const SIEGE_OHNE_QUEST = 3;

/**
 * Lehrpartie wie die App (regeln/lehrpartie.ts): gewonnen, nur zwei Variablen, keine Quest, keine
 * Münzen, keine Zähler.
 */
function spieleLehrpartie(welt, st, b) {
  if (!welt.begegnungen.has(b)) st.meldungen.add(`Begegnung fehlt: ${b}`);
  st.vars.lehrpartieGespielt = true;
  st.vars.lehrpartieAusgang = "sieg";
  st.vars.lehrpartieEnde = "variante";
  return "sieg";
}

function spielePartie(welt, st, b) {
  if (!welt.begegnungen.has(b)) st.meldungen.add(`Begegnung fehlt: ${b}`);
  if (st.vars.lehrpartieGespielt) st.vars.lehrpartieGespielt = false;
  const n = (st.partien[b] = (st.partien[b] || 0) + 1);
  // Folge der Partien mit Karte (farbzaehlung.cjs: Anteil Weiß je Akt, 10.12.2026).
  (st.partienfolge = st.partienfolge || []).push({ begegnung: b, karte: st.karte });
  const a = st.chaos
    ? st.chaos.ausgang(b)
    : AUSGAENGE[Math.min(n, AUSGAENGE.length) - 1];
  const name = variablenname(b);
  st.vars["ausgang" + name] = a;
  // Wirtschaft: nur der erste Sieg gegen einen Straßengegner (MUENZEN.strassensieg, regeln/muenzen.ts
  // strassensiegMuenzen; Entscheidung des Autors 8.12.2026: Revanchen bringen keine Münzen).
  const bully = welt.bully[b];
  if (bully) bullyErgebnis(welt, st, bully, a);
  else if (a === "sieg" && welt.rolle[b] === "strasse") {
    if (!st.vars["siege" + name]) verdiene(st, MUENZEN_STRASSENSIEG, "strasse");
  }
  if (welt.rolle[b] === "clubchef" && n === 1)
    st.zeitachse.push({ art: "clubkampf", begegnung: b });
  if (a === "sieg")
    st.vars["siege" + name] = (st.vars["siege" + name] || 0) + 1;
  // Remis gezählt wie in der App (regeln/dialogvariablen.ts): die Clubpartien gegen Rätselsteller
  // (14.12.2026) gelten mit siege… + remis… > 0 als bestanden.
  if (a === "remis")
    st.vars["remis" + name] = (st.vars["remis" + name] || 0) + 1;
  // Niederlagen in Folge gegen den Clubchef wie in der App (regeln/niederlagenserie.ts).
  if (b.endsWith(".clubkampf") && a !== "abgebrochen")
    st.vars["serie" + name] = a === "niederlage" ? (st.vars["serie" + name] || 0) + 1 : 0;
  // Begrenzte Gegner merken: Erst dann schaut die Simulation bei Wahlen voraus (erlaubteWahlen).
  if (wiederholungBegrenzt(welt, st, b)) (st.gekappt = st.gekappt || new Set()).add(b);
  // Wie die App (regeln/dialogvariablen.ts, seit 8.12.2026): jede zu Ende gespielte Partie.
  if (a !== "abgebrochen")
    st.vars["partien" + name] = (st.vars["partien" + name] || 0) + 1;
  if (b.endsWith(".clubkampf") && (a === "sieg" || a === "remis")) {
    const nadel = "nadel" + gross(b.split(".")[0]);
    st.vars[nadel] = Math.max(st.vars[nadel] || 0, a === "sieg" ? 2 : 1);
  }
  if (a !== "abgebrochen")
    melde(welt, st, { art: "partie", begegnung: b, ausgang: [a] });
  return a;
}

/**
 * Bullies wie die App (regeln/bullies.ts, regeln/muenzen.ts): Münzen nur für den ersten Sieg je
 * Bully, gleich über welche Fassung der Begegnung (Vorgabe, 3 + 2); Sieg, Niederlagen und Clique.
 */
function bullyErgebnis(welt, st, name, a) {
  // Wie die App (regeln/bullies.ts, gruppenMuenzen, 14.12.2026): einzeln keine Münzen, einmal
  // MUENZEN.bullysieg, sobald die drei Bullies dieses Orts (Anführer, zwei Mitläufer) geschlagen sind.
  const clique = Object.keys(welt.bullyOrt).filter((n) => welt.bullyOrt[n] === welt.bullyOrt[name]);
  const vorher = clique.every((n) => st.vars["bully" + n + "Besiegt"]);
  if (a === "sieg") st.vars["bully" + name + "Besiegt"] = true;
  if (!vorher && clique.every((n) => st.vars["bully" + n + "Besiegt"]))
    verdiene(st, MUENZEN_BULLYSIEG, "strasse");
  if (a === "niederlage") {
    const n = "bully" + name + "Niederlagen";
    st.vars[n] = (st.vars[n] || 0) + 1;
  }
  const alle = [...new Set(Object.values(welt.bully))];
  if (
    st.vars.bullyCliqueBesiegt ||
    !alle.every((x) => st.vars["bully" + x + "Besiegt"])
  )
    return;
  st.vars.bullyCliqueBesiegt = true;
  // Mit „Kühler Kopf“ im Besitz Münzen statt der Karte (cliqueMuenzen in regeln/bullies.ts).
  if ((st.karten.kuehlerKopf || 0) > 0) verdiene(st, MUENZEN_CLIQUE, "strasse");
}

/** Wie die App (regeln/dialogvariablen.ts): Nach jeder gespielten Runde gilt sie als versucht. */
function setzeVersucht(st, k) {
  const teile = k.split(".");
  const name = teile[teile.length - 1];
  st.vars[name + "Versucht"] = true;
  st.vars[teile.slice(0, -1).join("") + gross(name) + "Versucht"] = true;
}

function spieleRunde(welt, st, r) {
  const n = (st.runden[r] = (st.runden[r] || 0) + 1);
  setzeVersucht(st, r);
  if (st.chaos ? !st.chaos.bestanden(r) : n < 2) return "nicht bestanden";
  const teile = r.split("."),
    name = teile.pop();
  // Proben (`einmal`, regeln/rueckweg.ts rundenmuenzen) bringen keine Münzen.
  if (!st.rundeBezahlt?.has(r) && !welt.rundenEinmal.has(r))
    verdiene(st, MUENZEN_RUNDE, "runde");
  (st.rundeBezahlt = st.rundeBezahlt || new Set()).add(r);
  st.vars[name + "Bestanden"] = true;
  st.vars[teile.join("") + gross(name) + "Bestanden"] = true;
  melde(welt, st, { art: "aufgaben", runde: r });
  return "bestanden";
}

/**
 * Gedächtnisstellung oder Simultan (Runde 6): erst nicht bestanden, dann bestanden, wie Runden;
 * setzt Kurz- und Langform von <name>Bestanden, beim Simultan auch <name>Punkte, und meldet das
 * Quest-Ereignis „aufgaben“ (app/src/abenteuer/regeln/simultan.ts, Oberwelt.tsx). Keine Münzen.
 */
function spielePartieform(welt, st, k) {
  const n = (st.runden[k] = (st.runden[k] || 0) + 1);
  const bestanden = !(st.chaos ? !st.chaos.bestanden(k) : n < 2);
  setzeVersucht(st, k);
  // Simultan: Die App setzt nach jedem Brett dessen Ausgang (ausgang…); hier alle auf einmal.
  for (const b of welt.simultanBretter[k] || [])
    st.vars["ausgang" + variablenname(b)] = bestanden ? "sieg" : "niederlage";
  if (!bestanden) return "nicht bestanden";
  const teile = k.split("."),
    name = teile.pop();
  st.vars[name + "Bestanden"] = true;
  st.vars[teile.join("") + gross(name) + "Bestanden"] = true;
  st.vars[name + "Punkte"] = 1;
  melde(welt, st, { art: "aufgaben", runde: k });
  return "bestanden";
}

/**
 * Einkauf mit echten Preisen (regeln/muenzen.ts, kaufe): Der Chaos-Spieler wählt selbst
 * (st.chaos.kaufe), der gründliche Spieler kauft jeden Gegenstand, den er bezahlen kann, keine Karten.
 * Gegenstände gibt es nur einmal (kaufhindernis „schonDa“).
 */
function kaufeEin(st, laden) {
  const waren = st.chaos
    ? st.chaos.kaufe(laden.angebot)
    : laden.angebot.filter((w) => w.art === "gegenstand");
  for (const w of waren) {
    if (w.art === "gegenstand" && st.besitz.has(w.kennung)) continue;
    if (st.muenzen < w.preis) {
      if (!st.chaos && w.art === "gegenstand") st.zuTeuer.add(w.kennung);
      continue;
    }
    verdiene(st, -w.preis, "laden");
    if (w.art === "gegenstand") st.besitz.add(w.kennung);
    else st.karten[w.kennung] = (st.karten[w.kennung] || 0) + 1;
  }
}

/** Runde, Partieform oder Partie aus den Folgen; Rückgabe { art, kennung, ausgang } oder null. */
/**
 * Wird diese Partie nicht mehr gespielt? Nur Begegnungen ohne Quest und ohne Bully, ab
 * SIEGE_OHNE_QUEST Siegen. Beispiel: „ironwood.gus“ nach drei Siegen → true; „ironwood.clubkampf“ nie.
 */
function wiederholungBegrenzt(welt, st, b) {
  if (welt.questBegegnungen.has(b) || welt.bully[b]) return false;
  return (st.vars["siege" + variablenname(b)] || 0) >= SIEGE_OHNE_QUEST;
}

function spieleFolge(welt, st, f) {
  if (f.runde)
    return {
      art: "runde",
      kennung: f.runde,
      ausgang: spieleRunde(welt, st, f.runde),
    };
  if (f.partieform) {
    const ausgang = spielePartieform(welt, st, f.partieform);
    return { art: "partieform", kennung: f.partieform, ausgang };
  }
  if (f.lebendschach)
    return { art: "lebendschach", kennung: f.lebendschach, ausgang: "gewonnen" };
  if (f.partie)
    return {
      art: f.lehrpartie ? "lehrpartie" : "partie",
      kennung: f.partie,
      ausgang: (f.lehrpartie ? spieleLehrpartie : spielePartie)(welt, st, f.partie),
    };
  return null;
}

/** Der Knoten der Rückmeldung: `danach` aus den Daten, sonst der Dialog, der begann; nicht nach Abbruch. */
function rueckmeldeknoten(welt, f, ergebnis) {
  if (ergebnis.ausgang === "abgebrochen") return null;
  if (ergebnis.art === "lebendschach") return welt.lebendschachEnde[ergebnis.kennung] || null;
  const danach =
    ergebnis.art === "runde"
      ? welt.rundenDanach[ergebnis.kennung]
      : ergebnis.art === "partie" || ergebnis.art === "lehrpartie"
        ? welt.begegnungDanach[ergebnis.kennung]
        : null;
  return danach || f.knoten || null;
}

module.exports = { kaufeEin, spieleFolge, rueckmeldeknoten, bullyErgebnis, wiederholungBegrenzt };
