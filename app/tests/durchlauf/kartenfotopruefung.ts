/**
 * Selbstprüfung der Kartenfotos (kartenfoto.spec.ts): erkennt Bilder, auf denen die Karte nicht
 * oder nicht an ihrem Platz gezeichnet ist.
 *
 * Warum (Befund der Sichtprüfer, 30.11.2026): Die Probe meldete „fertig“ für Bilder, auf denen nur
 * ein Streifen der Karte stand (Rest beige: Seitenhintergrund der App), die ganz schwarz waren
 * (Grund der Szene, WebGL zeichnete nicht) oder die Karte verschoben und gestaucht zeigten. Solche
 * Bilder soll die Probe selbst als Fehler melden, statt sie der Sichtprüfung zu überlassen.
 * Prüfungen (je Gesamtbild, Kachel = 48 Bildschirmpixel, ein Kartenpixel = 3):
 * - „leer“: mindestens MIN_LEERE_ZELLEN ganz einfarbige Kacheln in der Farbe des
 *   Seitenhintergrunds (#e6dfd0): Dort fehlt die Leinwand. Im Grund der Szene jenseits des
 *   Kartenrands (#1a1612) erst ab dem Anteil SZENE_ANTEIL aller Kacheln: Leere Felder einer Karte
 *   (LEER im Kartenbau) zeichnet das Hintergrundbild in genau dieser Farbe (Londoner Straße,
 *   Stollen, Himmel über der Bergstation); eine Karte, die WebGL nicht zeichnet, ist ganz so.
 * - „Raster“: Ein Kartenpixel ist 3 Bildschirmpixel breit; gleichfarbige Läufe sind darum meist
 *   3, 6, 9 … lang. Wird die Zeichenfläche gestaucht oder gestreckt, entstehen viele Läufe von
 *   2, 5, 8 … (Zedernpfad 0,31, Deich 0,33; richtige Bilder höchstens 0,10).
 * - „Rand“ (nur beim Fotografieren, mit einem Streifen jenseits der Karte): Links, rechts und
 *   unten muss dort fast überall eine Farbe stehen (der Grund der Szene, auch getönt). Liegt die
 *   Karte verschoben, steht dort Karte. Oben nicht: Bäume und Dächer der ersten Reihe ragen
 *   über den Kartenrand.
 * Grenzen: Ganz einfarbige dunkle Flächen innerhalb der Karte (Stollen ohne Licht) gelten nicht
 * als leer, solange ihre Farbe weder Seiten- noch (zu einem großen Teil) Szenengrund ist. Eine
 * Karte, die zu mehr als SZENE_ANTEIL aus leeren Feldern besteht und ungetönt erscheint, meldet
 * die Prüfung fälschlich; bisher keine (Stollen im Dunkeln, London in Sepia).
 * Abhängigkeiten: keine (reine Rechnung auf Rohpixeln; Test in kartenfotopruefung.test.ts).
 */

/** Ein Bild als Rohpixel, zeilenweise, `kanaele` Werte je Pixel (RGB oder RGBA). */
export interface Rohbild {
  readonly daten: Uint8Array;
  readonly breite: number;
  readonly hoehe: number;
  readonly kanaele: number;
}

/** Rechteck in Pixeln eines Bildes. */
export interface Rechteck {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
}

/** Seitenhintergrund der App (--grund hell, basis.css): steht dort, wo die Leinwand fehlt. */
export const SEITENGRUND: readonly number[] = [0xe6, 0xdf, 0xd0];
/** Grund der Szene jenseits des Kartenrands (oberweltspiel.ts, backgroundColor #1a1612). */
export const SZENENGRUND: readonly number[] = [0x1a, 0x16, 0x12];
/** Kachel in Bildschirmpixeln (16 Kartenpixel bei Zoom 3). */
export const ZELLE_PX = 48;
/** Eine Kachel gilt als einfarbig, wenn kein Kanal mehr als so viel schwankt. */
const FLACH_SPANNE = 2;
/** So weit darf eine einfarbige Kachel von Seiten- oder Szenengrund abweichen. */
const FARBTOLERANZ = 3;
/** Ab so vielen leeren Kacheln ist das Bild falsch (die kleinsten Fehlbilder hatten 11). */
export const MIN_LEERE_ZELLEN = 3;
/** Anteil der Kacheln im Grund der Szene, ab dem die Karte als nicht gezeichnet gilt. */
export const SZENE_ANTEIL = 0.2;
/** Ab diesem Anteil von Läufen der Länge 2, 5, 8 … ist das Raster verzerrt. */
export const RASTER_GRENZE = 0.15;
/** Läufe bis zu dieser Länge zählen (längere sind Flächen, keine Kartenpixel). */
const LAUF_HOECHSTENS = 12;
/** Jede wievielte Zeile die Rasterprüfung liest (große Bilder). */
const ZEILENSCHRITT = 5;
/** Länge eines Kartenpixels in Bildschirmpixeln. */
const PIXEL_PX = 3;
/** Anteil des Rands, der die Farbe des Grunds haben muss. */
export const RAND_EINHEITLICH = 0.75;
/** So weit darf ein Pixel des Rands von dessen häufigster Farbe abweichen (Summe der Kanäle). */
const RAND_TOLERANZ = 24;

