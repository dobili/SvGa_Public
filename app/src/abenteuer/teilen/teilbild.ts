/**
 * Zeichnet das Bild zum Teilen (teilbildplan.ts) auf eine Leinwand von 1080 × 1350 Bildpunkten
 * und gibt es als PNG zurück. Alles entsteht im Browser; nichts wird hochgeladen.
 *
 * Aufbau des Bildes von oben nach unten: Pixel-Bauer und Name des Spiels in Gold, darunter
 * Gattung und Ort, in der Mitte die Schlussstellung im Brettstil des Ortes mit den Pixelfiguren
 * des Spiels (brett/pixelfiguren.ts; sie sind immer da, auch ohne die gezeichneten Figurensätze
 * des Pakets), darunter der Satz zum Sieg mit der Zugzahl, ganz unten klein die Adresse.
 * Scharfes Brett: Ein Pixel der Figuren (Raster 18 × 18) ist genau 6 Bildpunkte groß, ein Feld
 * also 108; es wird nichts skaliert, nur Rechtecke auf ganzen Bildpunkten gezeichnet.
 * Farben: die Werte --spiel-* aus spielwerte.css (dort gelten sie nur unter den Wurzeln des
 * Spiels; die Leinwand braucht feste Werte, deshalb stehen sie hier noch einmal).
 * Abhängigkeiten: teilbildplan.ts, zeilenumbruch.ts, brett/brettstile.ts, brett/pixelfiguren.ts.
 */
import { figurfarben, STILTABELLE } from "../brett/brettstile";
import { figurenraster, pixellaeufe, RASTERGROESSE, type Pixelklasse } from "../brett/pixelfiguren";
import { BRETTSEITE, brettfiguren, type Teilbildplan } from "./teilbildplan";
import { passendeSchrift, type Textsatz } from "./zeilenumbruch";

/** Maße des Bildes: hochkant 4 : 5, wie es Nachrichten-Apps und Netzwerke ohne Beschnitt zeigen. */
export const TEILBILD = { breite: 1080, hoehe: 1350 } as const;

/** Farben des Spiels (spielwerte.css). */
const FARBEN = {
  grund: "#16253d",
  tief: "#0b1424",
  creme: "#f5f0e6",
  pergament: "#eadcb8",
  gold: "#c9a227",
  goldTief: "#7d6007",
} as const;

/** Der Pixel-Bauer vor dem Namen: Gold mit dunkler Kontur wie im Schriftzug des Spiels. */
const BAUERNFARBEN: Readonly<Record<Pixelklasse, string>> = {
  umriss: FARBEN.tief,
  koerper: FARBEN.gold,
  schatten: FARBEN.goldTief,
};

/** Ein Pixel der Figuren in Bildpunkten; daraus Feld, Brett und Rahmen. */
const PIXEL = 6;
const FELD = RASTERGROESSE * PIXEL;
const BRETT = FELD * BRETTSEITE;
const MITTE = TEILBILD.breite / 2;
/** Lage des Bretts: waagerecht mittig, oben unter den beiden Kopfzeilen. */
const BRETT_X = (TEILBILD.breite - BRETT) / 2;
const BRETT_Y = 204;
/** Rahmen des Bildes: Abstand vom Rand und Breite der goldenen Linie. */
const RAND = { abstand: 24, breite: PIXEL } as const;
/** Kopf: Name des Spiels (Grundlinie, Größe), Bauer davor, Zeile mit Gattung und Ort. */
const KOPF = { grundlinie: 112, groesse: 88, bauer: 5, luecke: 10 } as const;
/** Leere Reihen unter dem Sockel im Raster der Figuren: Der Sockel steht auf der Grundlinie. */
const RASTER_LEER_UNTEN = 1;
const UNTERZEILE = { grundlinie: 166, groesse: 38 } as const;
/**
 * Satz unter dem Brett: erst einzeilig von groß bis mittel, sonst zweizeilig von mittel bis klein
 * (zwei Zeilen in großer Schrift drängten die Zugzahl an die Adresse).
 */
const SATZ_EINZEILIG = { groesse: 52, kleinste: 42, schritt: 2, hoechstens: 1 } as const;
const SATZ_ZWEIZEILIG = { groesse: 40, kleinste: 30, schritt: 2, hoechstens: 2 } as const;
const ZEILENHOEHE = 1.2;
const ZUEGE = { groesse: 36, abstand: 14 } as const;
const ADRESSE = { grundlinie: 1298, groesse: 30 } as const;
/** Breite, die Text höchstens einnimmt, und der Raum zwischen Brett und Adresse für den Satz. */
const TEXTBREITE = BRETT;
const TEXTRAUM = { oben: BRETT_Y + BRETT + PIXEL * 3, unten: ADRESSE.grundlinie - ADRESSE.groesse };
const SCHRIFTGEWICHT = 600;

/** Was das Zeichnen von der Leinwand braucht; Tests geben eine Attrappe. */
export type Zeichenflaeche = Pick<
  CanvasRenderingContext2D,
  "fillStyle" | "font" | "textAlign" | "textBaseline" | "fillRect" | "fillText" | "measureText"
>;

