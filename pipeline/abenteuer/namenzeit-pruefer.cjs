// Der Mitleser für die Prüfungen im Spielverlauf (Paket P2a, Spieltest 7.12.2026): hängt am Haken
// `st.leser` der Gesamtsimulation (gesamtsimulation-dialoge.cjs) und prüft jede Dialogzeile, die
// die Simulation spielt, auf vier Fehlertypen aus docs/spiel/MENSCHLICHES_AUGE.md:
//   G3 Vorwissen: eine Figur nennt einen Namen (Figur, Ort), den der Held noch nicht kennt;
//   G4 zweite Erstbegegnung: eine Figur stellt sich vor, nachdem sie schon gesprochen hat;
//   G6 Zeitangaben: Gruß, „Es ist …“ und „um sieben“ gegen die Uhr der Simulation;
//   G8 Doppelgänger: eine Figur steht zur selben Zeit auf zwei Karten.
// Vorbild: anwesenheit-lauf.cjs (gleicher Haken, Funde je Stelle, Liste GEPRUEFT mit Grund).
//
// Was der Held „kennt“ (G3): Namen, die eine Figur selbst spricht (der Sprecher steht über dem
// Text), Namen, die der Erzähler oder der Held nennt oder die ein Satz einführt („Das ist …“),
// und Orte, auf deren Karten der Held war. Mama und Maple Falls kennt er von Beginn an.
// Nicht geprüft: Ereignisse und Gegenstände (G7), nur Namen.
"use strict";
const { gilt, objekteJetzt, zufall } = require("./gesamtsimulation-regeln.cjs");
const T = require("./namenzeit-text.cjs");
const { GEPRUEFT } = require("./namenzeit-geprueft.cjs");

/** Nach so vielen Zustandsänderungen wird G8 wieder geprüft (alle Karten sind teuer). */
const G8_TAKT = 3;
/** Wie die Uhr `#uhr:…` stellt (gesamtsimulation-uhr.cjs, ZIELE). */
const UHR_ZIELE = { morgen: 7, mittag: 12, tag: 12, abend: 19, nacht: 22 };
/** Von Beginn an bekannt: Heimatort. */
const ANFANGSORTE = ["mapleFalls"];
const MAX_BEISPIELE = 3;
/** „Frag nach Coach Delgado“: Eine bekannte Figur schickt den Helden hin; das ist meist eine Einführung. */
const EMPFEHLUNG = /\b(frag|fragt|geh|geht|sprich|sprecht|such|besuch|wende dich|ruf|bei|zu|von|mit|grüß)\b/i;

/** Stunde, die eine Zeile mit `#uhr:…` stellt, sonst die der Uhr (so zeigt es die App bei der Zeile). */
function stundeZurZeile(st, tags) {
  for (const tag of tags || []) {
    const m = /^uhr:(\w+)$/.exec(tag.trim());
    if (m) {
      const ziel = UHR_ZIELE[m[1]] ?? Number(m[1]);
      if (Number.isInteger(ziel)) return ziel % 24;
    }
  }
  return st.stunde;
}

/** Der Mitleser für einen Lauf. `funde`: Map Schlüssel → Fund, gemeinsam für alle Läufe. */
/** Personen mit Tagesablauf (inhalte/abenteuer/tagesablaeufe.json). */
const MIT_ABLAUF = new Set(
  Object.keys(
    JSON.parse(
      require("fs").readFileSync(
        require("path").join(__dirname, "..", "..", "inhalte", "abenteuer", "tagesablaeufe.json"),
        "utf8",
      ),
    ).figuren,
  ),
);

