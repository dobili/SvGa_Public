/**
 * Wo das Hauptmotiv eines Erzählbilds liegt: Ober- und Unterkante in Prozent der Bildhöhe.
 *
 * Warum (Befund des Autors, 1.1.2027, Schwimmbecken in Desert Springs): Hochkant liegt der Textkasten
 * über dem unteren Drittel des Bilds und verdeckte genau die sitzende Figur. Mit dieser Angabe rückt
 * das Bild so weit nach oben, dass das Motiv über dem Kasten steht (bildhub).
 * Alle Bilder am 1.1.2027 gegen ihren Satz durchgesehen: Zum Motiv gehören Gesicht, Hände und das,
 * worum es im Satz geht; Füße und Boden dürfen verdeckt sein. Ein neues Bild braucht einen Eintrag
 * (bildmotive.test.ts). Die waagrechte Lage steht in bildmitte.ts.
 * Rolle im Gesamtbild: reine Daten und Rechnung für dialog/Szenenbild.tsx. Abhängigkeiten: keine.
 */

/** Oberkante und Unterkante des Motivs in Prozent der Bildhöhe. */
export type Motiv = readonly [oben: number, unten: number];

export const BILDMOTIVE: Readonly<Record<string, Motiv>> = {
  "abendbus-ironwood": [40, 80],
  "altes-lehrbuch": [20, 72],
  "arena-acht-clubs-stehen-pullover": [36, 76],
  "arena-bildschirme-aus": [20, 78],
  "autofahrt-ironwood": [65, 90],
  "bretter-turnhalle": [22, 75],
  "bruecke-angeln-steg": [50, 75],
  "bruecke-bach-abend": [57, 82],
  "bruecke-bach-steine": [57, 82],
  "bruecke-canyon-klettern": [19, 86],
  "bruecke-canyon-sterne": [72, 92],
  "bruecke-clubraum-tafel": [22, 62],
  "bruecke-dezember-treppe": [47, 82],
  "bruecke-diner-aufbau": [27, 68],
  "bruecke-faehre-morgen": [40, 68],
  "bruecke-feier-einkauf": [30, 92],
  "bruecke-feier-girlanden": [15, 65],
  "bruecke-foodtruck-andrang": [35, 70],
  "bruecke-foodtruck-aufbau": [52, 76],
  "bruecke-freitag-morgen": [25, 72],
  "bruecke-garage-oel": [40, 82],
  "bruecke-garage-reifen": [44, 80],
  "bruecke-ghost-friedhof": [38, 72],
  "bruecke-ghost-gehsteig": [43, 78],
  "bruecke-ghost-morgen": [12, 76],
  "bruecke-ghost-schmiede": [23, 82],
  "bruecke-glasbruecke-abend": [40, 72],
  "bruecke-glasbruecke-nebel": [42, 78],
  "bruecke-greta-holz": [40, 88],
  "bruecke-herbst-clubtraining": [27, 75],
  "bruecke-herbst-schule": [43, 72],
  "bruecke-herbst-veranda": [33, 70],
  "bruecke-huette-morgen": [20, 80],
  "bruecke-imbiss-blitz": [47, 76],
  "bruecke-kai-abend": [30, 68],
  "bruecke-kantine-morgen": [10, 70],
  "bruecke-kanu-ablegen": [36, 85],
  "bruecke-kanu-fische": [40, 88],
  "bruecke-kanu-insel": [34, 78],
  "bruecke-kanu-rueckfahrt": [45, 76],
  "bruecke-kanu-ufer": [44, 80],
  "bruecke-kreide-samstag": [45, 72],
  "bruecke-kreidenacht": [57, 90],
  "bruecke-lager-gatter": [38, 68],
  "bruecke-lagerfeuer-dame": [7, 76],
  "bruecke-lagerfeuer-gitarre": [27, 76],
  "bruecke-lagerfeuer-raeuber": [20, 86],
  "bruecke-lagerfeuer-sterne": [16, 90],
  "bruecke-lagerfeuer-tandem": [40, 76],
  "bruecke-mama-kuechentisch": [40, 75],
  "bruecke-mama-station": [27, 76],
  "bruecke-mine-abend": [40, 68],
  "bruecke-mine-eingang": [35, 78],
  "bruecke-motel-morgen": [33, 62],
  "bruecke-museum-halle": [20, 80],
  "bruecke-museum-vitrine": [28, 68],
  "bruecke-notzelt-decken": [28, 80],
  "bruecke-notzelt-mama": [34, 82],
  "bruecke-notzelt-nacht": [40, 82],
  "bruecke-nova-fluss-pullover": [49, 82],
  "bruecke-nova-hotel-pullover": [54, 84],
  "bruecke-ostern-joe": [40, 84],
  "bruecke-plakate-maple": [53, 82],
  "bruecke-probe-kai": [47, 75],
  "bruecke-riverton-abend": [38, 75],
  "bruecke-rucksack-abend": [30, 72],
  "bruecke-schul-vormittag": [40, 82],
  "bruecke-schulhof-nacht": [40, 85],
  "bruecke-silvester-werk": [48, 84],
  "bruecke-sonntag-regen": [15, 78],
  "bruecke-studientage-bus": [28, 78],
  "bruecke-studientage-lesesaal": [50, 76],
  "bruecke-studientage-zwillinge": [33, 74],
  "bruecke-ward-holz": [47, 84],
  "bruecke-ward-kamin": [24, 74],
  "bruecke-ward-schneeschuh": [43, 87],
  "bruecke-weihnachten-kueche": [38, 80],
  "bruecke-weihnachten-stahlbrett": [33, 72],
  "bruecke-wohnwagen-abend": [20, 68],
  "bruecke-wohnwagen-spiel": [24, 68],
  "bruecke-zeugnis": [58, 84],
  buchpreis: [8, 72],
  "bus-kanalbruecke": [22, 58],
  "bus-see": [40, 61],
  busfahrt: [46, 71],
  "busfahrt-zedern": [46, 71],
  "diner-weg": [36, 58],
  "ende-clubraum": [45, 84],
  "ende-feier": [38, 76],
  "ende-heimfahrt": [28, 80],
  "ende-zuhause": [23, 82],
  "epilog-herbst": [15, 65],
  "epilog-keller-lehrerin": [28, 78],
  "epilog-lily": [42, 72],
  "epilog-veranda": [33, 68],
  "erinnerung-werkstatt-claire": [27, 72],
  "erinnerung-werkstatt-klatscht": [9, 76],
  "erinnerung-werkstatt-spaene": [18, 78],
  "erinnerung-werkstatt-tastenholz": [22, 86],
  "feier-garage": [30, 76],
  "fernbus-kueste": [53, 73],
  "fernbus-sommer": [48, 73],
  "fernbus-winter": [53, 73],
  "heimweg-nacht": [48, 71],
  "hotel-arena": [25, 76],
  "hotelzimmer-abend": [35, 78],
  "hotelzimmer-nacht-ambrose": [33, 69],
  "hutte-victor-partie": [33, 90],
  "kahn-pappeln": [33, 76],
  "kahn-werk": [15, 72],
  "lebendschach-jagd": [33, 78],
  "lebendschach-laeufer": [37, 80],
  "lebendschach-matt": [32, 72],
  "lesesaal-nacht": [57, 82],
  "mama-post": [39, 70],
  "motel-pool-nacht": [67, 96],
  nachtzug: [40, 76],
  "okoro-brief": [22, 85],
  "oma-ruth-heft": [22, 87],
  "saloon-fernpartie": [27, 76],
  "sammlung-wanderer": [12, 70],
  siegerehrung: [55, 76],
  sternenhimmel: [14, 65],
  "vitrine-bird": [14, 80],
  "waerterhaus-fenster": [24, 76],
  wolkenmeer: [66, 84],
  wuestenhighway: [63, 73],
  "wuestenhighway-diner": [42, 66],
  wuestenzug: [46, 76],
  "zimmer-oben-mond": [40, 80],
  "zimmer-oben-mond-ambrose": [26, 82],
  "zug-fahrrad": [40, 79],
  "zug-regen": [33, 45],
  "zug-wueste": [25, 67],
};

