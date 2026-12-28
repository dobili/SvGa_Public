// Begleitung lückenlos: Wer mit {held} unterwegs ist (Juno, Mama), kommt nur dort dazu oder geht nur
// dort fort, wo ein Dialog, eine Reise oder ein Auftritt es erzählt.
//
// Zweck: Befund des Autors (22.12.2026): Nach dem Ende von Akt 1 wollte Juno mit {held} nach
// Riverton. In Maple Falls stand sie aber wieder am Schachclub, {held} ging allein durch Park und
// Zedernpfad, und in Cedar Creek lief sie plötzlich mit. Begleiter hängen an der Variable
// `begleiter` und an orte.json je Ort (regeln/gefolge.ts); an der Grenze zweier Orte entstehen so
// Lücken, die keine Prüfung sah (anwesenheit.py zählt mögliche Begleiter überall als da).
// Verfahren: Die Gesamtsimulation spielt das Spiel. Bei jedem neuen Stand der Begleitung (Variablen
// aus den Bedingungen) wird der Stand festgehalten; dann geht die Prüfung jeden offenen Übergang zu
// Fuß ab, der von der Karte des Helden aus erreichbar ist, spielt seinen Dialog und den Eingang der
// Zielkarte und vergleicht die Begleiter davor und danach.
// Befunde:
//   weg     Figur kommt an einem Übergang dazu oder fehlt danach, und kein Dialog dort nennt sie
//   dialog  Figur kommt in einem Gespräch dazu oder geht, und keine Zeile nennt sie
//   wartet  eine Zeile sagt, die Figur warte anderswo, während sie mitgeht
//   einsteigen  der Held steigt ein (#fahrzeug:ROUTE>abfahrt:held,…), die Begleitung fehlt in der Liste
//           und bliebe an der Haltestelle stehen (Foto des Autors, Cedar Creek, 22.12.2026)
//   reise   Text gegen Begleitung vor und nach einer Fahrt (begleitluecke-reise.cjs)
//
// Aufruf aus dem Hauptordner:
//   node pipeline/abenteuer/begleitluecke-lauf.cjs [--startwerte 1] [--sekunden 900] [--alle]
// Ausgabe: je Fund Schlüssel, Stand (gesetzte Merker) und Text; mit --alle auch GEPRUEFT und OFFEN.
// Rückgabewert 1, wenn es neue Funde gibt.
// Dauertest: pipeline/tests/test_abenteuer_begleitluecke.py (Regeln immer, Lauf mit ABENTEUER_SIMULATION=1).
// Abhängigkeiten: gesamtsimulation.cjs, gesamtsimulation-regeln.cjs, gesamtsimulation-dialoge.cjs,
// anwesenheit-lauf.cjs (begleiter), begleitluecke-geprueft.cjs.
"use strict";
const { ladeWelt, neuerStand, objekteJetzt, zufall, gilt } = require("./gesamtsimulation-regeln.cjs");
const { erkunde, nachholen, rueckkehr, SCHRITTE } = require("./gesamtsimulation.cjs");
const { dialog } = require("./gesamtsimulation-dialoge.cjs");
const { begleiter, sprecherDer } = require("./anwesenheit-lauf.cjs");
const { GEPRUEFT, EINMAL, OFFEN } = require("./begleitluecke-geprueft.cjs");
const { reisefunde } = require("./begleitluecke-reise.cjs");

const MILLISEKUNDEN = 1000;
/** Wie der Text die Begleiter nennt. */
const NAMEN = { juno: /\bJuno\b/, mutter: /\bMama\b/ };
/** „Juno wartet am Steg“: Die Figur ist laut Text anderswo. */
const WARTET = /\b(Juno|Mama) wartet (schon )?(in|im|am|an|auf|vor|bei|hinter|unten|oben|draußen)\b/;
const WARTET_NAME = { Juno: "juno", Mama: "mutter" };
/** Variablennamen in einer Bedingung (ohne die Wörter der Sprache). */
const WORT = /[A-Za-z][A-Za-z0-9]*/g;
const SPRACHE = new Set(["und", "oder", "nicht", "true", "false"]);

/** Die Merker, an denen Begleitung hängt: `begleiter` und alle Bedingungen aus orte.json. */
function merker(welt) {
  const namen = new Set(["begleiter"]);
  for (const ort of welt.orte)
    for (const b of ort.begleiter || [])
      for (const wenn of [b.wenn, ...Object.values(b.wenn_karte || {})])
        for (const w of (wenn || "").match(WORT) || []) if (!SPRACHE.has(w)) namen.add(w);
  return [...namen].sort();
}

