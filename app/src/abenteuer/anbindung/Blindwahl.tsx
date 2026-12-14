/**
 * Ansichten zur Darstellung im Blindschach (blinddarstellung.tsx, Wunsch des Autors 14.12.2026):
 * der Damestein, der statt einer Figur auf dem Feld steht, und die Wahl vor der Partie.
 *
 * Rolle im Gesamtbild: reine Ansichten; Vorgabe, Speichern und Brettstil macht blinddarstellung.tsx.
 * Bis S3 das Raster DAMESTEIN liefert (brett/pixelfiguren.ts), ist der Stein ein Kreis mit Ring.
 * Abhängigkeiten: ui/brett (Maße, Figurzeichnung), texte/texte.ts.
 * Beispiel: Damestein für „N“ → cremefarbener Stein mit dunklem Rand; für „n“ → dunkler Stein.
 */
import type { Figurzeichnung } from "../../ui/brett/brettstil";
import { FELD } from "../../ui/brett/masse";
import { tSpiel } from "../texte/texte";
import type { Blinddarstellung } from "./blinddarstellung";

/** Maße des Steins im Feld (Anteile der Feldbreite): Rand und innerer Ring. */
const STEIN_RADIUS = 0.36;
const RING_RADIUS = 0.22;
const STRICH = 0.05;
/** Farben: Weiß cremefarben mit dunklem Rand, Schwarz fast schwarz mit hellem Rand. */
const STEINFARBEN = {
  weiss: { flaeche: "#F4ECD8", rand: "#3A2E22" },
  schwarz: { flaeche: "#2A2623", rand: "#D8CDB8" },
} as const;

/** Ein Damestein statt der Figur (Klasse „brett-figur“ wie jede Figur). */
export function Damestein({ zeichen, x, y }: Figurzeichnung) {
  const f = zeichen === zeichen.toUpperCase() ? STEINFARBEN.weiss : STEINFARBEN.schwarz;
  const mitte = { cx: x + FELD / 2, cy: y + FELD / 2 };
  return (
    <g className="brett-figur abenteuer-damestein" data-farbe={f === STEINFARBEN.weiss ? "w" : "b"}>
      <circle
        {...mitte}
        r={FELD * STEIN_RADIUS}
        fill={f.flaeche}
        stroke={f.rand}
        strokeWidth={FELD * STRICH}
      />
      <circle
        {...mitte}
        r={FELD * RING_RADIUS}
        fill="none"
        stroke={f.rand}
        strokeWidth={FELD * STRICH}
        opacity={0.5}
      />
    </g>
  );
}

/** Die Wahl vor der Partie: zwei Knöpfe, die Vorgabe zuerst und betont. */
export function Blindwahl({
  vorgabe,
  beiWahl,
}: {
  readonly vorgabe: Blinddarstellung;
  readonly beiWahl: (d: Blinddarstellung) => void;
}) {
  const reihe: Blinddarstellung[] =
    vorgabe === "blind" ? ["blind", "damesteine"] : ["damesteine", "blind"];
  return (
    <div className="abenteuer-blindwahl" data-testid="abenteuer-blindwahl">
      <p>{tSpiel("blindwahl.frage")}</p>
      <p className="abenteuer-blindwahl-erklaerung">{tSpiel("blindwahl.erklaerung")}</p>
      <div className="knopfreihe">
        {reihe.map((d) => (
          <button
            key={d}
            type="button"
            className={d === vorgabe ? "knopf-haupt" : "knopf-zweit"}
            data-testid={`abenteuer-blindwahl-${d}`}
            onClick={() => beiWahl(d)}
          >
            {tSpiel(`blindwahl.${d}`)}
          </button>
        ))}
      </div>
    </div>
  );
}
