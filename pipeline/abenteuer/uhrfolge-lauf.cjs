// Uhr und Reihenfolge im Spielverlauf: spielt das Schach-Abenteuer mit der Gesamtsimulation und
// prüft zwei Dinge, die eine statische Prüfung nicht sieht (Spieltest Akt 1, Bündel 3 und 4,
// 7.12.2026):
//
// 1. **sprung**: Ein `#uhr` stellt die Spieluhr über Mitternacht auf den nächsten Tag, ohne dass der
//    Text davon erzählt. Die App stellt die Uhr nur vorwärts (regeln/spieluhr.ts, uhrNachAngabe):
//    `#uhr:abend` um 22 Uhr heißt 19 Uhr am nächsten Tag. So sprang die Uhr am Steg von Cedar Creek
//    nach der Sternennacht (22 Uhr) mit „bis der Nachmittag vergeht“ um 21 Stunden weiter.
//    Erzählt die Zeile oder eine der letzten Erzählzeilen davor den neuen Tag („Am Morgen“, „Nacht“,
//    „schläfst ein“, „Oktober“ …, NEUER_TAG), ist der Sprung gewollt.
// 2. **reihenfolge**: Ein einmaliger Knoten läuft in einem Lauf vor dem Ende eines Akts (AKTENDE)
//    und in einem anderen erst danach. So kam der Coach mit dem Bus „Stunden zu spät“ nach Cedar
//    Creek, nachdem der Held schon mit dem Bus nach Hause gefahren war (team_kommt nach ende_akt1).
//    Verglichen werden mehrere Spieler (gruendlich, eilig, launisch), weil erst wer pendelt und
//    Dinge liegen lässt, solche Wege findet. Gemeldet werden nur Knoten, die die Uhr stellen
//    (`#uhr`): Nebenquests ohne Uhr dürfen später nachgeholt werden (erster Lauf 7.12.2026: 37
//    solche Funde, alle gewollt), eine Szene mit Uhr verschiebt dagegen den Tag.
//
// 3. **zeitwort** (Spieltest Akt 2, 8.12.2026): Eine Erzählzeile nennt Abend, Nacht, Morgen oder
//    einen neuen Tag („Am Sonntag“, „Es dauert neun Tage“), die Uhr steht anders
//    (uhrfolge-zeitwort.cjs). So stand Akt 2 von Sonntag bis Januar auf 10 bis 12 Uhr.
//
// Die Uhr dieses Mitlesers folgt nur den `#uhr` der Dialoge, beginnend am ersten Morgen um 8 Uhr
// (START_STUNDE wie regeln/spieluhr.ts); freie Zeit in der Oberwelt zählt sie nicht. Die
// Simulation selbst läuft ohne Uhr (mit Uhr wäre sie zu langsam, test_abenteuer_namenzeit.py).
//
// Aufruf aus dem Hauptordner:
//   node pipeline/abenteuer/uhrfolge-lauf.cjs [--startwerte 1,2] [--spieler gruendlich,eilig,launisch]
//     [--sekunden 600] [--json DATEI]
// Ausgabe: je Fund Art, Stelle (Datei.Knoten), Zeile und die Läufe, die ihn fanden; Rückgabewert 1,
// wenn es Funde gibt (außer den geprüften in GEPRUEFT).
"use strict";
const fs = require("fs");
const { Worker, isMainThread, parentPort, workerData } = require("worker_threads");
const { ladeWelt, neuerStand, zufall } = require("./gesamtsimulation-regeln.cjs");
const { erkunde, nachholen, rueckkehr, SCHRITTE } = require("./gesamtsimulation.cjs");
const { eiligerSpieler } = require("./ambrose-danach-eilig.cjs");
const { launischerSpieler } = require("./ambrose-danach-launisch.cjs");
const { zeitwortBefund } = require("./uhrfolge-zeitwort.cjs");

