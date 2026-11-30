/**
 * Sonnenstandsanzeige oben links in der Welt (Wunsch des Autors, 30.11.2026): ein kleines
 * Pixelfenster mit Himmel, Horizont und gepunktetem Bogen, auf dem Sonne oder Mond wandert;
 * keine Ziffern. Antippen zeigt kurz die Tageszeit in Worten und was die Leute gerade tun
 * („Später Nachmittag: Viele machen jetzt Feierabend.“); derselbe Satz ist der zugängliche Name.
 *
 * Warum oben links: Dort liegt in der freien Welt kein Knopf (Menü und Tagebuch unten,
 * Münzen oben rechts, Meldungen und Ortsschild erst unter der obersten Reihe, bedienung.css).
 * Im Dialog (auch bei Szenenbildern) blendet es aus: Die Uhr steht dort still, und oben rechts
 * liegen dann Tagebuch und Menü. In Erinnerungen (Ambroses Zeit) zeigt die Oberwelt die
 * Kopfleiste und damit auch diese Anzeige nicht.
 * Rolle im Gesamtbild: Teil der Kopfleiste (Kopfleiste.tsx); Lage und Rahmen in sonnenstand.css.
 * Abhängigkeiten: sonnenstand.ts.
 */
import { useEffect, useState } from "react";
import "./sonnenstand.css";
import { cssFarbe, sonnenlage, tageszeitInWorten, type Sonnenlage } from "./sonnenstand";

/** So lange steht die Blase nach dem Antippen (ms). */
const BLASE_MS = 4000;
/** Bildpunkte des Fensters (viewBox): Breite, Höhe, Horizont, Mitte und Halbmesser des Bogens. */
const BREITE = 20;
const HOEHE = 14;
const HORIZONT = 11;
const MITTE_X = 10;
const HALBMESSER = 8;
/** Punkte des Bogens (gepunktet, jeder zweite Schritt). */
const BOGENPUNKTE = 9;
/** Sterne bei Nacht (feste Pixel). */
const STERNE: readonly (readonly [number, number])[] = [
  [3, 2],
  [15, 1],
  [17, 5],
  [6, 6],
];
const BODEN_TAG = "#2f5e3b";
const BODEN_NACHT = "#14251a";
const SONNE = "#f5c542";
const SONNE_KERN = "#fff1b0";
const MOND = "#f5f0e6";
const BOGEN = "rgba(255, 255, 255, 0.5)";

/** Punkt auf dem Bogen zum Anteil (0 links am Horizont, 1 rechts). */
function aufDemBogen(anteil: number): { readonly x: number; readonly y: number } {
  const winkel = Math.PI * (1 - anteil);
  return {
    x: Math.round(MITTE_X + HALBMESSER * Math.cos(winkel)),
    y: Math.round(HORIZONT - HALBMESSER * Math.sin(winkel)),
  };
}

/** Sonne als Pixelscheibe (5 × 5 ohne Ecken, mit hellem Kern) oder Mond als Sichel. */
function Koerper({ lage }: { readonly lage: Sonnenlage }) {
  const { x, y } = aufDemBogen(lage.anteil);
  if (lage.koerper === "sonne") {
    return (
      <g data-koerper="sonne">
        <rect x={x - 1} y={y - 2} width={3} height={5} fill={SONNE} />
        <rect x={x - 2} y={y - 1} width={5} height={3} fill={SONNE} />
        <rect x={x} y={y} width={1} height={1} fill={SONNE_KERN} />
      </g>
    );
  }
  // Sichel wie ein „C“: links drei Punkte hoch, oben und unten je zwei.
  return (
    <g data-koerper="mond">
      <rect x={x - 2} y={y - 1} width={1} height={3} fill={MOND} />
      <rect x={x - 1} y={y - 2} width={2} height={1} fill={MOND} />
      <rect x={x - 1} y={y + 2} width={2} height={1} fill={MOND} />
    </g>
  );
}

/** Das Pixelfenster. */
function Fenster({ lage }: { readonly lage: Sonnenlage }) {
  const nacht = lage.koerper === "mond";
  const bogen = Array.from({ length: BOGENPUNKTE }, (_, i) => aufDemBogen(i / (BOGENPUNKTE - 1)));
  return (
    <svg
      viewBox={`0 0 ${BREITE} ${HOEHE}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      <rect width={BREITE} height={HOEHE} fill={cssFarbe(lage.himmel)} />
      {nacht &&
        STERNE.map(([sx, sy]) => (
          <rect key={`${sx}-${sy}`} x={sx} y={sy} width={1} height={1} fill={MOND} />
        ))}
      {bogen.map((p, i) => (
        <rect key={i} x={p.x} y={p.y} width={1} height={1} fill={BOGEN} />
      ))}
      <Koerper lage={lage} />
      <rect
        y={HORIZONT}
        width={BREITE}
        height={HOEHE - HORIZONT}
        fill={nacht ? BODEN_NACHT : BODEN_TAG}
      />
    </svg>
  );
}

/** Anzeige zur Spielminute; Antippen zeigt die Blase für einige Sekunden. */
export function Sonnenstand({ spielminute }: { readonly spielminute: number }) {
  const [blase, setzeBlase] = useState(false);
  useEffect(() => {
    if (!blase) return;
    const zeit = window.setTimeout(() => setzeBlase(false), BLASE_MS);
    return () => window.clearTimeout(zeit);
  }, [blase]);
  const lage = sonnenlage(spielminute);
  return (
    <div
      className="abenteuer-sonnenstand"
      data-abschnitt={lage.abschnitt}
      data-koerper={lage.koerper}
    >
      <button
        type="button"
        className="abenteuer-sonnenstand-knopf"
        aria-label={tageszeitInWorten(lage, "uhr.sonnenstand")}
        onClick={() => setzeBlase((offen) => !offen)}
        data-testid="abenteuer-sonnenstand"
      >
        <Fenster lage={lage} />
      </button>
      {blase && (
        <p className="abenteuer-sonnenstand-blase" role="status">
          {tageszeitInWorten(lage, "uhr.sonnenstand.blase")}
        </p>
      )}
    </div>
  );
}
