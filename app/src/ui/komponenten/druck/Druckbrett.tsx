/**
 * Ein Diagramm für das gedruckte Arbeitsblatt: statisches SVG in Schwarz-Weiß wie im Buch.
 *
 * Rolle im Gesamtbild: Funktion C „Druckansicht“. Das interaktive Brett (ui/brett/Brett.tsx) liest
 * Farben und Figurensatz aus den Einstellungen des Lesers und bringt Knöpfe, Töne und Animationen
 * mit; auf Papier braucht es nichts davon. Dieses Diagramm nimmt die Bausteine des Brettes
 * (Geometrie, Figurenpfade des Buchsatzes, Feldmarken und Pfeile) und zeichnet immer gleich:
 * weiße und hellgraue Felder, schwarze Figuren mit weißem Schattenriss, Rahmen, Koordinaten außen
 * am Rand und rechts ein Kreis für die Seite am Zug (oben schwarz, unten weiß, wie in
 * Diagrammbüchern üblich). Pfeile und Felder behalten ihre Strichmuster aus dem Buch (Rot
 * gestrichelt, Grau gepunktet, Gold an den Ecken) und bleiben so auch im Schwarz-Weiß-Druck
 * unterscheidbar.
 * Abhängigkeiten: ui/brett (geometrie, masse, Brettmarken, Beschriftung, versatz,
 * figurenpfade.generiert), druck/arbeitsblatt.ts (Typen), abbildung/buchmarkierungen.ts.
 */
import type { Markierung } from "../../../analyse/werkzeug";
import type { Blattstellung, Seite } from "../../../druck/arbeitsblatt";
import { Beschriftungen } from "../../brett/Beschriftung";
import { Feldmarken, Pfeil } from "../../brett/Brettmarken";
import { FIGURENPFADE } from "../../brett/figurenpfade.generiert";
import { alleFelder, feldEcke, figurenAusFen } from "../../brett/geometrie";
import { BRETT, FELD, PFEIL } from "../../brett/masse";
import { querversaetze } from "../../brett/versatz";
import { buchmarkierungen } from "../abbildung/buchmarkierungen";

/** Druckfarben: reines Schwarz und Weiß, dunkle Felder hellgrau, damit Figuren lesbar bleiben. */
const DRUCK = { weiss: "#FFFFFF", feld: "#C8C8C8", schwarz: "#000000" } as const;
/** Platz links und unten für die Koordinaten, als Anteil eines Feldes. */
const RAND_KOORDINATEN = 0.5 * FELD;
/** Platz rechts für die Marke „am Zug“. */
const RAND_AM_ZUG = 0.6 * FELD;
/** Schriftgröße der Koordinaten außen. */
const KOORDINATEN_SCHRIFT = 0.34 * FELD;
/** Halbmesser und Strich der Marke „am Zug“. */
const AM_ZUG_RADIUS = 0.2 * FELD;
const AM_ZUG_STRICH = 0.05 * FELD;
/** Rahmen um das Brett. */
const RAHMEN_STRICH = 0.04 * FELD;

/** Die 64 Felder in Druckfarben. */
function Druckfelder() {
  return alleFelder(false).map((feld, index) => {
    const ecke = feldEcke(feld, false);
    const hell = (index + Math.floor(index / 8)) % 2 === 0;
    return (
      ecke && (
        <rect
          key={feld}
          x={ecke.x}
          y={ecke.y}
          width={FELD}
          height={FELD}
          fill={hell ? DRUCK.weiss : DRUCK.feld}
        />
      )
    );
  });
}

/** Die Figuren im Buchsatz: schwarze Figur, weißer Schattenriss (wie die Buchdiagramme). */
function Druckfiguren({ fen }: { fen: string }) {
  return [...figurenAusFen(fen)].map(([feld, zeichen]) => {
    const ecke = feldEcke(feld, false);
    const pfade = FIGURENPFADE[zeichen];
    if (!ecke || !pfade) return null;
    return (
      <g key={feld} transform={`translate(${ecke.x} ${ecke.y})`}>
        <path d={pfade.schattenriss} fill={DRUCK.weiss} />
        <path d={pfade.figur} fill={DRUCK.schwarz} />
      </g>
    );
  });
}

