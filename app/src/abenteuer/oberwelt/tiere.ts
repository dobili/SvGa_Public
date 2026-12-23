/**
 * Tiere der Oberwelt: welche Tierart ein Objekt der Karte zeigt, welches Bild dazu gehört (mit
 * nahem Ersatz, solange es keine eigene Zeichnung gibt) und wie viele Tiere eine Schar hat.
 *
 * Rolle im Gesamtbild: Reine Logik für belebungsschicht.ts (getestet in tiere.test.ts). Arten,
 * Quellen, Rahmengrößen und Wortstämme stehen in tierarten.json, die auch der Bogenbau
 * (`pipeline/abenteuer/belebungsbilder.py`, `tiere/<art>.png`) und die Vorschau lesen. Regeln: Dokument 16, Abschnitt 5.2
 * („Bis dahin steht ein naher Ersatz“) und Auftrag Runde 7 („Eine Schar wird als drei bis fünf
 * Tiere gezeichnet“).
 */
import { BILDRATE, RENN_BILDRATE } from "./weltmassstab";
import { streuwert, type Belebung, type Feld } from "./belebung";
import tierarten from "./tierarten.json";

/** Rahmengröße eines Tierbogens in Pixeln. */
export interface Tierbild {
  readonly breite: number;
  readonly hoehe: number;
  /**
   * Zeichengröße im Verhältnis zum Bogen (tierarten.json, Feld massstab; ohne Angabe 1). Hase und
   * Ente wirkten neben Reh und Figuren zu groß (Kartengutachten Akt 1).
   */
  readonly massstab: number;
  /**
   * Unterste Zeile der Standbilder im Rahmen (PixelLab-Bögen haben Rand um die Leinwand); bei den
   * übrigen Bögen der untere Rand.
   */
  readonly fuss: number;
  /** Verhalten mit eigenem Zustandsbild in Reihe 2 (PixelLab: sitzen, schlafen, grasen). */
  readonly zustaende: readonly string[];
  /** Mitte der Wasserfläche im Rahmen, wenn der Bogen Schwimmreihen hat (Reihen 3, 4); sonst null. */
  readonly schwimmMitte: number | null;
  /** Weg der Füße in einem Gehzyklus in Spielpixeln (pixellab_messung.py, fussweg); sonst null. */
  readonly schritt: number | null;
  /** Sichtbare Länge auf der Karte in Pixeln (gemessen mal Maßstab); ohne Messung 0. */
  readonly laenge: number;
  /** Reihe der Flugbilder, wenn Reihe 1 Gehen ist (S3, Gans: 3); sonst null (Flug in Reihe 1). */
  readonly flugreihe: number | null;
}

/** Die Bögen, die belebungsbilder.py baut: Art → Rahmengröße (aus tierarten.json, wie dort). */
export const TIERBILDER: Readonly<Record<string, Tierbild>> = Object.fromEntries(
  Object.entries(tierarten.arten).map(([art, a]) => [
    art,
    {
      breite: a.breite,
      hoehe: a.hoehe,
      massstab: "massstab" in a ? a.massstab : 1,
      fuss: "fuss" in a ? a.fuss : a.hoehe,
      zustaende: "zustaende" in a ? a.zustaende : [],
      schwimmMitte: "schwimmen" in a ? a.schwimmen.mitte : null,
      schritt: "schritt" in a ? a.schritt : null,
      laenge: "gemessen_laenge" in a ? a.gemessen_laenge * ("massstab" in a ? a.massstab : 1) : 0,
      flugreihe: "flugreihe" in a && typeof a.flugreihe === "number" ? a.flugreihe : null,
    },
  ]),
);

/** Dauer eines Gehzyklus bei normaler Bildrate (6 Bilder bei 10 je Sekunde, figurbilder.ts). */
const GEHZYKLUS_S = 0.6;
/** Ab dieser Länge (Pixel) gilt ein Tier als groß (Reh 18, Hirsch 23, Kuh und Pferd 31, Hund 15). */
const GROSS_AB = 17;
/**
 * Spanne des Gangfaktors. Große Tiere heben die Beine im Gehen höchstens mit 10, auf der Flucht mit
 * 13, im Galopp mit 16 Bildern je Sekunde (bei 13 rutschten die Hufe sichtbar, 23.12.2026); kleine trippeln schneller. Lieber rutscht ein rennendes Tier ein wenig, als dass es
 * zappelt (Befund des Autors, 23.12.2026: Pferde mit 25 Bildern je Sekunde).
 */
