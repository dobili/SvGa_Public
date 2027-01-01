/**
 * Waagrechte Bildmitte der Szenenbilder im Hochformat (`object-position`, dialog/Szenenbild.tsx).
 *
 * Warum: Ein Handy zeigt hochkant nur gut ein Drittel eines Bilds von 1024 × 768; wer am Rand sitzt,
 * fehlte. Befund im Spieler-Durchlauf (22.12.2026): Im Schulvormittag war von Juno nur der Ärmel zu
 * sehen. Am 23.12.2026 alle Szenenbilder gegen ihren Satz durchgesehen: Zu sehen ist, von wem der
 * Satz spricht (Coach Delgado an der Tafel, Mira am Fels, Mama auf der Station). Passen nicht alle
 * in den Ausschnitt, geht die handelnde Person vor. Quer gilt immer die Mitte (szenenbild.css).
 * Ein neues Bild ohne Eintrag zeigt seine Mitte; dort gehört das Wichtige beim Bestellen hin.
 */
const BILDMITTE: Readonly<Record<string, number>> = {
  "autofahrt-ironwood": 72,
  "bretter-turnhalle": 62,
  "bruecke-angeln-steg": 39,
  "bruecke-bach-steine": 38,
  "bruecke-canyon-klettern": 12,
  "bruecke-clubraum-tafel": 88,
  "bruecke-diner-aufbau": 32,
  "bruecke-feier-einkauf": 36,
  "bruecke-feier-girlanden": 33,
  "bruecke-foodtruck-andrang": 100,
  "bruecke-foodtruck-aufbau": 45,
  "bruecke-freitag-morgen": 57,
  "bruecke-garage-oel": 56,
  "bruecke-ghost-friedhof": 20,
  "bruecke-ghost-gehsteig": 20,
  "bruecke-ghost-schmiede": 55,
  "bruecke-glasbruecke-abend": 38,
  "bruecke-glasbruecke-nebel": 92,
  "bruecke-herbst-clubtraining": 45,
  "bruecke-imbiss-blitz": 62,
  "bruecke-kanu-insel": 58,
  "bruecke-kanu-rueckfahrt": 55,
  "bruecke-kanu-ufer": 68,
  "bruecke-lagerfeuer-dame": 78,
  "bruecke-lagerfeuer-gitarre": 72,
  "bruecke-lagerfeuer-raeuber": 78,
  "bruecke-lagerfeuer-tandem": 44,
  "bruecke-mama-station": 85,
  "bruecke-mine-eingang": 80,
  "bruecke-museum-vitrine": 47,
  "bruecke-notzelt-decken": 65,
  "bruecke-notzelt-mama": 74,
  "bruecke-nova-fluss-pullover": 80,
  "bruecke-nova-hotel-pullover": 25,
  "bruecke-ostern-joe": 80,
  "bruecke-plakate-maple": 87,
  "bruecke-riverton-abend": 82,
  "bruecke-rucksack-abend": 55,
  "bruecke-schul-vormittag": 78,
  "bruecke-silvester-werk": 12,
  "bruecke-studientage-bus": 75,
  "bruecke-studientage-lesesaal": 60,
  "bruecke-studientage-zwillinge": 40,
  "bruecke-ward-holz": 78,
  "bruecke-ward-kamin": 62,
  "bruecke-ward-schneeschuh": 25,
  "bruecke-weihnachten-kueche": 45,
  "bruecke-weihnachten-stahlbrett": 40,
  "bruecke-wohnwagen-abend": 66,
  "bruecke-zeugnis": 66,
  "busfahrt-zedern": 75,
  "diner-weg": 65,
  "ende-clubraum": 38,
  "ende-feier": 56,
  "ende-heimfahrt": 52,
  "epilog-keller-lehrerin": 85,
  "erinnerung-werkstatt-klatscht": 90,
  "hotelzimmer-nacht-ambrose": 72,
  "hutte-victor-partie": 58,
  "lebendschach-matt": 62,
  nachtzug: 58,
  "oma-ruth-heft": 72,
  "saloon-fernpartie": 62,
  "vitrine-bird": 37,
  "waerterhaus-fenster": 54,
  "wuestenhighway-diner": 97,
  wuestenzug: 62,
  "zimmer-oben-mond-ambrose": 97,
};

/** Ohne Eintrag: die Mitte des Bilds. */
const MITTE = 50;
const PFAD = /^bilder\/(.+)\.webp$/;

/** Bilder mit eigener Bildmitte (für den Test: Jeder Name kommt in einem Dialog vor). */
export const MIT_BILDMITTE: readonly string[] = Object.keys(BILDMITTE);

/**
 * Die Bildmitte zum Pfad eines Szenenbilds. Beispiel: „bilder/bruecke-schul-vormittag.webp“ → „78%“,
 * „bilder/busfahrt.webp“ → „50%“.
 */
export function bildmitte(pfad: string): string {
  const name = PFAD.exec(pfad)?.[1] ?? "";
  return `${BILDMITTE[name] ?? MITTE}%`;
}
