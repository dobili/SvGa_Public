/**
 * Begleitende Kamera bei geführten Wegen (Vorschlag des Autors, 3.12.2026): Lässt eine Dialogzeile
 * eine Figur mit `#gehe` laufen und wartet „Weiter“ auf sie, sieht man sonst nur den stehenden
 * Helden, und das Warten wirkt wie ein Hänger. Dann schwenkt die Kamera weich zu der Figur, begleitet
 * sie und kehrt nach ihrer Ankunft zur üblichen Gesprächsregie zurück (zum Helden; eine Zeile mit
 * `#schwenk` fährt von dort weiter).
 *
 * Diese Datei entscheidet nur, wen die Kamera begleitet. Regeln:
 * - Ein `#schwenk` der Zeile hat Vorrang: keine Begleitung.
 * - Geht der Held selbst auf einem wartenden Weg, folgt die Kamera ihm wie bisher: keine Begleitung.
 * - Wege mit `>nebenbei` lassen den Dialog nicht warten und zählen nur, wenn keine Figur wartend
 *   geht und die Zeile erzählt oder der Gehende selbst spricht (Spieltest Akt 4, 10.12.2026: „Er
 *   geht in den Saloon“ mit `>nebenbei`, die Kamera sprang zum Helden, man sah ihn nicht gehen).
 *   Dann bleibt die Kamera bei ihm, bis die nächste Zeile kommt (useBuehne.ts).
 * - Von mehreren wartenden Figuren die, die am weitesten vom Helden entfernt steht (ihr Weg ist
 *   vermutlich der längste, auf sie wartet die Zeile).
 * - Kommt mit der Zeile ein Fahrzeug an, führt fahrzeugkamera.ts die Kamera, nicht diese Datei. Dort
 *   weicht auch ein `#schwenk` der Zeile, dessen Ziel höchstens sechs Felder vom Halt liegt (Bus in
 *   Maple Falls, Cedar Creek und Ghost Town): Er soll die Ankunft zeigen, stand aber Sekunden vor der
 *   leeren Haltestelle. Die Kamera fährt dem Fahrzeug entgegen und endet am Ziel des Schwenks
 *   (Entscheidung des Hauptchats, 23.12.2026). Jeder andere `#schwenk` hat Vorrang.
 * Rolle im Gesamtbild: useBuehne.ts fragt hier, schwenkschicht.ts fährt (kamerafuehrung.ts).
 * Das Prüfwerkzeug pipeline/abenteuer/sichtbarkeit.py rechnet denselben Ausschnitt nach.
 * Abhängigkeiten: gefuehrterweg.ts (Typ der Wege), kameravoraus.ts (Typ Versatz).
 */
import type { Wegauftrag } from "./gefuehrterweg";
import type { Versatz } from "./kameravoraus";

/** Der Held heißt in `#gehe` so. */
const HELD = "held";
/** Sprecher der Erzählzeilen. */
const ERZAEHLER = "erzaehler";

/**
 * Wen die Kamera begleitet, oder null. Eingaben: Wege der Zeile, ob die Zeile ein `#schwenk` hat,
 * Lage einer Figur in Kartenpixeln (null: nicht auf der Karte), Lage des Helden.
 * Beispiel aus dem Spiel: Silicon Bay, `#gehe:victor>held` über gut 30 Felder → „victor“.
 * Sonderfälle: `#gehe:held>bigJoe` (wartend) → null; nur `>nebenbei` → die gehende Figur, wenn
 * der Erzähler oder sie selbst spricht, sonst null (die Kamera bleibt beim Sprecher).
 */
export function begleitfigur(
  wege: readonly Wegauftrag[],
  mitSchwenk: boolean,
  lage: (name: string) => Versatz | null,
  held: Versatz,
  sprecher?: string,
): string | null {
  if (mitSchwenk) return null;
  const wartend = wege.filter((w) => !w.nebenbei);
  if (wartend.some((w) => w.wer === HELD)) return null;
  if (wartend.length === 0) {
    const nebenbei = wege.filter(
      (w) =>
        w.wer !== HELD && (sprecher === undefined || sprecher === ERZAEHLER || sprecher === w.wer),
    );
    return entferntesteFigur(nebenbei, lage, held);
  }
  return entferntesteFigur(wartend, lage, held);
}

/** Von den Gehenden mit Lage auf der Karte die vom Helden entfernteste, sonst null. */
function entferntesteFigur(
  wege: readonly Wegauftrag[],
  lage: (name: string) => Versatz | null,
  held: Versatz,
): string | null {
  let beste: { name: string; abstand: number } | null = null;
  for (const weg of wege) {
    const punkt = lage(weg.wer);
    if (!punkt) continue;
    const abstand = Math.abs(punkt.x - held.x) + Math.abs(punkt.y - held.y);
    if (!beste || abstand > beste.abstand) beste = { name: weg.wer, abstand };
  }
  return beste?.name ?? null;
}
