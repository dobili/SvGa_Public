/**
 * Bilder der Belebung laden: Bögen der Statisten und Tiere, dazu die Radbögen der Radfahrer.
 *
 * Rolle im Gesamtbild: aus belebungsschicht.ts gelöst (Größengrenze, 28.12.2026, Radfahrer). weltdaten.ts
 * sucht die Adressen (radbogen.ts, statistenraederFuer), szene.ts lädt sie (ladeBelebungsbilder), belebungsschicht.ts
 * zeichnet mit den Schlüsseln von hier.
 * Abhängigkeiten: Phaser (Typen), belebung.ts, figurbilder.ts, radbild.ts, radbogen.ts, tiere.ts.
 */
import type Phaser from "phaser";
import { statistenbild, type Belebung } from "./belebung";
import { ladeFigurbogen } from "./figurbilder";
import { ladeRadbogen } from "./radbild";
import type { Statistenraeder } from "./radbogen";
import { tierartVon, TIERBILDER } from "./tiere";

/** Bilder der Belebung im Paket: Pfad („figuren/statist-07.png“, „tiere/taube.png“) → Adresse. */
export type Belebungsbilder = Readonly<Record<string, string>>;

/** Texturschlüssel und Paketpfade der Bögen („statist:figuren/statist-07.png“, „tier:taube“). */
export const statistenbogen = (pfad: string): string => `statist:${pfad}`;
export const tierbogen = (art: string): string => `tier:${art}`;
const tierpfad = (art: string): string => `tiere/${art}.png`;

/** Lädt die Bögen der Belebung (in preload der Szene). */
export function ladeBelebungsbilder(
  szene: Phaser.Scene,
  eintraege: readonly Belebung[],
  daten: { readonly belebungsbilder?: Belebungsbilder; readonly statistenraeder?: Statistenraeder },
): void {
  const { belebungsbilder: bilder = {}, statistenraeder: raeder = {} } = daten;
  for (const v of eintraege) {
    if (v.typ === "statist") {
      const pfad = statistenbild(v);
      const adresse = bilder[pfad];
      // Auch schon geladene Bögen: der Texturspeicher überspringt sie (texturanbindung.ts).
      if (adresse) ladeFigurbogen(szene, statistenbogen(pfad), adresse);
      const rad = v.rad && adresse ? raeder[pfad] : undefined;
      if (rad) ladeRadbogen(szene, statistenbogen(pfad), rad); // nach dem Gehbogen (Höhenfaktor)
      continue;
    }
    const art = tierartVon(v.name, v.bild);
    const adresse = art ? bilder[tierpfad(art)] : undefined;
    const masse = art ? TIERBILDER[art] : undefined;
    if (!art || !adresse || !masse) continue;
    szene.load.spritesheet(tierbogen(art), adresse, {
      frameWidth: masse.breite,
      frameHeight: masse.hoehe,
    });
  }
}
