/**
 * Eine mittlere oder starke Karte in der Partie nimmt einer Partie gegen einen Bot der App die
 * Wertung der App (Entscheidung A2 und Karten nach R38, beide 8.12.2026; regeln/appwertung.ts).
 *
 * Rolle im Gesamtbild: Beim Start setzt anbindung/partiestart.ts `gewertet` für Herausforderungen
 * ohne mittlere oder starke Karte. Spielt der Leser in der Partie eine (Flüstern, Mentor-Zug …),
 * schreibt KartenleisteAnzeige.tsx mit dieser Funktion `gewertet: false` in die Partie, bevor die
 * Auswertung der App sie in ihre Wertung bucht (speicher/partien.ts, mitWerten). Freie und
 * leichte Karten lassen die Wertung (R38); Zweite Chance nimmt zurück, das wertet die App selbst.
 * Abhängigkeiten: speicher/partien.ts.
 */
import type { Spielstand } from "../../speicher/partien";
import type { Partie } from "../../spiel/partie";

/** Die Partie ohne Wertung der App; schon ungewertet: dieselbe. */
function ungewertet(partie: Partie): Partie {
  return partie.einstellung.gewertet
    ? { ...partie, einstellung: { ...partie.einstellung, gewertet: false } }
    : partie;
}

/**
 * Der Spielstand der App, nachdem in der Partie `partieId` eine Karte gespielt wurde.
 * Eingaben: Spielstand der App, Kennung der Partie, ob die Karte die Wertung lässt (frei oder
 * leicht, kartenLassenWertung).
 * Ausgabe: sonst die Partie (laufend oder schon abgelegt) mit `gewertet: false`; bei freier oder
 * leichter Karte oder fremder Partie derselbe Stand.
 * Beispiel: Herausforderung Tom, gewertet, Flüstern gespielt → gewertet false; Fingerzeig → bleibt.
 * Sonderfall: Ist die Partie schon in der Wertung gebucht, bleibt der Punkt; Karten gibt es aber
 * nur während der Partie, die App bucht erst nach der Auswertung am Ende.
 */
export function nachKarteInDerPartie(
  spiel: Spielstand,
  partieId: string,
  laesstWertung: boolean,
): Spielstand {
  if (laesstWertung) return spiel;
  const laufend = spiel.laufend;
  if (laufend?.id === partieId && laufend.einstellung.gewertet)
    return { ...spiel, laufend: ungewertet(laufend) };
  if (!spiel.partien.some((e) => e.partie.id === partieId && e.partie.einstellung.gewertet))
    return spiel;
  return {
    ...spiel,
    partien: spiel.partien.map((e) =>
      e.partie.id === partieId ? { ...e, partie: ungewertet(e.partie) } : e,
    ),
  };
}
