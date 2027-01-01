/**
 * Sperrkarte für die Tiere und die Laufhilfe: welche Kacheln und Zellen Wände (Kollision der
 * Kachelebenen) oder Möbel belegen.
 *
 * Rolle im Gesamtbild: Tiere haben keinen Physikkörper (Leistung, Auftrag Runde 7); damit sie
 * beim Weglaufen nicht in Häuser oder Schränke laufen, fragt belebungsbewegung.ts diese Karte.
 * Ausgelagert aus oberwelt/szene.ts, damit die Szene klein bleibt. Die Gruppe der Möbel enthält
 * auch die feinen Sperren der Karte (Karteneditor 1.6, feinsperren.ts): Eine Kachel mit einer
 * gesperrten Zelle ist für Tiere gesperrt. Die Zellkarte (4 Pixel) braucht die
 * Laufhilfe des Helden (laufhilfe.ts). Seit dem 2.12.2026 auch die Standkacheln des Helden in Zellen
 * (standlage.ts): Geländer auf schmalen Stegen sperren, das Deck dazwischen bleibt eine Bahn.
 * Abhängigkeiten: Phaser, ausloeserebene.ts, standlage.ts.
 * Beispiel: Eine Theke von drei Kacheln Breite sperrt drei Kacheln; `kachel(x, y)` ist dort false.
 */
import Phaser from "phaser";
import { mitDurchgang, type Ausloeser } from "./ausloeserebene";
import { gehtDurch, mitSchritt, standlagenAus, type Begehbar } from "./standlage";

/** Zellen je Kachelkante (feinsperren.ts). */
const ZELLEN = 4;

/** Die Abfragen „ist diese Kachel frei?“ und „ist diese Zelle (4 Pixel) frei?“. */
export interface Sperrkarte {
  readonly kachel: (x: number, y: number) => boolean;
  readonly zelle: (x: number, y: number) => boolean;
  /** Ist die Kachel eine Wand (Kachelebene)? Darüber spricht der Held niemanden an. */
  readonly wand: (x: number, y: number) => boolean;
  /**
   * Standkacheln des Helden mit Schritten und Standpunkt (standlage.ts): Auf einem Steg zwischen
   * Geländern ist die Kachel mit einer Geländerzelle für `kachel` gesperrt, für `stand` nicht.
   * Für Tippschritt, geführte Wege und den Platz der Ankunft.
   */
  readonly stand: Begehbar;
  /**
   * Die Auslöser mit den Richtungen ihres Durchgangs (ausloeserebene.ts, mitDurchgang): Wand ist,
   * was in ganzen Kacheln gesperrt ist, außer dem Deck eines Stegs (standlage.ts, gehtDurch).
   */
  readonly durchgaenge: (alle: readonly Ausloeser[], uebergaenge: readonly string[]) => Ausloeser[];
}

/** Die Sperrkarte vor dem Aufbau der Szene: keine Kachel frei, jede Zelle frei. */
export const LEERE_SPERRKARTE: Sperrkarte = {
  kachel: () => false,
  zelle: () => true,
  wand: () => false,
  stand: () => false,
  durchgaenge: (alle) => [...alle],
};

/** Trägt alle Felder der Größe `groesse` ein, die ein Körper berührt. */
function sperreKoerper(ziel: Set<string>, k: Phaser.Physics.Arcade.StaticBody, groesse: number) {
  for (let y = Math.floor(k.top / groesse); y * groesse < k.bottom; y++) {
    for (let x = Math.floor(k.left / groesse); x * groesse < k.right; x++) ziel.add(`${x},${y}`);
  }
}

/**
 * Baut beide Abfragen aus den Kachelebenen und der Gruppe der Möbel.
 * Sonderfall: Kacheln und Zellen außerhalb der Karte gelten als gesperrt.
 */
export function baueSperrkarte(
  karte: Phaser.Tilemaps.Tilemap,
  feste: readonly Phaser.Tilemaps.TilemapLayer[],
  moebel: Phaser.Physics.Arcade.StaticGroup,
  kachel: number,
): Sperrkarte {
  const gesperrt = new Set<string>();
  const zellen = new Set<string>();
  for (const ebene of feste) {
    ebene.forEachTile((k) => {
      if (!k.collides) return;
      gesperrt.add(`${k.x},${k.y}`);
      for (let i = 0; i < ZELLEN * ZELLEN; i++) {
        zellen.add(`${k.x * ZELLEN + (i % ZELLEN)},${k.y * ZELLEN + Math.floor(i / ZELLEN)}`);
      }
    });
  }
  for (const teil of moebel.getChildren()) {
    const k = (teil as Phaser.GameObjects.Rectangle).body;
    if (!(k instanceof Phaser.Physics.Arcade.StaticBody)) continue;
    sperreKoerper(gesperrt, k, kachel);
    sperreKoerper(zellen, k, kachel / ZELLEN);
  }
  const waende = new Set<string>();
  for (const ebene of feste) ebene.forEachTile((k) => k.collides && waende.add(`${k.x},${k.y}`));
  const { width: breite, height: hoehe } = karte;
  const innen = (x: number, y: number, n: number) =>
    x >= 0 && y >= 0 && x < breite * n && y < hoehe * n;
  const kachelFrei = (x: number, y: number) => innen(x, y, 1) && !gesperrt.has(`${x},${y}`);
  const zelle = (x: number, y: number) => innen(x, y, ZELLEN) && !zellen.has(`${x},${y}`);
  const lagen = standlagenAus(zelle, kachel, kachelFrei);
  return {
    kachel: kachelFrei,
    zelle,
    wand: (x, y) => waende.has(`${x},${y}`),
    stand: mitSchritt((x, y) => innen(x, y, 1) && lagen.kachel(x, y), lagen.schritt, lagen.punkt),
    durchgaenge: (alle, uebergaenge) =>
      mitDurchgang(alle, kachelFrei, uebergaenge, (von, d) => gehtDurch(lagen, von, d)),
  };
}
