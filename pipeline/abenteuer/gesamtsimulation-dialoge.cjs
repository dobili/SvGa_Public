// Gesamtsimulation, Dialoge und ihre Folgen (aus gesamtsimulation-regeln.cjs, Größengrenze): Ink-
// Geschichten mit den externen Funktionen der App (dialog/geschichte.ts) und was nach dem Dialog
// geschieht (Partie, Runde, Partieform, Laden, Reise, Übergang) wie in oberwelt/useDialogende.ts.
//
// Haken für Werkzeuge, die mitlesen (lesefassung.cjs): Steht im Stand ein Leser (`st.leser`),
// bekommt er jeden Dialogbeginn, jede Zeile mit ihren Tags und jedes Dialogende und darf die Wahl
// treffen. Ohne Leser (Gesamtsimulation, Chaos-Prüfung) bleibt alles wie bisher, auch der Zufall.
//
// Rückmeldung nach dem Ergebnis (Wunsch des Autors, 19.11.2026; wie oberwelt/nachergebnis.ts):
// Nach Partie, Runde, Simultan oder Gedächtnisstellung öffnet sich der Dialog wieder, der sie
// gestartet hat (zuerst `danach` aus runden.json oder begegnungen.json). Nicht nach einer abgebrochenen
// Partie und nicht, wenn der Dialog eine Reise auslöste. Jede Rückmeldung steht in
// `st.rueckmeldungen` (Prüfwerkzeug rueckmeldung.cjs).
"use strict";
const { stelleUhr } = require("./gesamtsimulation-uhr.cjs");
const {
  kaufeEin,
  spieleFolge,
  rueckmeldeknoten,
  wiederholungBegrenzt,
} = require("./gesamtsimulation-ergebnis.cjs");
const { Story } = require(require("./gesamtsimulation-regeln.cjs").APP);
const {
  gross,
  besitzvariablen,
  melde,
  verdiene,
  storniere,
  zufall,
  gilt,
  betrete,
  nachBetreten,
} = require("./gesamtsimulation-regeln.cjs");

const WAHLEN_JE_DIALOG = 60;
/** So viele Rückmeldungen nacheinander (eine neue Partie aus der Rückmeldung zählt weiter). */
const RUECKMELDUNGEN_HINTEREINANDER = 2;
/** Ink-Startwerte liegen unter 100 (inkjs, StoryState). */
const INK_SAAT_GRENZE = 100;

// ---------------------------------------------------------------- Dialoge

/** Eine Geschichte je Datei, einmal gebaut; die Hülle meldet ihre Folgen in `st.folgen`. */
function geschichte(welt, st, datei) {
  welt.geschichten = welt.geschichten || {};
  if (welt.geschichten[datei]) return welt.geschichten[datei];
  const s = new Story(welt.ink[datei]);
  // In der Vorschau einer Wahl (partieDerWahl) wirkt keine Funktion; nur die Partie wird gemerkt.
  const binde = (name, f) =>
    s.BindExternalFunction(
      name,
      (...werte) => {
        if (!st.vorschau) return f(...werte);
        if (name === "beginnePartie" || name === "beginneLehrpartie") st.vorschau.partie = werte[0];
      },
      false,
    );
  binde("beginnePartie", (b) => {
    st.folgen.partie = b;
  });
  // Lehrpartie einer Variante (App regeln/lehrpartie.ts): dieselbe Begegnung, zählt für nichts.
  binde("beginneLehrpartie", (b) => {
    st.folgen.partie = b;
    st.folgen.lehrpartie = true;
  });
  binde("beginneAufgaben", (r) => {
    st.folgen.runde = r;
  });
  // Lebendschach (App useLebendschach.tsx): Die Aufführung gilt als gespielt, danach ihr Schlussdialog.
  binde("beginneLebendschach", (k) => {
    st.folgen.lebendschach = k;
  });
  binde("reise", (k, a) => {
    st.folgen.reise = { karte: k, ausloeser: a };
  });
  binde("oeffneLaden", (l) => {
    st.folgen.laden = l;
  });
  binde("zeigeAbspann", () => {
    st.folgen.abspann = true;
  });
  binde("gibFund", (f) => {
    const name = "gefunden" + gross(f);
    if (!st.vars[name] && welt.fundmuenzen[f]) {
      verdiene(st, welt.fundmuenzen[f], "fund");
    }
    st.folgen.huelle[name] = true;
  });
  binde("gibKarte", (k) => {
    st.karten[k] = (st.karten[k] || 0) + 1;
    st.zeitachse.push({ art: "karte", karte: k });
  });
  // Fahrpreis (regeln/muenzen.ts, bezahle): nur wenn es reicht; der Dialog fragt vorher `muenzen` ab.
  // Fahrten merkt sich der Dialog: Lehnt die Simulation die Reise danach ab, zahlt sie nichts.
  binde("zahle", (n) => {
    if (n < 1 || st.muenzen < n) return;
    verdiene(st, -n, "fahrt");
    st.folgen.fahrten = [...(st.folgen.fahrten || []), st.zeitachse.length - 1];
  });
  // Partieformen der Runde 6 (Gedächtnisstellung, Simultan): wie eine Aufgabenrunde nach dem Dialog.
  for (const f of ["beginneGedaechtnis", "beginneSimultan"]) {
    binde(f, (k) => {
      st.folgen.partieform = k;
    });
  }
  const ohneFolgen = [
    "setzeSzene",
    "setzeZustand",
    "schalteSteckbrief",
    "setzeToenung",
    "zeigeVorfuehrung",
    "zeigeFensterbank",
    "zeigeReisen",
    "schreibeTagebuch",
    // Selbsteinschätzung (regeln/selbsteinschaetzung.ts): Die Simulation führt keine Wertung.
    "schaetzeStaerke",
    "schaetzeEinsteiger",
  ];
  for (const f of ohneFolgen) binde(f, () => {});
  return (welt.geschichten[datei] = s);
}

