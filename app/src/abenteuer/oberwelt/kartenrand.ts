/**
 * Führt den Boden einer Außenkarte über ihren Rand hinaus fort (Fund 25.12.2026: schwarzer Streifen
 * unten in Cedar Creek und am Leuchtturmweg).
 *
 * Warum: Die Kamera darf über den Kartenrand hinaus, damit der Held dort nicht unter Joystick und
 * Knöpfen steht (kamera.ts, R7). Bisher lag darunter der dunkle Grund der Szene. Jetzt liegt dort der
 * Hintergrund der Karte, am Rand gespiegelt: Wiese bleibt Wiese, Wasser bleibt Wasser, ohne Naht. Etwas
 * dunkler, damit man sieht, dass die Welt hier endet.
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
