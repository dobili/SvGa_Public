/**
 * Ansichten zur Darstellung im Blindschach (blinddarstellung.tsx, Wunsch des Autors 14.12.2026):
 * der Damestein, der statt einer Figur auf dem Feld steht, und die Wahl vor der Partie.
 *
 * Rolle im Gesamtbild: reine Ansichten; Vorgabe, Speichern und Brettstil macht blinddarstellung.tsx.
 * Abhängigkeiten: ui/brett (Maße, Figurzeichnung), brett/pixelfiguren.ts, brett/brettstile.ts,
 * texte/texte.ts.
 * Beispiel: Damestein für „N“ → heller Stein aus Ahorn; für „n“ → dunkler Stein aus Nussbaum.
 */
import type { Figurzeichnung } from "../../ui/brett/brettstil";
import { FELD } from "../../ui/brett/masse";
import { figurfarben, VORGABESTIL } from "../brett/brettstile";
import { DAMESTEIN, pixellaeufe, RASTERGROESSE } from "../brett/pixelfiguren";
import { tSpiel } from "../texte/texte";
import type { Blinddarstellung } from "./blinddarstellung";

/**
 * Ein Damestein statt der Figur (Klasse „brett-figur“ wie jede Figur): das Raster DAMESTEIN von S3
 * (brett/pixelfiguren.ts) in den Farben des Vorgabematerials (Ahorn und Nussbaum), ohne weiteren
 * Kantenschatten; der Stein hat seinen Schatten schon.
 */
export function Damestein({ zeichen, x, y }: Figurzeichnung) {
  const weiss = zeichen === zeichen.toUpperCase();
  const farben = figurfarben(VORGABESTIL, weiss);
  return (
    <svg
      className="brett-figur abenteuer-damestein"
      data-farbe={weiss ? "w" : "b"}
      x={x}
      y={y}
      width={FELD}
      height={FELD}
      viewBox={`0 0 ${RASTERGROESSE} ${RASTERGROESSE}`}
      shapeRendering="crispEdges"
    >
      {pixellaeufe(DAMESTEIN).map((lauf) => (
        <rect
          key={`${lauf.x}-${lauf.y}`}
          x={lauf.x}
          y={lauf.y}
          width={lauf.laenge}
          height={1}
          fill={farben[lauf.klasse]}
        />
      ))}
    </svg>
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
