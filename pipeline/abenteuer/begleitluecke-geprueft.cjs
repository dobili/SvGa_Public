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
  "weg|cedarCreek.aussen>wegMapleCedar.zedernpfad|juno|fort":
    "Akt 2: Juno wohnt in Maple Falls und begleitet nur ab Cedar Creek; am Weg fehlt der Satz.",
  "weg|wegMapleCedar.zedernpfad>cedarCreek.aussen|juno|dazu":
    "Akt 2: Juno wohnt in Maple Falls und begleitet nur ab Cedar Creek; am Weg fehlt der Satz.",
  "weg|cedarCreek.aussen>wegMapleCedar.flussweg|juno|fort":
    "Wie der Zedernpfad.",
  "weg|wegMapleCedar.flussweg>cedarCreek.aussen|juno|dazu":
    "Wie der Zedernpfad.",
  "weg|desertSprings.aussen>wegDelacroixDesert.felsbogen|juno|fort":
    "Rückweg in den Canyon: Der Ort hat keine Begleiter.",
  "weg|desertSprings.aussen>wegDelacroixDesert.felsbogen|mutter|fort":
    "Rückweg in den Canyon: Der Ort hat keine Begleiter.",
  "weg|wegDelacroixDesert.felsbogen>desertSprings.aussen|juno|dazu":
    "Rückweg in den Canyon: Der Ort hat keine Begleiter.",
  "weg|wegDelacroixDesert.felsbogen>desertSprings.aussen|mutter|dazu":
    "Rückweg in den Canyon: Der Ort hat keine Begleiter.",
  "weg|summitCity.aussen>hochebene.felsentuerme|juno|fort":
    "Nebenort ohne Begleiter und ohne Satz, wo die beiden bleiben.",
  "weg|summitCity.aussen>hochebene.felsentuerme|mutter|fort":
    "Nebenort ohne Begleiter und ohne Satz, wo die beiden bleiben.",
  "weg|hochebene.felsentuerme>summitCity.aussen|juno|dazu":
    "Nebenort ohne Begleiter und ohne Satz, wo die beiden bleiben.",
  "weg|hochebene.felsentuerme>summitCity.aussen|mutter|dazu":
    "Nebenort ohne Begleiter und ohne Satz, wo die beiden bleiben.",
  "weg|ghostTown.aussen>goldmine.stollen|juno|fort":
    "Nebenort ohne Begleiter und ohne Satz, wo die beiden bleiben.",
  "weg|ghostTown.aussen>goldmine.stollen|mutter|fort":
    "Nebenort ohne Begleiter und ohne Satz, wo die beiden bleiben.",
  "weg|goldmine.stollen>ghostTown.aussen|juno|dazu":
    "Nebenort ohne Begleiter und ohne Satz, wo die beiden bleiben.",
  "weg|goldmine.stollen>ghostTown.aussen|mutter|dazu":
    "Nebenort ohne Begleiter und ohne Satz, wo die beiden bleiben.",
  "weg|crossroads.aussen>jahrmarkt.festplatz|juno|fort":
    "Nebenort ohne Begleiter und ohne Satz, wo die beiden bleiben.",
  "weg|crossroads.aussen>jahrmarkt.festplatz|mutter|fort":
    "Nebenort ohne Begleiter und ohne Satz, wo die beiden bleiben.",
  "weg|jahrmarkt.festplatz>crossroads.aussen|juno|dazu":
    "Nebenort ohne Begleiter und ohne Satz, wo die beiden bleiben.",
  "weg|jahrmarkt.festplatz>crossroads.aussen|mutter|dazu":
    "Nebenort ohne Begleiter und ohne Satz, wo die beiden bleiben.",
  "weg|wegGhostCapital.leuchtturm>capitalArena.aussen|juno|fort":
    "Ab der Ankunft in der Arena bleiben beide in der Halle; auf dem Rückweg gehen sie ohne Satz mit.",
  "weg|wegGhostCapital.leuchtturm>capitalArena.aussen|mutter|fort":
    "Ab der Ankunft in der Arena bleiben beide in der Halle; auf dem Rückweg gehen sie ohne Satz mit.",
  "weg|capitalArena.aussen>wegGhostCapital.leuchtturm|juno|dazu":
    "Ab der Ankunft in der Arena bleiben beide in der Halle; auf dem Rückweg gehen sie ohne Satz mit.",
  "weg|capitalArena.aussen>wegGhostCapital.leuchtturm|mutter|dazu":
    "Ab der Ankunft in der Arena bleiben beide in der Halle; auf dem Rückweg gehen sie ohne Satz mit.",
  "einsteigen|desert-springs-aussen.bahnhof|juno":
    "Nach dem Highway fährt {held} allein mit dem Morgenzug; vorher sagt Mama, dass sie bleibt.",
  "einsteigen|desert-springs-aussen.bahnhof|mutter":
    "Nach dem Highway fährt {held} allein mit dem Morgenzug; vorher sagt Mama, dass sie bleibt.",
};

module.exports = { GEPRUEFT, OFFEN };
