/**
 * Schutzzeit jeder neuen Gesprächszeile: Erscheint eine Zeile neu, nimmt „Weiter“ (Knopf, Text,
 * Eingabetaste) für einen Augenblick keinen Tipp an.
 *
 * Warum (Spieler-Durchläufe Akt 4 und „eilig“, 9.12.2026, über den Hauptchat): Ein Doppeltipp auf
 * „Weiter“ übersprang Zeilen; im eiligen Lauf blieben etwa 80 von 410 Zeilen ungesehen, darunter
 * tragende Sätze und Zeilen mit Brett oder Bild (die Opferlektion am Felsbogen erschien nie). Ein
 * Doppeltipp auf den Aktionsknopf übersprang die erste Zeile eines Gesprächs (5 von 9). Ein
 * Doppeltipp dauert unter einer Viertelsekunde; wer liest, braucht länger als die Schutzzeit.
 * Zeilen mit Brett oder Bild schützen länger, weil sie erst aufgebaut werden.
 *
 * Rolle im Gesamtbild: Hook für dialog/Dialog.tsx neben dem Wahlschutz (wahlschutz.ts, für
 * Antworten). Abhängigkeiten: brettmarke.ts, grossbild.ts.
 * Getestet: schrittschutz.test.ts (Dauer), im Browser tests/e2e/abenteuer-doppeltipp.spec.ts.
 */
import { useEffect, useState } from "react";
import { brettmarke } from "./brettmarke";
import type { Dialogschritt } from "./geschichte";
import { bildpfad } from "./grossbild";

/** So lange nimmt eine neue Zeile keinen Tipp an (ms): länger als ein Doppeltipp. */
export const ZEILENSCHUTZ_MS = 250;
/** Eine Zeile mit Brettbeispiel (#brett) oder Bild (#bild): länger, sie baut sich erst auf. */
export const BILDSCHUTZ_MS = 600;
/** Die erste Zeile eines neu geöffneten Gesprächs (Doppeltipp auf den Aktionsknopf). */
export const ERSTSCHUTZ_MS = 300;

/**
 * Schutzzeit eines Schritts in ms. Nur Zeilen sind geschützt (Wahlen schützt wahlschutz.ts).
 * Beispiel: Zeile mit `#brett:gabel` → 600; die erste, schlichte Zeile eines Gesprächs → 300;
 * jede weitere schlichte Zeile → 250.
 */
export function schutzdauer(schritt: Dialogschritt, erster: boolean): number {
  if (schritt.art !== "zeile") return 0;
  const tags = schritt.zeile.tags;
  const mitBild = brettmarke(tags) !== null || bildpfad(tags) !== null;
  const zeile = mitBild ? BILDSCHUTZ_MS : ZEILENSCHUTZ_MS;
  return erster ? Math.max(zeile, ERSTSCHUTZ_MS) : zeile;
}

/**
 * Gesperrt, solange der Schritt noch keine `dauer` ms lang tippbar ist. Eingaben: der Schritt
 * (jeder neue beginnt die Zeit neu), die Dauer, ob eine Pause „Weiter“ schon sperrt (dann beginnt
 * die Schutzzeit erst mit ihrem Ende). Ein neuer Schritt ist schon beim ersten Zeichnen gesperrt.
 * Sonderfall: Dauer 0 sperrt nie.
 */
export function useSchrittschutz(schritt: object, dauer: number, pause: boolean): boolean {
  const aktiv = dauer > 0 && !pause;
  const [frei, setzeFrei] = useState<object | null>(null);
  useEffect(() => {
    if (!aktiv) return;
    const uhr = window.setTimeout(() => setzeFrei(schritt), dauer);
    return () => {
      window.clearTimeout(uhr);
      setzeFrei(null); // nach einer Pause im selben Schritt (Text aufgeklappt) beginnt sie neu
    };
  }, [schritt, aktiv, dauer]);
  return aktiv && frei !== schritt;
}
