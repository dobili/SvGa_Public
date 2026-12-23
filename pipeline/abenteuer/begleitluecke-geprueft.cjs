// Begleitung lückenlos: geprüfte Ausnahmen mit Grund und offene, gemeldete Funde.
//
// Schlüssel wie in der Ausgabe von begleitluecke-lauf.cjs („weg|VON>NACH|figur|dazu“ usw.).
// GEPRUEFT: so gewollt, mit Grund. OFFEN: gemeldet, Behebung braucht eine Entscheidung zur Geschichte;
// die Liste wird nur kürzer (Obergrenze im Dauertest test_abenteuer_begleitluecke.py).
"use strict";

const GEPRUEFT = {
  "reise|maple-falls-wohnzimmer.mutter>ironwood.kantine|juno|dazu":
    "Die Ankunft erzählt es: „mit dem Wagen, Juno auf der Rückbank“ (ironwood-kantine.mama_ankunft).",
  "reise|erinnerung-london.schlussbild>riverton.bahnhofshalle|juno|dazu":
    "Sie schlief während der Erinnerung daneben auf der Bank; das Nachgespräch sagt es.",
  "weg|summitCity.aussen>summitCity.huette|mutter|fort":
    "Die Ankunft erzählt: „Mama bleibt unten“ (summit-city-aussen, weg zur Hütte); wenn_karte ist so gewollt.",
  "weg|summitCity.huette>summitCity.aussen|mutter|dazu":
    "Sie hat unten in der Stadt gewartet, wie erzählt.",
  "weg|summitCity.bergstation>summitCity.aussen|juno|dazu":
    "„Juno und Mama bleiben an der Talstation“ (seilbahn); dort warten sie bei der Rückkehr.",
  "weg|summitCity.bergstation>summitCity.aussen|mutter|dazu":
    "Wie Juno: wartet an der Talstation.",
};

// Nur beim ersten Mal erzählt (Hauptchat, 22.12.2026: wer oft hin und her läuft, liest sonst jedes Mal
// denselben Satz): Steht der Merker, kommt oder geht die Begleitung an dieser Grenze ohne Dialog.
const EINMAL = [
  { von: "mapleFalls.park", nach: "wegMapleCedar", art: "dazu", merker: "junoEinholenErzaehlt" },
  { von: "wegMapleCedar", nach: "mapleFalls.park", art: "fort", merker: "junoHeimgehenErzaehlt" },
  { von: "desertSprings.aussen", nach: "wegDelacroixDesert", art: "fort", merker: "wuesteBleibenErzaehlt" },
  { von: "wegDelacroixDesert", nach: "desertSprings.aussen", art: "dazu", merker: "wuesteWiedersehenErzaehlt" },
  { von: "capitalArena.aussen", nach: "wegGhostCapital", art: "fort", merker: "halleBleibenErzaehlt" },
];


const OFFEN = {};

module.exports = { GEPRUEFT, EINMAL, OFFEN };
