/**
 * Einstellungen im Spielmenü als Zeilen: Ton, Joystick je Lage des Handys, Ambrose am Brett und ganz am
 * Ende „Spielpaket löschen“ mit Rückfrage (Wunsch des Autors, 28.12.2026).
 * Tageszeit und Warten stehen im Zeitfenster des Sonnenstands (oberwelt/Warteauswahl.tsx).
 * Abhängigkeiten: Tonregler.tsx, Steuerkreuzwahl.tsx, Ambrosewahl.tsx, Paketloeschknopf.tsx.
 */
import { Ambrosewahl } from "./Ambrosewahl";
import { Paketloeschknopf } from "./Paketloeschknopf";
import { Steuerkreuzwahl } from "./Steuerkreuzwahl";
import { Tonregler } from "./Tonregler";

/** Alle Einstellungen des Spiels; `beiLoeschen` löscht das Spielpaket vom Gerät. */
export function Menueeinstellungen({ beiLoeschen }: { readonly beiLoeschen: () => void }) {
  return (
    <>
      <Tonregler />
      <Steuerkreuzwahl />
      <Ambrosewahl />
      <Paketloeschknopf beiLoeschen={beiLoeschen} />
    </>
  );
}