/** Kurzbild des Stands: welche Merker stehen. Beispiel: „begleiter=juno endeAkt1Gesehen“. */
function kurzbild(st, namen) {
  return namen
    .filter((n) => st.vars[n])
    .map((n) => (st.vars[n] === true ? n : `${n}=${st.vars[n]}`))
    .join(" ");
}

/** Die Zeile mit ihrem Sprecher davor: Wer spricht, ist genannt. Beispiel: „juno: Komm!“. */
function mitSprecher(text, tags) {
  const tag = (tags || []).map((t) => t.trim()).find((t) => t.startsWith("sprecher:"));
  return `${tag ? tag.slice("sprecher:".length) : "erzaehler"}: ${text.trim()}`;
}

/**
 * Steht die Figur nach dem Wechsel auf dieser Karte an ihrem Platz (orte.json)? Dann ist sie noch im
 * Bild und nur nicht mehr hinter dem Helden. Beispiel: Juno und Mama in der Capital Arena.
 */
function stehtHier(welt, st, karte, wer) {
  return sprecherDer(welt, st, karte, objekteJetzt(welt, st, karte), true).has(wer);
}

/** Der Stand mit eigenen Kopien aller Sammlungen (Objekte, Listen, Mengen), auch der inneren. */
function eigeneSammlungen(st) {
  return Object.fromEntries(
    Object.entries(st).map(([name, wert]) => [name, wert === st.leser ? wert : kopie(wert)]),
  );
}

/** Tiefe Kopie aus Mengen, Listen und einfachen Objekten; Funktionen und andere Klassen bleiben. */
function kopie(wert) {
  if (wert instanceof Set) return new Set(wert);
  if (Array.isArray(wert)) return wert.map(kopie);
  if (wert === null || typeof wert !== "object" || Object.getPrototypeOf(wert) !== Object.prototype) return wert;
  return Object.fromEntries(Object.entries(wert).map(([name, w]) => [name, kopie(w)]));
}

/**
 * Eine Probebühne: eigene Welt und ein eigener Stand, auf dem Übergangsdialoge laufen, ohne den
 * Spielverlauf zu ändern. Die Geschichten einer Welt sind fest an einen Stand gebunden
 * (gesamtsimulation-dialoge.cjs, geschichte); deshalb eine eigene Welt und immer dasselbe Objekt.
 */
function probebuehne() {
  const buehne = { welt: ladeWelt(), st: neuerStand(1), zeilen: [] };
  const leser = {
    mitVorschau: true,
    beginn() {},
    zeile(text, tags) {
      if (!buehne.st.vorschau) buehne.zeilen.push(mitSprecher(text, tags));
    },
    waehle: (antworten) => Math.floor(zufall(buehne.st) * antworten.length),
    ende() {},
  };
  /**
   * Stellt die Bühne auf den Stand `st` und die Karte, mit leeren Zeilen. Alle Sammlungen sind Kopien
   * (28.12.2026): Partien, Runden und besuchte Orte waren geteilt, jede Probe veränderte den Spielverlauf.
   */
  buehne.stelle = (st, karte) => {
    Object.assign(buehne.st, {
      ...eigeneSammlungen(st),
      meldungen: new Set(),
      zeitachse: [],
      folgen: {},
      leser,
      karte,
    });
    buehne.zeilen = [];
  };
  return buehne;
}

/** Der Eingangsdialog einer Karte, dessen Bedingung gilt, oder null. */
function eingang(welt, st, karte) {
  const k = (welt.karteZuOrt[karte]?.karten || []).find((x) => x.kennung === karte);
  const liste = Array.isArray(k?.eingang) ? k.eingang : k?.eingang ? [k.eingang] : [];
  return liste.find((e) => e.dialog && gilt(st, e.wenn))?.dialog ?? null;
}

/** Wer kommt von `vor` nach `nach` dazu, wer fehlt? Ausgabe: [{ wer, art: "dazu" | "fort" }]. */
function wechsel(vor, nach) {
  return [
    ...[...nach].filter((n) => !vor.has(n)).map((wer) => ({ wer, art: "dazu" })),
    ...[...vor].filter((n) => !nach.has(n)).map((wer) => ({ wer, art: "fort" })),
  ];
}

/** Spricht die Figur, oder nennt eine Zeile sie (NAMEN, sonst der Kurzname mit großem Anfang)? */
function nennt(zeilen, wer) {
  const muster = NAMEN[wer] || new RegExp(`\\b${wer[0].toUpperCase()}${wer.slice(1)}\\b`);
  return zeilen.some((z) => z.startsWith(`${wer}: `) || muster.test(z));
}

