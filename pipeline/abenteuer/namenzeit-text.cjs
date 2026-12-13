// Textbausteine der Prüfungen im Spielverlauf (namenzeit-pruefer.cjs): Namenstabelle (G3),
// Vorstellungssätze (G4) und Zeitangaben (G6). Reine Funktionen ohne Spielstand, damit sie sich
// einzeln testen lassen (pipeline/tests/test_abenteuer_namenzeit.py).
//
// Regel: docs/spiel/MENSCHLICHES_AUGE.md G3 Vorwissen, G4 zweite Erstbegegnung, G6 Zeitangaben.
// Der Mensch merkt es sofort: Wer „Mae“ sagt, bevor der Spieler Mae kennt, wer sich nach dem
// Kennenlernen noch einmal vorstellt oder „um sieben“ sagt, wenn die Uhr längst neun zeigt, bricht
// die Geschichte.
"use strict";
const fs = require("fs");
const path = require("path");

const DATEN = path.join(__dirname, "..", "..", "inhalte", "abenteuer");

/** Anreden und Zusätze, die nicht als Name taugen (Mr. Abernathy → nur „Abernathy“). */
const TITEL = new Set([
  "Mr.", "Mrs.", "Miss", "Coach", "Oma", "Tante", "Big", "Old", "Die", "Der", "Das", "J.", "und", "mit",
  "von", "Doktor", "Prof.", "WIM", "WGM", "Trainer", "Großmeisterin",
]);
/** Namensbestandteile, die auch gewöhnliche Wörter sind („Frau Sommer“, „Kapitän Fall“): nicht prüfen. */
const GEWOEHNLICHE_WOERTER = new Set([
  "Sommer", "Vogel", "Reich", "Kraft", "Falk", "Becker", "Fall", "Blitz", "Bläserin", "Musikhaus",
  "Fährmann", "Postreiter", "Turnierleiterin", "Empfangsroboter", "Hafenarbeiter",
]);
/** Figuren ohne Eigennamen oder bekannt von Beginn an: kein Name zum Prüfen. */
const OHNE_NAMEN = new Set([
  "mutter",
  "held",
  "wanderer",
  "kellner",
  "kellnerLondon",
  "zeitungsjunge",
  "zeitungsleser",
  "joggerin",
  "tafel",
  "kapuze",
  "zwillinge",
]);
/** Orte, deren Name ein gewöhnliches Hauptwort ist („Goldmine“ ist keine Eigenname-Nennung). */
const ORTE_OHNE_EIGENNAMEN = new Set(["hochebene", "goldmine", "steinbruch", "sternwarte", "bayou", "jahrmarkt"]);
/** Sprecher mit anderem Namen als die Figur (wie SPRECHER_ALS_FIGUR in anwesenheit-lauf.cjs). */
const SPRECHER_ALS_FIGUR = { joggerin: "tessa" };
/** Sprecher, die einführen oder erzählen dürfen, ohne dass ein Name vorher bekannt war. */
const FREIE_SPRECHER = new Set(["erzaehler", "held"]);

/** Wortgrenze für Buchstaben mit Umlauten; erlaubt Genitiv-s („Maes“). */
function wortmuster(wort) {
  const gebunden = wort.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\p{L}\\p{N}])${gebunden}(?:s|'s|’s)?(?![\\p{L}\\p{N}])`, "u");
}

/**
 * Die Tabelle der Namen, die der Spieler erst kennenlernen muss: Figuren (aus figur.X.name in
 * texte/de.json, der Rivale mit dem gewählten Namen) und Orte (ort.X.name, ohne Wege und
 * Erinnerungen). Ein Wort, das zu zwei Figuren gehört („Hale“), zählt für keine.
 * Beispiel: „Mr. Abernathy“ → Figur abernathy mit dem Wort „Abernathy“; „Maple Falls“ → Ort.
 * Rückgabe: { figuren: Map(kennung → {anzeige, muster:[RegExp]}), orte: Map(kennung → … ) }.
 */
function namenstabelle(rivale = "Victor") {
  const texte = JSON.parse(fs.readFileSync(path.join(DATEN, "texte", "de.json"), "utf8"));
  const eintraege = (vorsilbe) =>
    Object.entries(texte)
      .filter(([k]) => k.startsWith(vorsilbe) && k.endsWith(".name"))
      .map(([k, v]) => [k.split(".")[1], String(v).replace("{rivale}", rivale)]);
  const woerter = new Map(); // Wort → Figuren, die es tragen
  const figuren = new Map();
  for (const [kennung, name] of eintraege("figur.")) {
    if (OHNE_NAMEN.has(kennung) || name.includes("{")) continue;
    const teile = name
      .split(/\s+/)
      .map((w) => w.replace(/[,.]$/, ""))
      .filter((w) => !TITEL.has(w) && !GEWOEHNLICHE_WOERTER.has(w) && w.length >= 3 && /^\p{L}[\p{L}-]*$/u.test(w));
    for (const w of teile) woerter.set(w, [...(woerter.get(w) || []), kennung]);
    figuren.set(kennung, { anzeige: name, woerter: teile });
  }
  for (const f of figuren.values()) {
    f.woerter = f.woerter.filter((w) => woerter.get(w).length === 1);
    f.muster = f.woerter.map((w) => [w, wortmuster(w)]);
  }
  const orte = new Map();
  for (const [kennung, name] of eintraege("ort.")) {
    if (/^(weg|erinnerung)/.test(kennung) || ORTE_OHNE_EIGENNAMEN.has(kennung)) continue;
    orte.set(kennung, { anzeige: name, muster: [[name, wortmuster(name)]] });
  }
  return { figuren, orte };
}

