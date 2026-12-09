/**
 * Knopf „Absteigen“ / „Aufsteigen“ neben dem Joystick (Aufgabe des Autors, 9.12.2026: echte
 * Fahrradbilder und ein Knopf zum Absteigen).
 *
 * Sichtbar nur draußen mit Fahrrad (die Szene meldet das über radfahrt.ts, setzeRadVerfuegbar);
 * drinnen geht der Held ohnehin zu Fuß. Ein Tipp schaltet den Wunsch um, die Szene spielt dann
 * Auf- oder Absteigen (heldbild.ts). Für Tests steht der Zustand an `data-faehrt`.
 * Rolle im Gesamtbild: Teil von Joystick.tsx (liegt mit ihm unten, verschwindet mit ihm im Dialog).
 * Abhängigkeiten: radfahrt.ts, texte/texte.ts, joystick.css (Lage).
 */
import { useSyncExternalStore } from "react";
import { tSpiel } from "../texte/texte";
import { beobachteRad, radlage, wechsleRad } from "./radfahrt";

/** Der Knopf, oder nichts, wenn es auf dieser Karte kein Rad gibt. */
export function Radknopf() {
  const lage = useSyncExternalStore(beobachteRad, radlage, radlage);
  if (!lage.verfuegbar) return null;
  return (
    <button
      type="button"
      className="knopf-zweit abenteuer-radknopf"
      data-testid="abenteuer-radknopf"
      data-faehrt={lage.faehrt ? "ja" : "nein"}
      onClick={wechsleRad}
    >
      {tSpiel(lage.faehrt ? "oberwelt.rad.absteigen" : "oberwelt.rad.aufsteigen")}
    </button>
  );
}
