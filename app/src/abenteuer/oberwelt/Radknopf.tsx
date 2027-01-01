/**
 * Fahrradknopf oben in der Leiste neben Tagebuch und Buskarte (Wunsch des Autors 9.12.2026: ein
 * kleines Fahrradsymbol statt eines großen Knopfs am Joystick). Tippen steigt ab oder auf.
 *
 * Sichtbar nur draußen mit Fahrrad (die Szene meldet das über radfahrt.ts, setzeRadVerfuegbar);
 * drinnen geht der Held ohnehin zu Fuß. Zu Fuß ist das Symbol blass. Ein Tipp schaltet den Wunsch
 * um, die Szene spielt dann Auf- oder Absteigen (heldbild.ts). Name für Vorleser und Tests:
 * „Absteigen“ oder „Aufsteigen“; der Zustand steht an `data-faehrt`. Ist eine Begleitung ohne Rad
 * dabei (Mama, radfahrt.ts ohneRad), bleibt das Symbol blass, und ein Tipp sagt kurz, warum.
 * Rolle im Gesamtbild: Teil von Kopfleiste.tsx. Im Gespräch ist er weg (radfahrt.ts, gespraech),
 * auch wenn die Leiste stehen bleibt (Spieltest 0.3.181: er lag über dem Dialogfenster).
 * Abhängigkeiten: radfahrt.ts, texte/texte.ts, joystick.css (blasses Symbol zu Fuß).
 */
import { useEffect, useState, useSyncExternalStore } from "react";
import { tSpiel } from "../texte/texte";
import { Symbol } from "../ui/Symbol";
import { beobachteRad, radlage, wechsleRad } from "./radfahrt";

/** So lange steht die Meldung „zu Fuß mit Mama“ nach einem Tipp (ms). */
const MELDUNG_MS = 3000;

/**
 * Der Knopf, oder nichts, wenn es auf dieser Karte kein Rad gibt oder ein Gespräch läuft (Wunsch des
 * Autors: der Knopf liegt nie über einem Dialogfenster; im Gespräch geht der Held ohnehin zu Fuß).
 */
export function Radknopf() {
  const lage = useSyncExternalStore(beobachteRad, radlage, radlage);
  const [meldung, setzeMeldung] = useState(false);
  useEffect(() => {
    if (!meldung) return;
    const uhr = window.setTimeout(() => setzeMeldung(false), MELDUNG_MS);
    return () => window.clearTimeout(uhr);
  }, [meldung]);
  if (!lage.verfuegbar || lage.gespraech) return null;
  // Mit einer Begleitung ohne Rad (Mama) bleibt es stehen; ein Tipp sagt, warum (12.12.2026).
  const gesperrt = lage.ohneRad !== null;
  const name = gesperrt ? tSpiel(`figur.${lage.ohneRad}.name`) : "";
  const text = gesperrt
    ? tSpiel("oberwelt.rad.gesperrt", { name })
    : tSpiel(lage.faehrt ? "oberwelt.rad.absteigen" : "oberwelt.rad.aufsteigen");
  return (
    <button
      type="button"
      className="abenteuer-tagebuchknopf abenteuer-radknopf"
      aria-label={text}
      data-testid="abenteuer-radknopf"
      data-faehrt={lage.faehrt && !gesperrt ? "ja" : "nein"}
      data-gesperrt={gesperrt ? "ja" : "nein"}
      onClick={gesperrt ? () => setzeMeldung(true) : wechsleRad}
    >
      <span className="abenteuer-leiste-zeichen">
        <Symbol name="rad" />
      </span>
      <span className="abenteuer-leiste-text" aria-hidden="true">
        {gesperrt ? tSpiel("oberwelt.rad.aufsteigen") : text}
      </span>
      {gesperrt && meldung && (
        <span className="abenteuer-radmeldung" role="status" data-testid="abenteuer-radmeldung">
          {text}
        </span>
      )}
    </button>
  );
}
