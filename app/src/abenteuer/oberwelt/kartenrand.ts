/**
 * Führt den Boden einer Außenkarte über ihren Rand hinaus fort (Fund 25.12.2026: schwarzer Streifen
 * unten in Cedar Creek und am Leuchtturmweg).
 *
 * Warum: Die Kamera darf über den Kartenrand hinaus, damit der Held dort nicht unter Joystick und
 * Knöpfen steht (kamera.ts, R7). Bisher lag darunter der dunkle Grund der Szene. Jetzt liegt dort der
 * Hintergrund der Karte, am Rand gespiegelt: Wiese bleibt Wiese, Wasser bleibt Wasser, ohne Naht. Etwas
 * dunkler, damit man sieht, dass die Welt hier endet.
 * Karten wie Inseln (die Fähre im Wasser, der Strand der Erinnerung im Dunkel) sind am Rand ringsum
 * einfarbig: Gespiegelt schwamm draußen ein zweites Deck (Fund N69). Dort setzt sich nur der Rand fort.
 * Rolle im Gesamtbild: die Rechnung (welches Stück wohin), ohne Phaser prüfbar; gezeichnet wird in
 * kartenhintergrund.ts. Innenräume behalten den dunklen Grund, dort endet der Raum.
 * Abhängigkeiten: keine.
 */
/** So weit (Kartenpixel) reicht der fortgeführte Boden: mehr als jeder verdeckte Rand (kamera.ts). */
export const RAND_PX = 128;

/** Ein Stück des Hintergrunds und wo es gespiegelt neben der Karte liegt (Kartenpixel). */
export interface Randstueck {
  /** Name des Bildausschnitts, je Seite und Ecke einer. */
  readonly name: string;
  /** Ausschnitt im Hintergrund. */
  readonly quelle: {
    readonly x: number;
    readonly y: number;
    readonly b: number;
    readonly h: number;
  };
  /** Linke obere Ecke neben der Karte. */
  readonly x: number;
  readonly y: number;
  readonly spiegelX: boolean;
  readonly spiegelY: boolean;
}

/** Eine Achse: Anfang des Ausschnitts, Länge, Ort und ob gespiegelt; vor der Karte, auf ihr, dahinter. */
function achse(laenge: number) {
  const rand = Math.min(RAND_PX, laenge);
  return [
    { name: "vor", von: 0, laenge: rand, ort: -rand, spiegel: true },
    { name: "auf", von: 0, laenge, ort: 0, spiegel: false },
    { name: "nach", von: laenge - rand, laenge: rand, ort: laenge, spiegel: true },
  ] as const;
}

/**
 * Die acht Stücke um eine Karte: vier Seiten, vier Ecken.
 * Beispiel: Karte 640 × 480 → unten der Ausschnitt y 352 bis 480, gespiegelt bei y 480.
 * Sonderfall: Karte kleiner als RAND_PX → der Rand ist so groß wie sie.
 */
export function randstuecke(breite: number, hoehe: number): Randstueck[] {
  return achse(breite).flatMap((x) =>
    achse(hoehe).flatMap((y) =>
      x.spiegel || y.spiegel
        ? [
            {
              name: `rand-${x.name}-${y.name}`,
              quelle: { x: x.von, y: y.von, b: x.laenge, h: y.laenge },
              x: x.ort,
              y: y.ort,
              spiegelX: x.spiegel,
              spiegelY: y.spiegel,
            },
          ]
        : [],
    ),
  );
}

/** Breite des Streifens (Kartenpixel), an dem erkannt wird, ob der Rand ringsum einfarbig ist. */
export const PRUEFSTREIFEN_PX = 8;
/** Ein Stück Rand aus der Ecke, mit dem draußen gekachelt wird: zwei Kacheln, teilt RAND_PX glatt. */
export const ECKSTUECK_PX = 32;
/** So weit darf ein Farbwert (0 bis 255) vom Mittel abweichen; Wellen und Schaumtupfer liegen darunter. */
const FARBNAEHE = 24;
/** So viel vom Rand muss nah am Mittel liegen. Gemessen: Fähre 99,5 %, Jahrmarkt (Wiese mit Weg) 97 %. */
const EINFARBIG_AB = 0.98;
/** Werte je Bildpunkt in Bilddaten: Rot, Grün, Blau, Deckung. */
const WERTE_JE_PUNKT = 4;

/**
 * Ist der Rand einer Karte ringsum einfarbig, ist sie also eine Insel?
 * Eingabe: Bilddaten der Randstreifen (RGBA hintereinander, wie getImageData). Leer → nein.
 * Beispiel: Fähre, überall Wasser → ja; Cedar Creek, Wiese, Weg und Häuser → nein.
 */
export function istEinfarbig(streifen: readonly ArrayLike<number>[]): boolean {
  const mittel = [0, 0, 0];
  let punkte = 0;
  for (const daten of streifen)
    for (let i = 0; i < daten.length; i += WERTE_JE_PUNKT) {
      punkte += 1;
      mittel.forEach((_, k) => (mittel[k] = (mittel[k] ?? 0) + (daten[i + k] ?? 0)));
    }
  if (punkte === 0) return false;
  let nah = 0;
  for (const daten of streifen)
    for (let i = 0; i < daten.length; i += WERTE_JE_PUNKT)
      if (mittel.every((m, k) => Math.abs((daten[i + k] ?? 0) - m / punkte) < FARBNAEHE)) nah += 1;
  return nah / punkte >= EINFARBIG_AB;
}

/** Ein Rechteck in Kartenpixeln. */
export interface Rechteck {
  readonly x: number;
  readonly y: number;
  readonly b: number;
  readonly h: number;
}

/** Die vier Streifen am Rand der Karte, an denen istEinfarbig misst. */
export function pruefstreifen(breite: number, hoehe: number): Rechteck[] {
  const p = PRUEFSTREIFEN_PX;
  return [
    { x: 0, y: 0, b: breite, h: p },
    { x: 0, y: hoehe - p, b: breite, h: p },
    { x: 0, y: 0, b: p, h: hoehe },
    { x: breite - p, y: 0, b: p, h: hoehe },
  ];
}

/** Die vier Flächen draußen um eine Insel: oben und unten mit den Ecken, dazu links und rechts. */
export function randflaechen(breite: number, hoehe: number): Rechteck[] {
  const r = RAND_PX;
  return [
    { x: -r, y: -r, b: breite + 2 * r, h: r },
    { x: -r, y: hoehe, b: breite + 2 * r, h: r },
    { x: -r, y: 0, b: r, h: hoehe },
    { x: breite, y: 0, b: r, h: hoehe },
  ];
}