const MILLISEKUNDEN = 1000;
const MINUTEN_JE_STUNDE = 60;
const STUNDEN_JE_TAG = 24;
const MINUTEN_JE_TAG = MINUTEN_JE_STUNDE * STUNDEN_JE_TAG;
/**
 * Zeitbrücken (Auftrag 9.12.2026): Mit UHRFOLGE_SPRUENGE=DATEI schreibt der Lauf jede Uhrstellung
 * (Stelle, Zeile, Minute vorher und nachher) als JSON nach DATEI, für die Bestandsaufnahme der
 * Stunden- und Tagessprünge (docs/spiel/auftraege/zeitbruecken_09-12.md).
 */
const SPRUENGE = process.env.UHRFOLGE_SPRUENGE ? [] : null;
/** Ein neuer Spielstand beginnt um 8 Uhr (START_SPIELMINUTE in regeln/spieluhr.ts). */
const START_STUNDE = 8;
/** Ziele von `#uhr:<name>` und Phasen wie ZIELE und PHASEN in regeln/spieluhr.ts. */
const ZIELE = { morgen: 7, mittag: 12, tag: 12, abend: 19, nacht: 22 };
const PHASEN = [
  ["morgen", 6],
  ["tag", 9],
  ["abend", 18],
  ["nacht", 21],
];
/** Nachlauf nach dem Ziel einer Phase wie NACHLAUF_STUNDEN in regeln/spieluhr.ts. */
const NACHLAUF_STUNDEN = 3;
/** Abend und Nacht reichen bis vor diese Stunde (DUNKEL_BIS in regeln/spieluhr.ts). */
const DUNKEL_BIS = 5;
/** So viele Erzählzeilen vor dem `#uhr` dürfen den neuen Tag erzählen. */
const ERZAEHLT_VORHER = 3;
/** Wendungen, die einen neuen Tag oder eine Nacht dazwischen erzählen. */
const NEUER_TAG =
  /\b(Am (nächsten |anderen )?Morgen|nächsten (Tag|Morgen)|Morgengrauen|Morgens|Nacht|Mitternacht|schläfst|schlaft|eingeschlafen|aufgewacht|wachst|Tage? später|Wochen|geworden|Samstag|Sonntag|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Oktober|November|Dezember|Januar|Frühling|Sommer|Herbst|Winter|Frühschicht|Um eins|Um halb zwei)\b/;
/** Letzter Knoten jedes Akts und die Variable, die ihn anzeigt (wie AKTE in aktstand.cjs). */
const AKTENDE = ["endeAkt1Gesehen", "einladungGesehen", "endeAkt3Gesehen", "abschiedGesehen"];

/**
 * Geprüft mit Grund: Schlüssel „art|Datei.Knoten“. Ein Knoten, der nach einem Aktende laufen darf
 * (Rückkehr an einen früheren Ort, Nebenquest), oder ein Sprung, den der Ort erzählt.
 */