/**
 * Alle Namen der Tabelle, die der Text nennt.
 * Beispiel: „Frag Mae im Lesesaal.“ → [{art:"figur", schluessel:"mae", wort:"Mae"}].
 */
function erwaehnt(text, tabelle) {
  const treffer = [];
  for (const art of ["figur", "ort"]) {
    for (const [schluessel, e] of art === "figur" ? tabelle.figuren : tabelle.orte)
      for (const [wort, muster] of e.muster)
        if (muster.test(text)) {
          treffer.push({ art, schluessel, wort });
          break;
        }
  }
  return treffer;
}

/** Stellt der Satz jemanden vor („Das ist Mae“, „heißt …“, „namens …“)? Dann lernt der Spieler den Namen. */
const EINFUEHRUNG = /\b(das ist|dies ist|heißt|heiße|heißen|namens|genannt|nennt sich|nennen|mein Name|vorstellen|stellt .{1,30} vor)\b/i;

/**
 * Rollen und Verwandtschaft, mit denen eine Figur eine dritte Person vorstellt (12.12.2026): „Mein Bruder
 * Luis“, „Remy ist mein Enkel“, „Earl, dem Fernfahrer“, „Trainer Maier“. Dann kennt der Spieler die Person
 * als die, die sie ist; der Name ist eingeführt wie mit „das ist“.
 */
const ROLLE =
  "(?:Zwillings)?(?:Bruder|Schwester|Tochter|Sohn|Enkel(?:in)?|Cousin(?:e)?|Freund(?:in)?|Frau|Mann|Opa|Oma|" +
  "Tante|Onkel|Nichte|Neffe|Mutter|Vater|Mama|Papa|Großmeisterin|Großmeister|Trainer(?:in)?|Betreuer(?:in)?|" +
  "Kolleg(?:e|in)|Chef(?:in)?|Vorarbeiter(?:in)?|Lehrer(?:in)?|Fernfahrer(?:in)?|Uhrmacher(?:in)?|Rangerin|Ranger|Schmied)";

/**
 * Stellt der Satz die Person mit Namen `wort` über Rolle oder Verwandtschaft vor?
 * Beispiel: mitRolle("Mein Bruder Luis denkt ewig.", "Luis") → true; mitRolle("Frag Luis.", "Luis") → false.
 */
function mitRolle(text, wort) {
  const n = wort.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const davor = new RegExp(`\\b${ROLLE}\\s+(?:[A-ZÄÖÜ][\\wäöüß.]*\\s+){0,2}${n}\\b`);
  const danach = new RegExp(`\\b${n},?\\s+(?:ist\\s+)?(?:mein|meine|meinem|meinen|unser|unsere|ihr|ihre|sein|seine|der|die|dem|den|ein|eine)\\s+(?:\\w+\\s+){0,2}${ROLLE}`);
  return davor.test(text) || danach.test(text);
}

/** Der Sprecher aus den Tags. Beispiel: ["sprecher:mae", "stimmung:froh"] → „mae“. */
function sprecherAus(tags) {
  const tag = (tags || []).find((t) => t.trim().startsWith("sprecher:"));
  return tag ? tag.split(":")[1].trim() : "erzaehler";
}

/** Die Figur hinter einem Sprechernamen (Die Joggerin heißt in der Karte tessa). */
const figurVon = (sprecher) => SPRECHER_ALS_FIGUR[sprecher] || sprecher;

/** Vorstellungssätze (G4). „Ich bin“ zählt nur mit dem eigenen Namen dahinter. */
const VORSTELLUNG = [
  /\bIch heiße\b/,
  /\bMein Name ist\b/i,
  /\bFreut mich\b/i,
  /\bDu musst .{1,40} sein\b/,
  /\bWir kennen uns (?:noch )?nicht\b/i,
  /\bWir sind uns (?:noch )?(?:nie|nicht) begegnet\b/i,
  /\bSchön,? (?:dich|Sie) (?:endlich )?kennenzulernen\b/i,
  /\bDu bist (?:wohl )?neu (?:hier|in)\b/i,
  /\bIch habe dich (?:hier )?noch nie gesehen\b/i,
];

