/**
 * Winter ohne Schneebilder (Entscheidung 10.11.2026): Möbelbilder einer Winterkarte (Bäume, Büsche)
 * werden beim Laden umgefärbt, Gras und Laub werden Schnee. Den Hintergrund färbt schon die
 * Pipeline (pipeline/abenteuer/winter.py, dieselbe Regel; Änderungen gehören in beide).
 *
 * Regel je Farbe (Farbton H, Helligkeit L, Sättigung S wie Pythons colorsys.rgb_to_hls):
 * Grün (0,17 < H < 0,45, S > 0,15) → Schnee, die Helligkeit bleibt; Braun (0,05 ≤ H ≤ 0,17,
 * S > 0,2, L > 0,35) → halb zum Grau; Wasser (0,45 ≤ H ≤ 0,6) → kühler, nur mit `wasser` (bei
 * Möbeln aus, sonst würden blaue Autos dunkel).
 *
 * Bäume und Büsche bekommen Schneekappen statt ganz weißer Kronen (faerbeMoebelDaten, Regel 10.67),
 * Herbstbäume auf ihr rotes und gelbes Laub; Häuser Schnee auf dem Dach (dachschnee, RO53.5).
 * Winter ohne Schnee (fahles Gras) steht in jahreszeitfarben.ts.
 *
 * Rolle im Gesamtbild: reine Logik auf RGBA-Bilddaten; jahreszeitfarben.ts wählt je Möbel die Regel
 * und färbt die Phaser-Texturen um.
 */
import { istHerbstbaum, istWarm } from "./baumkrone";
import { type Kappenfarbe, kappenton } from "./kappenton";

export type Farbe = readonly [number, number, number];

const VOLL = 255;
const SECHSTEL = 6;
const GRUEN = [0.17, 0.45] as const;
const GRUEN_SAETTIGUNG = 0.15;
const BRAUN = [0.05, 0.17] as const;
const BRAUN_SAETTIGUNG = 0.2;
const BRAUN_HELLIGKEIT = 0.35;
const WASSER = [0.45, 0.6] as const;
const WASSER_FAKTOR = [0.7, 0.8, 0.9] as const;
const SCHNEE_GRUND = 0.72;
const SCHNEE_ANTEIL = 0.28;
const SCHNEE_FARBE = [
  [225, 30],
  [232, 23],
  [245, 10],
] as const;
const KANAELE = 4;

/**
 * Eine Länge in Spielpixeln als ganze Texturpixel eines Bildes in `fein`-facher Auflösung
 * (Katalogfeld `quelle_fein`, oberwelt/feinbild.ts), mindestens 1. Warum (Auftrag 10.12.2026):
 * Kappen, Umrisse und Fußzeilen sollen auf feinen Bildern im Spiel gleich dick wirken wie auf
 * normalen. Beispiel: 2 Spielpixel bei fein 1,5 → 3 Texturpixel.
 */
export function inTextur(spielpixel: number, fein: number): number {
  return Math.max(1, Math.round(spielpixel * fein));
}

/** Farbton, Helligkeit, Sättigung (je 0 bis 1) wie colorsys.rgb_to_hls. */
export function hls(r: number, g: number, b: number): readonly [number, number, number] {
  const [rr, gg, bb] = [r / VOLL, g / VOLL, b / VOLL];
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  if (max === min) return [0, l, 0];
  const d = max - min;
  const s = l <= 0.5 ? d / (max + min) : d / (2 - max - min);
  const [rc, gc, bc] = [(max - rr) / d, (max - gg) / d, (max - bb) / d];
  const h = rr === max ? bc - gc : gg === max ? 2 + rc - bc : 4 + gc - rc;
  return [(((h / SECHSTEL) % 1) + 1) % 1, l, s];
}

/** Schnee mit der Helligkeit der Farbe (Schatten im Schnee bleiben sichtbar). */
export function schneeton(r: number, g: number, b: number): Farbe {
  const v = SCHNEE_GRUND + SCHNEE_ANTEIL * hls(r, g, b)[1];
  const [fr, fg, fb] = SCHNEE_FARBE.map(([f, d]) => Math.min(VOLL, Math.round(f * v + d)));
  return [fr ?? r, fg ?? g, fb ?? b];
}

/**
 * Die Winterfarbe (Regel im Dateikopf); andere Farben bleiben.
 * Beispiel: Gras (106, 170, 72) → Schnee (222, 221, 219); Erde (150, 110, 70) → (130, 110, 90).
 */
