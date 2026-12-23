// Zeitereignisse im Spielverlauf: Zeitbrücken, Eingangsdialoge und Übergänge mit Dialog, gespielt
// mit der Gesamtsimulation; jede Zeile wird gegen den Moment geprüft, in dem sie läuft.
//
// Zweck: Befund des Autors (20.12.2026 abends, Fotos juno-telefon-1/2): Die Zeitbrücke B3 (Sams
// Einladung zum Angeln) lief auf der Landstraße; Juno sprach („Still sein kann ich. Wenn ich will.“)
// und hielt ihr Telefon hin, stand aber nicht im Bild und war gar nicht mit {held} unterwegs. Ein
// andermal brachte ein Kartenwechsel in den Wald eine Geschichte, die an einem anderen Ort spielt.
// anwesenheit.py legt alle Fassungen zusammen und zählt mögliche Begleiter überall, und
// anwesenheit-lauf.cjs meldet nur Sprecher, die in einer Fassung der Karte stehen; Zeitbrücken
// laufen aber an der Stelle des Helden, auf jeder Karte.
// Regel: Ein solches Ereignis spricht nur mit Figuren, die in diesem Moment auf der geltenden
// Kartenfassung stehen (auch nach Variablen, die das Gespräch umschaltet) oder Begleiter sind
// (Variable `begleiter`, orte.json `begleiter`, regeln/gefolge.ts). Ausgenommen: Erzähler, Held,
// Ambrose, Zeilen mit #erinnerung und Zeilen unter einem Szenenbild (die Bildfolge zeigt einen
// anderen Ort, #szenenbild bis #szenenbild:aus). Dazu „ort“: Eine Erzählzeile ohne Szenenbild nennt
// das Zuhause (zu Hause, Wohnzimmer, Küche) als Ort des Geschehens, die Karte ist es aber nicht.
//
// Aufruf aus dem Hauptordner:
//   node pipeline/abenteuer/zeitereignis-lauf.cjs [--startwerte 1,2,3] [--spieler gruendlich,eilig,launisch]
//     [--sekunden 300] [--bestand] [--dinge]
// `--dinge` prüft auch die Dialoge an Dingen (Auslöser „dialog“ und „gegenstand“) und wer dort geht
// (#gehe). Warum (23.12.2026): Seit nachts alle zu Hause sind, konnte Mr. Pruitt am Tresen sprechen,
// ohne da zu sein. Mit SIM_STUNDE=23 oder 3 beginnt der Lauf in der Nacht.
// „schwenk“ (23.12.2026, Darlene in der Raststätte): Schwenkt eine Zeile auf eine Figur
// (#schwenk:NAME), steht sie in diesem Moment auch da. Der Eingang erzählte „Hinter der Theke
// schenkt eine Frau Kaffee ein“, abends war die Theke leer.
// Ausgabe: je Fund Art, Stelle, Karte, Sprecher und Zeile; mit --bestand dazu je Ereignis, wie oft es
// lief, auf welchen Karten und mit welchen Begleitern. Rückgabewert 1, wenn es Funde gibt.
// Dauertest: pipeline/tests/test_abenteuer_zeitereignis.py (mit ABENTEUER_SIMULATION=1).
"use strict";
const fs = require("fs");
const path = require("path");
const { ladeWelt, neuerStand, objekteJetzt, zufall, gilt } = require("./gesamtsimulation-regeln.cjs");
const { erkunde, nachholen, rueckkehr, SCHRITTE } = require("./gesamtsimulation.cjs");
const { statistDa } = require("./gesamtsimulation-nacht.cjs");
const { eiligerSpieler } = require("./ambrose-danach-eilig.cjs");
const { launischerSpieler } = require("./ambrose-danach-launisch.cjs");
const { sprecherDer, begleiter, inkVariablen } = require("./anwesenheit-lauf.cjs");
const { GEPRUEFT } = require("./zeitereignis-geprueft.cjs");

