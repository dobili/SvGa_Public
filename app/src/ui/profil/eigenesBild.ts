/**
 * Ein eigenes Bild als Profilbild vorbereiten (Wunsch des Autors vom 7.12.2026): Datei lesen und
 * das im Zuschneider gewählte Quadrat auf 256 × 256 Bildpunkte verkleinert als JPEG-Daten-URL
 * zurückgeben.
 *
 * Rolle im Gesamtbild: Der Zuschneider (Zuschneider.tsx) lädt die gewählte Datei mit ladeBild und
 * schneidet nach jedem Schieben oder Zoomen mit schneideAus aus; das Ergebnis landet als
 * EigenesBild in den Nutzerdaten (speicher/profil.ts). Warum so: Ein Handyfoto hat 3 bis 10 MB; verkleinert sind es
 * 15 bis 30 KB, klein genug für den Speicher und die Sicherungsdatei, und das Bild bleibt auf dem
 * Gerät (kein Server). JPEG, weil Safari WebP nicht schreiben kann. Das Drehen nach der Kamera
 * (EXIF) übernimmt der Browser beim Dekodieren.
 * Abhängigkeiten: speicher/profil.ts (Seitenlänge, Obergrenze), zuschnitt.ts, Canvas des Browsers.
 */
import { EIGENES_BILD_HOECHSTENS, EIGENES_BILD_SEITE } from "../../speicher/profil";
import type { Quadrat } from "./zuschnitt";

/** Größte Datei, die angenommen wird (Bytes); größere Fotos lehnt die App mit Hinweis ab. */
export const GROESSTE_DATEI = 25 * 1024 * 1024;
/** JPEG-Güte: erst diese, bei zu großem Ergebnis die nächste (ab Werk fast nie nötig). */
const GUETEN = [0.86, 0.75, 0.6] as const;

/** Warum ein Bild nicht ging (Text „profil.eigen.fehler.<grund>“). */
export type Bildfehler = "keinBild" | "zuGross" | "unlesbar";

export type Bildergebnis =
  | { readonly ok: true; readonly bild: ImageBitmap }
  | { readonly ok: false; readonly grund: Bildfehler };

/** Prüft die Datei vor dem Lesen. Beispiel: „notiz.pdf“ → „keinBild“; 30 MB → „zuGross“. */
export function pruefeDatei(datei: { type: string; size: number }): Bildfehler | null {
  if (!datei.type.startsWith("image/")) return "keinBild";
  if (datei.size > GROESSTE_DATEI) return "zuGross";
  return null;
}

/**
 * Zeichnet das Quadrat des Originals verkleinert und gibt die JPEG-Daten-URL zurück; null, wenn
 * der Browser nicht zeichnen kann. Beispiel: Foto 4032 × 3024, Quadrat der Mitte → rund 20 KB.
 */
export function schneideAus(bild: ImageBitmap, a: Quadrat): string | null {
  const leinwand = document.createElement("canvas");
  leinwand.width = EIGENES_BILD_SEITE;
  leinwand.height = EIGENES_BILD_SEITE;
  const stift = leinwand.getContext("2d");
  if (!stift) return null;
  stift.fillStyle = "#ffffff"; // durchsichtige PNG bekommen weißen Grund statt Schwarz
  stift.fillRect(0, 0, EIGENES_BILD_SEITE, EIGENES_BILD_SEITE);
  stift.imageSmoothingQuality = "high";
  stift.drawImage(bild, a.x, a.y, a.seite, a.seite, 0, 0, EIGENES_BILD_SEITE, EIGENES_BILD_SEITE);
  for (const guete of GUETEN) {
    const daten = leinwand.toDataURL("image/jpeg", guete);
    if (daten.length <= EIGENES_BILD_HOECHSTENS) return daten;
  }
  return null;
}

/**
 * Liest eine gewählte Datei als Bild für den Zuschneider. Beispiel: Handyfoto 4032 × 3024, 4 MB →
 * { ok: true, bild } (vom Browser schon nach der Kamera gedreht). Sonderfälle: kein Bild, zu
 * groß, vom Browser nicht lesbar (etwa HEIC in Chrome) → { ok: false, grund }.
 */
export async function ladeBild(datei: File): Promise<Bildergebnis> {
  const fehler = pruefeDatei(datei);
  if (fehler) return { ok: false, grund: fehler };
  try {
    return { ok: true, bild: await createImageBitmap(datei) };
  } catch (e) {
    console.warn("Eigenes Bild nicht lesbar", e);
    return { ok: false, grund: "unlesbar" };
  }
}
