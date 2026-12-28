/**
 * Die Gucklöcher einer Szene (guckloch.ts): je verdeckter Figur eines, weich geöffnet, mitgeführt und
 * wieder geschlossen. Jedes Bild vor der Figur wird an der Stelle durchsichtig.
 *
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

/**
 * Wie viele der nach Tiefe geordneten Löcher das Bild bekommt: alle der Figuren, vor denen es liegt,
 * oder 0, wenn keines davon es berührt (dann rechnet die Grafikkarte dort nichts).
 */
function loecherVor(
  bild: Phaser.GameObjects.Image,
  grenzen: Rechteck,
  loecher: readonly Stand[],
): number {
  let trifft = false;
  let davor = 0;
  for (const l of loecher) {
    if (bild.depth <= l.tiefe) break;
    davor++;
    trifft ||= lochBeruehrt(grenzen, l.x, l.y);
  }
  return trifft ? davor : 0;
}

/** Alle Löcher einer Szene. */
export class Lochschicht {
  private readonly staende = new Map<string, Stand>();

  constructor(private readonly zeichner: Pick<Gucklochzeichner, "setze" | "male">) {}

  /** Jedes Bild: Löcher öffnen, mitführen, schließen; `bilder` nur gelesen, wenn eins offen ist. */
  schritt(deltaMs: number, figuren: readonly Lochfigur[], bilder: () => readonly Lochbild[]): void {
    if (this.staende.size === 0 && !figuren.some((f) => f.verdeckt)) return;
    this.fuehre(deltaMs, figuren);
    // Die flachste Figur zuerst: Was vor der k-ten liegt, liegt auch vor allen davor.
    const loecher = [...this.staende.values()]
      .sort((a, b) => a.tiefe - b.tiefe)
      .slice(0, LOECHER_HOECHSTENS);
    this.zeichner.setze(loecher);
    for (const { bild, grenzen } of bilder())
      if (bild.active) this.zeichner.male(bild, loecherVor(bild, grenzen, loecher));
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
}