const MILLISEKUNDEN = 1000;
const DATEN = path.join(__dirname, "..", "..", "inhalte", "abenteuer");
/** Sprecher ohne Platz auf der Karte (wie anwesenheit-lauf.cjs). */
const OHNE_PLATZ = new Set(["erzaehler", "held", "ambrose"]);
/** Sprecher, die eine Figur unter anderem Namen sind. */
const SPRECHER_ALS_FIGUR = { joggerin: "tessa", faehrmann: "pike", silas: "angler" };
/** Das Zuhause als Ort einer Erzählzeile; erlaubt nur auf diesen Karten. */
const ZUHAUSE = /\b(zu Hause|daheim|im Wohnzimmer|in der Küche|in deinem Zimmer)\b/i;
const ANRUF = /\bDein (Telefon|Handy)\b/;
const ZUHAUSE_KARTEN = new Set(["mapleFalls.wohnzimmer", "mapleFalls.zimmer", "mapleFalls.kueche"]);

/** Ereignisdialoge: Knoten → Art (zeitbruecke, eingang, uebergang, mit `dinge` auch ding). */
function ereignisse(dinge) {
  const arten = new Map();
  NACHHER.clear();
  const zb = JSON.parse(fs.readFileSync(path.join(DATEN, "zeitbruecken.json"), "utf8")).eintraege;
  for (const e of zb) arten.set(e.dialog, "zeitbruecke");
  const orte = JSON.parse(fs.readFileSync(path.join(DATEN, "orte.json"), "utf8")).orte;
  for (const ort of orte) {
    for (const k of ort.karten || []) {
      const liste = Array.isArray(k.eingang) ? k.eingang : k.eingang ? [k.eingang] : [];
      for (const e of liste) if (e.dialog && !arten.has(e.dialog)) arten.set(e.dialog, "eingang");
    }
    for (const a of ort.ausloeser || []) {
      if (dinge && a.art !== "uebergang" && a.dialog && !arten.has(a.dialog)) arten.set(a.dialog, "ding");
      if (a.art !== "uebergang" || !a.dialog) continue;
      if (!arten.has(a.dialog)) arten.set(a.dialog, "uebergang");
      // `nachher` (oberwelt/eingang.ts): Die App spielt den Dialog erst auf der Zielkarte; die
      // Simulation spielt ihn vor dem Wechsel, geprüft wird deshalb gegen die Zielkarte.
      if (a.nachher && a.ziel?.karte) NACHHER.set(a.dialog, { karte: a.ziel.karte, wenn: a.wenn });
    }
  }
  return arten;
}
/** Dialoge der Übergänge mit `nachher` → Zielkarte und Bedingung des Übergangs. Gilt sie nicht
 * (Wegsperre: das Testteam lässt nicht durch), läuft der Dialog vor dem Wechsel (oberwelt/eingang.ts). */
const NACHHER = new Map();
/** Alle Figuren als „ort.name“, auch die gerade abwesenden. */
const FIGUREN = new Set(
  JSON.parse(fs.readFileSync(path.join(DATEN, "orte.json"), "utf8")).orte.flatMap((o) =>
    (o.figuren || []).map((f) => f.kennung),
  ),
);
const EREIGNISSE = ereignisse(process.argv.includes("--dinge"));

/** Sprecher einer Objektliste wie sprecherDer, dazu die Statisten (Fährmann pike am Steg). */
function anwesende(welt, st, karte, mitBedingung) {
  const objekte = objekteJetzt(welt, st, karte);
  const namen = sprecherDer(welt, st, karte, objekte, mitBedingung);
  for (const [name, wann] of Object.entries(welt.statisten[karte] || {})) if (statistDa(wann, st.stunde)) namen.add(name);
  return namen;
}

/** Hat die Zeile das Tag? Beispiel: ["szenenbild:aus"], "szenenbild" → "aus". */
function tagWert(tags, name) {
  const t = (tags || []).map((x) => x.trim()).find((x) => x === name || x.startsWith(name + ":"));
  return t === undefined ? undefined : t.split(":")[1] || "";
}

/** Merkt einen Fund (je Schlüssel einmal, mit den Läufen, die ihn fanden). */
function merke(funde, fund, lauf) {
  const alt = funde.get(fund.schluessel) || { ...fund, laeufe: [] };
  if (!alt.laeufe.includes(lauf)) alt.laeufe.push(lauf);
  funde.set(fund.schluessel, alt);
}

