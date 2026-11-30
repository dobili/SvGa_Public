/**
 * Das kleine Landschaftsbild der Sonnenstandsanzeige (Wunsch des Autors, 30.11.2026: „etwas
 * grafisch Schöneres … mehr designt, realistischer aussehend“). Ein Pixelbild von 32 × 19
 * Bildpunkten: Himmel mit Verlauf vom Zenit zum Horizont (Morgenrot, Blau, Abendglühen,
 * Nachtblau), Glühen um die tief stehende Sonne, zwei Wolken in den Farben der Stunde, Sonne mit
 * Glanz und Strahlen (tief stehend größer und rot), Mond mit Phase und Erdschein, dahinter ferne
 * Hügel im Dunst, davor grüne Hügel mit Tannen und einem Häuschen, dessen Fenster abends leuchtet.
 *
 * Warum selbst gemalt statt Bilder aus dem Zusatzpaket: Die Anzeige muss auch ohne Paket ordentlich
 * aussehen, gleitet mit der Spielminute (Farben, Lage, Größe) und bleibt bei jeder Pixeldichte
 * scharf; ein paar Hundert Bildpunkte als Rechnung kosten nichts. Gemini malt nur Bilder (Regel 7a)
 * und hätte hier Ebenen je Phase gebraucht, die nicht gleiten.
 * Die Sterne kommen getrennt heraus, damit sie funkeln können (Sonnenstand.tsx, sonnenstand.css).
 *
 * Rolle im Gesamtbild: reine Rechnung für Sonnenstand.tsx; getestet in sonnenbild.test.ts.
 * Abhängigkeiten: sonnenstand.ts (Lage, Farben der Stunde), sonnenlandschaft.ts (Leinwand,
 * Hügel, Tannen, Häuschen), tageslicht.ts (Mischen).
 */
import type { Sonnenlage } from "./sonnenstand";
import {
  BILD_BREITE,
  BILD_HOEHE,
  blende,
  maleLandschaft,
  setze,
  type Leinwand,
} from "./sonnenlandschaft";
import { mische } from "./tageslicht";

export { BILD_BREITE, BILD_HOEHE, streifen, type Streifen } from "./sonnenlandschaft";

/** Bahn von Sonne und Mond: halbe Ellipse über dem Horizont (Mitte, Halbachsen). */
const BAHN_X = 16;
const BAHN_Y = 13;
const BAHN_RX = 13;
const BAHN_RY = 10;
/** Stufen im Himmelsverlauf: sichtbare Bänder wie in Pixelbildern, kein glatter Verlauf. */
const HIMMEL_STUFEN = 7;
/** Der Horizont hat mehr Gewicht als der Zenit (Morgenrot liegt flach am Horizont). */
const HIMMEL_KURVE = 1.6;
/** Glühen: Stufen der Deckkraft, Stärke und Reichweite (Bildpunkte). */
const GLUEHEN_STUFEN = 4;
const GLUEHEN_HOCH = 0.22;
const GLUEHEN_TIEF = 0.75;
const GLUEHEN_WEITE_HOCH = 5;
const GLUEHEN_WEITE_TIEF = 11;
const MONDSCHEIN = 0.2;
const MONDSCHEIN_WEITE = 5;
/** Halbmesser der Sonne: mittags 5 × 5 Punkte ohne Ecken, am Horizont 7 × 7 gerundet. */
const SONNE_HOCH = 2.3;
const SONNE_TIEF_ZUGABE = 0.9;
const KERN_ABSTAND = 1.3;
const HOF_BREITE = 1.2;
const HOF_DECKKRAFT = 0.45;
/** Strahlen nur bei hoher Sonne (Tiefstand unter diesem Wert). */
const STRAHLEN_BIS = 0.55;
const STRAHLEN_DECKKRAFT = 0.8;
const STRAHLEN: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
];
const MOND_HALBMESSER = 3.2;
const MOND_HOF = 0.22;
const VOLLKREIS = Math.PI * 2;
const VOLLMOND = 0.5;
/** Anteile beim Mischen: Hauch der Horizontfarbe in Wolken, Dunst und Grasskante, Schatten. */
const WOLKE_HAUCH = 0.3;
const WOLKE_NACHT = 0.45;
const WOLKE_SCHATTEN = 0.35;
const ERDSCHEIN = 0.3;
/** Farben, die nicht mit der Stunde gleiten (0xRRGGBB). */
const F = {
  sonneRandHoch: 0xffd23a,
  sonneRandTief: 0xff5a30,
  sonneKernHoch: 0xfffbe0,
  sonneKernTief: 0xffb070,
  glanz: 0xfff4c0,
  gluehenHoch: 0xfff2c0,
  gluehenTief: 0xff8a3c,
  mondLicht: 0xf4efdc,
  mondMeer: 0xd2cab0,
  mondSchein: 0xdfe6ff,
  erdschein: 0x8a96b8,
  weiss: 0xffffff,
  wolkeNacht: 0x56648c,
} as const;