/** Wert eines Kanals an (x, y). */
function wert(b: Rohbild, x: number, y: number, k: number): number {
  return b.daten[(y * b.breite + x) * b.kanaele + k] ?? 0;
}

/** Ist die Farbe nahe an einer der Grundfarben? */
function istGrund(farbe: readonly number[]): "seite" | "szene" | null {
  const nahe = (ziel: readonly number[]) =>
    ziel.every((v, k) => Math.abs((farbe[k] ?? 0) - v) <= FARBTOLERANZ);
  if (nahe(SEITENGRUND)) return "seite";
  if (nahe(SZENENGRUND)) return "szene";
  return null;
}

/** Farbe einer Kachel, wenn sie ganz einfarbig ist, sonst null. */
function flacheFarbe(b: Rohbild, zx: number, zy: number): number[] | null {
  const min = [255, 255, 255];
  const max = [0, 0, 0];
  for (let y = zy * ZELLE_PX; y < (zy + 1) * ZELLE_PX; y++) {
    for (let x = zx * ZELLE_PX; x < (zx + 1) * ZELLE_PX; x++) {
      for (let k = 0; k < 3; k++) {
        const v = wert(b, x, y, k);
        if (v < (min[k] ?? 0)) min[k] = v;
        if (v > (max[k] ?? 0)) max[k] = v;
      }
    }
    if (max.some((v, k) => v - (min[k] ?? 0) > FLACH_SPANNE)) return null;
  }
  return min;
}

/**
 * Zahl der leeren Kacheln: einfarbig in Seiten- oder Szenengrund.
 * Beispiel: Riverton aus der schmalen Spalte (72 × 56 Kacheln, nur 15 gezeichnet) → seite 3192.
 */
export function leereZellen(b: Rohbild): { seite: number; szene: number } {
  const zahl = { seite: 0, szene: 0 };
  for (let zy = 0; zy < Math.floor(b.hoehe / ZELLE_PX); zy++) {
    for (let zx = 0; zx < Math.floor(b.breite / ZELLE_PX); zx++) {
      const farbe = flacheFarbe(b, zx, zy);
      const grund = farbe ? istGrund(farbe) : null;
      if (grund) zahl[grund] += 1;
    }
  }
  return zahl;
}

/** Gleiche Farbe an zwei Pixeln (nur RGB)? */
function gleich(b: Rohbild, i: number, j: number): boolean {
  const k = b.kanaele;
  return (
    b.daten[i * k] === b.daten[j * k] &&
    b.daten[i * k + 1] === b.daten[j * k + 1] &&
    b.daten[i * k + 2] === b.daten[j * k + 2]
  );
}

/**
 * Anteil der gleichfarbigen Läufe mit Länge 2, 5, 8 … unter allen Läufen bis LAUF_HOECHSTENS,
 * entlang x (Zeilen) oder y (Spalten). Richtiges Bild: unter 0,1; gestaucht: um 0,3.
 */
export function rasteranteil(b: Rohbild, achse: "x" | "y"): number {
  const [laenge, quer] = achse === "x" ? [b.breite, b.hoehe] : [b.hoehe, b.breite];
  const index = (p: number, q: number) => (achse === "x" ? q * b.breite + p : p * b.breite + q);
  let alle = 0;
  let schief = 0;
  for (let q = 0; q < quer; q += ZEILENSCHRITT) {
    let lauf = 1;
    for (let p = 1; p <= laenge; p++) {
      if (p < laenge && gleich(b, index(p, q), index(p - 1, q))) {
        lauf += 1;
        continue;
      }
      if (lauf <= LAUF_HOECHSTENS) {
        alle += 1;
        if (lauf % PIXEL_PX === 2) schief += 1;
      }
      lauf = 1;
    }
  }
  return alle ? schief / alle : 0;
}

/**
 * Befunde zum Gesamtbild einer Karte (leer, Raster); leere Liste: in Ordnung.
 * Beispiel: Geysirbecken schwarz → ["leer: 5100 Kacheln im Grund der Szene"].
 */
