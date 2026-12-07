// Prüfungen im Spielverlauf (Paket P2b des Spieltests, 7.12.2026): G7 Gegenstände, G5 erledigt aber
// verlangt, G10 Wiederholung, X1 Angesprochene, X8 Reaktion nach Kauf und Fund, P13 Belohnung durch
// Neuladen. Regeln und Befunde: docs/spiel/MENSCHLICHES_AUGE.md, Bericht docs/spiel/auftraege/spieltest_p2b_07-12.md.
//
// Aufruf aus dem Hauptordner:
//   node pipeline/abenteuer/spielverlauf.cjs [--pruefung g7,g5,g10,x1,x8,p13] [--startwerte 1,2,3]
//     [--spieler gruendlich,eilig,launisch] [--sekunden 300] [--prozesse 4] [--bericht DATEI] [--json DATEI]
// Die Läufe (Spieler × Startwert, dazu P13 mit dem Chaos-Spieler) laufen als getrennte Prozesse. Einen
// einzelnen Lauf zeigt `--einzel gruendlich/1` (oder `--einzel chaos/1/600` für P13: Startwert, Schritte).
// Ausgabe: je Prüfung die Funde nach Häufigkeit (Läufe, Zahl); Rückgabewert 1, wenn es Funde gibt.
// Ohne `--bericht` nur auf den Bildschirm; der Bericht gehört nach buch/arbeit/spieltest/ (lokal).
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");
const { ladeWelt, neuerStand } = require("./gesamtsimulation-regeln.cjs");
const {
  erkunde,
  nachholen,
  rueckkehr,
  sackgasse,
  SCHRITTE,
} = require("./gesamtsimulation.cjs");
const {
  spieleChaos,
  weitestesGebiet,
  KAUFARTEN,
} = require("./gesamtsimulation-chaos.cjs");
const { eiligerSpieler } = require("./ambrose-danach-eilig.cjs");
const { launischerSpieler } = require("./ambrose-danach-launisch.cjs");
const {
  neueFundsammlung,
  neuerMitleser,
  option,
} = require("./spielverlauf-kern.cjs");
const { GEPRUEFT } = require("./spielverlauf-geprueft.cjs");
const { gegenstaende } = require("./spielverlauf-gegenstaende.cjs");
const { auftraege } = require("./spielverlauf-auftraege.cjs");
const { wiederholung } = require("./spielverlauf-wiederholung.cjs");
const { angesprochene } = require("./spielverlauf-angesprochene.cjs");
const { reaktion } = require("./spielverlauf-reaktion.cjs");
const { neuladen } = require("./spielverlauf-neuladen.cjs");
const { berichtText } = require("./spielverlauf-bericht.cjs");

const MS = 1000;
/** Die Prüfungen im gewöhnlichen Lauf (alle außer P13, das den Chaos-Spieler braucht). */
const PRUEFUNGEN = {
  g7: gegenstaende,
  g5: auftraege,
  g10: wiederholung,
  x1: angesprochene,
  x8: reaktion,
  p13: neuladen,
};
/** Schritte des Chaos-Spielers je Startwert für P13. */
const CHAOS_SCHRITTE = [400, 1200, 3000];

/** Ein Lauf im eigenen Prozess; gibt die Funde als Liste zurück. */
function einzellauf(art, pruefungen, sekunden) {
  const [spieler, startwert, n] = art.split("/");
  const sw = Number(startwert);
  const welt = ladeWelt();
  const st = neuerStand(sw);
  const sammlung = neueFundsammlung(GEPRUEFT);
  const namen =
    spieler === "chaos" ? ["p13"] : pruefungen.filter((p) => p !== "p13");
  st.leser = neuerMitleser(
    welt,
    st,
    art,
    sammlung,
    namen.map((p) => PRUEFUNGEN[p]),
  );
  const frist = Date.now() + sekunden * MS;
  if (spieler === "chaos") {
    Object.assign(st, { echt: true, protokoll: [] });
    const h = {
      erkunde,
      nachholen,
      rueckkehr,
      sackgasse,
      SCHRITTE,
      ...SCHRITTE,
    };
    spieleChaos(welt, st, h, Number(n), KAUFARTEN[sw % KAUFARTEN.length]);
    erkunde(welt, st, frist, weitestesGebiet(st));
  } else {
    if (spieler === "eilig") eiligerSpieler(welt, st);
    if (spieler === "launisch") launischerSpieler(welt, st, sw);
    erkunde(welt, st, frist);
    nachholen(welt, st, frist, SCHRITTE);
    rueckkehr(welt, st, frist, SCHRITTE);
  }
  st.leser.laufende();
  const stat =
    spieler === "chaos" ? { neuladen: st.neuladenProtokoll || [] } : {};
  return { funde: [...sammlung.funde.values()], ...stat };
}