/** Was ein Gespräch am Stand ändern kann. */
const IM_GESPRAECH = ["vars", "karten", "muenzen", "staende", "besitz", "stunde", "tag", "runden", "partien"];

/** Merkt den Stand vor einem Gespräch; die Rückgabe stellt ihn wieder her (Neuladen mittendrin). */
function standVorher(st) {
  const kopie = structuredClone(Object.fromEntries(IM_GESPRAECH.map((f) => [f, st[f]])));
  const laenge = st.zeitachse.length;
  return () => {
    Object.assign(st, kopie);
    st.zeitachse.length = laenge;
  };
}

/** Spielt einen Dialog ab Knoten (Datei.Knoten) mit zufälligen Wahlen; gibt seine Folgen zurück. */
function dialog(welt, st, knoten) {
  const [datei, k] = knoten.split(".");
  if (!welt.ink[datei]) {
    st.meldungen.add(`Dialogdatei fehlt: ${knoten}`);
    return {};
  }
  st.vorDialog?.(st, knoten); // Mitleser zwischen zwei Gesprächen (pfeilziel.cjs, gespraechsstaende.cjs)
  const s = geschichte(welt, st, datei);
  s.ResetState();
  // Ink würfelt wechselnde Sätze ({~…}, RANDOM) mit der Uhrzeit; hier aus Stand und Dialogzähler,
  // ohne Zufall der Wahlen zu verbrauchen: Gleiche Startwerte enden gleich (26.11.2026).
  st.inkDialoge = (st.inkDialoge || 0) + 1;
  s.state.storySeed = (st.saat + st.inkDialoge) % INK_SAAT_GRENZE;
  const vorher = st.chaos ? standVorher(st) : null;
  st.folgen = { huelle: {}, knoten, zeilen: 0, wahlen: 0 };
  // Nur Variablen, die es in dieser Datei gibt: Ink wirft sonst bei jeder fremden Variable einen
  // Fehler, und das Fangen kostete die meiste Rechenzeit der Simulation (Profil, 14.11.2026).
  const bekannt = s.variablesState._globalVariables;
  for (const [n, w] of Object.entries({ ...st.vars, ...besitzvariablen(st) })) {
    if (!bekannt.has(n)) continue;
    try {
      s.variablesState.$(n, w);
    } catch {
      /* Wert passt nicht zum Typ der Variable in dieser Datei */
    }
  }
  try {
    s.ChoosePathString(k);
  } catch {
    st.meldungen.add(`Knoten fehlt: ${knoten}`);
    return {};
  }
  st.leser?.beginn(knoten, s);
  const abbruch = spieleAb(welt, st, s, datei, knoten);
  merkeZoegern(st, knoten);
  st.folgen.besucht = [];
  for (const kk of welt.knoten[datei])
    if (s.state.VisitCountAtPathString(kk) > 0) {
      st.gesehen.add(datei + "." + kk);
      st.folgen.besucht.push(datei + "." + kk);
    }
  // Neu geladen mitten im Dialog (Chaos-Spieler): Es gilt der Stand vor dem Gespräch (kern.ts schreibt
  // erst am Ende, seit 24.12.2026), und es beginnt von vorn (nachergebnis.ts).
  if (abbruch === "neuladen") {
    vorher();
    return dialog(welt, st, knoten);
  }
  uebernimmVariablen(st, inkVariablen(s));
  st.leser?.ende(knoten, st.folgen);
  return st.folgen;
}