/** Schrift der Leinwand in dieser Größe. */
function schrift(groesse: number, familie: string): string {
  return `${SCHRIFTGEWICHT} ${groesse}px ${familie}`;
}

/** Ein Rechteck in einer Farbe. */
function flaeche(f: Zeichenflaeche, farbe: string, x: number, y: number, b: number, h: number) {
  f.fillStyle = farbe;
  f.fillRect(x, y, b, h);
}

/** Eine Zeile Text, mittig um `x`, auf der Grundlinie `y`. */
function zeile(f: Zeichenflaeche, text: string, x: number, y: number, farbe: string) {
  f.fillStyle = farbe;
  f.textAlign = "center";
  f.textBaseline = "alphabetic";
  f.fillText(text, x, y);
}

/** Eine Pixelfigur mit der linken oberen Ecke (x, y); ein Rasterpixel ist `pixel` Bildpunkte. */
function pixelfigur(
  f: Zeichenflaeche,
  zeichen: string,
  farben: Readonly<Record<Pixelklasse, string>>,
  lage: { readonly x: number; readonly y: number; readonly pixel: number },
) {
  const raster = figurenraster(zeichen);
  if (!raster) return;
  for (const lauf of pixellaeufe(raster)) {
    const x = lage.x + lauf.x * lage.pixel;
    const y = lage.y + lauf.y * lage.pixel;
    flaeche(f, farben[lauf.klasse], x, y, lauf.laenge * lage.pixel, lage.pixel);
  }
}

/** Grund und goldener Rahmen des Bildes. */
function zeichneGrund(f: Zeichenflaeche) {
  flaeche(f, FARBEN.grund, 0, 0, TEILBILD.breite, TEILBILD.hoehe);
  const a = RAND.abstand;
  flaeche(f, FARBEN.gold, a, a, TEILBILD.breite - 2 * a, TEILBILD.hoehe - 2 * a);
  const i = a + RAND.breite;
  flaeche(f, FARBEN.grund, i, i, TEILBILD.breite - 2 * i, TEILBILD.hoehe - 2 * i);
}

/** Kopf: Bauer und Name des Spiels als ein mittiger Block, darunter Gattung und Ort. */
function zeichneKopf(f: Zeichenflaeche, plan: Teilbildplan, familie: string) {
  f.font = schrift(KOPF.groesse, familie);
  const bauer = RASTERGROESSE * KOPF.bauer;
  const wort = f.measureText(plan.titel).width;
  // Auf ganze Bildpunkte, damit der Bauer scharf bleibt.
  const links = Math.round(MITTE - (bauer + KOPF.luecke + wort) / 2);
  const oben = KOPF.grundlinie - bauer + RASTER_LEER_UNTEN * KOPF.bauer;
  pixelfigur(f, "P", BAUERNFARBEN, { x: links, y: oben, pixel: KOPF.bauer });
  zeile(f, plan.titel, links + bauer + KOPF.luecke + wort / 2, KOPF.grundlinie, FARBEN.gold);
  f.font = schrift(UNTERZEILE.groesse, familie);
  zeile(f, plan.unterzeile, MITTE, UNTERZEILE.grundlinie, FARBEN.creme);
}

/** Brett mit Pixelrahmen, Feldern und Figuren im Stil des Ortes, Farbe des Spielers unten. */
function zeichneBrett(f: Zeichenflaeche, plan: Teilbildplan) {
  const stil = STILTABELLE[plan.stil];
  stil.rahmen.forEach((farbe, i) => {
    const aussen = (stil.rahmen.length - i) * PIXEL;
    flaeche(f, farbe, BRETT_X - aussen, BRETT_Y - aussen, BRETT + 2 * aussen, BRETT + 2 * aussen);
  });
  for (let z = 0; z < BRETTSEITE; z += 1) {
    for (let s = 0; s < BRETTSEITE; s += 1) {
      const farbe = (z + s) % 2 === 0 ? stil.hell : stil.dunkel;
      flaeche(f, farbe, BRETT_X + s * FELD, BRETT_Y + z * FELD, FELD, FELD);
    }
  }
  for (const figur of brettfiguren(plan.fen, plan.sicht)) {
    const farben = figurfarben(plan.stil, figur.zeichen === figur.zeichen.toUpperCase());
    const lage = {
      x: BRETT_X + figur.spalte * FELD,
      y: BRETT_Y + figur.zeile * FELD,
      pixel: PIXEL,
    };
    pixelfigur(f, figur.zeichen, farben, lage);
  }
}

/** Setzt den Satz: einzeilig, wenn er so passt, sonst zweizeilig in kleinerer Schrift. */
function setzeSatz(f: Zeichenflaeche, text: string, familie: string): Textsatz {
  const messeBei = (groesse: number) => (probe: string) => {
    f.font = schrift(groesse, familie);
    return f.measureText(probe).width;
  };
  const einzeilig = passendeSchrift(text, TEXTBREITE, SATZ_EINZEILIG, messeBei);
  if (einzeilig.zeilen.length <= SATZ_EINZEILIG.hoechstens) return einzeilig;
  return passendeSchrift(text, TEXTBREITE, SATZ_ZWEIZEILIG, messeBei);
}

