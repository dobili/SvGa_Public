/**
 * Eine Szene überspringen (Messung „Einstieg“, 25.12.2026): „Überspringen“ blättert das Gespräch bis zur
 * nächsten Entscheidung, ans Brett oder bis zum Ende durch.
 *
 * Warum so: Wer schnell ans Brett will oder das Spiel zum zweiten Mal spielt, tippte sonst 66 Zeilen bis
 * zum ersten Zug. Es wird nichts ausgelassen: Jede Zeile läuft denselben Weg wie beim Tippen auf
 * „Weiter“, nur kurz. So stimmen danach Variablen, Aufgaben, Licht und die Plätze der Figuren. Deshalb
 * wartet es auch auf Wege (`#gehe`) und Fahrten; Kameraschwenks springen ans Ziel. Eine Wahl mit nur
 * einer Antwort ist keine Entscheidung und geht mit.
 * Der Knopf steht erst ab der dritten Zeile am Stück: Bei kurzen Gesprächen lohnt er nicht. Wer ihn in
 * einem Gespräch einmal genutzt hat, sieht ihn darin nach jeder Entscheidung gleich wieder.
 *
 * Rolle im Gesamtbild: Hook für dialog/Dialog.tsx, Knopf in Sprungknopf.tsx, nur in der Welt (nicht für Ambroses
 * Sätze in der Partie). Getestet: tests/e2e/abenteuer-ueberspringen.spec.ts.
 * Abhängigkeiten: dialog/geschichte.ts (Typ).
 */
import { useEffect, useState } from "react";
import type { Dialogschritt, Dialogzeile } from "./geschichte";

/** So lange steht jede Zeile beim Überspringen (ms). */
export const SPRUNGTAKT_MS = 60;
/** Ab der wievielten Zeile ohne Entscheidung der Knopf erscheint. */
const AB_ZEILE = 3;

/** Ist der Schritt eine echte Entscheidung? Beispiel: nur „Hinsehen“ → false. */
export function istEntscheidung(schritt: Dialogschritt): boolean {
  return schritt.art === "wahl" && schritt.wahlen.length > 1;
}

/** Beim Überspringen ohne die einmaligen Klänge der Zeile, sonst klängen alle übereinander; Musik bleibt. */
export function sprungtags(tags: Dialogzeile["tags"], springt: boolean): Dialogzeile["tags"] {
  if (!springt || tags.klang === undefined) return tags;
  return Object.fromEntries(Object.entries(tags).filter(([name]) => name !== "klang"));
}

/** Was der Dialog zum Überspringen braucht. */
export interface Sprungregie {
  /** Wird gerade übersprungen? Der Zustand liegt im Dialog, weil dessen Ton ihn auch braucht. */
  readonly springt: boolean;
  readonly setzeSpringt: (springt: boolean) => void;
  readonly schritt: Dialogschritt;
  /** Ein Weg oder eine Fahrt läuft: Die nächste Zeile wartet darauf. */
  readonly gesperrt: boolean;
  readonly weiter: () => void;
  readonly waehle: (index: number) => void;
}

/** Blättert, solange `springt` gilt. Ausgabe: ob der Knopf dasteht. */
export function useUeberspringen(regie: Sprungregie): boolean {
  const { springt, setzeSpringt, schritt, gesperrt, weiter, waehle } = regie;
  // Zeilen seit der letzten Entscheidung; beim Zeichnen gezählt, damit der Knopf nicht nachkommt.
  const [zaehler, setzeZaehler] = useState({ schritt, zeilen: 1 });
  const [genutzt, setzeGenutzt] = useState(false);
  if (springt && !genutzt) setzeGenutzt(true);
  if (zaehler.schritt !== schritt)
    setzeZaehler({ schritt, zeilen: istEntscheidung(schritt) ? 0 : zaehler.zeilen + 1 });
  const entscheidung = istEntscheidung(schritt);
  useEffect(() => {
    if (!springt) return;
    const uhr = window.setTimeout(
      () => {
        if (entscheidung) setzeSpringt(false);
        else if (gesperrt) return;
        else if (schritt.art === "wahl") waehle(0);
        else weiter();
      },
      entscheidung ? 0 : SPRUNGTAKT_MS,
    );
    return () => window.clearTimeout(uhr);
    // Je Schritt einmal; weiter und waehle sind bei jedem Zeichnen neu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [springt, schritt, gesperrt]);
  return !entscheidung && (springt || genutzt || zaehler.zeilen >= AB_ZEILE);
}