const GEPRUEFT = {
  // Uhrfolge (10.12.2026): Beginnt die Stundenbrücke erst am Abend, erzählt ein Tunnel die Nacht
  // ({tageszeit == "abend" …: -> lin_nacht ->}). Dieser Lauf rechnet ohne Uhr (st.stunde null) und
  // setzt tageszeit nicht; die App und gesamtsimulation-uhr.cjs setzen es beim Ansprechen.
  "sprung|silicon-bay-akademie.lin_schweigen": "Nacht als Tunnel nach tageszeit",
  "sprung|port-delacroix-aussen.bretter_turnhalle": "Nacht als Tunnel nach tageszeit",
  // Das Sommercamp liegt seit der Entscheidung des Autors zu N3030 vor dem Finale; seit 18.12.2026
  // sperrt auch der Weg von Ghost Town zum See bis zum Lagerfeuer (vorher ging es über die Goldmine
  // ohne Camp). Der Fund im Saloon: Am Abend erzählt der Text „Am nächsten Nachmittag“ nach
  // tageszeit; dieser Lauf setzt tageszeit nicht (wie bei lin_schweigen oben).
  "sprung|ghost-town-saloon.fund_abzeichen": "Tag nach tageszeit erzählt",
  // Wer nachts zur Arena kommt, wartet vor der Tür bis zum Morgen (halle_betreten, nach stunde); dieser
  // Lauf setzt stunde nicht und steht deshalb noch auf der Nacht davor.
  "sprung|capital-arena-halle.pause_nach_runde2": "Morgen an der Hallentür nach stunde",
  "zeitwort|maple-falls-dachboden.rueckschau": "Erinnerung am Schreibtisch, es vergeht keine Zeit",
  "zeitwort|jahrmarkt.riesenrad": "allgemein („Am Abend leuchten …“), eine von drei Beschreibungen",
  // Die Hochebene ist ein Abstecher (13_Wegenetz); der Diplomtag ist ein abgeschlossener Morgen
  // (#uhr:morgen, „Über Nacht haben sie …“) und passt vor oder nach dem Abschied.
  "reihenfolge|hochebene.diplomtag_aufgebaut": "Abstecher, abgeschlossener Morgen",
  // Nebenquest Lily (Akt 1) zu beliebiger Zeit; ein Tagessprung verschöbe die Hauptgeschichte
  // (wie GEPRUEFT in uhrstellen.py).
  "zeitwort|maple-falls-aussen.lily_samstag": "Nebenquest ohne Tagessprung",
  // Wie GEPRUEFT in uhrstellen.py: Ortsbeschreibung bei jedem Besuch („Am Abend wird hier gefeiert“
  // kündigt an), der Steg steht nach Akt 1 im Abendlicht der Karte (licht_zustaende).
  "zeitwort|capital-arena-aussen.treppe": "Ankündigung, nicht die Zeit",
  "zeitwort|cedar-creek-aussen.steg": "Abendlicht der Karte nach Akt 1",
  // Die Feier nach Mamas Finale ist ein abgeschlossener Abend (#uhr:abend, #uhr:1, #uhr:morgen) und
  // darf vor oder nach der Einladung (Ende Akt 2) liegen; der Text unterscheidet mit kaufGesehen.
  // Die Uhr läuft nur vorwärts, also springt sie in beiden Fällen auf den nächsten Abend.
  "reihenfolge|ironwood-kantine.feier": "abgeschlossener Abend vor oder nach der Einladung",
};

/** Phase einer Stunde wie phase in regeln/spieluhr.ts. Beispiel: 19 → „abend“. */
function phase(stunde) {
  let gefunden = "nacht";
  for (const [name, von] of PHASEN) if (stunde >= von) gefunden = name;
  return gefunden;
}

/**
 * Die Uhr nach `#uhr:<angabe>` wie uhrNachAngabe in regeln/spieluhr.ts: die nächste solche Zeit,
 * unverändert in derselben Stunde (Zahl) oder Phase (Name) oder kurz nach dem Ziel eines Namens
 * (NACHLAUF_STUNDEN). Eingabe und Ausgabe in Spielminuten.
 * Beispiel: 23 Uhr (Tag 1), „abend“ → bleibt (DUNKEL_BIS); 6 Uhr, „abend“ → 19 Uhr; 22 Uhr, „abend“ → bleibt; 11 Uhr (Tag 1),
 * „tag+9“ → 12 Uhr an Tag 10.
 */
