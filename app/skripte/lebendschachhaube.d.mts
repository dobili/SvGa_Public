// Typen zu skripte/lebendschachhaube.mjs, damit der Komponententest sie ohne any nutzen kann.

/** Zusätzliche Zeilen über jedem Rahmen der Überlagerung. */
export const KRONENRAND: number;

/** Heldenbogen → Name der Überlagerung im Paket. */
export const HAUBEN: Readonly<Record<string, string>>;

/** Ist dieses Pixel Teil der grünen Jacke des Helden? */
export function istJacke(r: number, g: number, b: number, a: number): boolean;

/** Schwarz der Weste mit der Helligkeit des Jackenpixels (RGBA). */
export function westenfarbe(r: number, g: number, b: number): [number, number, number, number];

/** Überlagerung zu einem Heldenbogen aus rohen RGBA-Pixeln. */
export function haubenbogen(
  pixel: Buffer,
  breite: number,
  hoehe: number,
  rahmenhoehe: number,
): { pixel: Buffer; breite: number; hoehe: number; rahmenhoehe: number };

/** Überlagerung als PNG aus dem PNG eines Heldenbogens. */
export function haubenbogenPng(
  png: Buffer,
  rahmenhoehe: number,
): Promise<{ bild: Buffer; rahmenhoehe: number }>;
