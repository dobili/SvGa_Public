/**
 * Figurenbilder im Format von LimeZu (Charakter-Generator aus Modern Interiors): Rahmen 16 × 32,
 * obere Reihe vier Standbilder (rechts, oben, links, unten), untere Reihe Laufen mit sechs Bildern
 * je Richtung in derselben Reihenfolge (zugeschnitten von werkzeuge/figuren.py im privaten
 * Repository). Fehlt ein Bild, nimmt die Szene den Platzhalter (16 × 16, ein Bild je Richtung).
 *
 * Bögen aus PixelLab (oberwelt/figurbogen.ts) haben dieselbe Ordnung mit Rahmen 32 × 32; die
 * Figur steht dort mit den Füßen auf Zeile 30 (zwei Pixel Rand), etwa 28 Pixel hoch.
 *
 * Rolle im Gesamtbild: Hilfen für oberwelt/szene.ts, ausgelagert, damit die Szene klein bleibt.
 * Abhängigkeiten: Phaser.
 */
import Phaser from "phaser";
import { stehtVomSitzAuf } from "./figurensitz";
import { SCHRAEGEN, type Achtrichtung } from "./achtrichtung";
import {
  diagonalbeginnDerAdresse,
  hoehenfaktorDerAdresse,
  istGrossbogen,
  rahmenhoeheDerAdresse,
  zustandsfaktorenDerAdresse,
} from "./figurbogen";
import { FUSSFLAECHE, KOERPER_BREITE, KOERPER_HOEHE } from "./heldkoerper";
import type { Umriss } from "./sitzplatz";
import type { Richtung } from "./szene";
import { figurzeichenmassstab } from "./weltmassstab";
import { merkeZustandsfaktoren, vergissZustandsfaktor } from "./zustandshoehe";

/** Bild je Blickrichtung im Spritesheet des Helden (grafik/held.png: unten, links, rechts, oben). */
export const BILD_JE_RICHTUNG: Readonly<Record<Richtung, number>> = {
  unten: 0,
  links: 1,
  rechts: 2,
  oben: 3,
};

/** Rahmen einer Figur von LimeZu. */
export const FIGUR_BREITE = 16;
export const FIGUR_HOEHE = 32;
/** Rahmen eines PixelLab-Bogens und Abstand der Füße vom unteren Rand. */
export const GROSS_RAHMEN = 32;
const GROSS_FUSSRAND = 2;
/** Laufbilder je Richtung und Bilder je Sekunde. */
const LAUFBILDER = 6;
const BILDRATE = 10;
/** Erstes Laufbild im Bogen (zweite Reihe, 24 Rahmen breit). */
const LAUF_BEGINN = 24;
/** Erstes Rennbild (sechste Reihe, PixelLab „Running“, skripte/figurenbogen.mjs, 21.11.2026). */
export const RENN_BEGINN = 120;
/** Bilder je Sekunde beim Rennen; ohne Rennreihe laufen die Gehbilder so schnell. */
const RENN_BILDRATE = 16;

/** Reihenfolge der Richtungen bei LimeZu. */
const REIHENFOLGE: readonly Richtung[] = ["rechts", "oben", "links", "unten"];

/** Standbild einer Blickrichtung. */
export function standbild(richtung: Richtung): number {
  return REIHENFOLGE.indexOf(richtung);
}

/** Name der Laufanimation eines Bildes in einer Richtung (Schrägen: Held, Heldin, Begleiter). */
export function laufname(schluessel: string, richtung: Achtrichtung): string {
  return `${schluessel}:lauf:${richtung}`;
}

/** Höhenfaktor je Texturschlüssel (figurhoehen.json über figurbogen.ts), nur wo er von 1 abweicht. */
const hoehenfaktoren = new Map<string, number>();
/** Erster Rahmen der Schrägen je Texturschlüssel (figurbogen.ts), nur Bögen mit Schrägen. */
const diagonalbeginn = new Map<string, number>();

/**
 * Gibt einem weiteren Bogen derselben Figur ihren Höhenfaktor (Radbogen, radbild.ts), damit sie auf
 * dem Rad so groß ist wie zu Fuß. Beispiel: „heldfigur“ → „heldfigur:rad“ mit 0,887.
 */
export function uebernimmHoehenfaktor(von: string, nach: string): void {
  const faktor = hoehenfaktoren.get(von);
  if (faktor === undefined) hoehenfaktoren.delete(nach);
  else hoehenfaktoren.set(nach, faktor);
}

