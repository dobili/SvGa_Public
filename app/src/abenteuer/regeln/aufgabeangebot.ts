/**
 * Ambrose bietet in der ersten Partie an, aufzugeben (Zusage des Hauptchats zur Messung „Einstieg“, 25.12.2026).
 *
 * Warum: Die erste Partie dauert bei klarem Vorteil lange; ein Neuling, der noch kein Matt führen kann,
 * schob in der Messung bis Zug 51. Der Sieg ist dann verdient, das Suchen des Matts eine andere Lektion.
 * Nur diese Partie: Später lernt der Leser, gewonnene Stellungen zu Ende zu spielen. Er darf ablehnen.
 * Regel: Kapitel 1, Wert der Figuren. „Klarer Vorteil“ heißt fünf Bauerneinheiten (ein Turm) mehr, und zwar
 * an drei eigenen Zügen hintereinander, damit kein laufender Abtausch als Vorteil zählt.
 * Rolle im Gesamtbild: anbindung/Aufgabeangebot.tsx zeigt die Frage im Fuß der Partie.
 * Abhängigkeiten: spiel/partie.ts (Stellungen), schach/stellung.ts (Figurenwerte).
 */
import { FIGURENWERT, stellungAusFen, type Farbe } from "../../schach/stellung";
import { leserAmZug, stellungen, type Partie } from "../../spiel/partie";

/** Die einzige Partie mit diesem Angebot. */
export const ERSTE_PARTIE = "mapleFalls.ersteLektion";
/** So viel mehr Material (Bauerneinheiten) braucht der Leser: einen Turm. */
const VORSPRUNG = 5;
/** So viele eigene Züge hintereinander muss er bestehen. */
const BESTAND = 3;
/** Vorher bietet Ambrose nichts an; kürzere Partien enden mit Matt oder gehen weiter. */
export const FRUEHESTENS_ZUG = 12;

/** Vorsprung einer Farbe in Bauerneinheiten, ohne Könige; ungültige Stellung: 0. */
export function materialvorsprung(fen: string, farbe: Farbe): number {
  const s = stellungAusFen(fen);
  if (!s.ok) return 0;
  let summe = 0;
  for (const feld of s.wert.brett.occupied) {
    const figur = s.wert.brett.get(feld);
    if (figur && figur.role !== "king")
      summe += (figur.color === farbe ? 1 : -1) * FIGURENWERT[figur.role];
  }
  return summe;
}

/**
 * Bietet Ambrose jetzt an, aufzugeben? Nur wenn der Leser am Zug ist.
 * Beispiel: Leser seit drei Zügen mit Turm mehr, Zug 20 → true; gerade erst die Dame geschlagen → false.
 */
export function bietetAufgabeAn(partie: Partie): boolean {
  // „mapleFalls.ersteLektion#my2rnnc7“: Hinter der Raute steht der Versuch.
  if (partie.einstellung.abenteuer?.kennung.split("#")[0] !== ERSTE_PARTIE) return false;
  if (partie.ende || !leserAmZug(partie)) return false;
  if (partie.zuege.filter((z) => z.von === "leser").length < FRUEHESTENS_ZUG) return false;
  // Jede zweite Stellung zurück war der Leser am Zug.
  const alle = stellungen(partie);
  const eigene = Array.from({ length: BESTAND }, (_, i) => alle[alle.length - 1 - 2 * i]);
  return eigene.every(
    (fen) =>
      fen !== undefined && materialvorsprung(fen, partie.einstellung.eigeneFarbe) >= VORSPRUNG,
  );
}

/** Ambrose gibt auf. Beispiel: Leser Weiß → ende { art: „aufgabe“, sieger: „white“ }. */
export function mitAufgabeDesGegners(partie: Partie): Partie {
  if (partie.ende) return partie;
  return { ...partie, ende: { art: "aufgabe", sieger: partie.einstellung.eigeneFarbe } };
}
