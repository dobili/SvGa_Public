// Niemand an zwei Orten zugleich: Ausnahmen mit Grund und gemeldete Funde (doppelt-lauf.cjs).
//
// Schlüssel wie in der Ausgabe („figur|juno|mapleFalls.aussen.juno + mapleFalls.clubraum.junoClub“).
// GETRENNT: Figuren, die sich ein Bild teilen, aber verschiedene Personen sind.
"use strict";

const GETRENNT = new Set(["skaterJo", "zane", "botLuis", "kip", "botNele", "rae", "kapitaen", "ruben"]);

const GEPRUEFT = {};

const OFFEN = {};

module.exports = { GETRENNT, GEPRUEFT, OFFEN };