/** Lädt einen Bogen im Format von LimeZu oder PixelLab (Rahmengröße nach figurbogen.ts). */
export function ladeFigurbogen(szene: Phaser.Scene, schluessel: string, adresse: string): void {
  const gross = istGrossbogen(adresse);
  const faktor = hoehenfaktorDerAdresse(adresse);
  if (faktor === 1) hoehenfaktoren.delete(schluessel);
  else hoehenfaktoren.set(schluessel, faktor);
  merkeZustandsfaktoren(schluessel, zustandsfaktorenDerAdresse(adresse));
  const schraeg = diagonalbeginnDerAdresse(adresse);
  if (schraeg === null) diagonalbeginn.delete(schluessel);
  else diagonalbeginn.set(schluessel, schraeg);
  szene.load.spritesheet(schluessel, adresse, {
    frameWidth: gross ? GROSS_RAHMEN : FIGUR_BREITE,
    // Hohe PixelLab-Rahmen (32 × 48, figurbogen.ts): die Füße stehen trotzdem zwei Pixel über dem Rand.
    frameHeight: gross ? rahmenhoeheDerAdresse(adresse) : FIGUR_HOEHE,
  });
}

/** Name der Rennanimation eines Bildes in einer Richtung (Rennen, 21.11.2026). */
export function rennname(schluessel: string, richtung: Achtrichtung): string {
  return `${schluessel}:renn:${richtung}`;
}

/** Hat ein Bogen mit so vielen Rahmen eine Rennreihe (sechs Bilder je Richtung)? */
export function hatRennbilder(rahmen: number): boolean {
  return rahmen >= RENN_BEGINN + REIHENFOLGE.length * LAUFBILDER;
}

/**
 * Passt eine vorhandene Animation noch zum Bogen? Animationen gelten im ganzen Spiel; wurde sie
 * angelegt, als der Bogen noch keine Rennreihe hatte (anderer Bogen unter demselben Schlüssel,
 * Textur noch nicht fertig), zeigte sie für immer die Gehbilder (Befund des Autors, 9.12.2026:
 * „Rennen im Renntempo, aber mit der Gehanimation“). Ausgabe: true, wenn sie ab `beginn` läuft.
 */
function passtZumBogen(szene: Phaser.Scene, name: string, beginn: number): boolean {
  const erster = szene.anims.get(name)?.frames[0]?.frame;
  return erster !== undefined && String(erster.name) === String(beginn);
}

/** Eine Animation über sechs Rahmen ab `beginn`, endlos; eine veraltete wird ersetzt. */
function animation(
  szene: Phaser.Scene,
  schluessel: string,
  name: string,
  beginn: number,
  rate: number,
): void {
  if (szene.anims.exists(name)) {
    if (passtZumBogen(szene, name, beginn)) return;
    szene.anims.remove(name);
  }
  szene.anims.create({
    key: name,
    frames: szene.anims.generateFrameNumbers(schluessel, {
      start: beginn,
      end: beginn + LAUFBILDER - 1,
    }),
    frameRate: rate,
    repeat: -1,
  });
}

/**
 * Legt die vier Lauf- und die vier Rennanimationen eines Bogens an (einmal je Schlüssel). Ohne
 * Rennreihe rennt die Figur mit den Gehbildern bei RENN_BILDRATE.
 */
export function erzeugeLaufanimationen(szene: Phaser.Scene, schluessel: string): void {
  const rahmen = szene.textures.exists(schluessel)
    ? szene.textures.get(schluessel).frameTotal - 1
    : 0;
  const rennreihe = hatRennbilder(rahmen) ? RENN_BEGINN : LAUF_BEGINN;
  REIHENFOLGE.forEach((richtung, i) => {
    animation(
      szene,
      schluessel,
      laufname(schluessel, richtung),
      LAUF_BEGINN + i * LAUFBILDER,
      BILDRATE,
    );
    animation(
      szene,
      schluessel,
      rennname(schluessel, richtung),
      rennreihe + i * LAUFBILDER,
      RENN_BILDRATE,
    );
  });
  erzeugeSchraeganimationen(szene, schluessel);
}

/** Abstand der Geh- und der Rennreihe vom ersten Rahmen der Schrägen (figurdiagonalen.mjs). */
const SCHRAEG_GEHEN = 24;
const SCHRAEG_RENNEN = 48;

