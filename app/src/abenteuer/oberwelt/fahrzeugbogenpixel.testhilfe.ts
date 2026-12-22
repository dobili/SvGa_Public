/**
 * Testhilfe: echte Fahrzeugbögen aus dem privaten Paket (ABENTEUER_PRIVAT/fahrzeuge) für Dauertests
 * ohne Phaser. Die Pixel jeder Spalte (Blickrichtung) liegen in PIXEL; der Test ersetzt damit
 * `pixelDesRahmens` (sitzumriss.ts) per vi.mock, und `attrappe` gibt misseUmrisse und passeBoegenAn
 * die Texturen, die sie fragen.
 * Warum eine eigene Datei (22.12.2026): Der Tiefentest (fahrzeugtiefe.test.ts) braucht dieselben
 * Bögen wie fahrzeugkarten.test.ts. Nur für Tests; die Bögen sind gekaufte Bilder und nie öffentlich.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { SPALTEN, type Fahrzeugbild } from "./fahrzeugbogen";

/** Pixel je Bogen und Spalte (Schlüssel „b:teil|spalte“), RGBA. */
export const PIXEL = new Map<string, Uint8ClampedArray>();

/** Ordner der Fahrzeugarten im Paket. */
const ARTEN = ["bus", "pkw", "zug"] as const;

/** Texturschlüssel eines Teils in der Attrappe. */
export const schluessel = (teil: string): string => `b:${teil}`;

/** Ordner der Bögen, oder "" ohne privates Paket. */
export function fahrzeugordner(): string {
  const privat = process.env.ABENTEUER_PRIVAT ?? "";
  const ordner = join(privat, "fahrzeuge");
  return privat && existsSync(ordner) ? ordner : "";
}

/** Lädt alle Bögen aus `ordner` und legt ihre Pixel je Spalte in PIXEL. */
export async function ladeBoegen(ordner: string): Promise<Record<string, Fahrzeugbild>> {
  const boegen: Record<string, Fahrzeugbild> = {};
  for (const art of ARTEN) {
    const artordner = join(ordner, art);
    if (!existsSync(artordner)) continue;
    for (const datei of readdirSync(artordner).filter((d) => d.endsWith(".json"))) {
      const teil = datei.slice(0, -".json".length);
      const bild = join(artordner, `${teil}.png`);
      if (!existsSync(bild)) continue;
      const text = readFileSync(join(artordner, datei), "utf8");
      const angabe = JSON.parse(text) as Fahrzeugbild["angabe"];
      boegen[teil] = { adresse: "", angabe };
      await legePixel(teil, bild, angabe.zelle);
    }
  }
  return boegen;
}

/** Schneidet die acht Spalten der ersten Reihe eines Bogens in PIXEL. */
async function legePixel(teil: string, bild: string, z: number): Promise<void> {
  const { data, info } = await sharp(bild)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const zeile = z * 4;
  SPALTEN.forEach((_, i) => {
    const a = new Uint8ClampedArray(z * zeile);
    for (let y = 0; y < z; y++) {
      const von = (y * info.width + i * z) * 4;
      for (let x = 0; x < zeile; x++) a[y * zeile + x] = data[von + x] ?? 0;
    }
    PIXEL.set(`${schluessel(teil)}|${i}`, a);
  });
}

/** Szene mit nur dem, was misseUmrisse und passeBoegenAn brauchen. */
export function attrappe(boegen: Readonly<Record<string, Fahrzeugbild>>): never {
  const zelle = (k: string) => boegen[k.slice(schluessel("").length)]?.angabe.zelle;
  const textures = {
    exists: (k: string) => PIXEL.has(`${k}|0`),
    getFrame: (k: string, i: number) => ({
      key: `${k}|${i}`,
      cutWidth: zelle(k),
      cutHeight: zelle(k),
    }),
  };
  return { textures } as never;
}