function uhrNach(minute, angabe) {
  // `#uhr:tag+9` wie MIT_TAGEN in regeln/spieluhr.ts: die Zeit am so vielten Tag danach.
  const mitTagen = /^(\w+)\+(\d{1,2})$/.exec(angabe);
  if (mitTagen) {
    const ziel = /^\d{1,2}$/.test(mitTagen[1]) ? Number(mitTagen[1]) : ZIELE[mitTagen[1]];
    const tage = Number(mitTagen[2]);
    if (ziel === undefined || ziel >= STUNDEN_JE_TAG || tage < 1) return minute;
    return minute - (minute % MINUTEN_JE_TAG) + tage * MINUTEN_JE_TAG + ziel * MINUTEN_JE_STUNDE;
  }
  const stunde = Math.floor((minute % MINUTEN_JE_TAG) / MINUTEN_JE_STUNDE);
  const zahl = /^\d{1,2}$/.test(angabe) ? Number(angabe) : null;
  const ziel = zahl ?? ZIELE[angabe];
  if (ziel === undefined || ziel >= STUNDEN_JE_TAG) return minute;
  const danach = (stunde - ziel + STUNDEN_JE_TAG) % STUNDEN_JE_TAG;
  // Abend und Nacht bis vor DUNKEL_BIS wie in regeln/spieluhr.ts (Spieltest 8.12.2026 abends).
  const dunkel = zahl === null && ziel >= ZIELE.abend && (stunde >= ziel || stunde < DUNKEL_BIS);
  const bleibt =
    zahl !== null ? stunde === ziel : phase(stunde) === phase(ziel) || danach <= NACHLAUF_STUNDEN || dunkel;
  if (bleibt) return minute;
  const tagbeginn = minute - (minute % MINUTEN_JE_TAG);
  const heute = tagbeginn + ziel * MINUTEN_JE_STUNDE;
  return heute > minute ? heute : heute + MINUTEN_JE_TAG;
}

/** `#uhr:…` aus den Tags einer Zeile oder null. */
function uhrangabe(tags) {
  const tag = (tags || []).map((t) => t.trim()).find((t) => t.startsWith("uhr:"));
  return tag ? tag.slice("uhr:".length) : null;
}

/** Wie viele Akte sind zu Ende (AKTENDE)? */
function aktphase(vars) {
  return AKTENDE.filter((v) => vars[v] === true).length;
}

/**
 * Der Mitleser eines Laufs. `funde`: Map Schlüssel → Fund für alle Läufe; `erste`: Map
 * Knoten → Aktphase beim ersten Lauf des Knotens (nur dieser Lauf); `zaehler`: Knoten → Anzahl.
 */