const GANG_GROSS_GEHT = { mindestens: 0.6, hoechstens: 1 };
const GANG_GROSS_RENNT = { mindestens: 0.6, hoechstens: 1.3 };
const GANG_GROSS_GALOPP = { mindestens: 0.6, hoechstens: RENN_BILDRATE / BILDRATE };
const GANG_KLEIN = { mindestens: 1, hoechstens: 1.5 };
/** Bis zu diesem Tempo (Kacheln je Sekunde) geht ein großes Tier, darüber rennt es. */
const SCHRITTTEMPO = 1;
/** Jeder Fuß steht nur im halben Zyklus: Der Körper kommt je Zyklus zwei Fußwege weit. */
const FUSSWEGE_JE_ZYKLUS = 2;

/**
 * Wie viel schneller oder langsamer die Gehbilder laufen, damit das Tier nicht rutscht: Ein Zyklus
 * soll etwa so weit tragen, wie die Füße gehen (Hauptchat, 23.11.2026). Ohne gemessenen Fußweg 1.
 * Beispiel: Pferd, Fußweg 6,8 px, 0,8 Kacheln/s bei Kachel 16 → 7,7 px je Zyklus, die Beine
 * schaffen 13,6 → 0,6 (ruhiger Schritt); im Galopp mit 2,5 Kacheln/s → 1,3.
 * `rennt`: Die Animation der Rennbilder läuft von sich aus 1,6-mal so schnell; ohne das Abziehen
 * liefen Wildpferde mit 40 Bildern je Sekunde (Kürbishof, 23.12.2026).
 */
export function gangfaktor(
  bild: Tierbild,
  kachelnJeSekunde: number,
  kachel: number,
  rennt = false,
): number {
  if (!bild.schritt || kachelnJeSekunde <= 0) return 1;
  const weg = kachelnJeSekunde * kachel * GEHZYKLUS_S;
  const schnell = rennt ? GANG_GROSS_GALOPP : GANG_GROSS_RENNT;
  const gross = kachelnJeSekunde > SCHRITTTEMPO ? schnell : GANG_GROSS_GEHT;
  const spanne = bild.laenge >= GROSS_AB ? gross : GANG_KLEIN;
  const faktor = weg / (bild.schritt * FUSSWEGE_JE_ZYKLUS);
  return (
    Math.min(spanne.hoechstens, Math.max(spanne.mindestens, faktor)) /
    (rennt ? RENN_BILDRATE / BILDRATE : 1)
  );
}

/** Spalten eines Tierbogens, Bilder je Zustand (vier Richtungen) und erste Bilder der Reihen. */
const SPALTEN = 24;
const RICHTUNGEN_JE_ZUSTAND = 4;
const ZUSTAND_BEGINN = 2 * SPALTEN;
const SCHWIMM_STAND_BEGINN = 3 * SPALTEN;
/** Erstes Bild der Schwimmbewegung (Reihe 4, sechs je Richtung wie das Laufen). */
export const SCHWIMM_BEGINN = 4 * SPALTEN;

/** Schwimmt das Tier mit eigenen Schwimmbildern (PixelLab, Wasser in unserer Farbe)? */
export function mitSchwimmbildern(bild: Tierbild, verhalten: string): boolean {
  return verhalten === "schwimmen" && bild.schwimmMitte !== null;
}

/**
 * Erstes Bild der vier Standbilder, das zum Verhalten passt (dazu kommt die Richtung, 0 bis 3):
 * Schwimmer im Wasser Reihe 3, ein Verhalten mit eigenem Zustand (Katze „schlafen“) Reihe 2,
 * sonst Reihe 0. Beispiel: Kuh, zustaende [sitzen, grasen], „grasen“ → 48 + 4 = 52.
 */
export function standbasis(bild: Tierbild, verhalten: string): number {
  if (mitSchwimmbildern(bild, verhalten)) return SCHWIMM_STAND_BEGINN;
  const k = bild.zustaende.indexOf(verhalten);
  return k < 0 ? 0 : ZUSTAND_BEGINN + k * RICHTUNGEN_JE_ZUSTAND;
}

/**
 * Wortstamm im Objektnamen → Bild (eigenes oder naher Ersatz, tierarten.json). Längere Stämme
 * gehen vor („werkskatzeAussen“ → katze, „praeriehunde“ → hase, nicht hund). Ohne Treffer wird
 * nichts gezeichnet (Wind, Nebel und Tiere ohne Bild wie der Waschbär, bis der Autor ihn macht).
 */
