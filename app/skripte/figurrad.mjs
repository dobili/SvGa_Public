/**
 * Radbögen für Held, Heldin und Juno (Aufgabe des Autors, 9.12.2026: echte Fahrradbilder statt
 * eines unsichtbaren Rads).
 *
 * Woher: pipeline/abenteuer/pixellabrad.py legt je Figur drei Zustände auf 48 × 48 ab:
 * `figuren-neu/<figur>/zustaende/radfahren` (Standbilder und Tretanimation, acht Richtungen),
 * `radstehen` (Standbilder, acht Richtungen) und `radaufsteigen` (Standbilder in acht, Animation in
 * vier Richtungen). Die Figur hat darin denselben Maßstab wie auf 32 × 32, nur die Leinwand ist
 * größer (das Rad ist breiter als die Figur).
 *
 * Aufbau des Bogens `figurenrad/<figur>.png` (Rahmen 48 × 48, SPALTEN breit): je Richtung in der
 * Ordnung RICHTUNGEN eine Reihe mit dem Standbild auf dem Rad (Spalte 0) und den Fahrbildern ab
 * Spalte 1; danach acht Reihen Aufsteigen, je Richtung eine. Wie viele Bilder es gibt, steht im
 * Index `figurenrad/index.json` ({ figur: { spalten, fahren, aufsteigen } }); die App liest ihn in
 * oberwelt/radbogen.ts.
 * Entscheidungen:
 * - Fußlinie: Je Richtung und Zustand steht die tiefste deckende Zeile aller Bilder (Reifen) auf
 *   Zeile 46 (zwei Pixel Rand wie die Gehbögen, figurbilder.ts fusszeile); alle Bilder einer Folge
 *   gleich verschoben, damit das Auf und Ab bleibt. Waagrecht bleibt die Mitte der Leinwand die
 *   Mitte der Figur (wie bei den Gehbildern, die PixelLab ebenfalls auf 48 mittig zeichnet).
 * - Fehlt eine Fahrrichtung, gilt das Spiegelbild der Gegenrichtung, sonst das Standbild; fehlt
 *   eine Aufsteigerichtung (PixelLab liefert vier), die nächstliegende nach NAECHSTE (die Schräge
 *   nimmt ihre waagrechte Hauptrichtung, dort sieht man das Rad von der Seite), sonst das
 *   Standbild des Aufsteigens.
 * - Maßstab (Befunde des Autors, 20.12. und 23.12.2026): Der Kopf ist auf dem Rad so breit wie im
 *   Stand. Wäre er breiter, verkleinerte ein Faktor aus figurhoehen.json (Feld `rad`,
 *   pipeline/abenteuer/radhoehen.py) die Richtung (radmassstab.mjs); zurzeit gibt es keinen.
 * Abhängigkeiten: sharp, radmassstab.mjs.
 */
import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { basename, join } from "node:path";
import sharp from "sharp";
import { radfaktor, radfaktoren, verkleinere } from "./radmassstab.mjs";

/** Rahmen der Radbilder und Abstand der Fußlinie vom unteren Rand (wie die Gehbögen). */
export const RAD_RAHMEN = 48;
const FUSSRAND = 2;
const KANAELE = 4;
/** Zeile, auf der die Reifen stehen. */
export const RAD_FUSSZEILE = RAD_RAHMEN - FUSSRAND;

/** Richtungen in der Ordnung des Bogens (wie die App, oberwelt/radbogen.ts) und ihr Spiegelpartner. */
export const RICHTUNGEN = [
  { name: "east", spiegel: "west" },
  { name: "north", spiegel: null },
  { name: "west", spiegel: "east" },
  { name: "south", spiegel: null },
  { name: "north-east", spiegel: "north-west" },
  { name: "north-west", spiegel: "north-east" },
  { name: "south-west", spiegel: "south-east" },
  { name: "south-east", spiegel: "south-west" },
];
/** Nächstliegende Richtung für eine fehlende Animation. */
const NAECHSTE = {
  "north-east": "east",
  "north-west": "west",
  "south-west": "west",
  "south-east": "east",
};

/**
 * Ein PNG als Rahmen 48 × 48 (kleinere Bilder unten mittig, größere mittig beschnitten), vorher um
 * `faktor` verkleinert (radmassstab.mjs; unten mittig bleibt der Fußpunkt, wo er war).
 */
