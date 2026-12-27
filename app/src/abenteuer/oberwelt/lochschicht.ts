/**
 * Die Gucklöcher einer Szene (guckloch.ts): je verdeckter Figur eines, weich geöffnet, mitgeführt und
 * wieder geschlossen. Jedes Bild vor der Figur wird an der Stelle durchsichtig.
 *
 * Warum auch Bilder, die kein Kreis berührt: Was in der Tiefe zwischen dem ersten und dem letzten
 * berührten Bild liegt, malt derselbe Zeichner mit allen offenen Löchern. Mit und ohne Loch im
 * Wechsel brauchte eine Baumgruppe 87 statt 17 Züge der Grafikkarte und lief langsamer (Messung vom
 * 27.12.2026). Alles davor und danach zeichnet Phaser wie immer.
 * Rolle im Gesamtbild: durchblickschicht.ts ruft je Bild `schritt`.
 * Abhängigkeiten: Phaser (Typen), durchblick.ts, guckloch.ts, gucklochzeichner.ts.
 */
import type Phaser from "phaser";
import { BLENDE_MS, type Rechteck } from "./durchblick";
import { lochBeruehrt, LOECHER_HOECHSTENS } from "./guckloch";
import type { Gucklochzeichner } from "./gucklochzeichner";

/** Eine Figur, um die ein Loch offen sein kann: sichtbares Rechteck in Weltpixeln und Tiefe. */
export interface Lochfigur {
  readonly name: string;
  readonly rechteck: Rechteck;
  readonly tiefe: number;
  readonly verdeckt: boolean;
}

/** Ein Bild, das ein Loch bekommen kann, mit seinem Rahmen in der Welt. */
export interface Lochbild {
  readonly bild: Phaser.GameObjects.Image;
  readonly grenzen: Rechteck;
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

/** Tiefe des ersten und des letzten Bildes, das ein Loch berührt; [∞, −∞], wenn es keines gibt. */
function tiefenstueck(
  bilder: readonly Lochbild[],
  loecher: readonly Stand[],
): readonly [number, number] {
  let von = Infinity;
  let bis = -Infinity;
  for (const { bild, grenzen } of bilder) {
    const trifft = (l: Stand) => bild.depth > l.tiefe && lochBeruehrt(grenzen, l.x, l.y);
    if (!loecher.some(trifft)) continue;
    von = Math.min(von, bild.depth);
    bis = Math.max(bis, bild.depth);
  }
  return [von, bis];
}

/** Alle Löcher einer Szene. */
export class Lochschicht {
  private readonly staende = new Map<string, Stand>();
  /** Bilder, die gerade ein Loch haben, mit der Zahl ihrer Löcher. */
  private readonly offene = new Map<Phaser.GameObjects.Image, number>();

  constructor(private readonly zeichner: Pick<Gucklochzeichner, "setze" | "male">) {}

  /** Jedes Bild: Löcher öffnen, mitführen, schließen; `bilder` nur gelesen, wenn eins offen ist. */
  schritt(deltaMs: number, figuren: readonly Lochfigur[], bilder: () => readonly Lochbild[]): void {
    if (this.staende.size === 0 && !figuren.some((f) => f.verdeckt)) return;
    this.fuehre(deltaMs, figuren);
    const loecher = [...this.staende.values()].slice(0, LOECHER_HOECHSTENS);
    this.zeichner.setze(loecher);
    if (loecher.length === 0) {
      for (const bild of this.offene.keys()) this.male(bild, 0);
      return;
    }
    const alle = bilder();
    const [von, bis] = tiefenstueck(alle, loecher);
    for (const { bild } of alle) {
      const drin = bild.active && bild.depth >= von && bild.depth <= bis;
      this.male(bild, drin ? loecher.length : 0);
    }
  }

  /** Mitte und Öffnung je Figur; geschlossene Löcher verschwinden. */
  private fuehre(deltaMs: number, figuren: readonly Lochfigur[]): void {
    for (const { name, rechteck: r, tiefe, verdeckt } of figuren) {
      const alt = this.staende.get(name);
      if (!verdeckt && !alt) continue;
      const [x, y] = [r.x + r.breite / 2, r.y + r.hoehe / 2];
      this.staende.set(name, { offen: alt?.offen ?? 0, x, y, tiefe });
    }
    for (const [name, stand] of this.staende) {
      const offen = figuren.some((f) => f.name === name && f.verdeckt);
      stand.offen = oeffnungSchritt(stand.offen, offen ? 1 : 0, deltaMs);
      if (stand.offen === 0) this.staende.delete(name);
    }
  }

  /** Gibt dem Bild so viele Löcher, wenn es nicht schon so gezeichnet wird. */
  private male(bild: Phaser.GameObjects.Image, anzahl: number): void {
    if ((this.offene.get(bild) ?? 0) === anzahl) return;
    if (anzahl > 0) this.offene.set(bild, anzahl);
    else this.offene.delete(bild);
    if (bild.active) this.zeichner.male(bild, anzahl);
  }
}
