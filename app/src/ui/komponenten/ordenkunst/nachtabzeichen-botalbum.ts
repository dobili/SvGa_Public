/**
 * Bilder der Abzeichen des Sammelalbums der Bots (6.12.2026) im Nachtstil, eigene Teilliste der
 * Abzeichenbilder in entwuerfe.ts.
 *
 * Rolle im Gesamtbild: Die Zahl der besiegten Bots steht groß in der Mitte (wie „50 Partien“);
 * Form und Farbe steigen mit der Stufe, das volle Album trägt die Krone.
 * Abhängigkeiten: nachtstil.ts (Typ).
 */
import type { Nachtangabe } from "./nachtstil";

/** Die Abzeichen des Albums (Kennungen wie in fortschritt/abzeichen-botalbum.ts). */
export const BOTALBUM_NACHTABZEICHEN: Readonly<Record<string, Nachtangabe>> = {
  botalbum10: { form: "sechseck", motiv: "zahl:10", akzent: "#7cc4ff" },
  botalbum25: { form: "achteck", motiv: "zahl:25", akzent: "#4fd1a5" },
  botalbum50: { form: "stern8", motiv: "zahl:50", akzent: "#f5c542" },
  botalbumVoll: { form: "strahl24", motiv: "krone", akzent: "#c792ea" },
};