export function winterfarbe(r: number, g: number, b: number, wasser = true): Farbe {
  const [h, l, s] = hls(r, g, b);
  if (h > GRUEN[0] && h < GRUEN[1] && s > GRUEN_SAETTIGUNG) {
    return schneeton(r, g, b);
  }
  if (h >= BRAUN[0] && h <= BRAUN[1] && s > BRAUN_SAETTIGUNG && l > BRAUN_HELLIGKEIT) {
    const grau = (r + g + b) / 3;
    return [Math.round((r + grau) / 2), Math.round((g + grau) / 2), Math.round((b + grau) / 2)];
  }
  if (wasser && h >= WASSER[0] && h <= WASSER[1]) {
    return [
      Math.round(r * WASSER_FAKTOR[0]),
      Math.round(g * WASSER_FAKTOR[1]),
      Math.round(b * WASSER_FAKTOR[2]),
    ];
  }
  return [r, g, b];
}

// Bäume und Büsche (Regel 10.67): nur oben Schnee, darunter Wintergrün, dunkler Rand bleibt; sonst
// wurden Laubbäume zu weißen Kugeln ohne Stamm („Schneebälle“). Wie schneekappen in winter.py.
const KAPPE_ANTEIL = 0.35;
const KAPPE_MINDESTENS = 2;
/**
 * Lange Hecke Nord-Süd (Bild mindestens doppelt so hoch wie breit): fast nur Oberseite, Schnee bis auf
 * diesen Fuß (Fotos des Autors 9.12.2026: nur eine Kappe oben wie bei einem Baum). Wie winter.py.
 */
const HECKE_FUSS = 4;
/** Waagrechte Hecke (doppelt so breit wie hoch): Vorderseite als Anteil der Höhe. Wie winter.py. */
const HECKE_FRONT_WAAGRECHT = 0.45;
export const HECKE_STRECKUNG = 2;
const RAND_HELLIGKEIT = 0.22;
const LAUB_GRAU = 0.45;
const LAUB_DUNKEL = 0.85;
/** Mittellinie der Fahrbahn (GELB in strasse.py): kein Herbstlaub, sonst lag auf der Brücke Schnee. */
const FAHRBAHNLINIE: Farbe = [232, 196, 64];

/** Ob eine Farbe Laub ist (Grün, bei Herbstbäumen auch Rot, Orange, Gelb) und ob sie dunkler Rand ist. */
export function laub(
  r: number,
  g: number,
  b: number,
  herbst = false,
): { readonly laub: boolean; readonly rand: boolean } {
  const [lr, lg, lb] = FAHRBAHNLINIE;
  if (r === lr && g === lg && b === lb) return { laub: false, rand: false };
  const [h, l, s] = hls(r, g, b);
  const ist =
    (h > GRUEN[0] && h < GRUEN[1] && s > GRUEN_SAETTIGUNG) || (herbst && istWarm([r, g, b]));
  return { laub: ist, rand: ist && l < RAND_HELLIGKEIT };
}

/** Laub unter der Schneekappe: zum Grau gezogen und etwas dunkler (Wintergrün). */
export function winterlaub(r: number, g: number, b: number): Farbe {
  const grau = (r + g + b) / 3;
  const f = (c: number) => Math.round((c * (1 - LAUB_GRAU) + grau * LAUB_GRAU) * LAUB_DUNKEL);
  return [f(r), f(g), f(b)];
}

/** Ob das Pixel an Stelle i deckend und Laub ist. */
function istLaub(daten: Uint8ClampedArray, i: number, herbst: boolean): boolean {
  return (
    (daten[i + 3] ?? 0) > 0 &&
    laub(daten[i] ?? 0, daten[i + 1] ?? 0, daten[i + 2] ?? 0, herbst).laub
  );
}

/** Eine Laubstrecke einer Spalte von `oben` bis vor `ende` färben (Kappe, dann Wintergrün). */
function faerbeStrecke(
  daten: Uint8ClampedArray,
  index: (y: number) => number,
  oben: number,
  ende: number,
  kappe: number,
  ton: Kappenfarbe,
  herbst: boolean,
): void {
  for (let y = oben; y < ende; y++) {
    const i = index(y);
    const [r, g, b] = [daten[i] ?? 0, daten[i + 1] ?? 0, daten[i + 2] ?? 0];
    if (laub(r, g, b, herbst).rand) continue;
    [daten[i], daten[i + 1], daten[i + 2]] =
      y - oben < kappe ? ton(y - oben, kappe, [r, g, b]) : winterlaub(r, g, b);
  }
}

