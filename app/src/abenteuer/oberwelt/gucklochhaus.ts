/**
 * Ein Haus mit Guckloch in der Szene (guckloch.ts): Es kennt alle Bildteile des Hauses, öffnet das
 * Loch weich, sobald ein Teil eine Figur verdeckt, führt es mit und schließt es wieder.
 *
 * Warum je Haus und nicht je Bild: Ein Haus kann aus mehreren Teilen bestehen (teilbereiche.ts).
 * Bekäme nur der verdeckende Teil das Loch, endete der Kreis an der Teilgrenze mit harter Kante.
 * Teile, die hinter der Figur liegen, bleiben deckend.
 * Rolle im Gesamtbild: durchblickschicht.ts legt es an und ruft je Bild `schritt`.
 * Abhängigkeiten: Phaser (Typen), durchblick.ts, guckloch.ts, gucklochfilter.ts.
 */
import type Phaser from "phaser";
import { BLENDE_MS, type Bildlage, type Rechteck } from "./durchblick";
import { lochUm } from "./guckloch";
import { legeGucklochAn, type Guckloch } from "./gucklochfilter";

/** Eine Figur, um die ein Loch offen sein kann: sichtbares Rechteck in Weltpixeln und Tiefe. */
export interface Lochfigur {
  readonly name: string;
  readonly rechteck: Rechteck;
  readonly tiefe: number;
  readonly verdeckt: boolean;
}

/** Stand eines Lochs: Öffnung und letzte Mitte (schließt dort, wenn die Figur weg ist). */
interface Stand {
  offen: number;
  x: number;
  y: number;
  tiefe: number;
}

/** Nächste Öffnung, weich in BLENDE_MS; ohne gültige Zeit gleich das Ziel (nie NaN). */
export function oeffnungSchritt(offen: number, ziel: 0 | 1, deltaMs: number): number {
  if (!Number.isFinite(deltaMs)) return ziel;
  const schritt = deltaMs / BLENDE_MS;
  return ziel === 1 ? Math.min(1, offen + schritt) : Math.max(0, offen - schritt);
}

/** Die Bildteile eines Hauses und seine Löcher. */
export class Gucklochhaus {
  private readonly teile: { bild: Phaser.GameObjects.Image; loch: Guckloch }[] = [];
  private readonly staende = new Map<string, Stand>();

  constructor(private readonly lage: (bild: Phaser.GameObjects.Image) => Bildlage) {}

  /** Nimmt ein Bildteil auf; false ohne WebGL (dann blendet es wie bisher). */
  nimm(bild: Phaser.GameObjects.Image): boolean {
    const loch = legeGucklochAn(bild);
    if (loch) this.teile.push({ bild, loch });
    return loch !== null;
  }

  /** Jedes Bild: Löcher öffnen, mitführen, schließen. */
  schritt(deltaMs: number, figuren: readonly Lochfigur[]): void {
    if (this.staende.size === 0 && !figuren.some((f) => f.verdeckt)) return;
    for (const { name, rechteck: r, tiefe, verdeckt } of figuren) {
      if (!verdeckt && !this.staende.has(name)) continue;
      const offen = this.staende.get(name)?.offen ?? 0;
      this.staende.set(name, { offen, x: r.x + r.breite / 2, y: r.y + r.hoehe / 2, tiefe });
    }
    for (const [name, stand] of this.staende) {
      const offen = figuren.some((f) => f.name === name && f.verdeckt);
      stand.offen = oeffnungSchritt(stand.offen, offen ? 1 : 0, deltaMs);
      if (stand.offen === 0) this.staende.delete(name);
    }
    for (const { bild, loch } of this.teile) {
      if (!bild.active) continue;
      const davor = [...this.staende.values()].filter((s) => bild.depth > s.tiefe);
      loch.setze(davor.map((s) => lochUm(this.lage(bild), s.x, s.y, s.offen)));
    }
  }
}
