/**
 * Sonnenstandsanzeige oben links in der Welt (Wunsch des Autors, 30.11.2026): ein kleines
 * Pixelbild einer Landschaft, über der Sonne oder Mond ihre Bahn ziehen; keine Ziffern. Seit dem
 * Abend desselben Tages (Wunsch des Autors: „grafisch schöner, realistischer“) mit Himmelsverlauf,
 * Wolken, Hügeln, Tannen und Häuschen, Sonne mit Glanz und Mond mit Phase (sonnenbild.ts).
 * Antippen zeigt kurz die Tageszeit in Worten und was die Leute gerade tun („Später Nachmittag:
 * Viele machen jetzt Feierabend.“); derselbe Satz ist der zugängliche Name.
 *
 * Lage: In der Reihe oben links nach Menü und Tagebuch (Wunsch des Autors, 30.11.2026: „alles
 * immer links oben“; Kopfleiste.tsx, bedienung.css). Im Dialog (auch bei Szenenbildern) blendet
 * es aus: Die Uhr steht dort still, und die Fläche gehört dem Gespräch. In Erinnerungen (Ambroses
 * Zeit) zeigt die Oberwelt die Kopfleiste und damit auch diese Anzeige nicht.
 * Darstellung: Jeder Bildpunkt wird ein Rechteck im SVG; gleiche Farben einer Zeile fasst
 * `streifen` zusammen (gut 150 statt 608 Rechtecke). Das Bild rechnet nur neu, wenn sich die
 * Lage merklich ändert (alle fünf Spielminuten).
 * Rolle im Gesamtbild: Teil der Kopfleiste (Kopfleiste.tsx); Rahmen in sonnenstand.css.
 * Abhängigkeiten: sonnenstand.ts, sonnenbild.ts.
 */
import { useEffect, useMemo, useState } from "react";
import "./sonnenstand.css";
import { BILD_BREITE, BILD_HOEHE, sonnenbild, streifen, type Sonnenbild } from "./sonnenbild";
import { cssFarbe, sonnenlage, tageszeitInWorten } from "./sonnenstand";

/** So lange steht die Blase nach dem Antippen (ms). */
const BLASE_MS = 4000;
/** So viele Spielminuten gilt ein Bild (die Sonne braucht gut eine halbe Stunde je Bildpunkt). */
const BILDSCHRITT_MINUTEN = 5;
/** Sternfarbe. */
const STERN = "#fff8e0";

/** Das Pixelbild; Sterne obenauf, damit sie funkeln können (sonnenstand.css). */
function Fenster({ bild }: { readonly bild: Sonnenbild }) {
  return (
    <svg
      viewBox={`0 0 ${BILD_BREITE} ${BILD_HOEHE}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      focusable="false"
    >
      {streifen(bild.punkte).map((s) => (
        <rect
          key={`${s.x}-${s.y}`}
          x={s.x}
          y={s.y}
          width={s.breite}
          height={1}
          fill={cssFarbe(s.farbe)}
        />
      ))}
      {bild.sterne.map((s) => (
        <rect
          key={`stern-${s.x}-${s.y}`}
          className={s.funkelt ? "abenteuer-sonnenstand-funkeln" : undefined}
          x={s.x}
          y={s.y}
          width={1}
          height={1}
          fill={STERN}
          opacity={s.deckkraft}
        />
      ))}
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
  const schritt = Math.floor(spielminute / BILDSCHRITT_MINUTEN) * BILDSCHRITT_MINUTEN;
  const lage = useMemo(() => sonnenlage(schritt), [schritt]);
  const bild = useMemo(() => sonnenbild(lage), [lage]);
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
        <Fenster bild={bild} />
      </button>
      {blase && (
        <p className="abenteuer-sonnenstand-blase" role="status">
          {tageszeitInWorten(lage, "uhr.sonnenstand.blase")}
        </p>
      )}
    </div>
  );
}