/**
 * Möbel im Winter, an Ort und Stelle: je Spalte bekommt die oberste Laubstrecke oben eine
 * Schneekappe (35 %, mindestens 2 Pixel), darunter und tiefer Wintergrün; dunkle Ränder bleiben;
 * alles andere wie `winterfarbe` ohne Wasser. Herbstbäume tragen die Kappe auf ihrem warmen Laub.
 * Beispiel: 10 hellgrüne Pixel → 4 Schnee, 6 Wintergrün. `hecke` (lange Hecke Nord-Süd): stattdessen
 * `heckenschnee`. `fein`: Bild in feiner Auflösung, die Mindestkappe zählt in Spielpixeln.
 * Nur eine `pflanze` trägt die weiße Kappe, Gelbgrünes an Brücken und Ständen Bodenschnee.
 */
export function faerbeMoebelDaten(
  daten: Uint8ClampedArray,
  breite: number,
  hoehe: number,
  hecke = false,
  fein = 1,
  pflanze = true,
): void {
  if (hecke) return heckenschnee(daten, breite, hoehe, fein);
  const ton: Kappenfarbe = pflanze ? kappenton(inTextur(1, fein)) : (_y, _k, c) => schneeton(...c);
  const mindestens = inTextur(KAPPE_MINDESTENS, fein);
  const herbst = istHerbstbaum(daten);
  for (let x = 0; x < breite; x++) {
    const index = (y: number) => (y * breite + x) * KANAELE;
    let erste = true;
    for (let y = 0; y < hoehe;) {
      const i = index(y);
      if (!istLaub(daten, i, herbst)) {
        const neu = winterfarbe(daten[i] ?? 0, daten[i + 1] ?? 0, daten[i + 2] ?? 0, false);
        if ((daten[i + 3] ?? 0) > 0) [daten[i], daten[i + 1], daten[i + 2]] = neu;
        y++;
        continue;
      }
      let ende = y;
      while (ende < hoehe && istLaub(daten, index(ende), herbst)) ende++;
      const kappe = erste ? Math.max(mindestens, Math.ceil((ende - y) * KAPPE_ANTEIL)) : 0;
      faerbeStrecke(daten, index, y, ende, kappe, ton, herbst);
      erste = false;
      y = ende;
    }
  }
}

/**
 * Lange Hecke Nord-Süd im Schnee: die ganze Oberseite weiß, nur Umriss und Fuß nicht.
 * Warum (Fotos des Autors 9.12.2026): Die Hecke trug oben eine Kappe wie ein Baum; von oben sieht man
 * bei ihr aber fast nur die Oberseite. Schnee je Spalte bis HECKE_FUSS über dem untersten deckenden
 * Pixel; Pixel am Rand der Form bleiben Umriss in Wintergrün. Wie heckenschnee in winter.py.
 * Beispiel: Spalte mit 40 deckenden Pixeln → 35 Schnee, 1 Umriss oben, 4 Fuß. Bei `fein` 1,5 sind
 * Umriss und Fuß in Spielpixeln gleich dick (2 und 6 Texturpixel).
 */
export function heckenschnee(
  daten: Uint8ClampedArray,
  breite: number,
  hoehe: number,
  fein = 1,
): void {
  const alt = Uint8ClampedArray.from(daten);
  const heckenfuss = inTextur(HECKE_FUSS, fein);
  const umriss = inTextur(1, fein);
  const fuss =
    hoehe >= breite ? heckenfuss : Math.max(heckenfuss, Math.round(hoehe * HECKE_FRONT_WAAGRECHT));
  const deckend = (x: number, y: number): boolean =>
    x >= 0 && x < breite && y >= 0 && y < hoehe && (alt[(y * breite + x) * KANAELE + 3] ?? 0) > 0;
  for (let x = 0; x < breite; x++) {
    let unten = -1;
    for (let y = 0; y < hoehe; y++) if (deckend(x, y)) unten = y;
    for (let y = 0; y < hoehe; y++) {
      if (!deckend(x, y)) continue;
      const i = (y * breite + x) * KANAELE;
      const rand = !(
        deckend(x + umriss, y) &&
        deckend(x - umriss, y) &&
        deckend(x, y + umriss) &&
        deckend(x, y - umriss)
      );
      const [r, g, b] = [alt[i] ?? 0, alt[i + 1] ?? 0, alt[i + 2] ?? 0];
      [daten[i], daten[i + 1], daten[i + 2]] =
        y < unten - fuss && !rand ? schneeton(r, g, b) : winterlaub(r, g, b);
    }
  }
}

