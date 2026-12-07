// Geprüfte Stellen der Prüfungen im Spielverlauf (spielverlauf-pruefer.cjs): je Prüfung (g3, g4,
// g6, g8) Schlüssel → Grund, warum die Stelle in Ordnung ist. Schlüssel wie im Bericht:
//   g3: „Datei.Knoten|figur-oder-ort“      g4: „Datei.Knoten|figur“
//   g6: „Datei.Knoten|art|Satz“            g8: „figur@karteA+karteB“
// Nur mit Grund eintragen (etwa: Telefonat, Rückblick, Spieler hat den Namen auf dem Schild
// gelesen); die Liste soll klein bleiben.
"use strict";

const GEPRUEFT = { g3: {}, g4: {}, g6: {}, g8: {} };

module.exports = { GEPRUEFT };
