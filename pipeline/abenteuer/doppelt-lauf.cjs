// Niemand an zwei Orten zugleich: Zu jedem Stand der Geschichte und jeder Tageszeit steht eine Person
// höchstens auf einer Karte (Befund D8, 22.12.2026).
//
// Zweck: Juno stand nach dem ersten Clubbesuch im Clubraum und zugleich vor der Schule; wer durch die
// Tür ging, traf sie zweimal. Eine Person hat in orte.json oft mehrere Figuren (juno, junoClub), jede
// mit eigenem `wenn`; gelten zwei davon zugleich, steht sie doppelt. Keine Prüfung sah das, weil jede
// Karte für sich stimmt.
// Verfahren: Die Gesamtsimulation spielt das Spiel. Bei jedem neuen Stand der Bedingungen (alle
// Variablen aus `wenn`, `fest_wenn`, `zustaende` …) rechnet die Prüfung für fünf Tageszeiten alle Karten
// der schon besuchten Orte aus (Kartenfassung, `wenn`, Tagesablauf wie in der App) und zählt, wo jede
// Person steht. Wer unsichtbar wartet (`auftritt.wartet`, Vorbeilauf), zählt nicht.
// Befunde:
//   figur      Person steht auf zwei Karten oder zweimal auf einer
//   begleiter  Person geht mit {held} und steht im selben Ort auf einer anderen Karte an ihrem Platz
// Person: das Bild der Figur; teilen sich zwei benannte Personen ein Bild (GETRENNT), zählt der Name.
//
// Aufruf aus dem Hauptordner:
//   node pipeline/abenteuer/doppelt-lauf.cjs [--startwerte 1] [--sekunden 900] [--alle] [--staende ORDNER]
// --staende: legt je Fund den letzten Stand der Simulation als JSON ab (Form wie aktstand.cjs), zum
// Nachstellen mit altstand-lauf.cjs (ladeStand) oder im Browser (verdeckungsfoto).
// Ausgabe: je Fund Schlüssel, Tageszeiten, erster und letzter Stand. Rückgabewert 1 bei neuen Funden.
// Dauertest: pipeline/tests/test_abenteuer_doppelt.py (Lauf mit ABENTEUER_SIMULATION=1).
// Abhängigkeiten: gesamtsimulation.cjs, gesamtsimulation-regeln.cjs, anwesenheit-lauf.cjs (begleiter),
// doppelt-geprueft.cjs.
"use strict";
const fs = require("fs");
const path = require("path");
const {
  ladeWelt,
  neuerStand,
  objekteJetzt,
  gilt,
} = require("./gesamtsimulation-regeln.cjs");
const {
  erkunde,
  nachholen,
  rueckkehr,
  SCHRITTE,
} = require("./gesamtsimulation.cjs");
const { begleiter } = require("./anwesenheit-lauf.cjs");
const { GETRENNT, bekannt } = require("./doppelt-geprueft.cjs");

const MILLISEKUNDEN = 1000;
/** Je eine Stunde aus Morgen, Mittag, Nachmittag, Abend und Nacht. */
const STUNDEN = [8, 12, 15, 19, 23];
const WORT = /[A-Za-z][A-Za-z0-9]*/g;
const BEDINGUNGSFELDER = new Set([
  "wenn",
  "wartet",
  "nachts_heim",
  "fest_wenn",
]);

/** Name des Bilds ohne Ordner und Endung. Beispiel: „figuren/skater-jo.png“ → „skater-jo“. */
const bildname = (sprite) =>
  sprite.slice(sprite.lastIndexOf("/") + 1).replace(/\.png$/, "");

/** Die Person einer Figur: ihr Bild, bei geteilten Bildern der Name (GETRENNT). */
function person(figur) {
  const name = figur.kennung.slice(figur.kennung.indexOf(".") + 1);
  return GETRENNT.has(name) ? name : bildname(figur.sprite);
}