// Häuser im Schnee: je Spalte von oben (nach höchstens zwei dunklen Umrisspixeln) Schnee bis zur
// nächsten dunklen Linie (Traufe, Dachkante), höchstens 60 % der Bildhöhe. Wie dachschnee in winter.py.
const DACH_ANTEIL = 0.6;
const DACH_UMRISS = 2;
const DACH_DUNKEL = 0.25;

/** Helligkeit des Pixels an Stelle i (Kanalindex). */
function helligkeit(d: Uint8ClampedArray, i: number): number {
  return hls(d[i] ?? 0, d[i + 1] ?? 0, d[i + 2] ?? 0)[1];
}

/** Spalten links und rechts, mit denen sich die Schneehaube angleicht (wie DACH_GLAETTUNG). */
const DACH_GLAETTUNG = 2;

/**
 * Häuser außerhalb der Schneehaube: Grün wird Wintergrün, sonst wie `winterfarbe` ohne Wasser.
 * Warum: Sonst wurde jedes gesättigte Grün zu Schnee, das schwach gesättigte blieb grün; das grüne
 * Blechdach des Pavillons in Riverton zerfiel so zu Pixelrauschen (Sichtprüfung 30.11.2026).
 */
function hausfarbe(r: number, g: number, b: number): Farbe {
  return laub(r, g, b).laub ? winterlaub(r, g, b) : winterfarbe(r, g, b, false);
}

/** Zeilen [von, bis) der Schneehaube in Spalte x: nach dem Umriss bis zur dunklen Linie. */
function haube(
  alt: Uint8ClampedArray,
  breite: number,
  hoehe: number,
  x: number,
  umrissMax = DACH_UMRISS,
): [number, number] {
  const index = (y: number) => (y * breite + x) * KANAELE;
  let y = 0;
  while (y < hoehe && (alt[index(y) + 3] ?? 0) === 0) y++;
  const ende = Math.min(hoehe, y + Math.max(umrissMax, Math.floor(hoehe * DACH_ANTEIL)));
  for (
    let umriss = 0;
    y < ende && umriss < umrissMax && helligkeit(alt, index(y)) < DACH_DUNKEL;
    umriss++
  )
    y++;
  const anfang = y;
  while (y < ende && (alt[index(y) + 3] ?? 0) > 0 && helligkeit(alt, index(y)) >= DACH_DUNKEL) y++;
  return [anfang, y];
}

/** In Schneeflächen bleiben nur Umrisse; Schattenseiten tragen auch Schnee. Wie schneeflaechen.py. */
const FLAECHE_DUNKEL = 0.05;

/** Schneefläche [x0, y0, x1, y1] eines Gebäudes, die zum Himmel zeigt (Dach, Sims, Oberkante). */
export type Schneeflaeche = readonly [number, number, number, number];

/**
 * Katalogfeld `dach`: eine Zeile, Stützstellen gleichmäßig über die Bildbreite oder Schneeflächen
 * (Fotos des Autors 9.12.2026: Schnee nur auf Flächen, die nach oben zeigen).
 */
export type Dachangabe = number | readonly number[] | readonly Schneeflaeche[];

/** Sind es Schneeflächen (leer: kein Schnee)? Beispiel: [[0, 4, 48, 20]] → true, [44, 28, 44] → false. */
export function istFlaechenliste(dach: Dachangabe | undefined): dach is readonly Schneeflaeche[] {
  return Array.isArray(dach) && (dach.length === 0 || Array.isArray(dach[0]));
}

/** `dach` von Spielpixeln auf Bildpixel (Zahl, jede Stützstelle, jede Flächenkante). */
export function dachSkaliert(dach: Dachangabe, faktor: number): Dachangabe {
  if (typeof dach === "number") return dach * faktor;
  if (istFlaechenliste(dach))
    return dach.map((f) => f.map((z) => z * faktor) as unknown as Schneeflaeche);
  return (dach as readonly number[]).map((z) => z * faktor);
}

/**
 * Schnee nur in den Flächen, die zum Himmel zeigen; dunkle Pixel darin (Umriss, Fugen) bleiben.
 * Warum (Fotos des Autors 9.12.2026): Die Suche nach der dunklen Linie ließ den Schnee als Schleier über
 * helle Fassaden, Türme und Portale laufen. Wie flaechenschnee in schneeflaechen.py.
 */
