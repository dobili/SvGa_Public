/**
 * Ein Möbel der Tiled-Karte, wie die Szene es aufstellt, ohne Bild und ohne Phaser: Lage, geformte
 * Angabe, Form, Tiefe, Kollision und Deckkraft aus den Eigenschaften des Objekts.
 *
 * Warum eine eigene Datei (Karteneditor 2.0, 29.11.2026): moebel.ts (ladeMoebel) baut daraus die
 * Möbel des Spiels; der Karteneditor bekommt dieselbe Funktion über das Bündel apptiefe.js
 * (editortiefe.ts), damit er die Tiefe des Helden mit genau denselben Möbeln rechnet.
 * Beispiel: Objekt „pd6Musikhaus“ auf (64, 96) mit Eigenschaft tiefe 248 → { x: 64, y: 96, tiefe:
 * 248, angabe: Katalogangabe, … }.
 */
import { deckkraftAus, formAus, geformtAusObjekt, hatForm, type Formbare } from "./moebelform";

/** Ein Objekt der Tiled-Karte, so weit es hier gebraucht wird. */
export interface Moebelobjekt {
  readonly x?: number;
  readonly y?: number;
  readonly properties?: readonly { readonly name?: string; readonly value?: unknown }[];
}

/**
 * Lage und Angabe eines Möbels aus Katalogangabe und Objekt (ohne Bildadresse).
 * Sonderfälle: Tiefe und Kollision nur, wenn das Objekt sie trägt; Deckkraft nur unter 1.
 */
export function moebellage<T extends Formbare>(name: string, roh: T, o: Moebelobjekt) {
  const form = formAus(o.properties);
  const eigen = (n: string) => o.properties?.find((e) => e.name === n)?.value;
  const tiefe = eigen("tiefe");
  const kollision = eigen("kollision");
  const deckkraft = deckkraftAus(o.properties);
  return {
    name,
    x: o.x ?? 0,
    y: o.y ?? 0,
    angabe: geformtAusObjekt(roh, o.properties),
    ...(hatForm(form) ? { form } : {}),
    ...(typeof tiefe === "number" ? { tiefe } : {}),
    ...(typeof kollision === "boolean" ? { kollision } : {}),
    ...(deckkraft < 1 ? { deckkraft } : {}),
    ...(eigen("verborgen") === true ? { verborgen: true } : {}),
  };
}
