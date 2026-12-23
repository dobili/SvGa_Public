/**
 * Tonprotokoll: die letzten Ereignisse rund um die Musik, nur auf dem Gerät.
 *
 * Warum (Befund des Autors, 23.12.2026, iPhone mit Bluetooth-Kopfhörern: „die Musik setzt aus nach
 * Partien oder Schachrätseln“): In den Testbrowsern lief sie immer. Setzt sie noch einmal aus, zeigt
 * das Protokoll auf der Aufgabenseite, was vorher geschah: Zustand und Uhr des Tonerzeugers,
 * Tonsitzung, was klingen soll und was läuft, Fehler beim Laden, Eingriffe des Wächters.
 * Rolle im Gesamtbild: tonspieler, tonvorrat, tonuebergabe und tonwache vermerken; Anzeige in
 * anbindung/Tonprotokoll.tsx. Es überlebt ein Neuladen (Gerätespeicher) und wird nie verschickt.
 * Abhängigkeiten: app/merker.ts, app/sichtbareAnsicht.ts.
 */
import { liesMerker, schreibeMerker } from "../../app/merker";
import { sichtbareZusatzansicht } from "../../app/sichtbareAnsicht";

/** So viele Ereignisse bleiben, die ältesten fallen heraus. */
export const HOECHSTENS = 60;
const MERKER = "tonprotokoll";

/** Lage des Tons im Augenblick eines Ereignisses. */
export interface Tonstand {
  /** Zustand des Tonerzeugers („running“, „suspended“, „interrupted“ …) und seine Uhr (Sekunden). */
  readonly zustand: string;
  readonly uhr: number;
  /** Was klingen soll und was spielt; null für Stille. */
  readonly soll: string | null;
  readonly spielt: string | null;
}

/** Fragt den Stand ab; tonregie.ts meldet ihn an (so hängt dieses Modul von nichts im Ton ab). */
let standJetzt: () => Tonstand | null = () => null;

/** Meldet an, woher der Tonstand kommt. */
export function setzeTonstand(frage: () => Tonstand | null): void {
  standJetzt = frage;
}

/** Die Tonsitzung des Browsers (Safari ab 16.4), sonst „–“. */
function sitzung(): string {
  if (typeof navigator === "undefined") return "–";
  return (navigator as Navigator & { audioSession?: { type?: string } }).audioSession?.type ?? "–";
}

let zeilen: string[] | null = null;

function geladen(): string[] {
  // Ohne Browser (Tests) nur im Speicher.
  zeilen ??= (typeof window === "undefined" ? "" : (liesMerker(MERKER) ?? ""))
    .split("\n")
    .filter(Boolean);
  return zeilen;
}

/**
 * Vermerkt ein Ereignis mit Uhrzeit, Ansicht und Tonstand.
 * Beispiel: vermerke("laden gescheitert musik/riverton.m4a") → „21:04:11 abenteuer | running
 * 83.2 s | playback | soll riverton, spielt nichts | laden gescheitert musik/riverton.m4a“.
 */
export function vermerke(ereignis: string): void {
  const s = standJetzt();
  const ton = s ? `${s.zustand} ${s.uhr.toFixed(1)} s` : "kein Tonerzeuger";
  const musik = `soll ${s?.soll ?? "nichts"}, spielt ${s?.spielt ?? "nichts"}`;
  const zeit = new Date().toLocaleTimeString("de-DE");
  const ansicht = sichtbareZusatzansicht() ?? "App";
  const liste = geladen();
  liste.push(`${zeit} ${ansicht} | ${ton} | ${sitzung()} | ${musik} | ${ereignis}`);
  liste.splice(0, Math.max(0, liste.length - HOECHSTENS));
  if (typeof window !== "undefined") schreibeMerker(MERKER, liste.join("\n"));
}

/** Das Protokoll als Text, ältestes Ereignis zuerst; leer, wenn noch nichts geschah. */
export function tonprotokoll(): string {
  return geladen().join("\n");
}