function flaechenschnee(
  daten: Uint8ClampedArray,
  alt: Uint8ClampedArray,
  breite: number,
  hoehe: number,
  flaechen: readonly Schneeflaeche[],
): void {
  for (const [x0, y0, x1, y1] of flaechen)
    for (let y = Math.max(0, y0); y < Math.min(hoehe, y1); y++)
      for (let x = Math.max(0, x0); x < Math.min(breite, x1); x++) {
        const i = (y * breite + x) * KANAELE;
        if ((alt[i + 3] ?? 0) === 0 || helligkeit(alt, i) < FLAECHE_DUNKEL) continue;
        [daten[i], daten[i + 1], daten[i + 2]] = schneeton(
          alt[i] ?? 0,
          alt[i + 1] ?? 0,
          alt[i + 2] ?? 0,
        );
      }
}

/**
 * Ende der Schneehaube in Spalte `x` nach dem Katalogfeld `dach`; zwischen Stützstellen linear.
 * Warum: Giebel enden schräg (Schuppen Riverton). Wie dachende in winter.py, gleiche Rundung.
 * Beispiel: Breite 48, [44, 28, 44] → Spalte 0: 44, Spalte 23: 28, Spalte 47: 44.
 */
export function dachende(dach: number | readonly number[], breite: number, x: number): number {
  if (typeof dach === "number") return dach;
  const erste = dach[0] ?? 0;
  if (dach.length === 1 || breite <= 1) return erste;
  const lage = (x * (dach.length - 1)) / (breite - 1);
  const links = Math.min(Math.floor(lage), dach.length - 2);
  const a = dach[links] ?? erste;
  const b = dach[links + 1] ?? a;
  return Math.round(a + (b - a) * (lage - links));
}

/**
 * Schnee auf dem Dach, an Ort und Stelle; der Rest wie `hausfarbe`. Die Haube endet in keiner
 * Spalte tiefer als in den Spalten bis DACH_GLAETTUNG daneben (sonst weiße Streifen übers Dach).
 * Beispiel: Spalte aus Umriss, 5 roten Ziegeln, dunkler Traufe, Wand → Umriss, 5 Schnee, Traufe, Wand.
 * `dach` (Katalogfeld, in Zeilen dieses Bilds): Schnee in jeder Spalte genau bis dorthin, ohne die
 * Suche nach der dunklen Linie. Warum (Großkacheln Riverton 6.12.2026): Ohne dunkle Linie unter dem
 * Dach lief der Schnee über die Fassade, auf dunklen Schindeln endete er in weißen Streifen.
 * Als Liste: Stützstellen über die Breite (`dachende`), für Giebel und Pavillondach (Durchsicht
 * Riverton 6.12.2026: eine einzige Zeile ließ an schrägen Traufen Streifen stehen).
 * `fein`: Umriss und Glättung zählen in Spielpixeln (feines Bild, oberwelt/feinbild.ts).
 */
export function dachschnee(
  daten: Uint8ClampedArray,
  breite: number,
  hoehe: number,
  dach?: Dachangabe,
  fein = 1,
): void {
  const alt = Uint8ClampedArray.from(daten);
  for (let i = 0; i < daten.length; i += KANAELE) {
    if ((alt[i + 3] ?? 0) === 0) continue;
    [daten[i], daten[i + 1], daten[i + 2]] = hausfarbe(
      alt[i] ?? 0,
      alt[i + 1] ?? 0,
      alt[i + 2] ?? 0,
    );
  }
  if (istFlaechenliste(dach)) {
    flaechenschnee(daten, alt, breite, hoehe, dach);
    return;
  }
  const umriss = inTextur(DACH_UMRISS, fein);
  const glaettung = inTextur(DACH_GLAETTUNG, fein);
  const hauben = Array.from({ length: breite }, (_, x) => haube(alt, breite, hoehe, x, umriss));
  hauben.forEach(([anfang, eigenesEnde], x) => {
    const nachbarn = hauben.slice(Math.max(0, x - glaettung), x + glaettung + 1);
    const ende =
      dach === undefined
        ? Math.min(eigenesEnde, ...nachbarn.filter(([a, e]) => a < e).map(([, e]) => e))
        : dachende(dach, breite, x);
    for (let y = anfang; y < ende; y++) {
      const i = (y * breite + x) * KANAELE;
      [daten[i], daten[i + 1], daten[i + 2]] = schneeton(
        alt[i] ?? 0,
        alt[i + 1] ?? 0,
        alt[i + 2] ?? 0,
      );
    }
  });
}
