/**
 * Schutz vor dem Doppeltipp auf etwas, das gerade erst unter dem Finger aufgetaucht ist.
 *
 * Rolle im Gesamtbild: Kinder und ungeübte Leser tippen oft zweimal. Der erste Tipp auf „Weiter“
 * wechselt die Aufgabe, der zweite traf bisher „Hinweis 1“ der nächsten und verdarb sie; der zweite
 * Tipp auf „Zurück“ startete auf der Seite darunter etwas anderes (Durchsicht 24.12.2026).
 * Verworfen wird ein Tipp nur, wenn er kurz nach dem vorigen fast dieselbe Stelle trifft und der
 * vorige Knopf inzwischen verschwunden ist. Mit der Maus muss es dazu ein echter Doppelklick sein
 * (Zählung des Browsers); beim Finger zählen nicht alle Browser mit, dort entscheidet die Zeit. Wer denselben Knopf schnell mehrmals tippt (Züge
 * blättern, Werte ändern), wird nicht gebremst. Das Schach-Abenteuer hat eigene Regeln und bleibt außen vor.
 * Abhängigkeiten: keine.
 */

/** So kurz (ms) hintereinander gelten zwei Tipps als Doppeltipp. */
const DOPPELTIPP_MS = 400;
/** So nah (Bildpunkte) liegen die beiden Tipps beieinander. */
const NAEHE = 24;
const BEDIENBAR = "button, a, input, select, summary, [role=button]";
const ABENTEUER = '[class*="abenteuer"]';

/** Ein Tipp: Stelle, Zeit und der Knopf, den er traf. */
export interface Tipp {
  readonly x: number;
  readonly y: number;
  readonly zeit: number;
  readonly knopfNochDa: () => boolean;
}

/**
 * Ist `neu` der zweite Teil eines Doppeltipps, dessen erstes Ziel schon verschwunden ist?
 * Beispiel: „Weiter“ bei (180, 600), 150 ms später „Hinweis“ an derselben Stelle → ja.
 */
export function istVerirrt(vorher: Tipp | null, neu: Tipp): boolean {
  if (!vorher || neu.zeit - vorher.zeit > DOPPELTIPP_MS) return false;
  return Math.hypot(neu.x - vorher.x, neu.y - vorher.y) <= NAEHE && !vorher.knopfNochDa();
}

/** Hängt den Schutz an das Fenster; einmal beim Start der App. */
export function schuetzeVorDoppeltipp(fenster: Window): void {
  let vorher: Tipp | null = null;
  let finger = false;
  fenster.addEventListener("pointerdown", (e) => (finger = e.pointerType !== "mouse"), {
    capture: true,
  });
  fenster.addEventListener(
    "click",
    (ereignis) => {
      const ziel = ereignis.target instanceof Element ? ereignis.target : null;
      // Tastatur (detail 0) hat keine Stelle.
      if (!ziel || ereignis.detail === 0 || ziel.closest(ABENTEUER)) return;
      const knopf = ziel.closest(BEDIENBAR);
      const neu: Tipp = {
        x: ereignis.clientX,
        y: ereignis.clientY,
        zeit: ereignis.timeStamp,
        knopfNochDa: () => knopf === null || knopf.isConnected,
      };
      if ((finger || ereignis.detail > 1) && istVerirrt(vorher, neu)) {
        ereignis.stopPropagation();
        ereignis.preventDefault();
        return;
      }
      vorher = neu;
    },
    { capture: true },
  );
}