/** Ist dieser Wechsel im Stand schon einmal erzählt (EINMAL)? Danach kommt oder geht sie ohne Zeile. */
function schonErzaehlt(st, von, nach, art) {
  return EINMAL.some(
    (e) => von.startsWith(e.von) && nach.startsWith(e.nach) && e.art === art && st.vars[e.merker] === true,
  );
}

/** Ein Übergang zu Fuß im Stand `st`: Funde an dieser Grenze. */
function pruefeUebergang(buehne, st, karte, a) {
  const { welt } = buehne;
  const vor = begleiter(welt, st, karte);
  buehne.stelle(st, karte);
  // Der Dialog bringt den Helden selbst fort: eine Reise.
  if (a.dialog && dialog(welt, buehne.st, a.dialog).reise) return [];
  buehne.st.karte = a.ziel.karte;
  const nach = begleiter(welt, buehne.st, a.ziel.karte);
  const willkommen = eingang(welt, buehne.st, a.ziel.karte);
  if (willkommen) dialog(welt, buehne.st, willkommen);
  const zeilen = buehne.zeilen;
  return wechsel(vor, nach)
    .filter((w) => !nennt(zeilen, w.wer) && !schonErzaehlt(st, karte, a.ziel.karte, w.art))
    .filter((w) => w.art === "dazu" || !stehtHier(welt, buehne.st, a.ziel.karte, w.wer))
    .map((w) => ({
      schluessel: ["weg", `${karte}>${a.ziel.karte}`, w.wer, w.art].join("|"),
      text: zeilen.join(" / ").slice(0, 120) || "kein Dialog",
    }));
}

/**
 * Der Stand, mit dem der Held über den Übergang `a` ankommt: nach dessen Dialog und dem Eingang der
 * Zielkarte. Beispiel: vom Deich nach Port Delacroix → ankunftPortDelacroixGesehen. Bringt der Dialog
 * ihn selbst fort (Reise), kommt er auf diesem Weg nicht an: der Stand bleibt.
 */
function standNachAnkunft(buehne, st, karte, a) {
  buehne.stelle(st, karte);
  if (a.dialog && dialog(buehne.welt, buehne.st, a.dialog).reise) return st;
  buehne.st.karte = a.ziel.karte;
  const willkommen = eingang(buehne.welt, buehne.st, a.ziel.karte);
  if (willkommen) dialog(buehne.welt, buehne.st, willkommen);
  return { ...st, vars: { ...buehne.st.vars } };
}

/**
 * Alle Übergänge, die im Stand `st` zu Fuß erreichbar und offen sind (Breitensuche), je mit dem Stand,
 * den der Held dort hat. Mit `buehne` spielt der Weg dorthin seine Dialoge mit (28.12.2026: Die Prüfung
 * ging vom Deich nach Port Delacroix und zurück, ohne anzukommen, und vermisste Mama, die dort bleibt).
 */
function offeneUebergaenge(welt, st, buehne = null) {
  const gesehen = new Set([st.karte]);
  const reihe = [[st.karte, st]];
  const liste = [];
  while (reihe.length) {
    const [karte, dort] = reihe.shift();
    for (const a of SCHRITTE.wegeVon(welt, karte)) {
      const ziel = welt.karteZuOrt[a.ziel.karte];
      if (!ziel || ziel.art === "erinnerung" || !gilt(dort, a.wenn)) continue;
      liste.push([karte, a, dort]);
      if (gesehen.has(a.ziel.karte)) continue;
      gesehen.add(a.ziel.karte);
      reihe.push([a.ziel.karte, buehne ? standNachAnkunft(buehne, dort, karte, a) : st]);
    }
  }
  return liste;
}

/**
 * Derselbe Stand mit der Laterne aus Ednas Laden. Sie ist freiwillig, und die Simulation kauft sie nie;
 * ohne sie blieb der Steinbruch hinter Ironwood ungeprüft (23.12.2026).
 */
const mitLaterne = (st) => ({ ...st, besitz: new Set([...st.besitz, "laterne"]) });

/**
 * Woher eine Reise kommt, für den Schlüssel: der Knoten; aus einer Erinnerung nur die Datei, denn sie
 * endet je nach Antworten in verschiedenen Knoten mit derselben Rückkehr (23.12.2026: London endete mit
 * Startwert 1 in „schlussbild“, mit Startwert 2 in „rueckkehr“).
 */