/** Wolken: Form (# Licht, = Schattenseite unten) und linke obere Ecke. */
const WOLKEN: readonly { readonly x: number; readonly y: number; readonly form: string[] }[] = [
  { x: 3, y: 2, form: ["..###....", ".######..", "=========."] },
  { x: 21, y: 4, form: ["...##..", ".#####.", "======="] },
];
/** Sterne: Lage und ob sie funkeln (über Hügeln und Wolken, abseits der Wolken). */
const STERNE: readonly (readonly [number, number, boolean])[] = [
  [1, 1, true],
  [9, 0, false],
  [14, 3, true],
  [17, 1, false],
  [20, 7, false],
  [25, 1, true],
  [30, 3, false],
  [29, 8, true],
  [2, 8, false],
  [11, 7, true],
];
/** Sterne erst, wenn es so dunkel ist; Abstand zum Mond, unter dem sie fehlen. */
const STERNE_AB = 0.35;
const STERN_ABSTAND_MOND = 4.5;

export interface Stern {
  readonly x: number;
  readonly y: number;
  /** Deckkraft 0 bis 1 (nimmt mit der Dämmerung zu). */
  readonly deckkraft: number;
  readonly funkelt: boolean;
}

export interface Sonnenbild {
  /** Farben zeilenweise (BILD_BREITE × BILD_HOEHE). */
  readonly punkte: readonly number[];
  readonly sterne: readonly Stern[];
  /** Mitte von Sonne oder Mond (Bildpunkt). */
  readonly gestirn: { readonly x: number; readonly y: number };
}

/**
 * Mitte des Gestirns auf seiner Bahn. Beispiel: 0 → links am Horizont (3, 13); 0,5 → oben (16, 3).
 */
export function bahnpunkt(anteil: number): { readonly x: number; readonly y: number } {
  const winkel = Math.PI * (1 - anteil);
  return {
    x: Math.round(BAHN_X + BAHN_RX * Math.cos(winkel)),
    y: Math.round(BAHN_Y - BAHN_RY * Math.sin(winkel)),
  };
}

/** Wie tief das Gestirn steht: 0 im Zenit, 1 am Horizont. */
export function tiefstand(anteil: number): number {
  return 1 - Math.sin(Math.PI * Math.min(1, Math.max(0, anteil)));
}

function maleHimmel(bild: Leinwand, lage: Sonnenlage): void {
  for (let y = 0; y < BILD_HOEHE; y++) {
    const t = Math.min(1, y / BAHN_Y) ** HIMMEL_KURVE;
    const farbe = mische(lage.himmel, lage.horizont, Math.round(t * HIMMEL_STUFEN) / HIMMEL_STUFEN);
    for (let x = 0; x < BILD_BREITE; x++) setze(bild, x, y, farbe);
  }
}

/** Glühen um das Gestirn in Ringen (Stufen statt Verlauf, wie in Pixelbildern). */
function maleGluehen(bild: Leinwand, lage: Sonnenlage, mitte: { x: number; y: number }): void {
  const tief = tiefstand(lage.anteil);
  const sonne = lage.koerper === "sonne";
  const staerke = sonne ? GLUEHEN_HOCH + (GLUEHEN_TIEF - GLUEHEN_HOCH) * tief : MONDSCHEIN;
  const weite = sonne
    ? GLUEHEN_WEITE_HOCH + (GLUEHEN_WEITE_TIEF - GLUEHEN_WEITE_HOCH) * tief
    : MONDSCHEIN_WEITE;
  const farbe = sonne ? mische(F.gluehenHoch, F.gluehenTief, tief) : F.mondSchein;
  for (let y = 0; y < BILD_HOEHE; y++) {
    for (let x = 0; x < BILD_BREITE; x++) {
      const nah = 1 - Math.hypot(x - mitte.x, y - mitte.y) / weite;
      if (nah <= 0) continue;
      blende(bild, x, y, farbe, (staerke * Math.ceil(nah * GLUEHEN_STUFEN)) / GLUEHEN_STUFEN);
    }
  }
}

/** Wolken: tags hell mit einem Hauch Horizontfarbe (rosa am Morgen, golden am Abend), nachts grau. */
function maleWolken(bild: Leinwand, lage: Sonnenlage): void {
  const tag = mische(F.weiss, lage.horizont, WOLKE_HAUCH);
  const nacht = mische(lage.himmel, F.wolkeNacht, WOLKE_NACHT);
  const licht = mische(nacht, tag, lage.hell);
  const schatten = mische(licht, lage.himmel, WOLKE_SCHATTEN);
  for (const w of WOLKEN) {
    w.form.forEach((zeile, dy) => {
      [...zeile].forEach((zeichen, dx) => {
        if (zeichen === "#") setze(bild, w.x + dx, w.y + dy, licht);
        if (zeichen === "=") setze(bild, w.x + dx, w.y + dy, schatten);
      });
    });
  }
}

/** Alle Punkte einer Scheibe um die Mitte mit ihrem Abstand. */
function scheibe(
  halbmesser: number,
): readonly { readonly dx: number; readonly dy: number; readonly d: number }[] {
  const punkte = [];
  const r = Math.ceil(halbmesser);
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) punkte.push({ dx, dy, d: Math.hypot(dx, dy) });
  }
  return punkte;
}

