/**
 * Sonnenstandsanzeige oben links in der Welt (Wunsch des Autors, 30.11.2026): ein kleines
 * Pixelbild einer Landschaft, über der Sonne oder Mond ihre Bahn ziehen; keine Ziffern. Seit dem
 * Abend desselben Tages (Wunsch des Autors: „grafisch schöner, realistischer“) mit Himmelsverlauf,
 * Wolken, Hügeln, Tannen und Häuschen, Sonne mit Glanz und Mond mit Phase (sonnenbild.ts).
 * Antippen öffnet das Zeitfenster: großes Bild, Tageszeit in Worten, was die Leute gerade tun, und
 * Warten (Wunsch des Autors, 28.12.2026: „Die Optionen zum warten passen übrigens besser zur
 * Sonnenstandsanzeige als in das Einstellungsmenü“; Warteauswahl.tsx). Bis dahin stand hier eine Blase.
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
import { useMemo } from "react";
import "./sonnenstand.css";
import { BILD_BREITE, BILD_HOEHE, sonnenbild, streifen, type Sonnenbild } from "./sonnenbild";
import { cssFarbe, sonnenlage, tageszeitInWorten } from "./sonnenstand";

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

/** Das Himmelsbild zu einer Spielminute (Kopfleiste, Zeitfenster und seine Knöpfe, Warteauswahl.tsx). */
export function Himmelsbild({ spielminute }: { readonly spielminute: number }) {
  const schritt = Math.floor(spielminute / BILDSCHRITT_MINUTEN) * BILDSCHRITT_MINUTEN;
  const bild = useMemo(() => sonnenbild(sonnenlage(schritt)), [schritt]);
  return <Fenster bild={bild} />;
}

/** Anzeige zur Spielminute; Antippen öffnet das Zeitfenster (`beiKlick`, useWarten.tsx). */
export function Sonnenstand({
  spielminute,
  beiKlick,
}: {
  readonly spielminute: number;
  readonly beiKlick: () => void;
}) {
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
        aria-haspopup="dialog"
        onClick={beiKlick}
        data-testid="abenteuer-sonnenstand"
      >
        <Himmelsbild spielminute={spielminute} />
      </button>
    </div>
  );
}