const herkunft = (knoten) => (knoten.startsWith("erinnerung-") ? knoten.split(".")[0] : knoten);

/** Trägt einen Fund ein (je Schlüssel einmal, mit den Ständen, in denen er auftrat). */
function merke(funde, fund, bild) {
  const alt = funde.get(fund.schluessel) || { ...fund, staende: [] };
  if (!alt.staende.includes(bild)) alt.staende.push(bild);
  funde.set(fund.schluessel, alt);
}

/** Wer laut Tag einsteigt: „fahrzeug:bus>abfahrt:held,juno“ → ["held", "juno"]; sonst null. */
function einsteigende(tags) {
  const tag = (tags || []).map((t) => t.trim()).find((t) => /^fahrzeug:[^>]+>abfahrt:/.test(t));
  return tag ? tag.split(">abfahrt:")[1].split(",").map((n) => n.trim()) : null;
}

/** Sagt eine Zeile, dass die Figur hier bleibt? Beispiel: „Juno und Mama bleiben hier.“ → true. */
function bleibtHier(zeilen, wer) {
  const muster = NAMEN[wer];
  return Boolean(muster) && zeilen.some((z) => muster.test(z) && /\bbleib(t|en)\b/.test(z));
}

/** Übergangsdialog → Zielkarte: Nach dem Gespräch steht der Held dort. */
function zielkarten(welt) {
  const ziele = new Map();
  for (const ort of welt.orte)
    for (const a of ort.ausloeser || []) if (a.dialog && a.ziel?.karte) ziele.set(a.dialog, a.ziel.karte);
  return ziele;
}

/** Wer von Juno und Mama steht auf irgendeiner Karte dieses Orts an ihrem Platz? */
function imOrt(welt, st, karte) {
  const karten = (welt.karteZuOrt[karte]?.karten || []).map((k) => k.kennung);
  return new Set(Object.keys(NAMEN).filter((wer) => karten.some((k) => stehtHier(welt, st, k, wer))));
}

/**
 * Was der Held nach einer Reise bei der Ankunft liest (Eingang der Zielkarte), auf der Probebühne.
 * Beispiel: Ironwood, Kantine → „… mit dem Wagen, Juno auf der Rückbank“: Damit ist Juno genannt.
 */
function ankunftszeilen(buehne, st, karte) {
  buehne.stelle(st, karte);
  const willkommen = eingang(buehne.welt, buehne.st, karte);
  if (willkommen) dialog(buehne.welt, buehne.st, willkommen);
  return buehne.zeilen;
}

/** Der Mitleser des Spielverlaufs: Wechsel im Gespräch und „wartet“ während des Mitgehens. */
function mitleser(welt, st, namen, funde, buehne) {
  const ziele = zielkarten(welt);
  let offen = null;
  return {
    mitVorschau: true,
    beginn(knoten) {
      offen = { knoten, karte: st.karte, mit: begleiter(welt, st, st.karte), zeilen: [] };
    },
    zeile(text, tags) {
      if (!offen || st.vorschau) return;
      const sauber = text.trim();
      offen.zeilen.push(mitSprecher(text, tags));
      const drin = einsteigende(tags);
      if (drin) offen.drin = drin;
      if (drin?.includes("held"))
        for (const wer of offen.mit)
          if (!drin.includes(wer) && !bleibtHier(offen.zeilen, wer))
            merke(
              funde,
              { schluessel: ["einsteigen", offen.knoten, wer].join("|"), text: sauber },
              kurzbild(st, namen),
            );
      const treffer = WARTET.exec(sauber);
      const wer = treffer && WARTET_NAME[treffer[1]];
      if (!wer) return;
      (offen.wartet = offen.wartet || []).push({ wer, text: sauber });
    },
    waehle: (antworten) => Math.floor(zufall(st) * antworten.length),
    ende(knoten, folgen) {
      if (!offen) return;
      const bild = kurzbild(st, namen);
      const nach = begleiter(welt, st, folgen?.reise ? folgen.reise.karte : offen.karte);
      const ankunft = folgen?.reise ? ankunftszeilen(buehne, st, folgen.reise.karte) : [];
      if (folgen?.reise)
        for (const f of reisefunde({
          vor: offen.mit,
          nach,
          dort: imOrt(welt, st, folgen.reise.karte),
          zeilen: offen.zeilen,
          drin: offen.drin || null,
        }).filter((x) => x.art !== "dazu" || !nennt(ankunft, x.wer)))
          merke(
            funde,
            {
              schluessel: ["reise", `${herkunft(knoten)}>${folgen.reise.karte}`, f.wer, f.art].join("|"),
              text: offen.zeilen.join(" / ").slice(-220),
            },
            bild,
          );
      if (!folgen?.reise)
        for (const w of wechsel(offen.mit, nach))
          if (
            !nennt(offen.zeilen, w.wer) &&
            !(
              w.art === "fort" &&
              [offen.karte, ziele.get(knoten)].some((k) => k && stehtHier(welt, st, k, w.wer))
            )
          )
            merke(
              funde,
              { schluessel: ["dialog", knoten, w.wer, w.art].join("|"), text: offen.zeilen.slice(-1)[0] || "" },
              bild,
            );
      for (const w of offen.wartet || [])
        if (offen.mit.has(w.wer) && nach.has(w.wer))
          merke(funde, { schluessel: ["wartet", knoten, w.wer].join("|"), text: w.text }, bild);
      offen = null;
    },
  };
}