/** Alle Variablen, von denen die Aufstellung abhängt (Bedingungen in orte.json und Tagesabläufen). */
function merker(welt) {
  const namen = new Set(["begleiter"]);
  const sammle = (text) =>
    (text.match(WORT) || []).forEach((w) => namen.add(w));
  const gehe = (x) => {
    if (Array.isArray(x)) return x.forEach(gehe);
    if (!x || typeof x !== "object") return;
    for (const [k, v] of Object.entries(x)) {
      if (BEDINGUNGSFELDER.has(k) && typeof v === "string") sammle(v);
      else if (k === "zustaende") Object.keys(v).forEach(sammle);
      else gehe(v);
    }
  };
  gehe(welt.orte.map((o) => ({ f: o.figuren, k: o.karten, b: o.begleiter })));
  return [...namen].sort();
}

/** Steht die Figur jetzt sichtbar da (Bedingung gilt, wartet nicht unsichtbar)? */
function sichtbar(st, figur) {
  if (figur.auftritt?.vorbei || !gilt(st, figur.wenn)) return false;
  return !(figur.auftritt?.wartet && gilt(st, figur.auftritt.wartet));
}

/**
 * Kommt man jetzt auf die Karte? Nein, wenn jeder Übergang dorthin eine Bedingung hat und keine gilt.
 * Warum: Der Kellerclub in Silicon Bay öffnet erst nach dem Epilog; dass Dr. Lin vorher schon dort
 * „steht“, sieht niemand.
 */
function erreichbar(welt, st, karte) {
  welt.zugaenge ??= Map.groupBy(
    welt.orte.flatMap((o) =>
      (o.ausloeser || []).filter((a) => a.art === "uebergang" && a.ziel),
    ),
    (a) => a.ziel.karte,
  );
  const zugaenge = welt.zugaenge.get(karte) || [];
  return (
    zugaenge.length === 0 ||
    karte === st.karte ||
    zugaenge.some((a) => gilt(st, a.wenn))
  );
}

/** Wo jede Person zur Stunde steht: Person → Liste „karte.figur“ (nur besuchte Orte). */
function aufstellung(welt, st, stunde) {
  const jetzt = { ...st, stunde };
  const wo = new Map();
  for (const ort of welt.orte) {
    if (!st.besucht.has(ort.kennung) || ort.art === "erinnerung") continue;
    const figuren = new Map(ort.figuren.map((f) => [f.kennung, f]));
    for (const k of ort.karten) {
      if (!erreichbar(welt, jetzt, k.kennung)) continue;
      const mit = begleiter(welt, jetzt, k.kennung);
      for (const o of objekteJetzt(welt, jetzt, k.kennung)) {
        const f = o.typ === "figur" && figuren.get(`${ort.kennung}.${o.name}`);
        if (!f || !sichtbar(jetzt, f)) continue;
        const p = person(f);
        // Als Begleiter blendet die App die Figur dieser Karte aus (oberwelt/gefolgedaten.ts).
        if ([...mit].some((n) => GEFOLGE[n] === p || n === p)) continue;
        if (!wo.has(p)) wo.set(p, []);
        wo.get(p).push(`${k.kennung}.${o.name}`);
      }
    }
  }
  return wo;
}

/** Kurzname eines Begleiters → Bild, wo beides verschieden heißt. */
const GEFOLGE = { mutter: "mutter", juno: "juno" };

/** Funde eines Stands zu einer Stunde: [{ schluessel }]. */
function pruefe(welt, st, stunde) {
  const funde = [];
  const wo = aufstellung(welt, st, stunde);
  for (const [p, plaetze] of wo) {
    if (plaetze.length > 1)
      funde.push(`figur|${p}|${[...plaetze].sort().join(" + ")}`);
  }
  const ort = welt.karteZuOrt[st.karte];
  for (const n of begleiter(welt, { ...st, stunde }, st.karte))
    for (const platz of wo.get(GEFOLGE[n] || n) || [])
      if (platz.startsWith(`${ort?.kennung}.`))
        funde.push(`begleiter|${n}|${platz}`);
  return funde;
}

