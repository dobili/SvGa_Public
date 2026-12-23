/**
 * Flackerndes Feuer (Wunsch des Autors, 23.12.2026: „Eine kleine Feueranimation wäre schön.“):
 * Lagerfeuer und Kamine zeigen statt ihres Standbilds eine Bildfolge, dazu steigen wenige Funken auf,
 * und bei Dunkelheit schwankt ihr Lichtschein leicht.
 *
 * Wie: Zu einem Möbel aus FEUER liegt im Paket ein Streifen `feuer/<Name>.png`: gleich große Bilder
 * nebeneinander, jedes so groß wie das Möbelbild (bei `fein` 2 doppelt so fein). Die Bilder des
 * Möbels tauschen reihum ihre Textur; Lage, Größe, Zuschnitt, Tiefe und Kollision bleiben. So
 * verdecken Figuren davor das Feuer, dahinter nicht.
 * Ruhig bleibt es ohne Streifen, bei „Bewegung reduzieren“ und außerhalb des Bildes.
 * Rolle im Gesamtbild: moebel.ts (stelleMoebelAuf) ruft starteFeuerloop, lampenschein.ts fragt
 * `glutstaerke`. Abhängigkeiten: Phaser (nur Typen), paket/paketlader.ts, teilchen.ts.
 * Beispiel: Pinewood Camp, vier Stämme um das Feuer: Die Flamme flackert, die Stämme stehen still.
 */
import type Phaser from "phaser";
import { paketdateiAlsAdresseOderNull } from "../paket/paketlader";
import { feinheit } from "./feinbild";
import type { Moebel } from "./moebel";
import { wenigerBewegung } from "./teilchen";

/** Woher die Funken aufsteigen (Spielpixel im Möbelbild); null: keine (Kamin, Ofen, Kerze). */
type Feuerangabe = { readonly funken: readonly [number, number] | null };

/** Möbel mit offenem Feuer. Laternen, Leuchtturm und kalte Herde gehören nicht dazu. */
export const FEUER: Readonly<Record<string, Feuerangabe>> = {
  pw7Feuerstelle: { funken: [24, 20] },
  cp7Feuerstelle: { funken: [24, 20] },
  // Funken sind in seinen Bildern schon eingezeichnet.
  pwLagerfeuer: { funken: null },
  sc7Kamin: { funken: null },
  es7Ofen: { funken: null },
  ld11Kanonenofen: { funken: null },
  el7Kerze: { funken: null },
};

/** Dauer eines Bildes (ms): etwa 7 Bilder je Sekunde, ruhig und doch lebendig. */
export const BILD_MS = 140;
/** Funken je Feuer, ihre Lebensdauer (ms), Steighöhe und seitliches Treiben (Spielpixel). */
const FUNKEN = 3;
const FUNKE_MS = 2100;
const FUNKE_HOCH = 18;
const FUNKE_QUER = 3;
const FUNKENFARBE = 0xffb84d;
/** Ein Funke ist nur so lange seines Umlaufs zu sehen (Anteil): meist sind es null bis zwei. */
const FUNKE_SICHTBAR = 0.6;
/** So viel schwächer (Anteil) wird der Lichtschein höchstens. */
const GLUT_TIEFE = 0.14;
/** Zeitversatz je Kartenpixel: Zwei Feuer einer Karte flackern nicht im Takt. */
const VERSATZ_MS = 37;

/** Zeitversatz eines Feuers aus seiner Lage. Beispiel: (160, 96) → 9472 ms. */
export const feuerversatz = (x: number, y: number): number => (x + y) * VERSATZ_MS;

/** Nummer des Bildes zur Zeit t. Beispiel: 6 Bilder, 300 ms → Bild 2; nach 840 ms wieder 0. */
export function feuerbild(zeitMs: number, bilder: number): number {
  return bilder < 1 ? 0 : Math.floor(Math.max(0, zeitMs) / BILD_MS) % bilder;
}

/**
 * Stärke des Lichtscheins zur Zeit t: 1 − GLUT_TIEFE bis 1, unregelmäßig aus zwei Schwingungen,
 * deren Verhältnis nie aufgeht, und langsam genug, um nicht zu blinken.
 */
export function glutstaerke(zeitMs: number): number {
  const welle = Math.sin(zeitMs / 310) * 0.6 + Math.sin(zeitMs / 127) * 0.4;
  return 1 - (GLUT_TIEFE * (1 + welle)) / 2;
}