/**
 * Ein Lauf: spielt das Spiel und geht bei jedem neuen Stand der Begleitung alle Wege ab.
 * In `abgelaufen` landet der Startwert, wenn das Zeitbudget vor dem Ende aufgebraucht war.
 */
function lauf(startwert, sekunden, funde, abgelaufen = []) {
  const welt = ladeWelt();
  const st = neuerStand(startwert);
  const namen = merker(welt);
  const buehne = probebuehne();
  st.leser = mitleser(welt, st, namen, funde, buehne);
  const staende = new Set();
  const pruefe = () => {
    const bild = kurzbild(st, namen);
    if (staende.has(bild)) return false;
    staende.add(bild);
    const offen = offeneUebergaenge(welt, st, buehne);
    const bekannt = new Set(offen.map(([, a]) => a));
    const licht = mitLaterne(st);
    const dunkel = offeneUebergaenge(welt, licht, buehne).filter(([, a]) => !bekannt.has(a));
    for (const [karte, a, dort] of [...offen, ...dunkel])
      for (const f of pruefeUebergang(buehne, dort, karte, a)) merke(funde, f, bild);
    return false; // weiterspielen
  };
  const frist = Date.now() + sekunden * MILLISEKUNDEN;
  erkunde(welt, st, frist, 0, pruefe);
  nachholen(welt, st, frist, SCHRITTE);
  rueckkehr(welt, st, frist, SCHRITTE);
  pruefe();
  if (Date.now() >= frist) abgelaufen.push(startwert);
  return staende;
}

function hauptprogramm(liste) {
  const wert = (name, vorgabe) => {
    const i = liste.indexOf(name);
    return i >= 0 && liste[i + 1] !== undefined ? liste[i + 1] : vorgabe;
  };
  const funde = new Map();
  const staende = new Set();
  const abgelaufen = [];
  for (const s of wert("--startwerte", "1").split(",").map(Number))
    for (const b of lauf(s, Number(wert("--sekunden", "900")), funde, abgelaufen)) staende.add(b);
  console.log(`${staende.size} Stände der Begleitung`);
  const neu = [...funde.values()].filter((f) => !GEPRUEFT[f.schluessel] && !OFFEN[f.schluessel]);
  for (const f of liste.includes("--alle") ? funde.values() : neu)
    console.log(`${f.schluessel} – „${f.text}“\n    Stand: ${f.staende.join("\n           ")}`);
  const veraltet = [...Object.keys(GEPRUEFT), ...Object.keys(OFFEN)].filter((k) => !funde.has(k));
  for (const k of veraltet) console.log(`veraltete Ausnahme: ${k}`);
  // Ein abgebrochener Lauf kennt den Rest der Geschichte nicht (23.12.2026: 0 Funde, aber vier
  // „veraltete“ Ausnahmen aus Akt 4, weil er ihn nie erreichte): Er zählt nicht als bestanden.
  for (const s of abgelaufen)
    console.log(`Zeitbudget erreicht (Startwert ${s}): Lauf zählt nicht, --sekunden erhöhen`);
  console.log(`${neu.length} Funde`);
  return neu.length + veraltet.length + abgelaufen.length > 0 ? 1 : 0;
}

if (require.main === module) process.exitCode = hauptprogramm(process.argv.slice(2));

module.exports = { eigeneSammlungen, wechsel, nennt, einsteigende, bleibtHier, merker, mitLaterne, herkunft, offeneUebergaenge, probebuehne, pruefeUebergang, schonErzaehlt, lauf, WARTET };
