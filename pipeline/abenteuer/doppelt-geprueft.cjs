// Niemand an zwei Orten zugleich: Ausnahmen mit Grund und gemeldete Funde (doppelt-lauf.cjs).
//
// Schlüssel wie in der Ausgabe („figur|juno|mapleFalls.aussen.juno + mapleFalls.clubraum.junoClub“).
// GETRENNT: Figuren, die sich ein Bild teilen, aber verschiedene Personen sind.
"use strict";

const GETRENNT = new Set([
  "skaterJo",
  "zane",
  "botLuis",
  "kip",
  "botNele",
  "rae",
  "kapitaen",
  "ruben",
]);

const HALLE =
  "Nur bis zum ersten Betreten der Halle; dabei gehen alle von der Treppe hinein (arenaGesehen).";

const GEPRUEFT = {
  "begleiter|mutter|summitCity.huette.mutterHuette":
    "Nie zugleich zu sehen: Draußen geht sie mit {held}, in der Hütte sitzt sie; dort begleitet sie nicht.",
  "figur|lin|capitalArena.aussen.linTreppe + capitalArena.halle.lin": HALLE,
  "figur|lin|capitalArena.aussen.linTreppe + capitalArena.halle.lin + siliconBay.akademie.lin": `${HALLE} In der Akademie steht sie zugleich (OFFEN_FERN).`,
};

/** Funde im selben Ort, gemeldet und noch nicht behoben: darf nur kürzer werden. */
const OFFEN = {
  "figur|abe|wegGhostCapital.leuchtturm.abe + wegGhostCapital.seeufer.abeUfer":
    "Am Seeufer leitet er den Weltschachtag, am Turm öffnet erst sein Gespräch den Weg zur Arena " +
    "(weiterCapital: abeGetroffen). Fest am Ufer wäre der Hauptweg versperrt, wer das Fest auslässt.",
};

/**
 * Personen, die in zwei weit entfernten Orten zugleich stehen (nur wer dazwischen reist, trifft sie
 * doppelt): gemeldet am 22.12.2026, darf nur kürzer werden. Im selben Ort zählt jeder Fund neu.
 */
const OFFEN_FERN = new Set([
  "big-joe",
  "boateng",
  "coach-delgado",
  "dex",
  "dot",
  "graham-hale",
  "juno",
  "lin",
  "lou",
  "mae",
  "mira",
  "mutter",
  "nova",
  "odile",
  "okafor",
  "remy",
  "rosie",
  "ruben",
  "sam",
  "slick",
  "tamsin",
  "theo",
  "tomas",
  "victor",
  "wanderer",
  "ward",
]);

/**
 * Stehen alle Plätze eines Funds in verschiedenen Orten? Beispiel: „figur|juno|capitalArena.halle.juno +
 * mapleFalls.clubraum.junoClub“ → true; zwei Karten von Maple Falls → false.
 */
function nurFern(schluessel) {
  const [art, , plaetze] = schluessel.split("|");
  const orte = plaetze.split(" + ").map((p) => p.split(".")[0]);
  return art === "figur" && new Set(orte).size === orte.length;
}

/** Ist der Fund geprüft oder gemeldet? Rückgabe: Grund oder undefined. */
function bekannt(schluessel) {
  if (GEPRUEFT[schluessel] || OFFEN[schluessel])
    return GEPRUEFT[schluessel] || OFFEN[schluessel];
  const person = schluessel.split("|")[1];
  return nurFern(schluessel) && OFFEN_FERN.has(person)
    ? "in zwei Orten zugleich, gemeldet"
    : undefined;
}

module.exports = { GETRENNT, GEPRUEFT, OFFEN, OFFEN_FERN, nurFern, bekannt };
