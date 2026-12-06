/**
 * Der Kartenfächer (docs/spiel/29_Tischgespraech.md, Abschnitt Kartenfächer): die Karten unter dem
 * Brett in der Partie und in der Deckwahl.
 *
 * Rolle im Gesamtbild: Rahmen um die Karten (anbindung/Spielkarte.tsx). Er bestimmt nur, wie sie
 * liegen; was eine Karte zeigt und was ein Tipp tut, geben Kartenleiste und Deckwahl vor.
 * Zwei Lagen:
 * - „wischen“ (Deckwahl, viele Karten): waagerecht nebeneinander, zum Durchwischen mit Einrasten.
 * - „hand“ (Partie, Wunsch des Autors 6.12.2026): Die Karten der Hand liegen nebeneinander, solange
 *   sie bequem passen, sonst als Fächer, überlappend und leicht gedreht (anbindung/faecherlage.ts).
 *   Der Fächer misst dafür seine Breite (ResizeObserver); hoch wie quer entscheidet nur sie.
 *   Die herausgehobene Karte (`gehoben`) hebt sich aus dem Fächer.
 * Warum eine Liste: Der Vorleser sagt „Liste, 3 Einträge“ und dann je Karte Name und Zustand.
 * Der Fächer wird nie breiter als die Spalte, damit das Brett seine Größe behält.
 * Abhängigkeiten: React, anbindung/faecherlage.ts, Stil in spielkarte.css und kartenhand.css.
 */
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { faecherlage } from "./faecherlage";

/** Eine Karte im Fächer: Schlüssel für React und die fertige Karte. */
export interface Faecherkarte {
  readonly kennung: string;
  readonly karte: ReactNode;
}

/** Die innere Breite eines Elements, nachgeführt bei jeder Größenänderung (0 vor dem Messen). */
function useBreite(element: HTMLElement | null): number {
  const [breite, setzeBreite] = useState(0);
  useEffect(() => {
    if (!element) return undefined;
    const miss = () => {
      const stil = getComputedStyle(element);
      const rand = parseFloat(stil.paddingLeft) + parseFloat(stil.paddingRight);
      setzeBreite(Math.max(0, element.clientWidth - (Number.isNaN(rand) ? 0 : rand)));
    };
    miss();
    if (typeof ResizeObserver === "undefined") return undefined;
    const beobachter = new ResizeObserver(miss);
    beobachter.observe(element);
    return () => beobachter.disconnect();
  }, [element]);
  return breite;
}

/**
 * Die Reihe der Karten. `beschriftung` nennt die Liste für Vorleser („Deine Karten“); `lage`
 * „wischen“ (Vorgabe) oder „hand“; `gehoben` die Kennung der Karte, die gerade herausgehoben ist.
 * Beispiel: <Kartenfaecher beschriftung="Deine Karten" lage="hand" karten={[{kennung, karte}]} />.
 */
export function Kartenfaecher({
  beschriftung,
  karten,
  testid,
  lage = "wischen",
  gehoben = null,
}: {
  readonly beschriftung: string;
  readonly karten: readonly Faecherkarte[];
  readonly testid?: string;
  readonly lage?: "wischen" | "hand";
  readonly gehoben?: string | null;
}) {
  const [liste, setzeListe] = useState<HTMLUListElement | null>(null);
  const breite = useBreite(lage === "hand" ? liste : null);
  const hand = lage === "hand" && breite > 0 ? faecherlage(breite, karten.length) : null;
  const stil = hand
    ? ({ "--karte": `${hand.karte}px`, "--schritt": `${hand.schritt}px` } as CSSProperties)
    : undefined;
  return (
    <ul
      // Die Liste merkt sich ihr Element über den Rückruf (stabil): So misst sie ab dem Einhängen.
      ref={setzeListe}
      className="abenteuer-faecher"
      aria-label={beschriftung}
      data-testid={testid}
      data-lage={hand?.art}
      data-anzahl={karten.length}
      style={stil}
    >
      {karten.map((k, i) => {
        const l = hand?.lagen[i];
        const kartenstil = l
          ? ({
              "--winkel": `${l.winkel}deg`,
              "--hub": `${l.hub}px`,
              zIndex: i + 1,
            } as CSSProperties)
          : undefined;
        return (
          <li key={k.kennung} style={kartenstil} data-gehoben={gehoben === k.kennung || undefined}>
            {k.karte}
          </li>
        );
      })}
    </ul>
  );
}