function neuerMitleser(st, lauf, funde, erste, zaehler, mitUhr) {
  let minute = START_STUNDE * MINUTEN_JE_STUNDE;
  let offen = null;
  let letzteUhr = "Spielbeginn";
  const melde = (art, stelle, text, mehr) => {
    const schluessel = `${art}|${stelle}`;
    if (GEPRUEFT[schluessel]) return;
    const fund = funde.get(schluessel) || { art, stelle, text, ...mehr, laeufe: [] };
    if (!fund.laeufe.includes(lauf)) fund.laeufe.push(lauf);
    funde.set(schluessel, fund);
  };
  return {
    beginn(knoten, geschichte) {
      offen = { knoten, geschichte, phase: aktphase(st.vars), erzaehlt: [], gesehen: new Set(), tagGewechselt: false };
    },
    zeile(text, tags) {
      if (!offen || !text.trim()) return;
      const pfad = offen.geschichte.state.currentPathString || "";
      const datei = offen.knoten.split(".")[0];
      const stelle = datei + "." + (pfad.split(".")[0] || offen.knoten.split(".")[1]);
      if (!offen.gesehen.has(stelle)) {
        offen.gesehen.add(stelle);
        zaehler.set(stelle, (zaehler.get(stelle) || 0) + 1);
        if (!erste.has(stelle)) erste.set(stelle, offen.phase);
      }
      const sauber = text.trim();
      const angabe = uhrangabe(tags);
      if (angabe !== null) {
        mitUhr.add(stelle);
        const neu = uhrNach(minute, angabe);
        const tagwechsel = Math.floor(neu / MINUTEN_JE_TAG) > Math.floor(minute / MINUTEN_JE_TAG);
        // `#uhr:tag+9` stellt ausdrücklich einen späteren Tag (MIT_TAGEN in regeln/spieluhr.ts).
        const erzaehlt =
          angabe.includes("+") || [sauber, ...offen.erzaehlt.slice(-ERZAEHLT_VORHER)].some((z) => NEUER_TAG.test(z));
        if (tagwechsel && !erzaehlt) {
          const von = Math.floor((minute % MINUTEN_JE_TAG) / MINUTEN_JE_STUNDE);
          const uhr = `${von} Uhr (seit ${letzteUhr}) → #uhr:${angabe} (nächster Tag)`;
          melde("sprung", stelle, sauber, { uhr });
        }
        if (tagwechsel) offen.tagGewechselt = true;
        // Zeitbrücken (Auftrag 9.12.2026): jede Uhrstellung mit Abstand zur vorigen mitschreiben.
        if (SPRUENGE) SPRUENGE.push({ stelle, zeile: sauber, von: minute, nach: neu, angabe, vorige: letzteUhr });
        minute = neu;
        letzteUhr = `${stelle} #uhr:${angabe}`;
      }
      // 3. zeitwort (Spieltest Akt 2, 8.12.2026): Tageszeit oder neuer Tag im Text, Uhr anders.
      const zeitwort = zeitwortBefund(sauber, tags, minute, offen.tagGewechselt);
      if (zeitwort) {
        const stunde = Math.floor((minute % MINUTEN_JE_TAG) / MINUTEN_JE_STUNDE);
        melde("zeitwort", stelle, sauber, { uhr: `${zeitwort}, Uhr ${stunde} Uhr (seit ${letzteUhr})` });
      }
      offen.erzaehlt.push(sauber);
    },
    // Antworten wie der Zufall der Simulation, nicht immer die erste (sonst fände er weniger Wege).
    waehle(antworten) {
      return Math.floor(zufall(st) * antworten.length);
    },
    ende() {
      offen = null;
    },
  };
}

/** Ein Lauf mit Spieler und Startwert bis zum Ende oder zur Frist; gibt die ersten Phasen zurück. */
function lauf(spieler, startwert, sekunden, funde) {
  const welt = ladeWelt();
  const st = neuerStand(startwert);
  st.stunde = null; // ohne Uhr der Simulation (siehe Kopf)
  const erste = new Map();
  const zaehler = new Map();
  const mitUhr = new Set();
  const name = `${spieler}/${startwert}`;
  st.leser = neuerMitleser(st, name, funde, erste, zaehler, mitUhr);
  if (spieler === "eilig") eiligerSpieler(welt, st);
  if (spieler === "launisch") launischerSpieler(welt, st, startwert);
  const frist = Date.now() + sekunden * MILLISEKUNDEN;
  erkunde(welt, st, frist);
  nachholen(welt, st, frist, SCHRITTE);
  rueckkehr(welt, st, frist, SCHRITTE);
  return { name, erste, zaehler, mitUhr, ende: aktphase(st.vars) };
}

/**
 * Reihenfolge über alle Läufe: Ein Knoten, der in jedem Lauf höchstens einmal lief (eine Szene,
 * kein Alltag) und die Uhr stellt, in einem Lauf vor einem Aktende und in einem anderen erst danach.
 */
function reihenfolge(laeufe, funde) {
  const alle = new Set(laeufe.flatMap((l) => [...l.erste.keys()]));
  for (const stelle of alle) {
    if (!laeufe.some((l) => l.mitUhr.has(stelle))) continue;
    const mit = laeufe.filter((l) => l.erste.has(stelle));
    if (mit.some((l) => l.zaehler.get(stelle) > 1)) continue;
    const phasen = mit.map((l) => l.erste.get(stelle));
    const frueh = Math.min(...phasen);
    const spaet = mit.filter((l) => l.erste.get(stelle) > frueh);
    if (spaet.length === 0 || GEPRUEFT[`reihenfolge|${stelle}`]) continue;
    funde.set(`reihenfolge|${stelle}`, {
      art: "reihenfolge",
      stelle,
      text: `läuft sonst vor dem Ende von Akt ${frueh + 1}, hier erst danach (${AKTENDE[frueh]})`,
      laeufe: spaet.map((l) => l.name),
    });
  }
}

