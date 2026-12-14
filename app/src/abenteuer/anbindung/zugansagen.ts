/**
 * Die letzten Zugansagen einer Partie, in der man nicht (Blindschach) oder erst später
 * (Funkschach) sieht, was gezogen wurde: wer sagt welchen Zug an.
 *
 * Warum: Befund des Autors 14.12.2026: Beim Blindschach sieht man die Figuren nicht und merkt
 * kaum, was gespielt wird. Beide Seiten sagen jeden Zug an; die letzten drei bleiben lesbar
 * (Zugansagen.tsx). Regel: Kapitel 0, Notation der Züge; Weiß zieht in der Grundstellung zuerst,
 * in einer anderen Startstellung, wer laut FEN am Zug ist.
 * Abhängigkeiten: schach/sprechansage.ts, spiel/partie.ts (Typ).
 */
import { sprechansage } from "../../schach/sprechansage";
import type { Partie } from "../../spiel/partie";

/** Varianten, in denen beide Seiten ansagen: blind (keine Figuren), gehoer (Funkschach). */
export const ANSAGEVARIANTEN: ReadonlySet<string> = new Set(["blind", "gehoer"]);
/** So viele Ansagen bleiben lesbar. */
export const ANSAGEN_SICHTBAR = 3;

/** Eine Ansage: Halbzug (ab 0), wer spricht, was. */
export interface Zugansage {
  readonly halbzug: number;
  readonly leser: boolean;
  readonly text: string;
}

/**
 * Die letzten `anzahl` Ansagen, die älteste zuerst. Ausgabe: leer ohne Variante mit Ansage.
 * Beispiel: Leser Weiß, Züge e4 e5 Nf3 → [Leser „Bauer e4“, Gegner „Bauer e5“, Leser „Springer f3“].
 * Sonderfall: Startet Schwarz (FEN „… b …“), gehört der erste Zug Schwarz.
 */
export function letzteAnsagen(partie: Partie, anzahl = ANSAGEN_SICHTBAR): Zugansage[] {
  const variante = partie.einstellung.abenteuer?.variante ?? "";
  if (!ANSAGEVARIANTEN.has(variante)) return [];
  const schwarzBeginnt = partie.einstellung.startFen.split(" ")[1] === "b";
  const leserWeiss = partie.einstellung.eigeneFarbe === "white";
  const ab = Math.max(0, partie.zuege.length - anzahl);
  return partie.zuege.slice(ab).map((z, i) => {
    const halbzug = ab + i;
    const weiss = (halbzug % 2 === 0) !== schwarzBeginnt;
    return { halbzug, leser: weiss === leserWeiss, text: sprechansage(z.san) };
  });
}