/** Satz zum Sieg und Zugzahl, als Block mittig im Raum zwischen Brett und Adresse. */
function zeichneSatz(f: Zeichenflaeche, plan: Teilbildplan, familie: string) {
  const satz = setzeSatz(f, plan.satz, familie);
  const zeilenhoehe = Math.round(satz.groesse * ZEILENHOEHE);
  const hoehe = satz.zeilen.length * zeilenhoehe + ZUEGE.abstand + ZUEGE.groesse;
  const oben = Math.round((TEXTRAUM.oben + TEXTRAUM.unten - hoehe) / 2);
  f.font = schrift(satz.groesse, familie);
  satz.zeilen.forEach((text, i) => {
    zeile(f, text, MITTE, oben + i * zeilenhoehe + satz.groesse, FARBEN.creme);
  });
  const unten = oben + satz.zeilen.length * zeilenhoehe;
  f.font = schrift(ZUEGE.groesse, familie);
  zeile(f, plan.zuege, MITTE, unten + ZUEGE.abstand + ZUEGE.groesse, FARBEN.gold);
}

/**
 * Zeichnet den Plan auf die Zeichenfläche einer Leinwand von 1080 × 1350.
 *
 * Eingaben: Zeichenfläche, Plan, Schriftfamilie in CSS-Schreibweise (die Pixelschrift des Spiels
 * mit der Schrift der Karte als Rückfall, siehe schriftDesSpiels). Ausgabe: keine, das Bild
 * steht auf der Leinwand.
 * Beispiel: Plan „Kim hat Coach Delgado besiegt.“ in Maple Falls → Brett in Grün und Weiß
 * (Turnier-Vinyl), Weiß unten.
 * Sonderfall: Ein langer Satz wird umbrochen und, wenn nötig, kleiner gesetzt; abgeschnitten
 * wird nichts.
 */
export function zeichneTeilbild(f: Zeichenflaeche, plan: Teilbildplan, familie: string): void {
  zeichneGrund(f);
  zeichneKopf(f, plan, familie);
  zeichneBrett(f, plan);
  zeichneSatz(f, plan, familie);
  f.font = schrift(ADRESSE.groesse, familie);
  zeile(f, plan.adresse, MITTE, ADRESSE.grundlinie, FARBEN.pergament);
}

/**
 * Kann dieser Browser das Bild erzeugen (Leinwand mit Zeichenfläche und PNG-Ausgabe)? Ohne das
 * zeigt die Ergebniskarte den Knopf nicht.
 */
export function kannBildZeichnen(): boolean {
  if (typeof document === "undefined" || typeof Blob === "undefined") return false;
  const leinwand = document.createElement("canvas");
  return typeof leinwand.getContext === "function" && typeof leinwand.toBlob === "function";
}

/**
 * Die Schrift des Bildes: die Pixelschrift des Spiels, wenn die Seite sie kennt (Variable
 * --spiel-pixelschrift an der Ergebniskarte), dahinter die Schrift der Karte.
 * Ausgabe: Schriftfamilie in CSS-Schreibweise, etwa „"Pixelify Sans", "Source Serif 4", serif“.
 */
export function schriftDesSpiels(): string {
  const karte = document.querySelector(".abenteuer-ergebnis") ?? document.body;
  const stil = getComputedStyle(karte);
  // Die Variable kommt mit den Zeilenumbrüchen der Stildatei; die Leinwand will eine Zeile.
  const pixelschrift = stil.getPropertyValue("--spiel-pixelschrift").replace(/\s+/g, " ").trim();
  return pixelschrift ? `${pixelschrift}, ${stil.fontFamily}` : stil.fontFamily;
}

/**
 * Zeichnet den Plan und gibt das Bild als PNG zurück.
 *
 * Eingaben: Plan, Schriftfamilie. Vor dem Zeichnen wird die Schrift geladen, damit die Leinwand
 * sie hat (Webfonts laden erst, wenn etwas sie benutzt); scheitert das, zeichnet die Leinwand
 * mit der nächsten Schrift der Liste, und die Konsole nennt den Grund.
 * Sonderfall: Ohne Zeichenfläche oder ohne PNG wirft die Funktion; der Knopf erscheint dann nicht.
 */
export async function teilbildAlsPng(plan: Teilbildplan, familie: string): Promise<Blob> {
  await document.fonts
    .load(schrift(KOPF.groesse, familie), plan.titel)
    .catch((fehler: unknown) => console.warn("Teilbild: Schrift nicht geladen", fehler));
  const leinwand = document.createElement("canvas");
  leinwand.width = TEILBILD.breite;
  leinwand.height = TEILBILD.hoehe;
  const f = leinwand.getContext("2d");
  if (!f) throw new Error("Keine Zeichenfläche für das Teilbild");
  zeichneTeilbild(f, plan, familie);
  return new Promise<Blob>((erfuellt, abgelehnt) =>
    leinwand.toBlob(
      (png) => (png ? erfuellt(png) : abgelehnt(new Error("Kein PNG für das Teilbild"))),
      "image/png",
    ),
  );
}
