// Niemand an zwei Orten zugleich: Ausnahmen mit Grund und gemeldete Funde (doppelt-lauf.cjs).
//
// Schlüssel wie in der Ausgabe („figur|juno|mapleFalls.aussen.juno + mapleFalls.clubraum.junoClub“).
// GETRENNT: Figuren, die sich ein Bild teilen, aber verschiedene Personen sind.
"use strict";

const GETRENNT = new Set(["skaterJo", "zane", "botLuis", "kip", "botNele", "rae", "kapitaen", "ruben"]);

const GEPRUEFT = {
  "begleiter|mutter|summitCity.huette.mutterHuette":
    "Nie zugleich zu sehen: Draußen geht sie mit {held}, in der Hütte sitzt sie; dort begleitet sie nicht.",
  "figur|lin|capitalArena.aussen.linTreppe + capitalArena.halle.lin":
    "Nur bis zum ersten Betreten der Halle; dabei gehen alle von der Treppe hinein (arenaGesehen).",
};

const OFFEN = {};

module.exports = { GETRENNT, GEPRUEFT, OFFEN };
