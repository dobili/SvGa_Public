// Begleitung lückenlos: geprüfte Ausnahmen mit Grund und offene, gemeldete Funde.
//
// Schlüssel wie in der Ausgabe von begleitluecke-lauf.cjs („weg|VON>NACH|figur|dazu“ usw.).
// GEPRUEFT: so gewollt, mit Grund. OFFEN: gemeldet, Behebung braucht eine Entscheidung zur Geschichte;
// die Liste wird nur kürzer (Obergrenze im Dauertest test_abenteuer_begleitluecke.py).
"use strict";

const GEPRUEFT = {
  "weg|summitCity.aussen>summitCity.huette|mutter|fort":
    "Die Ankunft erzählt: „Mama bleibt unten“ (summit-city-aussen, weg zur Hütte); wenn_karte ist so gewollt.",
  "weg|summitCity.huette>summitCity.aussen|mutter|dazu":
    "Sie hat unten in der Stadt gewartet, wie erzählt.",
  "weg|summitCity.bergstation>summitCity.aussen|juno|dazu":
    "„Juno und Mama bleiben an der Talstation“ (seilbahn); dort warten sie bei der Rückkehr.",
  "weg|summitCity.bergstation>summitCity.aussen|mutter|dazu":
    "Wie Juno: wartet an der Talstation.",
};

const OFFEN = {
  "weg|wegGhostCapital.leuchtturm>capitalArena.aussen|juno|fort":
    "Ab der Ankunft in der Arena bleiben beide in der Halle; auf dem Rückweg gehen sie ohne Satz mit.",
  "weg|wegGhostCapital.leuchtturm>capitalArena.aussen|mutter|fort":
    "Ab der Ankunft in der Arena bleiben beide in der Halle; auf dem Rückweg gehen sie ohne Satz mit.",
  "weg|capitalArena.aussen>wegGhostCapital.leuchtturm|juno|dazu":
    "Ab der Ankunft in der Arena bleiben beide in der Halle; auf dem Rückweg gehen sie ohne Satz mit.",
  "weg|capitalArena.aussen>wegGhostCapital.leuchtturm|mutter|dazu":
    "Ab der Ankunft in der Arena bleiben beide in der Halle; auf dem Rückweg gehen sie ohne Satz mit.",
};

module.exports = { GEPRUEFT, OFFEN };