/** Alle globalen Variablen der Geschichte (wie Geschichte.variablen in der App). */
function inkVariablen(s) {
  const ausInk = {};
  for (const n of s.variablesState._globalVariables.keys())
    ausInk[n] = s.variablesState.$(n);
  return ausInk;
}

/** Variablen aus Ink in den Stand; was die Hülle im Dialog gesetzt hat, gewinnt. */
function uebernimmVariablen(st, ausInk) {
  Object.assign(st.vars, ausInk, st.folgen.huelle);
  for (const n of Object.keys(besitzvariablen(st))) delete st.vars[n];
}

/**
 * Welche Antwort genommen wird: die des Lesers (`st.leser.waehle`, bekommt die Texte der Antworten
 * und gibt ihren Index zurück), sonst eine zufällige nach dem Startwert.
 * Beispiel: Auf dem Dachboden stehen „Die Decke wegziehen“ und „Lieber nicht anfassen“ zur Wahl.
 * Sonderfall: Ohne Leser wird der Zufall genau einmal je Wahl gezogen, wie vor dem Haken.
 */
function waehle(st, wahlen) {
  if (st.leser) return st.leser.waehle(wahlen.map((w) => w.text));
  return Math.floor(zufall(st) * wahlen.length);
}

/** Höchstens so viele Ink-Schritte schaut die Vorschau einer Wahl voraus. */
const VORSCHAU_SCHRITTE = 200;

/**
 * Welche Begegnung startet Wahl `i`? Spielt bis zur nächsten Wahl voraus, ohne Wirkung (st.vorschau,
 * geschichte), und stellt den Ink-Stand danach wieder her. Beispiel: Gus, „Noch eine, jetzt.“ →
 * „ironwood.gus“; „Guten Appetit.“ → null.
 */
function partieDerWahl(st, s, i) {
  const vorher = s.state.toJson();
  st.vorschau = {};
  try {
    s.ChooseChoiceIndex(i);
    for (let n = 0; s.canContinue && n < VORSCHAU_SCHRITTE; n++) s.Continue();
  } catch {
    // Ein Fehler in der Vorschau zählt wie keine Partie; der echte Lauf meldet ihn selbst.
  }
  const partie = st.vorschau.partie || null;
  st.vorschau = null;
  s.state.LoadJson(vorher);
  return partie;
}

/**
 * Die Wahlen, die die Simulation nehmen darf: ohne die, die eine begrenzte Wiederholpartie starten
 * (wiederholungBegrenzt), solange eine andere bleibt. Ohne begrenzten Gegner alle, ohne Vorschau.
 */
function erlaubteWahlen(welt, st, s) {
  const alle = s.currentChoices.map((_, i) => i);
  // Ein Leser liest sonst auch die Zeilen der Vorschau mit; wer `mitVorschau` setzt, überspringt
  // sie selbst (st.vorschau) und behält den Schutz gegen begrenzte Wiederholpartien (zeitereignis-lauf.cjs).
  const ohneVorschau = st.leser && !st.leser.mitVorschau;
  if (ohneVorschau || alle.length < 2 || !(st.gekappt && st.gekappt.size)) return alle;
  const frei = alle.filter((i) => {
    const b = partieDerWahl(st, s, i);
    return !b || !wiederholungBegrenzt(welt, st, b);
  });
  return frei.length ? frei : alle;
}

/** So oft darf der Zufall eine Pflichtpartie aufschieben („Noch einen Moment“), dann spielt er sie. */
const ZOEGERN_HOECHSTENS = 2;

