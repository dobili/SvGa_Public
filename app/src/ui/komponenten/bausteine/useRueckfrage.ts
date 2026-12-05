/**
 * Fokus bei Rückfragen („Wirklich löschen?“): beim Öffnen auf „Abbrechen“, beim Schließen zurück
 * an den Knopf, der die Rückfrage geöffnet hat.
 *
 * Rolle im Gesamtbild: Rückfragen stehen als `role="alertdialog"` an der Stelle des Knopfes, der
 * sie öffnet (Daten löschen, Sicherung einspielen, Abbildungen abhaken, Varianten löschen). Der
 * Knopf verschwindet dabei oft; vorher landete der Fokus dann auf der Seite selbst, und wer mit
 * Tastatur oder Bildschirmleser arbeitet, musste von oben neu suchen (Prüfung rv2, 12/2026,
 * WCAG 2.4.3). „Abbrechen“ bekommt den Fokus, weil es der sichere Weg ist: Ein versehentliches
 * Enter löscht nichts.
 * Abhängigkeiten: React.
 */
import { useEffect, useRef, type RefObject } from "react";

/** Wohin der Fokus nach einem Wechsel der offenen Rückfrage geht. */
export type Fokusziel =
  { readonly art: "abbrechen" } | { readonly art: "ausloeser"; readonly kennung: string } | null;

/**
 * Entscheidet, wohin der Fokus nach einem Wechsel geht.
 *
 * Eingaben: Kennung der bisher offenen Rückfrage und der jetzt offenen (null: keine).
 * Ausgabe: „abbrechen“, sobald eine Rückfrage offen ist, „ausloeser“ mit der Kennung der eben
 * geschlossenen, sonst null.
 * Beispiel: (null, "abhaken") → abbrechen; ("abhaken", null) → Auslöser „abhaken“.
 * Sonderfall: Ein Wechsel von einer Rückfrage zur nächsten führt wieder auf „Abbrechen“.
 */
export function fokusNachWechsel(vorher: string | null, jetzt: string | null): Fokusziel {
  if (jetzt !== null) return vorher === jetzt ? null : { art: "abbrechen" };
  return vorher === null ? null : { art: "ausloeser", kennung: vorher };
}

/**
 * Fokusführung einer Rückfrage.
 *
 * Eingabe: Kennung der offenen Rückfrage oder null. Ausgabe: Verweis für „Abbrechen“ und eine
 * Funktion, die zu einer Kennung den Verweis für den auslösenden Knopf liefert.
 * Beispiel: const { abbrechen, ausloeser } = useRueckfrage(frage ? "loeschen" : null);
 * <button ref={ausloeser("loeschen")}>…</button> … <button ref={abbrechen}>Abbrechen</button>.
 * Sonderfall: Gibt es den Auslöser nach dem Schließen nicht mehr (etwa nach dem Löschen), bleibt
 * der Fokus, wo er ist; ein natives `<dialog>` gibt ihn selbst zurück.
 */
export function useRueckfrage(offen: string | null): {
  readonly abbrechen: RefObject<HTMLButtonElement | null>;
  readonly ausloeser: (kennung: string) => (knopf: HTMLButtonElement | null) => void;
} {
  const abbrechen = useRef<HTMLButtonElement>(null);
  const knoepfe = useRef(new Map<string, HTMLButtonElement>());
  const vorher = useRef<string | null>(null);
  useEffect(() => {
    const ziel = fokusNachWechsel(vorher.current, offen);
    vorher.current = offen;
    if (ziel === null) return;
    // Erst nach allen Effekten dieses Durchgangs: Ein umgebendes natives <dialog> setzt beim
    // Öffnen (showModal im Effekt des Elternteils, der nach diesem läuft) den Fokus selbst.
    queueMicrotask(() => {
      if (ziel.art === "abbrechen") abbrechen.current?.focus();
      else knoepfe.current.get(ziel.kennung)?.focus();
    });
  }, [offen]);
  const ausloeser = (kennung: string) => (knopf: HTMLButtonElement | null) => {
    if (knopf) knoepfe.current.set(kennung, knopf);
    else if (knoepfe.current.get(kennung)?.isConnected === false) knoepfe.current.delete(kennung);
  };
  return { abbrechen, ausloeser };
}