const STAEMME: Readonly<Record<string, string>> = tierarten.staemme;

/** Wörter, an denen eine Schar zu erkennen ist (Mehrzahl im Objektnamen). */
const SCHARWOERTER = [
  "tauben",
  "moewen",
  "kraehen",
  "raben",
  "enten",
  "gaense",
  "huehner",
  "ziegen",
  "schafe",
  "kuehe",
  "rinder",
  "pelikane",
  "herde",
  "schar",
  "spatzen",
  "amseln",
  "lerchen",
  "seeschwalben",
  "wildpferde",
  "praeriehunde",
  "murmeltiere",
] as const;

const STAEMME_NACH_LAENGE = Object.keys(STAEMME).sort((a, b) => b.length - a.length);

/** Kleinschreibung und Umlaute wie in den Objektnamen („Möwen“ → „moewen“). */
function grundform(name: string): string {
  return name
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss");
}

/**
 * Die Bildart eines Tiers: Eigenschaft `bild`, wenn es dazu einen Bogen gibt, sonst nach dem
 * Namen über die Ersatztabelle. Beispiel: „reh“ → „ziege“, „moewen“ → „taube“, „wind“ → null.
 */
export function tierartVon(name: string, bild: string | null = null): string | null {
  if (bild && TIERBILDER[bild]) return bild;
  const form = grundform(name);
  const stamm = STAEMME_NACH_LAENGE.find((s) => form.includes(s));
  return stamm ? (STAEMME[stamm] ?? null) : null;
}

/** Kleinste und größte Schar (Auftrag Runde 7). */
const SCHAR_MIN = 3;
const SCHAR_MAX = 5;

/**
 * Wie viele Tiere ein Objekt zeigt: eine Schar (Mehrzahl im Namen) drei bis fünf, fest nach dem
 * Namen; sonst eins. Beispiel: „tauben“ → 3, 4 oder 5 (immer dieselbe Zahl), „hund“ → 1.
 */
export function scharGroesse(name: string): number {
  const form = grundform(name);
  if (!SCHARWOERTER.some((w) => form.includes(w))) return 1;
  return SCHAR_MIN + (streuwert(name) % (SCHAR_MAX - SCHAR_MIN + 1));
}

/** Versatz der Tiere einer Schar um das Feld des Objekts, in Kacheln (das erste steht darauf). */
const SCHARVERSATZ: readonly { readonly x: number; readonly y: number }[] = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 1, y: 1 },
];

/** Versatz des i-ten Tiers einer Schar (ab 0). */
export function scharversatz(i: number): { readonly x: number; readonly y: number } {
  return SCHARVERSATZ[i % SCHARVERSATZ.length] ?? { x: 0, y: 0 };
}

/** Größte Streuung eines Tiers einer Schar um seinen Platz, in Spielpixeln (Kachel 16). */
const SCHARSTREUUNG_PX = 5;
/** Schwimmer streuen quer zum Weg weniger, damit ihr Wasser nicht aufs Ufer rückt. */
const SCHWIMMSTREUUNG_PX = 2;

/**
 * Feste Streuung des i-ten Tiers einer Schar in Spielpixeln. Warum: Mit dem Kachelversatz allein
 * standen fünf Möwen als 3+2-Raster und fünf Enten in gleichem Abstand auf einer Linie (Sichtprüfung
 * 30.11.2026, Seeufer und Capital Arena). Das erste Tier bleibt auf seinem Feld (es hält den Helden
 * auf), die übrigen rücken um bis zu 5 Pixel, immer gleich für denselben Namen.
 * Beispiel: „moewen“, i = 2 → etwa { dx: 3, dy: −4 }; i = 0 → { dx: 0, dy: 0 }.
 */
export function scharstreuung(
  name: string,
  i: number,
  schwimmt: boolean,
): { readonly dx: number; readonly dy: number } {
  if (i === 0) return { dx: 0, dy: 0 };
  const spanne = 2 * SCHARSTREUUNG_PX + 1;
  const w = streuwert(`${name}#${i}`);
  const dx = (w % spanne) - SCHARSTREUUNG_PX;
  const dy = (Math.floor(w / spanne) % spanne) - SCHARSTREUUNG_PX;
  const grenze = schwimmt ? SCHWIMMSTREUUNG_PX : SCHARSTREUUNG_PX;
  return { dx, dy: Math.max(-grenze, Math.min(grenze, dy)) };
}