/** Buchstaben unter und Zahlen links neben dem Brett. */
function Randkoordinaten() {
  const linien = "abcdefgh";
  const halb = FELD / 2;
  return (
    <g
      fontFamily="'Source Sans 3', sans-serif"
      fontSize={KOORDINATEN_SCHRIFT}
      fill={DRUCK.schwarz}
      textAnchor="middle"
      aria-hidden="true"
    >
      {[...linien].map((linie, i) => (
        <text key={linie} x={i * FELD + halb} y={BRETT + RAND_KOORDINATEN * 0.8}>
          {linie}
        </text>
      ))}
      {linien.split("").map((_, i) => (
        <text key={i} x={-RAND_KOORDINATEN / 2} y={i * FELD + halb + KOORDINATEN_SCHRIFT / 3}>
          {8 - i}
        </text>
      ))}
    </g>
  );
}

/** Kreis rechts neben dem Brett: schwarz oben für Schwarz am Zug, weiß unten für Weiß. */
function AmZugMarke({ amZug }: { amZug: Seite }) {
  const schwarz = amZug === "b";
  return (
    <circle
      cx={BRETT + RAND_AM_ZUG / 2}
      cy={schwarz ? FELD / 2 : BRETT - FELD / 2}
      r={AM_ZUG_RADIUS}
      fill={schwarz ? DRUCK.schwarz : DRUCK.weiss}
      stroke={DRUCK.schwarz}
      strokeWidth={AM_ZUG_STRICH}
    />
  );
}

/** Die Pfeile des Buches, nebeneinanderliegende versetzt (wie im Brett). */
function Druckpfeile({ markierungen }: { markierungen: readonly Markierung[] }) {
  const pfeile = markierungen.filter(
    (m): m is Extract<Markierung, { typ: "pfeil" }> => m.typ === "pfeil",
  );
  const versaetze = querversaetze(pfeile, PFEIL.versatz);
  return pfeile.map((m, i) => (
    <Pfeil
      key={`p${i}`}
      von={m.von}
      nach={m.nach}
      farbe={m.farbe}
      gedreht={false}
      versatz={versaetze[i] ?? 0}
    />
  ));
}

/**
 * Zeichnet ein Diagramm für den Druck.
 *
 * Eingaben: Stellung mit Pfeilen und Feldern des Buches, Seite am Zug, Beschriftung für
 * Bildschirmleser. Beispiel: Abb. 5.4 mit rotem Pfeil c5–d4, grauem Feld c3 und schwarzem Kreis
 * oben rechts (Schwarz am Zug).
 * Sonderfälle: Immer aus Sicht von Weiß wie im Buch; unbekannte Figurenzeichen fehlen.
 */
export function Druckbrett({
  stellung,
  amZug,
  beschriftung,
}: {
  stellung: Blattstellung;
  amZug: Seite;
  beschriftung: string;
}) {
  const markierungen = buchmarkierungen(stellung);
  const breite = RAND_KOORDINATEN + BRETT + RAND_AM_ZUG;
  const hoehe = BRETT + RAND_KOORDINATEN;
  return (
    <svg
      className="druckbrett"
      viewBox={`${-RAND_KOORDINATEN} 0 ${breite} ${hoehe}`}
      role="img"
      aria-label={beschriftung}
    >
      <Druckfelder />
      <Feldmarken markierungen={markierungen} gedreht={false} />
      <Druckfiguren fen={stellung.fen} />
      <Druckpfeile markierungen={markierungen} />
      <Beschriftungen markierungen={markierungen} gedreht={false} />
      <rect
        x={0}
        y={0}
        width={BRETT}
        height={BRETT}
        fill="none"
        stroke={DRUCK.schwarz}
        strokeWidth={RAHMEN_STRICH}
      />
      <Randkoordinaten />
      <AmZugMarke amZug={amZug} />
    </svg>
  );
}
