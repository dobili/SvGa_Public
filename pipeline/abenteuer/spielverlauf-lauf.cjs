// Prüfungen im Spielverlauf, Aufruf und Bericht (Paket P2a, Spieltest 7.12.2026).
//
// Spielt das Schach-Abenteuer mit der Gesamtsimulation (Spieler gruendlich, eilig, launisch; mehrere
// Startwerte) und lässt den Mitleser aus spielverlauf-pruefer.cjs G3, G4, G6 und G8 prüfen. Jeder
// Lauf ist ein eigener Prozess (die Simulation ist einkernig); höchstens `--parallel` laufen zugleich.
// Die Uhr (G6, G8) läuft mit: Startstunde je Startwert 7, 12, 19, 22 (wie die Phasenläufe von
// pfeilziel.cjs), Ink und Tagesabläufe stellen sie danach weiter.
//
// Aufruf aus dem Hauptordner:
//   node pipeline/abenteuer/spielverlauf-lauf.cjs [--startwerte 1,2,3] [--spieler gruendlich,eilig,launisch]
//     [--sekunden 300] [--parallel 4] [--bericht DATEI.md] [--json DATEI.json] [--ohne-uhr]
// Ausgabe: Zahl der Funde je Prüfung, bei --bericht der Bericht nach Häufigkeit; Rückgabewert 1 bei Funden.
"use strict";
const { spawn } = require("child_process");
const fs = require("fs");

const MILLISEKUNDEN = 1000;
const STARTSTUNDEN = [7, 12, 19, 22];
const MARKE = "SPIELVERLAUF_FUNDE:";
const PRUEFUNGEN = {
  g3: "G3 Vorwissen (Name genannt, bevor der Held ihn kennt)",
  g4: "G4 zweite Erstbegegnung (Vorstellung nach dem Kennenlernen)",
  g6: "G6 Zeitangaben (Gruß, „Es ist …“, „um …“ gegen die Uhr)",
  g8: "G8 Doppelgänger (Figur auf zwei Karten zugleich)",
};

/** Ein Lauf im eigenen Prozess: gibt seine Funde als Liste auf der Standardausgabe aus. */
function einzellauf(spieler, startwert, sekunden, mitUhr) {
  if (mitUhr) process.env.SIM_STUNDE = String(STARTSTUNDEN[(startwert - 1) % STARTSTUNDEN.length]);
  const { ladeWelt, neuerStand } = require("./gesamtsimulation-regeln.cjs");
  const { erkunde, nachholen, rueckkehr, SCHRITTE } = require("./gesamtsimulation.cjs");
  const { eiligerSpieler } = require("./ambrose-danach-eilig.cjs");
  const { launischerSpieler } = require("./ambrose-danach-launisch.cjs");
  const { neuerPruefer } = require("./spielverlauf-pruefer.cjs");
  const welt = ladeWelt();
  const st = neuerStand(startwert);
  const funde = new Map();
  // Reihenfolge wie anwesenheit-lauf.cjs: erst der Spieler (setzt eigene Haken), dann der Mitleser.
  if (spieler === "eilig") eiligerSpieler(welt, st);
  if (spieler === "launisch") launischerSpieler(welt, st, startwert);
  st.leser = neuerPruefer(welt, st, `${spieler}/${startwert}`, funde);
  const frist = Date.now() + sekunden * MILLISEKUNDEN;
  erkunde(welt, st, frist);
  nachholen(welt, st, frist, SCHRITTE);
  rueckkehr(welt, st, frist, SCHRITTE);
  const zuEnde = ![...st.meldungen].some((m) => m.startsWith("Zeitbudget"));
  console.log(MARKE + JSON.stringify({ funde: [...funde.values()], zuEnde }));
}

/** Startet einen Lauf als Kindprozess; Ergebnis { funde, zuEnde } oder Fehlertext. */
function starte(spieler, startwert, arg) {
  return new Promise((fertig) => {
    const args = [__filename, "--einzel", `${spieler},${startwert}`, "--sekunden", String(arg.sekunden)];
    if (!arg.mitUhr) args.push("--ohne-uhr");
    const kind = spawn("node", args, { cwd: process.cwd() });
    let ausgabe = "";
    let fehler = "";
    kind.stdout.on("data", (d) => (ausgabe += d));
    kind.stderr.on("data", (d) => (fehler += d));
    kind.on("close", () => {
      const zeile = ausgabe.split("\n").find((z) => z.startsWith(MARKE));
      if (!zeile) return fertig({ lauf: `${spieler}/${startwert}`, fehler: fehler.slice(-400) || "keine Ausgabe" });
      fertig({ lauf: `${spieler}/${startwert}`, ...JSON.parse(zeile.slice(MARKE.length)) });
    });
  });
}