/** Lage eines Funkens (Versatz in ganzen Spielpixeln, Deckkraft 0 bis 1); null, solange keiner fliegt. */
export function funke(
  zeitMs: number,
  nummer: number,
): { readonly x: number; readonly y: number; readonly deckkraft: number } | null {
  const lauf = zeitMs / FUNKE_MS + nummer / FUNKEN;
  const anteil = (lauf % 1) / FUNKE_SICHTBAR;
  if (anteil >= 1) return null;
  const runde = Math.floor(lauf);
  const seite = Math.sin(runde * 2.4 + nummer * 1.7);
  return {
    x: Math.round(seite * FUNKE_QUER * (0.4 + anteil)),
    y: Math.round(-anteil * FUNKE_HOCH),
    deckkraft: 1 - anteil,
  };
}

/** Lädt den Streifen eines Feuers als Bildfolge; Ausgabe: Texturschlüssel, null ohne Streifen. */
async function ladeStreifen(szene: Phaser.Scene, m: Moebel): Promise<string | null> {
  const adresse = await paketdateiAlsAdresseOderNull(`feuer/${m.name}.png`);
  // Während des Ladens kann die Karte schon verlassen sein.
  if (!adresse || !szene.sys.isActive()) return null;
  const schluessel = `feuer:${m.name}`;
  if (szene.textures.exists(schluessel)) return schluessel;
  const fein = feinheit(m.angabe);
  const groesse = { frameWidth: m.angabe.breite * fein, frameHeight: m.angabe.hoehe * fein };
  return new Promise((fertig) => {
    szene.load.spritesheet(schluessel, adresse, groesse);
    szene.load.once("complete", () =>
      fertig(szene.textures.exists(schluessel) ? schluessel : null),
    );
    szene.load.start();
  });
}

/** Ist das Möbel im Bild (mit etwas Rand für die Funken)? */
function imBild(szene: Phaser.Scene, m: Moebel): boolean {
  const s = szene.cameras.main.worldView;
  const { breite, hoehe } = m.angabe;
  return m.x < s.right && m.x + breite > s.x && m.y - FUNKE_HOCH < s.bottom && m.y + hoehe > s.y;
}

/** Die Funken eines Feuers: kleine Punkte knapp über ihm in der Tiefe. */
function legeFunkenAn(szene: Phaser.Scene, tiefe: number): Phaser.GameObjects.Rectangle[] {
  return Array.from({ length: FUNKEN }, () =>
    szene.add.rectangle(0, 0, 1, 1, FUNKENFARBE).setOrigin(0, 0).setDepth(tiefe).setAlpha(0),
  );
}

/**
 * Lässt ein Möbel mit offenem Feuer flackern, bis sein Bild zerstört wird; andere Möbel bleiben.
 * Eingaben: Szene, Möbel, alle Bilder, aus denen es besteht (Teilbereiche mit eigener Tiefe).
 * Sonderfall: Geformte Möbel mit Zuschnitt (Karteneditor) bleiben ruhig, der Streifen passt nicht.
 */
export function starteFeuerloop(
  szene: Phaser.Scene,
  m: Moebel,
  bilder: readonly Phaser.GameObjects.Image[],
): void {
  const angabe = FEUER[m.name];
  const erstes = bilder[0];
  if (!angabe || !erstes || m.form?.zuschnitt || wenigerBewegung()) return;
  void ladeStreifen(szene, m).then((schluessel) => {
    if (!schluessel || !erstes.active) return;
    // Die ganze Textur zählt als Bild mit („__BASE“); übrig bleiben die Bilder des Streifens.
    const anzahl = szene.textures.get(schluessel).frameTotal - 1;
    const versatz = feuerversatz(m.x, m.y);
    const punkt = angabe.funken;
    const funken = punkt ? legeFunkenAn(szene, erstes.depth) : [];
    const zeige = (zeit: number): void => {
      if (!imBild(szene, m)) return;
      const t = zeit + versatz;
      const nummer = feuerbild(t, anzahl);
      for (const b of bilder) b.setTexture(schluessel, nummer);
      funken.forEach((f, i) => {
        const wo = funke(t, i);
        f.setAlpha(wo?.deckkraft ?? 0);
        if (wo && punkt) f.setPosition(m.x + punkt[0] + wo.x, m.y + punkt[1] + wo.y);
      });
    };
    szene.events.on("update", zeige);
    erstes.once("destroy", () => {
      szene.events.off("update", zeige);
      for (const f of funken) f.destroy();
    });
  });
}