async function rahmenAus(pfad, faktor = 1) {
  const roh = await sharp(pfad).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const klein = verkleinere(roh.data, roh.info.width, roh.info.height, faktor);
  const data = klein.daten;
  const info = { width: klein.breite, height: klein.hoehe };
  const aus = Buffer.alloc(RAD_RAHMEN * RAD_RAHMEN * KANAELE);
  const links = Math.floor((RAD_RAHMEN - info.width) / 2);
  const oben = RAD_RAHMEN - info.height;
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const zx = x + links;
      const zy = y + oben;
      if (zx < 0 || zx >= RAD_RAHMEN || zy < 0 || zy >= RAD_RAHMEN) continue;
      const q = (y * info.width + x) * KANAELE;
      data.copy(aus, (zy * RAD_RAHMEN + zx) * KANAELE, q, q + KANAELE);
    }
  }
  return aus;
}

/** Tiefste Zeile mit einem deckenden Pixel, oder −1 (leerer Rahmen). */
export function untersteRadzeile(rahmen) {
  for (let y = RAD_RAHMEN - 1; y >= 0; y--) {
    for (let x = 0; x < RAD_RAHMEN; x++) {
      if (rahmen[(y * RAD_RAHMEN + x) * KANAELE + KANAELE - 1] > 0) return y;
    }
  }
  return -1;
}

/** Verschiebt einen Rahmen um dy Zeilen (positiv nach unten). */
function verschoben(rahmen, dy) {
  if (dy === 0) return rahmen;
  const aus = Buffer.alloc(rahmen.length);
  const zeile = RAD_RAHMEN * KANAELE;
  for (let y = 0; y < RAD_RAHMEN; y++) {
    const ziel = y + dy;
    if (ziel >= 0 && ziel < RAD_RAHMEN) rahmen.copy(aus, ziel * zeile, y * zeile, (y + 1) * zeile);
  }
  return aus;
}

/** Spiegelt einen Rahmen waagerecht. */
function gespiegelt(rahmen) {
  const aus = Buffer.alloc(rahmen.length);
  for (let y = 0; y < RAD_RAHMEN; y++) {
    for (let x = 0; x < RAD_RAHMEN; x++) {
      const q = (y * RAD_RAHMEN + x) * KANAELE;
      rahmen.copy(aus, (y * RAD_RAHMEN + (RAD_RAHMEN - 1 - x)) * KANAELE, q, q + KANAELE);
    }
  }
  return aus;
}

/**
 * Setzt eine Folge von Rahmen gemeinsam auf die Fußlinie: die tiefste Zeile aller Bilder auf
 * RAD_FUSSZEILE. Beispiel: Aufsteigen mit Reifen auf Zeile 41 → alle fünf Zeilen tiefer.
 */
export function aufRadfusslinie(folge) {
  const tiefste = Math.max(-1, ...folge.map(untersteRadzeile));
  if (tiefste < 0) return folge;
  return folge.map((r) => verschoben(r, RAD_FUSSZEILE - tiefste));
}

/** Das Standbild eines Zustands in einer Richtung, oder null. */
async function standbild(zustand, richtung, faktor) {
  const pfad = join(zustand, "rotations", `${richtung}.png`);
  return existsSync(pfad) ? rahmenAus(pfad, faktor) : null;
}

/** Die Animationsbilder eines Zustands in einer Richtung, oder null. */
async function animation(zustand, richtung, faktor) {
  const pfad = join(zustand, "animations", richtung);
  if (!existsSync(pfad)) return null;
  const namen = (await readdir(pfad)).filter((n) => n.endsWith(".png")).sort();
  return namen.length ? Promise.all(namen.map((n) => rahmenAus(join(pfad, n), faktor))) : null;
}

/**
 * Rohbilder je Richtung: { still, fahren, auf } (noch nicht auf der Fußlinie), Fahren und Stehen
 * auf dem Rad mit dem Faktor ihrer Richtung aus figurhoehen.json (`tabelle`, Figur = Ordnername).
 */
async function sammle(ordner, tabelle) {
  const z = (name) => join(ordner, "zustaende", name);
  const f = (zustand, richtung) => radfaktor(tabelle, basename(ordner), zustand, richtung);
  const roh = {};
  for (const { name } of RICHTUNGEN) {
    roh[name] = {
      still:
        (await standbild(z("radstehen"), name, f("radstehen", name))) ??
        (await standbild(z("radfahren"), name, f("radfahren", name))),
      fahren: await animation(z("radfahren"), name, f("radfahren", name)),
      auf: await animation(z("radaufsteigen"), name),
      aufStill: await standbild(z("radaufsteigen"), name),
    };
  }
  return roh;
}

