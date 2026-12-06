/**
 * Bild des Abzeichens „Turniersieg“ (Monatsturnier, 6.12.2026) im Nachtstil, eigene Teilliste der
 * Abzeichenbilder in entwuerfe.ts.
 *
 * Rolle im Gesamtbild: Ein Pokal im Strahlenkranz, damit es sich vom Pokal im Schild („Erster
 * Sieg“) auf einen Blick unterscheidet.
 * Abhängigkeiten: nachtstil.ts (Typ).
 */
import type { Nachtangabe } from "./nachtstil";

/** Das Abzeichen des Monatsturniers (Kennung wie in fortschritt/abzeichen-turnier.ts). */
export const TURNIER_NACHTABZEICHEN: Readonly<Record<string, Nachtangabe>> = {
  turniersieg: { form: "strahl24", motiv: "pokal", akzent: "#ffd166" },
};
