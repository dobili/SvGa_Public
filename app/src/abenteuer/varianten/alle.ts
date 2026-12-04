/**
 * Alle Varianten samt den Sonderformen des Abenteuers (Nebel, Ente, Tandem).
 *
 * Rolle im Gesamtbild: spiel/varianten/alle.ts meldet seit 4.12.2026 nur die Varianten der App an,
 * damit die Buch-Fassung beim Start keinen Spielcode lädt (bau/startpfad.ts). Code des Abenteuers
 * importiert stattdessen diese Datei; so sind die Sonderformen angemeldet, sobald er läuft.
 * Abhängigkeiten: spiel/varianten/alle.ts, sonderformen.ts.
 */
import "./sonderformen";

export { alleVarianten, varianteVon } from "../../spiel/varianten/alle";