/** Acht Strahlen in Pixelart: gerade zwei Punkte vom Rand, schräg einen. */
function maleStrahlen(
  bild: Leinwand,
  mitte: { x: number; y: number },
  r: number,
  tief: number,
): void {
  const deckkraft = STRAHLEN_DECKKRAFT * (1 - tief / STRAHLEN_BIS);
  for (const [dx, dy] of STRAHLEN) {
    const weit = Math.round(r) + (dx === 0 || dy === 0 ? 2 : 1);
    blende(bild, mitte.x + dx * weit, mitte.y + dy * weit, F.glanz, deckkraft);
  }
}

/** Sonne: Hof, Strahlen bei hohem Stand, Scheibe mit hellem Kern und Glanzpunkt oben links. */
function maleSonne(bild: Leinwand, mitte: { x: number; y: number }, tief: number): void {
  const r = SONNE_HOCH + SONNE_TIEF_ZUGABE * tief;
  const rand = mische(F.sonneRandHoch, F.sonneRandTief, tief);
  const kern = mische(F.sonneKernHoch, F.sonneKernTief, tief);
  for (const p of scheibe(r + HOF_BREITE)) {
    const x = mitte.x + p.dx;
    const y = mitte.y + p.dy;
    if (p.d <= r - KERN_ABSTAND) setze(bild, x, y, kern);
    else if (p.d <= r) setze(bild, x, y, rand);
    else if (p.d <= r + HOF_BREITE) blende(bild, x, y, rand, HOF_DECKKRAFT);
  }
  if (tief < STRAHLEN_BIS) maleStrahlen(bild, mitte, r, tief);
  setze(bild, mitte.x - 1, mitte.y - 1, F.weiss);
}

/**
 * Beleuchtet die Mondphase den Punkt? Eingaben: waagrechter Abstand und Breite der Scheibe in
 * dieser Zeile (beide −1 bis 1). Zunehmend ist die rechte Seite hell, abnehmend die linke.
 * Beispiel: Phase 0,25 → nur x > 0; Phase 0,5 → alle; Phase 0 → keiner.
 */
export function mondHell(x: number, breite: number, phase: number): boolean {
  const grenze = breite * Math.cos(VOLLKREIS * phase);
  return phase <= VOLLMOND ? x > grenze : x < -grenze;
}

/** Mond mit Phase: helle Seite, Meere, dunkle Seite im Erdschein, schwacher Hof. */
function maleMond(bild: Leinwand, mitte: { x: number; y: number }, lage: Sonnenlage): void {
  const r = MOND_HALBMESSER;
  const erdschein = mische(lage.himmel, F.erdschein, ERDSCHEIN);
  const meere = new Set(["-1,0", "1,1", "0,-2", "-2,1"]);
  for (const p of scheibe(r + 1)) {
    const x = mitte.x + p.dx;
    const y = mitte.y + p.dy;
    if (p.d > r) {
      if (p.d <= r + 1) blende(bild, x, y, F.mondSchein, MOND_HOF);
      continue;
    }
    const breite = Math.sqrt(Math.max(0, 1 - (p.dy / r) ** 2));
    const hell = mondHell(p.dx / r, breite, lage.mondphase);
    const meer = meere.has(`${p.dx},${p.dy}`);
    setze(bild, x, y, hell ? (meer ? F.mondMeer : F.mondLicht) : erdschein);
  }
}

/** Sterne bei Dunkelheit, nicht neben dem Mond. */
function sterneZu(lage: Sonnenlage, mitte: { x: number; y: number }): Stern[] {
  const dunkel = 1 - lage.hell;
  if (dunkel < STERNE_AB) return [];
  const deckkraft = (dunkel - STERNE_AB) / (1 - STERNE_AB);
  return STERNE.filter(
    ([x, y]) =>
      lage.koerper === "sonne" || Math.hypot(x - mitte.x, y - mitte.y) > STERN_ABSTAND_MOND,
  ).map(([x, y, funkelt]) => ({ x, y, deckkraft, funkelt }));
}

/**
 * Das ganze Bild zur Lage. Beispiel: 12 Uhr → blauer Himmel, Sonne oben in der Mitte mit
 * Strahlen, grüne Hügel; 19:30 → orange Himmel am Horizont, große rote Sonne rechts unten; 1 Uhr
 * → Nachtblau, Sterne, Mond mit Phase, Fenster im Häuschen leuchtet.
 */
export function sonnenbild(lage: Sonnenlage): Sonnenbild {
  const bild: Leinwand = new Array<number>(BILD_BREITE * BILD_HOEHE).fill(0);
  const mitte = bahnpunkt(lage.anteil);
  maleHimmel(bild, lage);
  maleGluehen(bild, lage, mitte);
  maleWolken(bild, lage);
  if (lage.koerper === "sonne") maleSonne(bild, mitte, tiefstand(lage.anteil));
  else maleMond(bild, mitte, lage);
  maleLandschaft(bild, lage);
  return { punkte: bild, sterne: sterneZu(lage, mitte), gestirn: mitte };
}
