/**
 * Die Blase der Partiebesprechung (Besprechung.tsx) mit fester Höhe (Wunsch des Autors,
 * 8.12.2026): Ambrose bleibt oben stehen, auch an Halbzügen ohne eigenen Satz, damit das Brett
 * beim Blättern nie springt.
 *
 * Wie: Die Blase legt den längsten Satz der Besprechung unsichtbar unter den sichtbaren Text
 * (gleiche Rasterzelle). So richtet sich die Höhe nach diesem Satz, hoch höchstens sechs Zeilen
 * (besprechung.css, längere Sätze rollen in der Blase). Quer hält das Maß vier Zeilen frei, ein längerer
 * Satz lässt die Blase wachsen, und die Spalte rollt; mit jedem neuen Satz steht sie wieder oben. Ohne
 * eigenen Satz steht gedämpft der Zug in Worten („12. Sf3“) oder „…“ da, mit Porträt.
 * Rolle im Gesamtbild: nur von Besprechung.tsx benutzt. Abhängigkeiten: dialog/Portraet.tsx,
 * regeln/abwesenheit.ts, texte/texte.ts.
 */
import { useEffect, useRef } from "react";
import { Portraet } from "../dialog/Portraet";
import { AMBROSE } from "../regeln/abwesenheit";
import { tSpiel } from "../texte/texte";
import { RUHIGE_ZEILE } from "./besprechungstexte";

/**
 * Die Sprechblase über dem Brett: mit Ambrose als Geist mit Porträt, sonst als Notiz.
 * Eingaben: `text` (Satz an dieser Stelle, leer ohne Satz), `ruhig` (Zeile ohne Satz),
 * `mass` (längster Satz, legt die Höhe fest), `mitAmbrose`.
 */
export function Besprechungsblase(props: {
  readonly text: string;
  readonly ruhig: string;
  readonly mass: string;
  readonly mitAmbrose: boolean;
}) {
  const { text, ruhig, mass, mitAmbrose } = props;
  const zeile = text || ruhig || RUHIGE_ZEILE;
  const blase = useRef<HTMLDivElement>(null);
  // Wer im langen Satz gerollt hat, sieht den nächsten sonst nicht (quer, Prüfer 25.12.2026).
  useEffect(() => {
    const spalte = blase.current?.closest(".abenteuer-partie-seite");
    if (spalte) spalte.scrollTop = 0;
  }, [zeile]);
  return (
    <div
      ref={blase}
      className="abenteuer-besprechung-blase"
      data-erscheinung={mitAmbrose ? "geist" : "notiz"}
      data-ruhig={text ? undefined : "ja"}
      data-testid="abenteuer-besprechung-blase"
    >
      {mitAmbrose && <Portraet sprecher={AMBROSE} stimmung={null} zeile={zeile} />}
      <div className="abenteuer-besprechung-zeilen">
        <p className="abenteuer-besprechung-mass" aria-hidden="true" data-testid="besprechung-mass">
          {mitAmbrose && <strong>{tSpiel(`figur.${AMBROSE}.name`)}</strong>} {mass}
        </p>
        <p role="status" aria-live="polite">
          {mitAmbrose && <strong>{tSpiel(`figur.${AMBROSE}.name`)}</strong>}{" "}
          <span className="abenteuer-besprechung-satz">{zeile}</span>
        </p>
      </div>
    </div>
  );
}
