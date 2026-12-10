/**
 * Zeitwertung des Abenteuers: reicht spiel/zeitwertung.ts weiter.
 *
 * Rolle im Gesamtbild: Die Formel der genutzten Zeit und die Zeitklassen gelten für App und Spiel
 * gleich (Durchsicht der Doppelstrukturen, 10.12.2026). Sie liegen in spiel/, weil die App sie im
 * Startpfad braucht und dort kein Spielcode stehen darf (src/bau/startpfad.ts); die Importe des
 * Abenteuers bleiben über diese Datei stabil.
 * Abhängigkeiten: spiel/zeitwertung.ts.
 */
export * from "../../spiel/zeitwertung";