/**
 * Nach ZOEGERN_HOECHSTENS Aufschüben am selben Knoten die Wahl, die eine Questpartie startet, sonst null.
 * Warum (22.12.2026): Nach dem abgebrochenen Halbfinale ändert sich am Stand nichts mehr; der gründliche
 * Spieler fragte nur noch selten nach und würfelte jedes Mal „Noch einen Moment“. Startwert 1 irrte so
 * bis zum Zeitbudget umher und erreichte den Abspann nie, obwohl das Spiel die Partie immer anbietet.
 */
function faelligePartie(welt, st, s, knoten) {
  if (st.leser && !st.leser.mitVorschau) return null;
  if ((st.zoegern?.[knoten] || 0) < ZOEGERN_HOECHSTENS) return null;
  const i = s.currentChoices.findIndex((_, n) => welt.questBegegnungen.has(partieDerWahl(st, s, n)));
  return i >= 0 ? i : null;
}

/** Zählt je Knoten, wie oft hintereinander gewählt, aber nichts gespielt wurde. */
function merkeZoegern(st, knoten) {
  st.zoegern = st.zoegern || {};
  const gespielt = st.folgen.partie || st.folgen.runde || st.folgen.partieform;
  if (gespielt) st.zoegern[knoten] = 0;
  else if (st.folgen.wahlen) st.zoegern[knoten] = (st.zoegern[knoten] || 0) + 1;
}

/**
 * Spielt mit zufälligen Wahlen ab und meldet jeden neu besuchten Knoten (Besuchszahl wie
 * dialog/geschichte.ts, neueKnoten): Der Zeiger nach der letzten Zeile vor END steht auf nichts,
 * ein Knoten mit nur einer Zeile (pelikaninsel.leuchtfeuer_einsetzen) ginge sonst verloren.
 */
function spieleAb(welt, st, s, datei, knoten) {
  const besuche = new Map();
  const meldeNeue = () => {
    for (const k of welt.knoten[datei]) {
      const n = s.state.VisitCountAtPathString(k);
      if (n > (besuche.get(k) || 0)) {
        melde(welt, st, { art: "dialog", knoten: datei + "." + k });
      }
      besuche.set(k, n);
    }
  };
  // Der Chaos-Spieler (gesamtsimulation-chaos.cjs) bricht nach einer Zeile ab: „zurueck“ (Taste
  // Zurück, wie Dialog.tsx: Variablen bleiben, Folgen laufen) oder „neuladen“ (Seite neu geladen).
  const abbruch = () => (st.chaos ? st.chaos.dialogabbruch() : null);
  try {
    for (let wahlen = 0; wahlen <= WAHLEN_JE_DIALOG; wahlen++) {
      while (s.canContinue) {
        const text = s.Continue();
        if (text.trim()) st.folgen.zeilen += 1;
        // Endet das Gespräch mit einer Frage ohne Wahl? (rueckmeldung.cjs: „Noch einmal?“ ohne Wahl)
        if (text.trim()) st.folgen.offeneFrage = text.trim().endsWith("?") ? text.trim() : "";
        st.leser?.zeile(text, s.currentTags);
        stelleUhr(st, s.currentTags); // `#uhr:abend` (gesamtsimulation-uhr.cjs)
        meldeNeue();
        // Nur, solange noch etwas folgt: Nach der letzten Zeile endet der Dialog in der App sofort,
        // samt der Wirkungen dazwischen (Dialog.tsx, weiter).
        const a = s.canContinue || s.currentChoices.length ? abbruch() : null;
        if (a) return a;
      }
      if (!s.currentChoices.length) return null;
      st.folgen.wahlen += 1;
      st.folgen.offeneFrage = "";
      const faellig = faelligePartie(welt, st, s, knoten);
      const erlaubt = faellig === null ? erlaubteWahlen(welt, st, s) : [faellig];
      s.ChooseChoiceIndex(erlaubt[waehle(st, erlaubt.map((i) => s.currentChoices[i]))]);
    }
  } catch (e) {
    st.meldungen.add(`Laufzeitfehler ${knoten}: ${e.message}`);
  }
  return null;
}

// ---------------------------------------------------------------- Folgen eines Dialogs

/**
 * Fahrten, die es erst nach dem ersten Besuch gibt (Fund 23.12.2026): Der Zug von Cedar Creek nach
 * Riverton übersprang im neuen Spiel den Fußweg, weil niemand seine Bedingung las.
 */
const ERST_NACH_BESUCH = [
  { von: "cedarCreek.aussen", nach: "riverton.aussen", erst: "ankunftRivertonGesehen" },
];

