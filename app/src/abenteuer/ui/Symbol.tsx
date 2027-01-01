/**
 * Ein Menüsymbol des Spiels: 32 × 32 Punkte, in ganzen Vielfachen gezeigt, ohne Glättung.
 *
 * Warum (Wunsch des Autors, 28.12.2026): Symbole statt Text, feiner gezeichnet, aber in Pixeloptik; die
 * Emojis der Knopfleiste sahen auf jedem Gerät anders aus. Alle Symbole liegen auf einem Bogen
 * (menuesymbole.png), den pipeline/abenteuer/menuesymbole.py zeichnet; menuesymbole.json nennt die Folge.
 * Ein Symbol ist nur Bild (aria-hidden): Den Namen trägt der Knopf.
 * Beispiel: <Symbol name="speichern" /> → Diskette in 32 px.
 */
import type { CSSProperties } from "react";
import namen from "./menuesymbole.json";
import bogen from "./menuesymbole.png";
import "./symbol.css";

/** Namen aller Symbole in der Ordnung des Bogens. */
export type Symbolname =
  | "menue"
  | "tagebuch"
  | "springer"
  | "fahrkarte"
  | "rad"
  | "weiter"
  | "speichern"
  | "laden"
  | "einstellungen"
  | "hilfe"
  | "info"
  | "haus"
  | "tuer"
  | "wegweiser"
  | "melden"
  | "recht"
  | "neuplus"
  | "ton"
  | "stumm"
  | "musik"
  | "geraeusche"
  | "untertitel"
  | "joysticklinks"
  | "joystickrechts"
  | "ambrose"
  | "herunterladen"
  | "loeschen"
  | "zurueck"
  | "schliessen"
  | "aufgaben"
  | "geschichte"
  | "clubs"
  | "karten"
  | "gegner"
  | "funde"
  | "sammlung"
  | "notizen"
  | "partien"
  | "joysticklinksquer"
  | "joystickrechtsquer"
  | "mapleFalls"
  | "cedarCreek"
  | "riverton"
  | "lockport"
  | "ironwood"
  | "siliconBay"
  | "portDelacroix"
  | "desertSprings"
  | "summitCity"
  | "crossroads"
  | "pinewoodCamp"
  | "ghostTown"
  | "capitalArena";

const JE_REIHE = 8;

/**
 * Das Wahrzeichen einer Stadt (Kennung aus orte.json) oder der Wegweiser, wenn sie noch keins hat.
 * Beispiel: „mapleFalls“ → Ahornblatt. Warum: Rückmeldung des Autors zum Reisefenster, 28.12.2026.
 */
export function Ortszeichen({ ort }: { readonly ort: string }) {
  return <Symbol name={namen.includes(ort) ? (ort as Symbolname) : "wegweiser"} />;
}

/** Das Symbol; `mal` vergrößert es ganzzahlig (1 = 32 px). */
export function Symbol({ name, mal = 1 }: { readonly name: Symbolname; readonly mal?: 1 | 2 }) {
  const i = namen.indexOf(name);
  const stil = {
    "--symbol-spalte": i % JE_REIHE,
    "--symbol-reihe": Math.floor(i / JE_REIHE),
    "--symbol-mal": mal,
    backgroundImage: `url(${bogen})`,
  } as CSSProperties;
  return <span className="spielsymbol" data-symbol={name} style={stil} aria-hidden="true" />;
}
