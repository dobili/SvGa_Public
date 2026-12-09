/**
 * Fahrradknopf oben in der Leiste neben Tagebuch und Buskarte (Wunsch des Autors 9.12.2026: ein
 * kleines Fahrradsymbol statt eines großen Knopfs am Joystick). Tippen steigt ab oder auf.
 *
 * Sichtbar nur draußen mit Fahrrad (die Szene meldet das über radfahrt.ts, setzeRadVerfuegbar);
 * drinnen geht der Held ohnehin zu Fuß. Zu Fuß ist das Symbol blass. Ein Tipp schaltet den Wunsch
 * um, die Szene spielt dann Auf- oder Absteigen (heldbild.ts). Name für Vorleser und Tests:
 * „Absteigen“ oder „Aufsteigen“; der Zustand steht an `data-faehrt`.
 * Rolle im Gesamtbild: Teil von Kopfleiste.tsx. Im Gespräch ist er weg (radfahrt.ts, gespraech),
 * auch wenn die Leiste stehen bleibt (Spieltest 0.3.181: er lag über dem Dialogfenster).
 * Abhängigkeiten: radfahrt.ts, texte/texte.ts, joystick.css (blasses Symbol zu Fuß).
 */
import { useSyncExternalStore } from "react";
import { tSpiel } from "../texte/texte";
import { beobachteRad, radlage, wechsleRad } from "./radfahrt";

/**
 * Der Knopf, oder nichts, wenn es auf dieser Karte kein Rad gibt oder ein Gespräch läuft (Wunsch des
 * Autors: der Knopf liegt nie über einem Dialogfenster; im Gespräch geht der Held ohnehin zu Fuß).
 */
export function Radknopf() {
  const lage = useSyncExternalStore(beobachteRad, radlage, radlage);
  if (!lage.verfuegbar || lage.gespraech) return null;
  const text = tSpiel(lage.faehrt ? "oberwelt.rad.absteigen" : "oberwelt.rad.aufsteigen");
  return (
    <button
      type="button"
      className="abenteuer-tagebuchknopf abenteuer-radknopf"
      aria-label={text}
      data-testid="abenteuer-radknopf"
      data-faehrt={lage.faehrt ? "ja" : "nein"}
      onClick={wechsleRad}
    >
      <span className="abenteuer-leiste-zeichen" aria-hidden="true">
        🚲
      </span>
      <span className="abenteuer-leiste-text" aria-hidden="true">
        {text}
      </span>
    </button>
  );
}
