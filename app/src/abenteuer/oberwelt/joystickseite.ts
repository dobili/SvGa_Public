/**
 * Seite des Joysticks im Querformat für die Kamera (Wahl im Spielmenü, 25.12.2026).
 *
 * Warum: Der Joystick deckt quer mehr zu als der Aktionsknopf gegenüber. Die Kamera hält den Helden in der
 * Mitte der freien Fläche (kamera.ts) und muss deshalb wissen, auf welcher Seite er steht.
 * Rolle im Gesamtbild: Zustand für oberwelt/kameraregie.ts, Hook, den
 * textspalte.ts für die Oberwelt mit aufruft. Abhängigkeiten: app/einstellungen.ts, React.
 */
import { useEffect } from "react";
import { useEinstellungen } from "../../app/einstellungen";

let rechts = false;

/** Steht der Joystick im Querformat rechts? */
export function joystickQuerRechts(): boolean {
  return rechts;
}

/** Führt die Wahl mit; ändert sie sich, richtet sich die Kamera gleich neu ein. */
export function useJoystickseite(passeKameraAn: () => void): void {
  const { abenteuersteuerkreuzquer } = useEinstellungen();
  useEffect(() => {
    const neu = abenteuersteuerkreuzquer === "rechts";
    if (neu === rechts) return;
    rechts = neu;
    passeKameraAn();
    // Nur bei einer neuen Wahl; der Rückruf ist je Zeichnen neu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abenteuersteuerkreuzquer]);
}
