/**
 * Langer Text im Dialogfenster: Passt er nicht ganz hinein, rollt das Fenster, und die Knöpfe bleiben
 * unten stehen; ein Pfeil darüber zeigt, dass es weitergeht.
 *
 * Warum (eiliger Spieler quer, 24.12.2026): Mamas Satz am Ende von Akt 3 brach auf niedrigen Handys
 * mitten in der Zeile ab, „Weiter“ lag unter dem Rand, und nichts wies aufs Rollen hin. Ein Tipp auf
 * den Text ging weiter, und genau der ungelesene Rest nannte den Weg.
 * Rolle im Gesamtbild: Hook für Dialog.tsx, Aussehen in rolltext.css. Solange unten noch Text folgt,
 * rollt ein Tipp auf „Weiter“ oder den Text eine Seite, erst am Ende geht es zur nächsten Zeile.
 * Sonderfall: Sind die Antworten zusammen höher als ANTEIL des Fensters, stehen sie nicht fest (der
 * Text wäre sonst fast verdeckt); sie rollen wie bisher mit, der Pfeil zeigt es an.
 * Getestet im Browser: tests/e2e/abenteuer-rolltext.spec.ts.
 */
import { useEffect, useState, type RefObject } from "react";

/** Weniger als so viele Pixel Rest gelten als „ganz unten“ (Rundung, Schrift). */
const REST_PX = 6;
/** Höchstens so viel der Fensterhöhe dürfen feststehende Knöpfe einnehmen. */
const ANTEIL = 0.45;
/** Ein Tipp rollt so viel der Höhe, die über den Knöpfen frei ist. */
const SEITE = 0.85;
const KNOEPFE = ".abenteuer-dialog-wahlen, .abenteuer-dialog-weiter";

/** Lage des Textes: Folgt unten noch etwas, und stehen die Knöpfe fest? */
export interface Rolltext {
  readonly rest: boolean;
  readonly fest: boolean;
  /** So hoch (px) steht der Pfeil über dem unteren Rand: über den feststehenden Knöpfen. */
  readonly ueberKnopf: number;
  /** Rollt eine Seite weiter. */
  readonly rolle: () => void;
}

const knopfhoehe = (fenster: HTMLElement): number =>
  fenster.querySelector<HTMLElement>(KNOEPFE)?.offsetHeight ?? 0;

/** Beobachtet das Fenster; `schritt` ändert sich mit jeder Zeile (dann neu messen). */
export function useRolltext(fenster: RefObject<HTMLElement | null>, schritt: unknown): Rolltext {
  const [lage, setzeLage] = useState({ rest: false, fest: false, ueberKnopf: 0 });
  useEffect(() => {
    const f = fenster.current;
    if (!f) return;
    const miss = () => {
      const zuLang = f.scrollHeight - f.clientHeight > REST_PX;
      const hoehe = knopfhoehe(f);
      const fest = zuLang && hoehe <= f.clientHeight * ANTEIL;
      const neu = {
        rest: zuLang && f.scrollHeight - f.scrollTop - f.clientHeight > REST_PX,
        fest,
        ueberKnopf: fest ? hoehe : 0,
      };
      setzeLage((alt) =>
        alt.rest === neu.rest && alt.fest === neu.fest && alt.ueberKnopf === neu.ueberKnopf
          ? alt
          : neu,
      );
    };
    miss();
    f.addEventListener("scroll", miss, { passive: true });
    const beobachter = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(miss);
    // Das Fenster selbst (Drehen) und sein Inhalt (Schrift, Bild geladen).
    beobachter?.observe(f);
    for (const kind of f.children) beobachter?.observe(kind);
    return () => {
      f.removeEventListener("scroll", miss);
      beobachter?.disconnect();
    };
  }, [fenster, schritt]);
  const rolle = () => {
    const f = fenster.current;
    f?.scrollBy({ top: (f.clientHeight - knopfhoehe(f)) * SEITE, behavior: "smooth" });
  };
  return { ...lage, rolle };
}