function neuerPruefer(welt, st, lauf, funde) {
  const tabelle = T.namenstabelle(st.vars.rivale || "Victor");
  const kennt = { figur: new Set(), ort: new Set(ANFANGSORTE) };
  const vorgestellt = new Set();
  const gesprochen = new Map(); // Figur → Nummer des Dialogs, in dem sie zuerst sprach
  const besucht = new Set(); // Karten, auf denen der Held war (G8 prüft nur sie)
  let dialogNummer = 0;
  let offen = null;
  let letzteSignatur = "";
  let takt = 0;

  /** Trägt einen Fund ein (außer er steht in GEPRUEFT): Schlüssel eindeutig je Prüfung und Stelle. */
  function melde(pruefung, schluessel, rest) {
    const gesamt = `${pruefung}|${schluessel}`;
    if (GEPRUEFT[pruefung]?.[schluessel]) return;
    const fund = funde.get(gesamt) || { pruefung, schluessel, ...rest, beispiele: [], laeufe: [] };
    if (!fund.laeufe.includes(lauf)) fund.laeufe.push(lauf);
    if (rest.text && fund.beispiele.length < MAX_BEISPIELE && !fund.beispiele.includes(rest.text))
      fund.beispiele.push(rest.text);
    funde.set(gesamt, fund);
  }

  /** Stelle im Quelltext: Datei.Knoten, in dem die Zeile steht (wie anwesenheit-lauf.cjs). */
  function stelle() {
    const pfad = offen.geschichte.state.currentPathString || "";
    return offen.knoten.split(".")[0] + "." + (pfad.split(".")[0] || offen.knoten.split(".")[1]);
  }

  /** Der Held betritt eine Karte: ihr Ort ist ab jetzt bekannt (G3). */
  function lerneOrt() {
    const ort = welt.karteZuOrt[st.karte];
    if (ort) kennt.ort.add(ort.kennung);
    besucht.add(st.karte);
  }

  /** G8: Welche Figuren stehen jetzt auf welcher Karte? Mehr als eine Karte je Figur ist ein Fund. */
  function pruefeDoppelgaenger() {
    const wo = new Map();
    for (const karte of besucht) {
      const ort = welt.karteZuOrt[karte];
      for (const o of objekteJetzt(welt, st, karte)) {
        if (o.typ !== "figur") continue;
        const figur = ort?.figuren.find((f) => f.kennung === ort.kennung + "." + o.name);
        if (!figur || (figur.wenn && !gilt(st, figur.wenn))) continue;
        const wer = figur.name.split(".")[1];
        wo.set(wer, [...new Set([...(wo.get(wer) || []), karte])]);
      }
    }
    const quests = st.staende.filter((s) => !s.fertig).map((s) => `${s.k}:${s.i}`).join(",");
    for (const [wer, karten] of wo)
      // Ohne Uhr stellt jede Szene ihre Figuren hin; die App verteilt Personen mit Tagesablauf nach der
      // Uhr auf eine Karte (regeln/tagesablauf.ts). Ein Doppelgänger ohne Uhr ist dann keiner (12.12.2026).
      if (karten.length > 1 && !(st.stunde == null && MIT_ABLAUF.has(wer))) {
        const sortiert = [...karten].sort();
        melde("g8", `${wer}@${sortiert.join("+")}`, {
          stelle: "-",
          karte: sortiert.join(" und "),
          wer,
          text: `${wer} steht zugleich auf ${sortiert.join(" und ")} (Stunde ${st.stunde ?? "ohne Uhr"}, Quests ${quests || "keine"})`,
        });
      }
  }

  /** Alle paar Zustandsänderungen G8 prüfen: Stunde, Zahl der Besuche und Funde, Karte. */
  function stichprobe() {
    const signatur = [st.stunde, st.gesehen.size, st.besitz.size, st.karte, st.staende.length].join("|");
    if (signatur === letzteSignatur) return;
    letzteSignatur = signatur;
    if (++takt % G8_TAKT === 0) pruefeDoppelgaenger();
    lerneOrt();
  }

  // Haken `auslassen` (gesamtsimulation.cjs, besucheKarte): wird bei jedem Objekt gefragt, also
  // oft genug für Stichproben; ein vorhandener Haken (eiliger Spieler) bleibt erhalten.
  const vorher = st.auslassen;
  st.auslassen = (...args) => {
    stichprobe();
    return vorher ? vorher(...args) : false;
  };

  function pruefeVorwissen(wer, text, ort) {
    const frei = T.FREIE_SPRECHER.has(wer);
    const eingefuehrt = T.EINFUEHRUNG.test(text);
    for (const m of T.erwaehnt(text, tabelle)) {
      if (m.art === "figur" && m.schluessel === T.figurVon(wer)) continue; // nennt sich selbst
      if (kennt[m.art].has(m.schluessel)) continue;
      kennt[m.art].add(m.schluessel);
      if (frei || eingefuehrt || (m.art === "figur" && T.mitRolle(text, m.wort))) continue;
      melde("g3", `${ort.stelle}|${m.schluessel}`, {
        stelle: ort.stelle,
        karte: ort.karte,
        wer,
        gewissheit: EMPFEHLUNG.test(text) ? "niedrig" : "hoch",
        text: `${wer}: „${text.slice(0, 160)}“ nennt ${m.wort} (${m.art}), das der Held noch nicht kennt`,
      });
    }
  }

  function pruefeVorstellung(wer, text, ort) {
    const figur = T.figurVon(wer);
    const eigene = tabelle.figuren.get(figur)?.woerter || [];
    const satz = T.vorstellung(text, eigene);
    if (!satz || !gesprochen.has(figur)) return;
    // G4 heißt „nach dem Kennenlernen noch einmal vorstellen“ (12.12.2026): Wer vorher nur gesprochen
    // hat, ohne dass sein Name fiel („Egal. Ich bin Nia.“), stellt sich zum ersten Mal vor.
    // Gezählt wird nur die eigene Vorstellung: Wer den Namen vorher von anderen hörte („Mein Bruder
    // Luis“), hat die Figur noch nicht kennengelernt.
    const bekannt = vorgestellt.has(figur);
    vorgestellt.add(figur);
    kennt.figur.add(figur);
    if (!bekannt) return;
    // Früher in einem anderen Dialog gesprochen: sicher; erst in diesem Dialog: Begrüßung vor der Vorstellung.
    const frueher = gesprochen.get(figur) < dialogNummer;
    melde("g4", `${ort.stelle}|${figur}`, {
      stelle: ort.stelle,
      karte: ort.karte,
      wer,
      gewissheit: frueher ? "hoch" : "niedrig",
      text: `${wer} (${frueher ? "sprach schon in einem früheren Gespräch" : "sprach schon in diesem Gespräch"}): „${text.slice(0, 160)}“`,
    });
  }

  function pruefeZeit(text, tags, ort) {
    const stunde = stundeZurZeile(st, tags);
    if (stunde === null || stunde === undefined) return;
    for (const f of T.zeitfunde(text, stunde))
      melde("g6", `${ort.stelle}|${f.art}|${f.satz}`, {
        stelle: ort.stelle,
        karte: ort.karte,
        wer: T.sprecherAus(tags),
        art: f.art,
        gewissheit: f.gewissheit,
        text: `Uhr ${stunde}: „${text.slice(0, 160)}“ (${f.satz})`,
      });
  }

  return {
    beginn(knoten, geschichte) {
      offen = { knoten, karte: st.karte, geschichte };
      dialogNummer += 1;
      lerneOrt();
      stichprobe();
    },
    zeile(text, tags) {
      const sauber = text.trim();
      if (!sauber || !offen || (tags || []).some((t) => t.trim() === "erinnerung")) return;
      const wer = T.sprecherAus(tags);
      const ort = { stelle: stelle(), karte: offen.karte };
      pruefeVorwissen(wer, sauber, ort);
      if (!T.FREIE_SPRECHER.has(wer)) {
        pruefeVorstellung(wer, sauber, ort);
        if (!gesprochen.has(T.figurVon(wer))) gesprochen.set(T.figurVon(wer), dialogNummer);
        kennt.figur.add(T.figurVon(wer));
      }
      pruefeZeit(sauber, tags, ort);
    },
    waehle(antworten) {
      return Math.floor(zufall(st) * antworten.length);
    },
    ende() {
      offen = null;
    },
  };
}

module.exports = { neuerPruefer };