/**
 * Der Vorstellungssatz im Text oder null. `eigene` sind die Namenswörter der sprechenden Figur
 * („Ich bin Mae“ zählt, „Ich bin müde“ nicht).
 * Beispiel: vorstellung("Ich bin Mae. Freut mich!", ["Mae"]) → „Ich bin Mae“.
 */
function vorstellung(text, eigene = []) {
  for (const muster of VORSTELLUNG) {
    const m = muster.exec(text);
    if (m) return m[0];
  }
  for (const wort of eigene) {
    const m = new RegExp(`\\bIch bin ${wort}\\b`).exec(text);
    if (m) return m[0];
  }
  return null;
}

// ---------------------------------------------------------------- Zeitangaben (G6)

const ZAHLWOERTER = {
  eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7,
  acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12,
};
const ZAHL = `(\\d{1,2}|${Object.keys(ZAHLWOERTER).join("|")})`;
/** Gruß → Stunden, in denen er passt (Beginn einschließlich, Ende ausschließlich; über Mitternacht erlaubt). */
const GRUESSE = [
  ["Guten Morgen", 5, 11],
  ["Guten Tag", 9, 18],
  ["Guten Abend", 17, 24],
  ["Gute Nacht", 20, 5],
];
const TOLERANZ_STUNDEN = 2;
const STUNDEN_HALBTAG = 12;
/** Wörter, die eine Uhrzeit auf einen anderen Tag oder auf Gewohnheit legen: „um sieben“ ist dann kein Fund. */
const ANDERER_TAG = /\b(morgen|übermorgen|gestern|jeden|täglich|immer|jede|montags|dienstags|mittwochs|donnerstags|freitags|samstags|sonntags|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag|Frühjahr|Sommer|Herbst|Winter)\b/;

/** Ohne „Uhr“ zählt „um sieben“ nur, wenn der Satz von einem Termin spricht. */
const TERMINWORT = /\b(Bus|Zug|Abfahrt|abfährt|fährt|öffnet|schließt|beginnt|fängt|Treffen|Termin|Schicht|Feierabend|Turnier|Start|Einlass|treffen|kommt|Schluss|Uhr)\b/;

const zahl = (s) => (/^\d+$/.test(s) ? Number(s) : ZAHLWOERTER[s]);
const imBereich = (h, von, bis) => (von < bis ? h >= von && h < bis : h >= von || h < bis);
const abstand12 = (a, b) => {
  const d = Math.abs((a % STUNDEN_HALBTAG) - (b % STUNDEN_HALBTAG));
  return Math.min(d, STUNDEN_HALBTAG - d);
};

/**
 * Zeitangaben im Text gegen die Stunde der Spieluhr (0 bis 23). Funde:
 * - „gruss“: „Guten Morgen“ um 14 Uhr (hohe Gewissheit);
 * - „jetzt“: „Es ist halb zehn“, die Uhr zeigt 19 (hoch);
 * - „um“: „Der Bus fährt um sieben“, die Uhr zeigt 19 und morgen steht nicht dabei (niedrig).
 * Rückgabe: Liste { art, satz, gewissheit }.
 */
function zeitfunde(text, stunde) {
  const funde = [];
  for (const [gruss, von, bis] of GRUESSE)
    if (text.includes(gruss) && !imBereich(stunde, von, bis))
      funde.push({ art: "gruss", satz: gruss, gewissheit: "hoch" });
  const jetzt = new RegExp(`\\bEs ist (?:jetzt |schon |erst |gerade |kurz vor |kurz nach |genau |fast )*(halb )?${ZAHL}(?: Uhr)?\\b`).exec(text);
  if (jetzt) {
    const genannt = zahl(jetzt[2]) - (jetzt[1] ? 0.5 : 0);
    if (genannt !== undefined && abstand12(genannt, stunde) > TOLERANZ_STUNDEN)
      funde.push({ art: "jetzt", satz: jetzt[0], gewissheit: "hoch" });
  }
  const um = new RegExp(`\\bum (halb )?${ZAHL}( Uhr)?\\b`, "g");
  for (const m of text.matchAll(um)) {
    const n = zahl(m[2]);
    if (!n || n > STUNDEN_HALBTAG * 2 || ANDERER_TAG.test(text)) continue;
    if (!m[3] && !TERMINWORT.test(text)) continue; // „um zwei Felder“ ist keine Uhrzeit
    const kandidaten = n <= STUNDEN_HALBTAG ? [n, n + STUNDEN_HALBTAG] : [n];
    if (kandidaten.every((k) => k - (m[1] ? 1 : 0) < stunde))
      funde.push({ art: "um", satz: m[0], gewissheit: "niedrig" });
  }
  return funde;
}

module.exports = {
  EINFUEHRUNG,
  mitRolle,
  FREIE_SPRECHER,
  namenstabelle,
  erwaehnt,
  sprecherAus,
  figurVon,
  vorstellung,
  zeitfunde,
};