/**
 * Geh- und Rennanimationen der vier Schrägen, wenn der Bogen sie hat (Held, Heldin, Juno, Mama,
 * 26.11.2026). Ohne Schrägen geschieht nichts; dann zeigt die Szene die Hauptrichtung des Blicks.
 */
function erzeugeSchraeganimationen(szene: Phaser.Scene, schluessel: string): void {
  const beginn = diagonalbeginn.get(schluessel);
  if (beginn === undefined) return;
  const rahmen = szene.textures.exists(schluessel)
    ? szene.textures.get(schluessel).frameTotal - 1
    : 0;
  if (rahmen < beginn + SCHRAEG_RENNEN + SCHRAEGEN.length * LAUFBILDER) return;
  SCHRAEGEN.forEach((r, i) => {
    const versatz = i * LAUFBILDER;
    animation(
      szene,
      schluessel,
      laufname(schluessel, r),
      beginn + SCHRAEG_GEHEN + versatz,
      BILDRATE,
    );
    animation(
      szene,
      schluessel,
      rennname(schluessel, r),
      beginn + SCHRAEG_RENNEN + versatz,
      RENN_BILDRATE,
    );
  });
}

/** Zeile der Füße im Rahmen: LimeZu am unteren Rand, PixelLab zwei Pixel darüber. */
function fusszeile(sprite: Phaser.GameObjects.Sprite): number {
  const { width, height } = sprite.frame;
  return width >= GROSS_RAHMEN ? height - GROSS_FUSSRAND : height;
}

/** Schlüssel in der Registry des Spiels: Faktor auf den Maßstab der Figuren dieser Karte. */
export const FIGURFAKTOR = "figurfaktor";

/** Faktor der Karte, auf der die Figur steht (Innenräume größer, weltmassstab.ts); sonst 1. */
function figurfaktor(sprite: Phaser.GameObjects.Sprite): number {
  const wert: unknown = sprite.scene?.registry?.get(FIGURFAKTOR);
  return typeof wert === "number" && wert > 0 ? wert : 1;
}

/**
 * Maßstab, mit dem eine Figur gezeichnet wird: PixelLab-Bögen 2/3 (zwei Bildschirmpixel je
 * Figurenpixel bei ZOOM 3, Variante B in weltmassstab.ts), LimeZu-Figuren 1; PixelLab-Figuren in
 * Innenräumen mal INNEN_FIGURFAKTOR (die Szene legt den Faktor in die Registry), dazu der
 * Höhenfaktor des Bogens (figurhoehen.json: Jugendliche kleiner, kleine Erwachsene etwas größer).
 * Der Ursprung liegt auf der Fußzeile (fussUrsprungY), darum bleiben die Füße auf der Kachel.
 * Beispiel: Held (PixelLab) außen 2/3, innen 2/3 × 4/3 = 8/9; eine LimeZu-Figur bleibt 1.
 */
export function figurmassstab(sprite: Phaser.GameObjects.Sprite): number {
  const hoehe = hoehenfaktoren.get(sprite.texture?.key ?? "") ?? 1;
  return figurzeichenmassstab(sprite.frame.width, figurfaktor(sprite) * hoehe);
}

/**
 * Ursprung (Anteil der Höhe) so, dass die Mitte der Fußkachel auf dem Punkt der Figur liegt; für
 * Figuren und Statisten. Setzt dabei auch den Maßstab der Figur (figurmassstab), damit jeder Weg,
 * der eine Figur aufstellt, die PixelLab-Figuren in ihrem Maßstab richtig auf die Kachel stellt.
 * Beispiel: LimeZu 16 × 32, Kachel 16 → 0,75; PixelLab 32 × 32 bei 2/3 → (30 − 12) / 32 = 0,5625.
 */
export function fussUrsprungY(sprite: Phaser.GameObjects.Sprite, kachel: number): number {
  const massstab = figurmassstab(sprite);
  sprite.setScale(massstab);
  // Der Maßstab gilt wieder ohne Faktor eines Sitzbilds (zustandshoehe.ts, B14).
  vergissZustandsfaktor(sprite);
  return (fusszeile(sprite) - kachel / 2 / massstab) / sprite.frame.height;
}