const PFAD = /^bilder\/(.+)\.webp$/;
const GANZ = 100;
/** Luft zwischen Motiv und Textkasten und zwischen Motiv und oberem Rand in Pixeln. */
const LUFT_PX = 8;
/** Seitenverhältnis aller Erzählbilder (1024 × 768) und ihre senkrechte Lage (szenenbild.css). */
const HOEHE_JE_BREITE = 768 / 1024;
const LAGE_Y = 0.4;

/** Maße in Pixeln, von der Oberkante der Bildfläche aus. */
export interface Bildlage {
  readonly breite: number;
  readonly hoehe: number;
  /** Oberkante des Textkastens. */
  readonly kasten: number;
}

/**
 * Um so viele Pixel rückt das Bild nach oben, damit sein Motiv über dem Textkasten steht.
 * Sonderfälle: Motiv ohnehin frei oder Bild ohne Eintrag → 0. Ist es höher als der freie Platz, bleibt
 * seine Oberkante im Bild (Gesichter gehen vor), der Rest liegt unter dem Kasten.
 * Beispiel: Schwimmbecken, 390 × 844, Kasten ab 590 → Motiv endet bei 810, Hub 228.
 */
export function bildhub(pfad: string, l: Bildlage): number {
  const motiv = BILDMOTIVE[PFAD.exec(pfad)?.[1] ?? ""];
  if (!motiv) return 0;
  // Wie object-fit: cover: Das Bild füllt die Fläche, was übersteht, teilt sich nach LAGE_Y auf.
  const bildhoehe = Math.max(l.hoehe, l.breite * HOEHE_JE_BREITE);
  const y = (prozent: number) => (l.hoehe - bildhoehe) * LAGE_Y + (bildhoehe * prozent) / GANZ;
  const noetig = y(motiv[1]) + LUFT_PX - l.kasten;
  const hoechstens = y(motiv[0]) - LUFT_PX;
  return Math.round(Math.max(0, Math.min(noetig, hoechstens)));
}
