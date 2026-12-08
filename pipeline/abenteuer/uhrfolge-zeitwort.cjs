// Zeitwörter gegen die Uhr im Spielverlauf (Spieltest Akt 2, 8.12.2026, Bündel A): Eine
// Erzählzeile nennt eine Tageszeit oder einen neuen Tag, die Uhr des Mitlesers steht aber anders.
//
// Warum: Im ganzen Akt 2 zeigte die Uhr 10 bis 12 Uhr, während der Text Sonntag, Abendzug,
// Nachtschicht, eine Feier bis halb zwei, „neun Tage“ und den Abendbus erzählte. uhrstellen.py fand
// nur Zeilen mit „Am Abend“, „Nacht.“ und Ähnlichem ohne `#uhr`; Wochentage, Abendzug und Sprünge
// über Tage kannte es nicht, und ob die Uhr zur Zeile passt, sieht nur der Lauf durch das Spiel
// (uhrfolge-lauf.cjs).
//
// Regeln (nur Erzählzeilen, `#sprecher:erzaehler`; die Uhr nach dem `#uhr` der Zeile):
// - abend: ABEND verlangt Abend oder Nacht;
// - nacht: NACHT verlangt Nacht;
// - morgen: MORGEN verlangt Morgen oder Vormittag bis SPAETESTER_MORGEN;
// - tag: TAGSPRUNG (Wochentag am Satzanfang, „neun Tage“, „Jetzt ist Januar“) verlangt, dass
//   die Zeile oder eine der letzten Zeilen desselben Dialogs die Uhr auf einen neuen Tag stellt.
// Eingaben: Text, Tags, Spielminute nach der Zeile, ob der Dialog den Tag gewechselt hat.
// Ausgabe: null oder die Art des Befunds („abend“, „nacht“, „morgen“, „tag“).
// Abhängigkeiten: keine.
"use strict";

// Akt 3 (Spieltest 8.12.2026, Bündel A): „Als es dunkel wird“ (Mira), „längst dunkel“ (Garage),
// „Es ist Abend“ (Turnhalle) standen um 8 bis 15 Uhr.
const ABEND =
  /\b(Am Abend|Abendzug|Abendbus|Abendsonne|durch die Dunkelheit|Es wird dunkel|dunkel geworden|Als es dunkel wird|wird es dunkel|längst dunkel|Es ist Abend|dämmert|Sonnenuntergang|Laternen gehen an)/;
// „bis Mitternacht“ ist eine Dauer, keine Uhrzeit (Hotelzimmer in Silicon Bay, Akt 3).
const NACHT =
  /\b(In der Nacht|(?<!bis )Mitternacht|Um eins|Um halb zwei|Um zwei Uhr)\b/;
const MORGEN =
  /\b(Am (nächsten |anderen |dritten )?Morgen|Morgengrauen|Sonnenaufgang)\b/;
const WOCHENTAG = "Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag";
const MONAT =
  "Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember";
// Akt 3: „Am nächsten Morgen“ nach einem Morgen ohne Sprung (Turnhalle), „Am dritten Morgen“ nach
// zwei Tagen Fähre, „Es ist Sommer“ Monate nach dem Winter (Highway) brauchen einen neuen Tag.
const TAGSPRUNG = new RegExp(
  `^(-\\s*)?(Am (${WOCHENTAG})\\b|Am (nächsten|dritten) Morgen|Es dauert \\w+ (Tage|Wochen)|\\w+ (Tage|Wochen) später|Jetzt ist (${MONAT})|Es ist (${MONAT}) geworden|Es ist Sommer)`,
);
/** Bis zu dieser Stunde gilt ein Morgen noch (Nachlauf von `#uhr:morgen`, regeln/spieluhr.ts). */
const SPAETESTER_MORGEN = 10;
const MINUTEN_JE_STUNDE = 60;
const STUNDEN_JE_TAG = 24;

/** Stunde einer Spielminute. Beispiel: 1500 → 1. */
function stundeAus(minute) {
  return Math.floor(minute / MINUTEN_JE_STUNDE) % STUNDEN_JE_TAG;
}

/** Phase wie regeln/spieluhr.ts: ab 6 Morgen, ab 9 Tag, ab 18 Abend, ab 21 Nacht. */
function phaseAus(stunde) {
  if (stunde >= 21 || stunde < 6) return "nacht";
  if (stunde >= 18) return "abend";
  return stunde >= 9 ? "tag" : "morgen";
}

/**
 * Passt die Uhr zur Erzählzeile? Beispiel: „Der Zug ruckelt durch die Dunkelheit.“ um 11 Uhr →
 * „abend“; „Am Sonntag regnet es.“ ohne Tageswechsel im Dialog → „tag“; um 19 Uhr „Abendzug“ → null.
 */
function zeitwortBefund(text, tags, minute, tagGewechselt) {
  if (!(tags || []).some((t) => t.trim() === "sprecher:erzaehler")) return null;
  const stunde = stundeAus(minute);
  const phase = phaseAus(stunde);
  if (TAGSPRUNG.test(text.trim()) && !tagGewechselt) return "tag";
  if (NACHT.test(text) && phase !== "nacht") return "nacht";
  if (ABEND.test(text) && phase !== "abend" && phase !== "nacht")
    return "abend";
  const morgens =
    phase === "morgen" || (phase === "tag" && stunde <= SPAETESTER_MORGEN);
  if (MORGEN.test(text) && !morgens) return "morgen";
  return null;
}

module.exports = { zeitwortBefund, TAGSPRUNG, ABEND, NACHT, MORGEN };
