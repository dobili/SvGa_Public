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

// Nur beim ersten Mal erzählt (Hauptchat, 22.12.2026: wer oft hin und her läuft, liest sonst jedes Mal
// denselben Satz): Steht der Merker, kommt oder geht die Begleitung an dieser Grenze ohne Dialog.
const EINMAL = [
  { von: "mapleFalls.park", nach: "wegMapleCedar", art: "dazu", merker: "junoEinholenErzaehlt" },
  { von: "wegMapleCedar", nach: "mapleFalls.park", art: "fort", merker: "junoHeimgehenErzaehlt" },
  { von: "desertSprings.aussen", nach: "wegDelacroixDesert", art: "fort", merker: "wuesteBleibenErzaehlt" },
  { von: "wegDelacroixDesert", nach: "desertSprings.aussen", art: "dazu", merker: "wuesteWiedersehenErzaehlt" },
  { von: "capitalArena.aussen", nach: "wegGhostCapital", art: "fort", merker: "halleBleibenErzaehlt" },
];

// Reisen (22.12.2026, begleitluecke-reise.cjs): dem Hauptchat gemeldet.
const OFFEN = {
  "reise|erinnerung-london.schlussbild>riverton.bahnhofshalle|juno|dazu":
    "Nach der Erinnerung geht Juno wieder mit; vorher schläft sie auf der Bank.",
  "reise|lockport-aussen.kai>riverton.aussen|juno|dazu":
    "In Lockport ist Juno keine Begleitung; nach dem Lastkahn geht sie ohne Satz wieder mit.",
  "reise|lockport-aussen.lastkahn>ironwood.aussen|juno|dazu":
    "In Lockport ist Juno keine Begleitung; nach dem Lastkahn geht sie ohne Satz wieder mit.",
  "reise|lockport-aussen.kai>ironwood.aussen|juno|dazu":
    "In Lockport ist Juno keine Begleitung; nach dem Lastkahn geht sie ohne Satz wieder mit.",
  "reise|lockport-aussen.lastkahn>riverton.aussen|juno|dazu":
    "In Lockport ist Juno keine Begleitung; nach dem Lastkahn geht sie ohne Satz wieder mit.",
  "reise|maple-falls-wohnzimmer.mutter>ironwood.kantine|juno|dazu":
    "Autofahrt mit Mama nach Ironwood: Juno geht bei der Ankunft mit, ohne Satz.",
  "reise|ironwood-aussen.joe_ruft_an>ironwood.aussen|juno|dazu":
    "Autofahrt mit Mama nach Ironwood: Juno geht bei der Ankunft mit, ohne Satz.",
  "reise|maple-falls-park.bushaltestelle>cedarCreek.aussen|juno|dazu":
    "Bus nach Cedar Creek: „Du steigst ein“, bei der Ankunft geht Juno mit.",
  "reise|weg-silicon-delacroix.reling_heck>siliconBay.hafen|mutter|verloren":
    "Fähre zurück nach Silicon Bay: Mama steht an Deck neben dem Helden, am Hafen fehlt sie ohne Satz.",
  "reise|weg-silicon-delacroix.kapitaen>siliconBay.hafen|mutter|verloren":
    "Fähre zurück nach Silicon Bay: Mama steht an Deck neben dem Helden, am Hafen fehlt sie ohne Satz.",
  "reise|desert-springs-aussen.bahnhof>mapleFalls.park|mutter|doppelt":
    "Morgenzug nach Maple Falls: Sie bleibt laut Text in Desert Springs und steht zu Hause. Vorschlag „alle fahren mit“ liegt beim Autor.",
  "reise|desert-springs-aussen.bahnhof>mapleFalls.park|juno|doppelt":
    "Morgenzug nach Maple Falls: Sie bleibt laut Text in Desert Springs und steht zu Hause. Vorschlag „alle fahren mit“ liegt beim Autor.",
  "reise|crossroads-aussen.fernbus>ironwood.aussen|mutter|verloren":
    "Fernbus aus Crossroads: „Ihr steigt ein“, am Ziel ist sie nicht da.",
  "reise|crossroads-aussen.fernbus>cedarCreek.aussen|mutter|verloren":
    "Fernbus aus Crossroads: „Ihr steigt ein“, am Ziel ist sie nicht da.",
  "reise|crossroads-aussen.fernbus>riverton.aussen|mutter|verloren":
    "Fernbus aus Crossroads: „Ihr steigt ein“, am Ziel ist sie nicht da.",
  "reise|crossroads-aussen.fernbus>wegIronwoodSilicon.raststaette|mutter|verloren":
    "Fernbus aus Crossroads: „Ihr steigt ein“, am Ziel ist sie nicht da.",
  "reise|crossroads-aussen.fernbus>portDelacroix.aussen|juno|verloren":
    "Fernbus aus Crossroads: „Ihr steigt ein“, am Ziel ist sie nicht da.",
  "reise|crossroads-aussen.fernbus>portDelacroix.aussen|mutter|verloren":
    "Fernbus aus Crossroads: „Ihr steigt ein“, am Ziel ist sie nicht da.",
};

module.exports = { GEPRUEFT, EINMAL, OFFEN };