/**
 * Stellt einen Figuren-Sprite auf die Kachel: Die Füße stehen auf der Kachel, der Kopf ragt in die
 * Kachel darüber. Der Körper für Kollisionen ist ein flacher Streifen an den Füßen (heldkoerper.ts,
 * 12 × 4 Pixel, seit 30.11.2026; vorher 12 × 12 bis 2 Pixel über den Füßen, dann stieß die Brust
 * von unten an Bänke). Gilt für LimeZu (16 × 32, Füße am unteren Rand) und PixelLab (32 × 32, Füße
 * zwei Pixel über dem Rand).
 */
export function stelleAufKachel(sprite: Phaser.Physics.Arcade.Sprite, kachel: number): void {
  stehtVomSitzAuf(sprite); // saß sie (`#stelle … >sitzt`), steht sie jetzt auf (figurensitz.ts)
  sprite.setOrigin(0.5, fussUrsprungY(sprite, kachel));
  // Körpermaße im Rahmen des Bildes: Phaser multipliziert sie mit dem Maßstab der Figur, damit der
  // Körper in der Welt wieder genau der Fußstreifen ist (Unterkante auf der Fußlinie).
  const koerper = sprite.body;
  if (koerper instanceof Phaser.Physics.Arcade.Body) {
    const m = figurmassstab(sprite);
    const breite = KOERPER_BREITE / m;
    const links = sprite.frame.width / 2 - breite / 2;
    koerper
      .setSize(breite, KOERPER_HOEHE / m)
      .setOffset(links, fusszeile(sprite) - KOERPER_HOEHE / m);
  } else {
    legeFestkoerper(sprite);
  }
}

/**
 * Fußstreifen für das Platzhalterbild des Helden (16 × 16 ohne Maßstab, Füße am unteren Rand),
 * wie stelleAufKachel für echte Bögen. Beispiel: Kachel 16 → Körper x 2..14, y 12..16 im Bild.
 */
export function legePlatzhalterkoerper(sprite: Phaser.Physics.Arcade.Sprite, kachel: number): void {
  const koerper = sprite.body as Phaser.Physics.Arcade.Body;
  koerper.setSize(KOERPER_BREITE, KOERPER_HOEHE);
  koerper.setOffset((kachel - KOERPER_BREITE) / 2, kachel - KOERPER_HOEHE);
}

/**
 * Legt den festen Körper einer Figur genau auf ihren Fußstreifen (heldkoerper.ts, FUSSFLAECHE:
 * 12 × 4 Pixel an der Fußlinie, so groß wie der Körper des Helden).
 *
 * Warum: `refreshBody()` und `updateFromGameObject()` setzen einen festen Körper auf das ganze Bild
 * zurück und verwerfen Größe und Versatz. Eine LimeZu-Figur (16 × 32) sperrte so auch die Kachel
 * über sich (Wegsperre S15, Befund im Browser, 18.11.2026); bis zum 30.11.2026 sperrte sie dann ihre
 * ganze Fußkachel. Seitdem nur noch den Fußstreifen: Der Held geht dicht hinter oder vor ihr vorbei,
 * die Bilder überlappen sich (Befund des Autors, 30.11.2026, Gehweg in Maple Falls).
 * Eingaben: Sprite, dessen Punkt (x, y) die Mitte der Fußkachel ist, auch wenn das Bild verschoben
 * ist (figurensitz.ts). Ohne festen Körper geschieht nichts. Mit `flaeche` (relativ zum Punkt)
 * sperrt die Figur diese Fläche: Sitzende auch bis zu ihrem Sitzpunkt (sitzplatz.ts, sitzsperre).
 * Beispiel: Imani auf (138, 16), Punkt (2216, 264) → Körper x 2210..2222, y 268..272.
 * Sonderfall: Nach jedem Versetzen (Weg, `#stelle`, Auftritt) erneut aufrufen, nie
 * `updateFromGameObject()`.
 */
export function legeFestkoerper(
  sprite: Phaser.GameObjects.Sprite,
  flaeche: Umriss = FUSSFLAECHE,
): void {
  const koerper = sprite.body;
  if (!(koerper instanceof Phaser.Physics.Arcade.StaticBody)) return;
  // Größe ohne Zentrieren aufs Bild; der Versatz zählt in Weltpixeln ab der linken oberen
  // Bildecke, reset() legt den Körper danach neu an diese Ecke plus Versatz.
  const ecke = sprite.getTopLeft();
  koerper.setSize(flaeche.breite, flaeche.hoehe, false);
  koerper.setOffset(sprite.x + flaeche.x - ecke.x, sprite.y + flaeche.y - ecke.y);
  koerper.reset();
}