/** Ist der Sprecher in diesem Moment da (Fassung beim Beginn, nach Umschalten, Begleiter)? */
function istDa(welt, st, offen, wer) {
  const figur = SPRECHER_ALS_FIGUR[wer] || wer;
  if ([wer, figur].some((n) => offen.anfang.has(n) || offen.mit.has(n))) return true;
  const jetztStand = { ...st, vars: { ...st.vars, ...inkVariablen(offen.geschichte) } };
  const jetzt = anwesende(welt, jetztStand, offen.karte, true);
  const mit = begleiter(welt, jetztStand, offen.karte);
  return [wer, figur].some((n) => jetzt.has(n) || mit.has(n));
}

/** Wer an einem Ding losgeht (#gehe:FIGUR>ZIEL), muss auf der Karte stehen. */
function pruefeGehende(welt, st, offen, tags, text, lauf, funde) {
  const gehe = (tags || []).map((t) => t.trim()).filter((t) => t.startsWith("gehe:"));
  for (const weg of gehe.flatMap((t) => t.slice("gehe:".length).split(";"))) {
    const wer = weg.split(">")[0].trim();
    if (OHNE_PLATZ.has(wer) || istDa(welt, st, offen, wer)) continue;
    const stelle = `${offen.knoten} (${st.stunde} Uhr)`;
    const schluessel = ["gehe", offen.knoten, offen.karte, wer].join("|");
    if (GEPRUEFT[schluessel]) continue;
    merke(funde, { art: offen.art, stelle, karte: offen.karte, wer, text, pruefung: "gehe", schluessel }, lauf);
  }
}

/** Wohin die Kamera schwenkt (#schwenk:FIGUR), muss die Figur stehen; Orte und Dinge zählen nicht. */
function pruefeSchwenk(welt, st, offen, tags, text, lauf, funde) {
  const wer = tagWert(tags, "schwenk")?.trim();
  if (!wer || OHNE_PLATZ.has(wer) || !FIGUREN.has(`${offen.karte.split(".")[0]}.${wer}`)) return;
  if (istDa(welt, st, offen, wer)) return;
  const schluessel = ["schwenk", offen.knoten, offen.karte, wer].join("|");
  if (GEPRUEFT[schluessel]) return;
  const kopf = { art: offen.art, stelle: offen.knoten, karte: offen.karte, wer, text };
  merke(funde, { ...kopf, pruefung: "schwenk", schluessel, stunde: st.stunde }, lauf);
}

/** Der Mitleser: nur Ereignisdialoge, streng gegen den Moment. */
function neuerPruefer(welt, st, lauf, funde, bestand) {
  let offen = null;
  return {
    // Vorschau der Wahlen wie ohne Leser (Schutz gegen begrenzte Wiederholpartien); ihre Zeilen
    // zählen nicht (st.vorschau, gesamtsimulation-dialoge.cjs).
    mitVorschau: true,
    beginn(knoten, geschichte) {
      const art = EREIGNISSE.get(knoten);
      if (!art) return void (offen = null);
      const nach = NACHHER.get(knoten);
      const karte = nach && (!nach.wenn || gilt(st, nach.wenn)) ? nach.karte : st.karte;
      offen = {
        knoten,
        art,
        karte,
        geschichte,
        bild: false,
        anfang: anwesende(welt, st, karte, true),
        mit: begleiter(welt, st, karte),
      };
      const b = bestand.get(knoten) || { art, karten: new Set(), begleiter: new Set(), sprecher: new Set(), mal: 0 };
      b.mal += 1;
      b.karten.add(karte);
      for (const m of offen.mit) b.begleiter.add(m);
      bestand.set(knoten, b);
    },
    zeile(text, tags) {
      const sauber = text.trim();
      if (!offen || !sauber || st.vorschau) return;
      const bild = tagWert(tags, "szenenbild");
      if (bild !== undefined) offen.bild = bild !== "aus";
      if (offen.bild || tagWert(tags, "erinnerung") !== undefined) return;
      const wer = (tagWert(tags, "sprecher") || "erzaehler").trim();
      if (offen.art === "ding") pruefeGehende(welt, st, offen, tags, sauber, lauf, funde);
      pruefeSchwenk(welt, st, offen, tags, sauber, lauf, funde);
      bestand.get(offen.knoten).sprecher.add(wer);
      const stelle = offen.knoten.split(".")[0] + "." + ((offen.geschichte.state.currentPathString || "").split(".")[0] || offen.knoten.split(".")[1]);
      const kopf = { art: offen.art, stelle, karte: offen.karte, wer, text: sauber };
      if (wer === "erzaehler" && ZUHAUSE.test(sauber) && !ZUHAUSE_KARTEN.has(offen.karte)) {
        const schluessel = ["ort", stelle, offen.karte].join("|");
        if (!GEPRUEFT[schluessel]) merke(funde, { ...kopf, pruefung: "ort", schluessel }, lauf);
      }
      // Ein Anruf (erste Erzählzeile „Dein Telefon summt …“): wer spricht, ist am Telefon.
      if (offen.erste === undefined && wer === "erzaehler") offen.erste = sauber;
      if (offen.erste !== undefined && ANRUF.test(offen.erste)) return;
      if (OHNE_PLATZ.has(wer) || istDa(welt, st, offen, wer)) return;
      const schluessel = ["sprecher", stelle, offen.karte, wer].join("|");
      if (!GEPRUEFT[schluessel]) merke(funde, { ...kopf, pruefung: "sprecher", schluessel, stunde: st.stunde }, lauf);
    },
    waehle(antworten) {
      return Math.floor(zufall(st) * antworten.length);
    },
    ende() {
      offen = null;
    },
  };
}