/** Meldet eine Fahrt, die der Stand noch nicht erlauben darf; jede Meldung macht den Lauf rot. */
function pruefeFahrt(st, reise) {
  const zuFrueh = ERST_NACH_BESUCH.some(
    (f) => f.von === st.karte && f.nach === reise.karte && !st.vars[f.erst],
  );
  if (zuFrueh) st.meldungen.add(`Fahrt zu früh: ${st.karte} → ${reise.karte}`);
}

/** Folgen nach dem Dialog wie beiDialogende: Laden, Reise, Übergang, Runde, Partie, Abspann. */
function wendeFolgenAn(welt, st, f, uebergang, reiseErlaubt, tiefe = 0) {
  if (f.abspann && !st.abspann) st.zeitachse.push({ art: "abspann" });
  if (f.abspann) st.abspann = true;
  const laden = welt.laeden.find((l) => l.kennung === f.laden);
  if (laden) st.zeitachse.push({ art: "laden", laden: laden.kennung });
  if (laden && st.echt) kaufeEin(st, laden);
  else
    for (const w of laden ? laden.angebot : [])
      if (w.art === "gegenstand") st.besitz.add(w.kennung);
  let ziel = f.reise && reiseErlaubt(f.reise.karte) ? f.reise : null;
  if (f.reise && !ziel) storniere(st, f.fahrten);
  if (ziel) pruefeFahrt(st, ziel);
  if (uebergang && gilt(st, uebergang.wenn)) ziel = uebergang.ziel;
  const ergebnis = spieleFolge(welt, st, f);
  if (ziel) betrete(welt, st, ziel.karte);
  const nachher = ziel || !ergebnis ? null : rueckmeldeknoten(welt, f, ergebnis);
  if (!nachher || tiefe >= RUECKMELDUNGEN_HINTEREINANDER) return;
  const r = dialog(welt, st, nachher);
  (st.rueckmeldungen = st.rueckmeldungen || []).push({
    ...ergebnis,
    knoten: nachher,
    zeilen: r.zeilen || 0,
    besucht: r.besucht || [],
    // Startet die Rückmeldung selbst ohne Wahl eine neue Folge? (Schleife, rueckmeldung.cjs)
    neustartOhneWahl: Boolean((r.partie || r.runde || r.partieform) && !r.wahlen),
    // Die letzte Zeile, wenn sie eine Frage ist und keine Wahl mehr folgte (sonst leer).
    offeneFrage: r.offeneFrage || "",
  });
  wendeFolgenAn(welt, st, r, null, reiseErlaubt, tiefe + 1);
}

/**
 * Eingangsdialog einer Karte wie in der App (oberwelt/eingang.ts): Gilt beim Betreten die
 * Bedingung des Feldes „eingang“ (orte.json), läuft der Dialog von selbst, mit seinen Folgen
 * (die Einleitung reist ins Wohnzimmer, dort läuft dann die Ankunft).
 */
function eingangsdialog(welt, st, karte) {
  const eintrag = welt.karteZuOrt[karte]?.karten.find(
    (k) => k.kennung === karte,
  );
  const eingang = eintrag?.eingang;
  if (!eingang || !gilt(st, eingang.wenn)) return;
  // Zufallsneutral: Die Einleitung kam am 19.11.2026 vor alles andere; verbrauchte sie Zufall,
  // nähme jeder Startwert danach einen anderen Weg als zuvor, und Läufe vor und nach ihr wären nicht
  // mehr vergleichbar. Ihre Wahlen ziehen Zufall wie sonst, danach gilt wieder der alte Startwert
  // (der Leser der Lesefassung wählt selbst und zieht keinen).
  const saat = st.saat;
  const folgen = dialog(welt, st, eingang.dialog);
  if (!st.leser) st.saat = saat;
  wendeFolgenAn(welt, st, folgen, null, () => true);
}
nachBetreten.push(eingangsdialog);

module.exports = { dialog, wendeFolgenAn };
// Nach dem Export (Kreis): Die Blickpunkte tragen sich wie der Eingangsdialog in nachBetreten ein.
require("./gesamtsimulation-blickpunkte.cjs");
// Ebenso die Zeitbrücken (zeitbruecken.json, Ereignis nach freiem Spiel, 9.12.2026).
require("./gesamtsimulation-zeitbruecken.cjs");