/** Startet die Läufe als Prozesse, höchstens `prozesse` gleichzeitig; Ergebnis: Liste der Antworten. */
function startePool(auftraege_, prozesse, argsFuer) {
  return new Promise((fertig) => {
    const antworten = [];
    let laufend = 0;
    let naechster = 0;
    const weiter = () => {
      while (laufend < prozesse && naechster < auftraege_.length) {
        const art = auftraege_[naechster++];
        const datei = path.join(
          os.tmpdir(),
          `spielverlauf-${process.pid}-${naechster}.json`,
        );
        laufend++;
        const kind = spawn(
          process.execPath,
          [__filename, ...argsFuer(art), "--ausgabe", datei],
          { stdio: ["ignore", "inherit", "inherit"] },
        );
        kind.on("exit", (code) => {
          let antwort = {
            art,
            fehler: `Prozess endete mit ${code}`,
            funde: [],
          };
          try {
            antwort = { art, ...JSON.parse(fs.readFileSync(datei, "utf8")) };
          } catch {
            /* Lauf ohne Ausgabe: Fehler bleibt stehen */
          }
          fs.rmSync(datei, { force: true });
          antworten.push(antwort);
          laufend--;
          if (antworten.length === auftraege_.length) fertig(antworten);
          else weiter();
        });
      }
    };
    weiter();
  });
}

/** Führt die Funde mehrerer Läufe zusammen (gleicher Schlüssel: Läufe vereinigen, Zahl addieren). */
function fuehreZusammen(antworten) {
  const alle = new Map();
  for (const a of antworten)
    for (const f of a.funde) {
      const e = alle.get(f.schluessel) || {
        ...f,
        laeufe: [],
        anzahl: 0,
        zahl: 0,
      };
      e.anzahl += f.anzahl;
      e.zahl = Math.max(e.zahl || 0, f.zahl || 0);
      for (const l of f.laeufe) if (!e.laeufe.includes(l)) e.laeufe.push(l);
      alle.set(f.schluessel, e);
    }
  return [...alle.values()];
}

async function hauptprogramm(liste) {
  const einzel = option(liste, "--einzel", "");
  const pruefungen = option(
    liste,
    "--pruefung",
    Object.keys(PRUEFUNGEN).join(","),
  ).split(",");
  const sekunden = Number(option(liste, "--sekunden", "300"));
  if (einzel) {
    const ergebnis = einzellauf(einzel, pruefungen, sekunden);
    const ausgabe = option(liste, "--ausgabe", "");
    if (ausgabe) fs.writeFileSync(ausgabe, JSON.stringify(ergebnis));
    else console.log(JSON.stringify(ergebnis, null, 1));
    return 0;
  }
  const startwerte = option(liste, "--startwerte", "1,2,3")
    .split(",")
    .map(Number);
  const spieler = option(liste, "--spieler", "gruendlich,eilig,launisch").split(
    ",",
  );
  const arten = [];
  if (pruefungen.some((p) => p !== "p13"))
    for (const s of spieler)
      for (const w of startwerte) arten.push(`${s}/${w}`);
  if (pruefungen.includes("p13"))
    startwerte.forEach((w, i) =>
      arten.push(`chaos/${w}/${CHAOS_SCHRITTE[i % CHAOS_SCHRITTE.length]}`),
    );
  const args = (art) => [
    "--einzel",
    art,
    "--pruefung",
    pruefungen.join(","),
    "--sekunden",
    String(sekunden),
  ];
  const antworten = await startePool(
    arten,
    Number(option(liste, "--prozesse", String(Math.max(1, os.cpus().length)))),
    args,
  );
  const funde = fuehreZusammen(antworten);
  const text = berichtText(funde, antworten, pruefungen);
  const datei = option(liste, "--bericht", "");
  if (datei) fs.writeFileSync(datei, text);
  const json = option(liste, "--json", "");
  if (json)
    fs.writeFileSync(json, JSON.stringify({ funde, antworten }, null, 1));
  console.log(text);
  return funde.length > 0 ? 1 : 0;
}

if (require.main === module)
  hauptprogramm(process.argv.slice(2)).then((c) => (process.exitCode = c));
module.exports = { einzellauf, fuehreZusammen, PRUEFUNGEN };
