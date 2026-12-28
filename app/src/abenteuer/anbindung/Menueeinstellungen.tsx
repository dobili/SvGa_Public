/**
 * Einstellungen im Spielmenü: Seite des Steuerkreuzes, Ambrose am Brett und Ton. Tageszeit und Warten
 * stehen seit dem 28.12.2026 im Zeitfenster des Sonnenstands (oberwelt/Warteauswahl.tsx).
 * Abhängigkeiten: Steuerkreuzwahl.tsx, Ambrosewahl.tsx, Tonregler.tsx.
 */
import { Ambrosewahl } from "./Ambrosewahl";
import { Steuerkreuzwahl } from "./Steuerkreuzwahl";
import { Tonregler } from "./Tonregler";

/** Steuerkreuz, Ambrose am Brett und Ton. */
export function Menueeinstellungen() {
  return (
    <>
      <Steuerkreuzwahl />
      <Ambrosewahl />
      <Tonregler />
    </>
  );
}