export function pruefeGesamtbild(b: Rohbild): string[] {
  const befunde: string[] = [];
  const leer = leereZellen(b);
  if (leer.seite >= MIN_LEERE_ZELLEN) {
    befunde.push(`leer: ${leer.seite} Kacheln im Seitenhintergrund (Leinwand fehlt dort)`);
  }
  const zellen = Math.floor(b.breite / ZELLE_PX) * Math.floor(b.hoehe / ZELLE_PX);
  if (leer.szene >= MIN_LEERE_ZELLEN && leer.szene >= SZENE_ANTEIL * zellen) {
    befunde.push(`leer: ${leer.szene} Kacheln im Grund der Szene (Karte nicht gezeichnet)`);
  }
  for (const achse of ["x", "y"] as const) {
    const anteil = rasteranteil(b, achse);
    if (anteil >= RASTER_GRENZE) {
      befunde.push(`Raster ${achse} verzerrt: ${anteil.toFixed(2)} Läufe 2, 5, 8 … (gestaucht)`);
    }
  }
  return befunde;
}

/** Häufigste Farbe (gepackt) in einer Liste von Pixelindizes. */
function haeufigsteFarbe(b: Rohbild, pixel: readonly number[]): number[] {
  const zahl = new Map<number, number>();
  for (const i of pixel) {
    const k = i * b.kanaele;
    const schluessel =
      ((b.daten[k] ?? 0) << 16) | ((b.daten[k + 1] ?? 0) << 8) | (b.daten[k + 2] ?? 0);
    zahl.set(schluessel, (zahl.get(schluessel) ?? 0) + 1);
  }
  let beste = 0;
  let meist = -1;
  for (const [farbe, n] of zahl) {
    if (n > meist) [beste, meist] = [farbe, n];
  }
  return [(beste >> 16) & 255, (beste >> 8) & 255, beste & 255];
}

/** Pixelindizes eines Rechtecks, auf das Bild begrenzt. */
function pixelIn(b: Rohbild, r: Rechteck): number[] {
  const liste: number[] = [];
  for (let y = Math.max(0, r.y); y < Math.min(b.hoehe, r.y + r.hoehe); y++) {
    for (let x = Math.max(0, r.x); x < Math.min(b.breite, r.x + r.breite); x++) {
      liste.push(y * b.breite + x);
    }
  }
  return liste;
}

/** Welche Seiten des Rands geprüft werden (die Karte endet dort im Bild). */
export interface Randseiten {
  readonly links: boolean;
  readonly rechts: boolean;
  readonly unten: boolean;
}

/**
 * Prüft den Streifen jenseits der Karte: `b` ist ein Bildausschnitt, in dem die Karte bei `karte`
 * liegt; daneben steht auf den gewählten Seiten ein Streifen Grund. Befund, wenn auf einer
 * Seite weniger als RAND_EINHEITLICH der Pixel die häufigste Farbe des Streifens haben.
 * Beispiel: Bergstraße verschoben → „Rand links: 0,12 einheitlich (Karte verschoben?)“.
 */
export function pruefeRand(b: Rohbild, karte: Rechteck, seiten: Randseiten): string[] {
  const streifen: [string, boolean, Rechteck][] = [
    ["links", seiten.links, { x: 0, y: karte.y, breite: karte.x, hoehe: karte.hoehe }],
    [
      "rechts",
      seiten.rechts,
      {
        x: karte.x + karte.breite,
        y: karte.y,
        breite: b.breite - karte.x - karte.breite,
        hoehe: karte.hoehe,
      },
    ],
    [
      "unten",
      seiten.unten,
      { x: 0, y: karte.y + karte.hoehe, breite: b.breite, hoehe: b.hoehe - karte.y - karte.hoehe },
    ],
  ];
  const befunde: string[] = [];
  for (const [name, an, r] of streifen) {
    const pixel = an ? pixelIn(b, r) : [];
    if (!pixel.length) continue;
    const grund = haeufigsteFarbe(b, pixel);
    const passend = pixel.filter((i) => {
      let abstand = 0;
      for (let k = 0; k < 3; k++)
        abstand += Math.abs((b.daten[i * b.kanaele + k] ?? 0) - (grund[k] ?? 0));
      return abstand <= RAND_TOLERANZ;
    }).length;
    const anteil = passend / pixel.length;
    if (anteil < RAND_EINHEITLICH) {
      befunde.push(`Rand ${name}: ${anteil.toFixed(2)} einheitlich (Karte verschoben?)`);
    }
  }
  return befunde;
}