/** Ein Bild, dessen Ursprung sich verschieben lässt (Phaser-Sprite, ohne Phaser zu laden). */
interface Ursprungsbild {
  readonly originX: number;
  readonly originY: number;
  readonly displayWidth: number;
  readonly displayHeight: number;
  setOrigin(x: number, y: number): unknown;
}

/**
 * Verschiebt nur den Bildursprung eines Tiers um seine Scharstreuung (Sperre, Zeichentiefe und
 * Laufweg bleiben gleich). Warum: Scharen standen im festen Raster (Sichtprüfung 30.11.2026).
 */
export function streueTierbild(bild: Ursprungsbild, name: string, i: number, schwimmt: boolean) {
  const s = scharstreuung(name, i, schwimmt);
  bild.setOrigin(bild.originX - s.dx / bild.displayWidth, bild.originY - s.dy / bild.displayHeight);
}

/** Schwimmer zeigen nur den Teil über der Wasserlinie (Regel 10.55; wie belebungsvorschau.py). */
export const WASSERLINIE = 0.85;

/**
 * Sichtbare Höhe und Ursprung eines Tiers in Pixeln (Ursprung y als Anteil der Bildhöhe): Der
 * Ursprung liegt eine halbe Kachel über dem Fuß (`fuss`, ohne Angabe der untere Rand); ein Schwimmer verliert unten den Teil unter der
 * Wasserlinie und sinkt um genau diesen Teil tiefer, damit er im Wasser liegt statt darauf steht.
 * Beispiel: Ente 32 hoch, Kachel 16, schwimmend → sichtbar 27, Ursprung (27 − 8) / 32.
 */
export function tierAnsicht(
  hoehe: number,
  kachel: number,
  schwimmt: boolean,
  fuss: number = hoehe,
): { readonly sichtbar: number; readonly ursprungY: number } {
  const sichtbar = schwimmt ? Math.round(fuss * WASSERLINIE) : fuss;
  return { sichtbar, ursprungY: (sichtbar - kachel / 2) / hoehe };
}

/**
 * Ursprung eines Schwimmers mit eigenen Schwimmbildern: die Mitte seiner Wasserfläche liegt auf der
 * Mitte der Kachel, nichts wird abgeschnitten (die Wellen gehören zum Bild).
 * Beispiel: Ente, Rahmen 36, Wassermitte 20 → 20 / 36.
 */
export function schwimmUrsprungY(bild: Tierbild): number {
  return (bild.schwimmMitte ?? bild.hoehe / 2) / bild.hoehe;
}

/** Die Felder eines Laufwegs: erst waagerecht, dann senkrecht (wie belebungsbewegung.ts, geheZu). */
export function laufwegfelder(von: Feld, bis: Feld): Feld[] {
  const felder: Feld[] = [];
  for (let x = von.x; x !== bis.x; x += Math.sign(bis.x - von.x)) felder.push({ x, y: von.y });
  for (let y = von.y; y !== bis.y; y += Math.sign(bis.y - von.y)) felder.push({ x: bis.x, y });
  return [...felder, bis];
}

/**
 * Das i-te Tier einer Schar mit seinem Laufweg (Abstand `weite` Kacheln). An Land steht es um das
 * Feld des Objekts (scharversatz). Ein Schwimmer bleibt auf dem Weg, den der Autor ins Wasser gelegt
 * hat: Er beginnt i · weite Felder weiter auf diesem Weg, höchstens an dessen Ende, und schwimmt bis
 * zum Ende (Befund des Autors, 25.11.2026 abends: Bis dahin rückte der ganze Weg mit, und von fünf
 * Enten im Teich des Parks schwammen zwei über die Wiese).
 * Beispiel: Enten von (24, 27) bis (27, 27), i = 4, weite 1 → von (27, 27), bis (27, 27).
 */
export function scharplatz(v: Belebung, i: number, weite: number): Belebung {
  if (v.verhalten === "schwimmen") {
    const weg = laufwegfelder(v.von, v.bis);
    const start = weg[Math.min(i * weite, weg.length - 1)] ?? v.von;
    return { ...v, feld: start, von: start };
  }
  const d = scharversatz(i);
  const plus = (f: Feld) => ({ x: f.x + d.x * weite, y: f.y + d.y * weite });
  return { ...v, feld: plus(v.feld), von: plus(v.von), bis: plus(v.bis) };
}