/** Ein Lauf mit Spieler und Startwert bis zum Ende oder zur Frist. */
function lauf(spieler, startwert, sekunden, funde, bestand) {
  const welt = ladeWelt();
  const st = neuerStand(startwert);
  st.leser = neuerPruefer(welt, st, `${spieler}/${startwert}`, funde, bestand);
  if (spieler === "eilig") eiligerSpieler(welt, st);
  if (spieler === "launisch") launischerSpieler(welt, st, startwert);
  const frist = Date.now() + sekunden * MILLISEKUNDEN;
  erkunde(welt, st, frist);
  nachholen(welt, st, frist, SCHRITTE);
  rueckkehr(welt, st, frist, SCHRITTE);
}

/** Befehlszeile mit Vorgaben. */
function argumente(liste) {
  const wert = (name, vorgabe) => {
    const i = liste.indexOf(name);
    return i >= 0 && liste[i + 1] !== undefined ? liste[i + 1] : vorgabe;
  };
  return {
    startwerte: wert("--startwerte", "1,2,3").split(",").map(Number),
    spieler: wert("--spieler", "gruendlich,eilig,launisch").split(","),
    sekunden: Number(wert("--sekunden", "300")),
    bestand: liste.includes("--bestand"),
  };
}

function hauptprogramm(liste) {
  const arg = argumente(liste);
  const funde = new Map();
  const bestand = new Map();
  for (const spieler of arg.spieler)
    for (const s of arg.startwerte) lauf(spieler, s, arg.sekunden, funde, bestand);
  if (arg.bestand) {
    for (const [knoten, b] of [...bestand.entries()].sort()) {
      const liste2 = (m) => [...m].sort().join(", ") || "–";
      console.log(`Bestand ${b.art} ${knoten}: ${b.mal}× auf ${liste2(b.karten)}; Begleiter ${liste2(b.begleiter)}; Sprecher ${liste2(b.sprecher)}`);
    }
    const nie = [...EREIGNISSE.keys()].filter((k) => !bestand.has(k)).sort();
    console.log(`Nie gelaufen (${nie.length}): ${nie.join(", ")}`);
  }
  for (const f of funde.values())
    console.log(`${f.pruefung} ${f.art} ${f.stelle} auf ${f.karte}: ${f.wer}${f.stunde === undefined || f.stunde === null ? "" : `, ${f.stunde} Uhr`} – „${f.text}“ (${f.laeufe.join(", ")})`);
  console.log(`${funde.size} Funde`);
  return funde.size > 0 ? 1 : 0;
}

if (require.main === module) process.exitCode = hauptprogramm(process.argv.slice(2));

module.exports = { lauf, neuerPruefer, EREIGNISSE };