/** Führt die Läufe mit höchstens `parallel` Prozessen zugleich aus. */
async function alleLaeufe(arg) {
  const auftraege = arg.spieler.flatMap((sp) => arg.startwerte.map((s) => [sp, s]));
  const ergebnisse = [];
  const arbeiter = Array.from({ length: arg.parallel }, async () => {
    while (auftraege.length) {
      const [sp, s] = auftraege.shift();
      ergebnisse.push(await starte(sp, s, arg));
    }
  });
  await Promise.all(arbeiter);
  return ergebnisse;
}

/** Fasst die Funde aller Läufe zusammen: gleicher Schlüssel, Läufe vereint, Beispiele gesammelt. */
function vereine(ergebnisse) {
  const alle = new Map();
  for (const e of ergebnisse)
    for (const f of e.funde || []) {
      const k = `${f.pruefung}|${f.schluessel}`;
      const alt = alle.get(k);
      if (!alt) alle.set(k, f);
      else {
        alt.laeufe = [...new Set([...alt.laeufe, ...f.laeufe])];
        alt.beispiele = [...new Set([...alt.beispiele, ...f.beispiele])].slice(0, 3);
      }
    }
  return [...alle.values()];
}

/** Nach Häufigkeit (Zahl der Läufe), bei Gleichstand nach Stelle. */
const sortiert = (liste) => [...liste].sort((a, b) => b.laeufe.length - a.laeufe.length || (a.stelle + a.schluessel).localeCompare(b.stelle + b.schluessel));

/** Der Bericht als Markdown: je Prüfung eine Tabelle der Funde. */
function berichtText(funde, ergebnisse, arg) {
  const zeilen = [
    "# Prüfungen im Spielverlauf (P2a)",
    "",
    `Läufe: ${ergebnisse.map((e) => e.lauf + (e.fehler ? " (Fehler)" : e.zuEnde ? "" : " (Zeitbudget)")).join(", ")}; Uhr: ${arg.mitUhr ? "ja" : "nein"}; ${arg.sekunden} s je Lauf.`,
    "",
  ];
  for (const [pruefung, titel] of Object.entries(PRUEFUNGEN)) {
    const liste = sortiert(funde.filter((f) => f.pruefung === pruefung));
    zeilen.push(`## ${titel}: ${liste.length} Funde`, "");
    for (const f of liste)
      zeilen.push(
        `- **${f.stelle}** auf ${f.karte} (${f.laeufe.length} Läufe: ${f.laeufe.join(", ")})` +
          `${f.gewissheit ? `, Gewissheit ${f.gewissheit}` : ""}\n  - ${f.beispiele.join("\n  - ") || f.text}`,
      );
    zeilen.push("");
  }
  return zeilen.join("\n");
}

function argumente(liste) {
  const wert = (name, vorgabe) => {
    const i = liste.indexOf(name);
    return i >= 0 && liste[i + 1] !== undefined ? liste[i + 1] : vorgabe;
  };
  return {
    startwerte: wert("--startwerte", "1,2,3").split(",").map(Number),
    spieler: wert("--spieler", "gruendlich,eilig,launisch").split(","),
    sekunden: Number(wert("--sekunden", "300")),
    parallel: Number(wert("--parallel", "4")),
    bericht: wert("--bericht", null),
    json: wert("--json", null),
    einzel: wert("--einzel", null),
    mitUhr: !liste.includes("--ohne-uhr"),
  };
}

async function hauptprogramm(liste) {
  const arg = argumente(liste);
  if (arg.einzel) {
    const [spieler, startwert] = arg.einzel.split(",");
    einzellauf(spieler, Number(startwert), arg.sekunden, arg.mitUhr);
    return 0;
  }
  const ergebnisse = await alleLaeufe(arg);
  for (const e of ergebnisse) if (e.fehler) console.error(`Lauf ${e.lauf} fehlgeschlagen: ${e.fehler}`);
  const funde = vereine(ergebnisse);
  for (const pruefung of Object.keys(PRUEFUNGEN))
    console.log(`${pruefung}: ${funde.filter((f) => f.pruefung === pruefung).length} Funde`);
  if (arg.bericht) fs.writeFileSync(arg.bericht, berichtText(funde, ergebnisse, arg));
  if (arg.json) fs.writeFileSync(arg.json, JSON.stringify({ ergebnisse, funde }, null, 1));
  return funde.length > 0 ? 1 : 0;
}

if (require.main === module) hauptprogramm(process.argv.slice(2)).then((c) => (process.exitCode = c));

module.exports = { einzellauf, vereine, sortiert, PRUEFUNGEN };
