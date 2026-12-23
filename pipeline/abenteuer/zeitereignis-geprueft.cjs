// Geprüfte Stellen der Zeitereignisse (zeitereignis-lauf.cjs): Schlüssel
// „sprecher|Datei.Knoten|Karte|Sprecher“ oder „ort|Datei.Knoten|Karte“ → Grund, warum die Zeile so
// stehen darf (etwa: spricht durchs Telefon). Nur mit Grund eintragen; die Liste soll klein bleiben.
"use strict";

const KUECHE = "Gemeint ist Oma Ruths Küche nebenan in Ironwood, nicht das Zuhause.";
const FUNK = "Mama Bear spricht über Funk aus ihrem Laster in der Haltebucht.";

const GEPRUEFT = {
  "ort|maple-falls-wohnzimmer.diner_abend|mapleFalls.diner":
    "„Hector ruft es in die Küche“: die Küche des Diners, nicht das Zuhause.",
  "ort|ironwood-mamas-zimmer.medaille|ironwood.mamasZimmer": KUECHE,
  "ort|ironwood-mamas-zimmer.partieformular|ironwood.mamasZimmer": KUECHE,
  "sprecher|riverton-pavillon.eingang_pavillon|riverton.pavillon|slick":
    "Slick steht beim Betreten da; erst der Dialog selbst setzt rivertonMontagErlebt, er geht beim nächsten Kartenwechsel.",
  "sprecher|weg-desert-summit.funkschach_partie|wegDesertSummit.diner|mamaBear": FUNK,
  "sprecher|weg-desert-summit.funkschach_ende|wegDesertSummit.diner|mamaBear": FUNK,
  "sprecher|weg-desert-summit.ereignis_funkschach|wegDesertSummit.diner|mamaBear": FUNK,
  "sprecher|summit-city-aussen.drachenfest|summitCity.aussen|sol":
    "Nach dem Fest stellt der Tagesablauf Sol von 18 bis 21 Uhr als solFest an den Festtisch; die Simulation kennt nur ihren Tagesplatz.",
  "sprecher|jahrmarkt.schachautomat_geloest|jahrmarkt.festplatz|ike": "Ike sitzt im Schachautomaten und steigt heraus.",
  "sprecher|capital-arena-ubahnhof.mo_victor|capitalArena.ubahnhof|victor":
    "Der Kapuzenspieler am Klapptisch (Statist zuschauer) ist der Rivale; er zieht hier die Kapuze vom Kopf.",
  "sprecher|lockport-aussen.tafel_schleuse|lockport.aussen|imogen":
    "Nach der gelösten Tafel: In der App bleibt sie stehen, solange der Held auf der Karte ist (aufstellungsstunde).",
  "sprecher|weg-pinewood-ghost.greifarm_ende|wegPinewoodGhost.tankstelle|greifarm": "Der Greifarm ist das Ding selbst.",
};

module.exports = { GEPRUEFT };