/** Die drei Folgen einer Richtung mit Spiegelbild und Ersatz wie im Dateikopf. */
function vervollstaendigt(roh, { name, spiegel }) {
  const eigen = roh[name];
  const partner = spiegel ? roh[spiegel] : null;
  const still = eigen.still ?? (partner?.still ? gespiegelt(partner.still) : null);
  const fahren = eigen.fahren ?? partner?.fahren?.map(gespiegelt) ?? (still ? [still] : []);
  const naechste = NAECHSTE[name] ? roh[NAECHSTE[name]] : null;
  const auf = eigen.auf ?? naechste?.auf ?? (eigen.aufStill ? [eigen.aufStill] : []);
  return {
    still: still ? aufRadfusslinie([still])[0] : null,
    fahren: aufRadfusslinie(fahren),
    auf: aufRadfusslinie(auf),
  };
}

/** Legt einen Rahmen an Spalte und Zeile in einen Bogen mit `spalten` Spalten. */
function lege(bogen, rahmen, spalte, zeile, spalten) {
  const breite = spalten * RAD_RAHMEN;
  for (let y = 0; y < RAD_RAHMEN; y++) {
    const ziel = ((zeile * RAD_RAHMEN + y) * breite + spalte * RAD_RAHMEN) * KANAELE;
    rahmen.copy(bogen, ziel, y * RAD_RAHMEN * KANAELE, (y + 1) * RAD_RAHMEN * KANAELE);
  }
}

/**
 * Baut den Radbogen einer Figur aus ihrem Ordner `figuren-neu/<figur>`; null ohne Fahrbilder.
 * Ausgabe: { bild (PNG), index: { spalten, fahren, aufsteigen } }.
 * Beispiel: held-0 mit 11 Fahr- und 9 Aufsteigebildern → 576 × 768 Pixel, spalten 12.
 */
export async function baueRadbogen(ordner, tabelle = radfaktoren()) {
  if (!existsSync(join(ordner, "zustaende", "radfahren"))) return null;
  const roh = await sammle(ordner, tabelle);
  const reihen = RICHTUNGEN.map((r) => vervollstaendigt(roh, r));
  if (reihen.every((r) => !r.still && r.fahren.length === 0)) return null;
  const fahren = Math.max(...reihen.map((r) => r.fahren.length));
  const aufsteigen = Math.max(...reihen.map((r) => r.auf.length));
  const spalten = Math.max(1 + fahren, aufsteigen, 1);
  const zeilen = RICHTUNGEN.length * 2;
  const bogen = Buffer.alloc(spalten * zeilen * RAD_RAHMEN * RAD_RAHMEN * KANAELE);
  reihen.forEach((r, i) => {
    const still = r.still ?? r.fahren[0];
    if (still) lege(bogen, still, 0, i, spalten);
    r.fahren.forEach((rahmen, j) => lege(bogen, rahmen, 1 + j, i, spalten));
    r.auf.forEach((rahmen, j) => lege(bogen, rahmen, j, RICHTUNGEN.length + i, spalten));
  });
  const bild = await sharp(bogen, {
    raw: { width: spalten * RAD_RAHMEN, height: zeilen * RAD_RAHMEN, channels: KANAELE },
  })
    .png()
    .toBuffer();
  return { bild, index: { spalten, fahren, aufsteigen } };
}

/**
 * Schreibt die Radbögen aller Figuren mit Radzuständen und den Index ins Paket.
 * Eingaben: Liste [name, ordner], `schreibe(pfad, inhalt, gruppe)` des Paketbaus.
 * Ausgabe: Zahl der Bögen. Ohne Radzustände wird nur ein leerer Index geschrieben.
 */
export async function schreibeRadboegen(ordnerliste, schreibe) {
  const index = {};
  for (const [name, pfad] of ordnerliste) {
    const rad = await baueRadbogen(pfad);
    if (!rad) continue;
    await schreibe(`figurenrad/${name}.png`, rad.bild, "grafik");
    index[name] = rad.index;
  }
  await schreibe("figurenrad/index.json", Buffer.from(JSON.stringify(index)), "daten");
  return Object.keys(index).length;
}
