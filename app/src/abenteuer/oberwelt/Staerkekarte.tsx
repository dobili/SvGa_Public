/**
 * Die Spielstärke mit Verlauf (regeln/staerkeverlauf.ts): Zahl, Vergleich mit einem Gegner und eine Linie
 * vom ersten Wert bis heute. Auf der Clubseite des Tagebuchs.
 *
 * Warum eine schlichte Linie: Ein Wert über die Zeit, zwei Zahlen an den Enden, keine Achse. Was die Linie
 * zeigt, steht als Satz darunter, für Bildschirmleser und alle, die Zahlen lieber lesen.
 * Rolle im Gesamtbild: Teil von oberwelt/TagebuchSeiten.tsx. Abhängigkeiten: texte/texte.ts.
 */
import type { Spieldaten } from "../daten/laden";
import {
  BREITE,
  HOEHE,
  linienpunkte,
  MINDESTPARTIEN,
  staerkeschaetzung,
} from "../regeln/staerkeverlauf";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { Buchtitel } from "./Buchtitel";
import "./staerkekarte.css";

/** Der Name eines Gegners aus den Spieldaten, oder null. */
function vergleichsname(daten: Pick<Spieldaten, "gegner">, kennung: string | null): string | null {
  const gegner = daten.gegner.find((g) => g.kennung === kennung);
  return gegner ? tSpiel(gegner.name) : null;
}

export function Staerkekarte({
  stand,
  daten,
}: {
  readonly stand: Abenteuerstand;
  readonly daten: Pick<Spieldaten, "gegner">;
}) {
  const s = staerkeschaetzung(stand);
  const wie = vergleichsname(daten, s?.wie ?? null);
  const punkte = s ? linienpunkte(s.verlauf) : [];
  const ende = punkte.at(-1);
  return (
    <section className="abenteuer-staerke" data-testid="abenteuer-staerke">
      <Buchtitel titel={tSpiel("staerke.titel")} erklaerung={tSpiel("staerke.erklaerung")} />
      {!s || !ende ? (
        <p>{tSpiel("staerke.zuFrueh", { anzahl: MINDESTPARTIEN })}</p>
      ) : (
        <>
          <p className="abenteuer-staerke-zahl">
            <strong>{s.jetzt}</strong> {tSpiel("staerke.schaetzung")}
          </p>
          {wie && <p>{tSpiel("staerke.ichWie", { gegner: wie })}</p>}
          {punkte.length > 1 && (
            <svg viewBox={`0 0 ${BREITE} ${HOEHE}`} aria-hidden="true">
              <polyline points={punkte.map((p) => p.join(",")).join(" ")} />
              <circle cx={ende[0]} cy={ende[1]} r={4} />
            </svg>
          )}
          {s.start !== null && (
            <p>{tSpiel("staerke.verlauf", { start: s.start, jetzt: s.jetzt })}</p>
          )}
        </>
      )}
    </section>
  );
}
