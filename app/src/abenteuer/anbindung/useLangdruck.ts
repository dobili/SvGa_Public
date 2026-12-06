/**
 * Langdruck auf einer Karte (Wunsch des Autors, 6.12.2026: „Wenn man die Erklärung dann später
 * gerne noch einmal haben möchte, muss man die Karte gedrückt halten.“).
 *
 * Rolle im Gesamtbild: Die Spielkarte (anbindung/Spielkarte.tsx) hängt diese Griffe an ihren Knopf.
 * Ein Finger, der LANGDRUCK_MS still liegt, ruft `beiLangdruck`; der Tipp danach zählt nicht (die
 * Karte wird nicht gespielt und nicht ins Deck gelegt). Wer wischt (mehr als WACKELN_PX), wischt:
 * der Fächer rollt, nichts geschieht. Das Kontextmenü (rechte Maustaste, Menütaste der Tastatur,
 * Umschalt+F10, auf Android auch der lange Finger) öffnet dasselbe; so geht es ohne Finger und für
 * Vorleseprogramme. Kurze Rückmeldung: `gedrueckt` (für den Stil, die Karte hebt sich und ein
 * goldener Balken läuft voll) und ein kurzes Zittern, wo das Gerät es kann.
 * Abhängigkeiten: React.
 */
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";

/** So lange muss der Finger liegen (Auftrag: etwa eine halbe Sekunde). */
export const LANGDRUCK_MS = 500;
/** So weit darf er wackeln, ohne dass es als Wischen gilt. */
const WACKELN_PX = 10;
/** Kurzes Zittern als Rückmeldung (nur Geräte, die es können). */
const ZITTERN_MS = 12;
/** Hauptknopf der Maus und jeder Finger. */
const HAUPTKNOPF = 0;

/** Die Griffe für den Knopf und ob er gerade gedrückt gehalten wird. */
export interface Langdruckgriffe {
  readonly gedrueckt: boolean;
  readonly griffe: {
    readonly onPointerDown: (e: PointerEvent<HTMLElement>) => void;
    readonly onPointerMove: (e: PointerEvent<HTMLElement>) => void;
    readonly onPointerUp: () => void;
    readonly onPointerCancel: () => void;
    readonly onPointerLeave: () => void;
    readonly onContextMenu: (e: MouseEvent<HTMLElement>) => void;
    readonly onClickCapture: (e: MouseEvent<HTMLElement>) => void;
    readonly onKeyDown: () => void;
  };
}

/**
 * Langdruck und Kontextmenü für ein Element. `beiLangdruck` null: nichts (die Griffe sind still).
 * Beispiel: const { griffe } = useLangdruck(() => zeigeLehre("fingerzeig")); <button {...griffe}>.
 */
export function useLangdruck(beiLangdruck: (() => void) | null): Langdruckgriffe {
  const [gedrueckt, setzeGedrueckt] = useState(false);
  const uhr = useRef<number | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  // Hat der Langdruck schon ausgelöst? Dann verschluckt der folgende Tipp sich.
  const ausgeloest = useRef(false);
  const rueckruf = useRef(beiLangdruck);
  useEffect(() => {
    rueckruf.current = beiLangdruck;
  }, [beiLangdruck]);
  const halt = () => {
    if (uhr.current !== null) window.clearTimeout(uhr.current);
    uhr.current = null;
    start.current = null;
    setzeGedrueckt(false);
  };
  useEffect(() => halt, []);
  const loese = () => {
    halt();
    ausgeloest.current = true;
    navigator.vibrate?.(ZITTERN_MS);
    rueckruf.current?.();
  };
  return {
    gedrueckt,
    griffe: {
      onPointerDown: (e) => {
        ausgeloest.current = false;
        if (!rueckruf.current || e.button !== HAUPTKNOPF) return;
        start.current = { x: e.clientX, y: e.clientY };
        setzeGedrueckt(true);
        uhr.current = window.setTimeout(loese, LANGDRUCK_MS);
      },
      onPointerMove: (e) => {
        const s = start.current;
        if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) > WACKELN_PX) halt();
      },
      onPointerUp: halt,
      onPointerCancel: halt,
      onPointerLeave: halt,
      onContextMenu: (e) => {
        if (!rueckruf.current) return;
        // Kein Menü des Browsers über der Karte; schon ausgelöst (Android): nicht doppelt.
        e.preventDefault();
        if (!ausgeloest.current) loese();
      },
      onClickCapture: (e) => {
        if (!ausgeloest.current) return;
        ausgeloest.current = false;
        e.preventDefault();
        e.stopPropagation();
      },
      // Eine Taste danach (Eingabe, Leertaste) ist ein neuer Tipp, kein Rest des Langdrucks.
      onKeyDown: () => {
        ausgeloest.current = false;
      },
    },
  };
}