/** Der Stand als JSON-Text, wie aktstand.cjs ihn schreibt. */
function alsJson(st) {
  const { vars, karten, muenzen, staende, karte, runden, partien } = st;
  const mengen = { besitz: [...st.besitz], besucht: [...st.besucht] };
  return JSON.stringify({
    vars,
    karten,
    muenzen,
    staende,
    karte,
    runden,
    partien,
    ...mengen,
  });
}

/** Schreibt je Fund seinen letzten Stand nach ORDNER/01.json … und die Zuordnung nach liste.txt. */
function legeAb(ordner, funde) {
  fs.mkdirSync(ordner, { recursive: true });
  const zeilen = [...funde].sort().map(([k, f], i) => {
    const name = `${String(i + 1).padStart(2, "0")}.json`;
    fs.writeFileSync(path.join(ordner, name), f.stand);
    return `${name} ${k}`;
  });
  fs.writeFileSync(path.join(ordner, "liste.txt"), zeilen.join("\n") + "\n");
}

/** Spielt das Spiel und sammelt die Funde: Schlüssel → { stunden, erster, letzter, stand }. */
function lauf(startwert, sekunden, funde) {
  const welt = ladeWelt();
  const st = neuerStand(startwert);
  const namen = merker(welt);
  const staende = new Set();
  let letzter = "";
  const beiStand = () => {
    const bild = JSON.stringify([
      namen.map((n) => st.vars[n]),
      [...st.besucht],
    ]);
    if (staende.has(bild)) return false;
    staende.add(bild);
    const offen = st.staende
      .filter((s) => !s.fertig)
      .map((s) => `${s.k}[${s.i}]`);
    letzter = `${st.karte}, ${offen.slice(0, 2).join(", ") || "keine Quest offen"}`;
    for (const stunde of STUNDEN)
      for (const schluessel of pruefe(welt, st, stunde)) {
        const f = funde.get(schluessel) || {
          stunden: new Set(),
          erster: letzter,
        };
        f.stunden.add(stunde);
        f.letzter = letzter;
        f.stand = alsJson(st);
        funde.set(schluessel, f);
      }
    return false; // weiterspielen
  };
  const frist = Date.now() + sekunden * MILLISEKUNDEN;
  erkunde(welt, st, frist, 0, beiStand);
  nachholen(welt, st, frist, SCHRITTE);
  rueckkehr(welt, st, frist, SCHRITTE);
  beiStand();
  return { staende: staende.size, abspann: Boolean(st.abspann) };
}

function hauptprogramm(liste) {
  const wert = (name, vorgabe) => {
    const i = liste.indexOf(name);
    return i >= 0 && liste[i + 1] !== undefined ? liste[i + 1] : vorgabe;
  };
  const funde = new Map();
  for (const s of wert("--startwerte", "1").split(",").map(Number)) {
    const r = lauf(s, Number(wert("--sekunden", "900")), funde);
    console.log(
      `Startwert ${s}: ${r.staende} Stände, Abspann: ${r.abspann ? "ja" : "NEIN"}`,
    );
  }
  if (wert("--staende", "")) legeAb(wert("--staende", ""), funde);
  const neu = [...funde].filter(([k]) => !bekannt(k));
  for (const [k, f] of (liste.includes("--alle") ? [...funde] : neu).sort())
    console.log(
      `${k}\n    ${[...f.stunden].join(", ")} Uhr; ${f.erster} … ${f.letzter}`,
    );
  console.log(`${neu.length} Funde`);
  return neu.length > 0 ? 1 : 0;
}

if (require.main === module)
  process.exitCode = hauptprogramm(process.argv.slice(2));

module.exports = {
  person,
  sichtbar,
  erreichbar,
  aufstellung,
  pruefe,
  merker,
  lauf,
};