/** Befehlszeile mit Vorgaben. */
function argumente(liste) {
  const wert = (name, vorgabe) => {
    const i = liste.indexOf(name);
    return i >= 0 && liste[i + 1] !== undefined ? liste[i + 1] : vorgabe;
  };
  return {
    startwerte: wert("--startwerte", "1,2").split(",").map(Number),
    spieler: wert("--spieler", "gruendlich,eilig,launisch").split(","),
    sekunden: Number(wert("--sekunden", "600")),
    json: wert("--json", null),
  };
}

/**
 * Ein Lauf in einem eigenen Faden. Warum (1.1.2027): Die Läufe hängen nicht voneinander ab, und
 * nacheinander brauchten zwei davon etwa 40 Minuten. Jeder Faden hat seine eigene Welt und seinen
 * eigenen Zufall, das Ergebnis ist dasselbe wie vorher.
 */
function laufImFaden(auftrag) {
  return new Promise((fertig, fehler) => {
    const faden = new Worker(__filename, { workerData: auftrag });
    faden.once("message", fertig);
    faden.once("error", fehler);
    faden.once("exit", (code) => code !== 0 && fehler(new Error(`Lauf ${auftrag.spieler} brach ab`)));
  });
}

/** Legt die Funde eines Laufs zu denen der vorigen: gleicher Schlüssel, ein Lauf mehr. */
function vereine(funde, neue) {
  for (const [schluessel, fund] of neue) {
    const alt = funde.get(schluessel);
    if (alt) alt.laeufe.push(...fund.laeufe.filter((l) => !alt.laeufe.includes(l)));
    else funde.set(schluessel, fund);
  }
}

async function hauptprogramm(liste) {
  const arg = argumente(liste);
  const funde = new Map();
  const auftraege = arg.spieler.flatMap((spieler) =>
    arg.startwerte.map((startwert) => ({ spieler, startwert, sekunden: arg.sekunden })),
  );
  const ergebnisse = await Promise.all(auftraege.map(laufImFaden));
  const laeufe = ergebnisse.map((e) => e.lauf);
  for (const e of ergebnisse) {
    vereine(funde, e.funde);
    if (SPRUENGE) SPRUENGE.push(...e.spruenge);
  }
  reihenfolge(laeufe, funde);
  const liste_ = [...funde.values()].sort((a, b) => (a.art + a.stelle).localeCompare(b.art + b.stelle));
  for (const f of liste_)
    console.log(`${f.art} ${f.stelle}: ${f.uhr ? f.uhr + " – " : ""}„${f.text.slice(0, 100)}“ (${f.laeufe.join(", ")})`);
  for (const l of laeufe) console.log(`Lauf ${l.name}: ${l.ende} Akte zu Ende`);
  console.log(`${liste_.length} Funde`);
  if (SPRUENGE) fs.writeFileSync(process.env.UHRFOLGE_SPRUENGE, JSON.stringify(SPRUENGE, null, 1));
  if (arg.json) fs.writeFileSync(arg.json, JSON.stringify({ funde: liste_, akte: laeufe.map((l) => l.ende) }, null, 1));
  return liste_.length > 0 ? 1 : 0;
}

if (!isMainThread && workerData?.spieler) {
  const { spieler, startwert, sekunden } = workerData;
  const funde = new Map();
  const ergebnis = lauf(spieler, startwert, sekunden, funde);
  parentPort.postMessage({ lauf: ergebnis, funde, spruenge: SPRUENGE ?? [] });
} else if (require.main === module) {
  hauptprogramm(process.argv.slice(2)).then((code) => (process.exitCode = code));
}

module.exports = { uhrNach, phase, NEUER_TAG, GEPRUEFT, AKTENDE };
