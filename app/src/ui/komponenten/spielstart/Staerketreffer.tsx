/**
 * Die Treffer des Namensfilters in „Eröffnungen nach Spielstärke“: Eröffnungen, einzelne Varianten
 * und Gambits, deren Name passt, unabhängig von den gewählten Bändern.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (1.1.2027): „London“ zeigt alle Eröffnungen mit London im
 * Namen. Ohne Filter zeigt die Klappe je Band nur die drei häufigsten; wer einen Namen eingibt,
 * sucht dagegen in allem, was die Daten kennen. Die Wahl ist dieselbe („praxis:Name“).
 * Abhängigkeiten: spiel/bandtreffer.ts, Namensfeld, zuegeAb.ts, i18n.
 */
import type { ReactNode } from "react";
import { t } from "../../../i18n/sprache";
import { bandtreffer } from "../../../spiel/bandtreffer";
import type { Eroeffnungsbaender, Staerkeeintrag } from "../../../spiel/eroeffnungsbaender";
import { PRAXIS_VORSILBE } from "../../../spiel/partie";
import { KeinName } from "../bausteine/Namensfeld";
import { zuegeAb } from "./zuegeAb";

/**
 * Die Trefferliste. `familienzeile` zeichnet eine Eröffnung wie in der ungefilterten Liste, mit
 * ihrem Variantenbaum (Staerkewahl.tsx).
 * Beispiel: „London“ → London-System mit seinen Varianten und die Londoner Verteidigung im
 * Schottischen Gambit. Sonderfall: ohne Treffer ein Satz.
 */
export function Staerketreffer({
  daten,
  text,
  ist,
  beiWahl,
  familienzeile,
}: {
  daten: Eroeffnungsbaender;
  text: string;
  ist: (wert: string) => boolean;
  beiWahl: (wert: string) => void;
  familienzeile: (eintrag: Staerkeeintrag) => ReactNode;
}) {
  const { familien, varianten } = bandtreffer(daten, text);
  if (familien.length + varianten.length === 0) return <KeinName />;
  return (
    <ul className="staerkewahl-liste" data-testid="staerketreffer">
      {familien.map((e) => familienzeile(e))}
      {varianten.map((v) => {
        const wert = `${PRAXIS_VORSILBE}${v.name}`;
        return (
          <li key={wert}>
            <button
              type="button"
              className="staerkewahl-zeile"
              aria-pressed={ist(wert)}
              onClick={() => beiWahl(wert)}
            >
              <span className="staerkewahl-name">{v.name}</span>
              {v.gambit && (
                <span className="staerkewahl-marke">{t("spielen.staerkewahl.gambit")}</span>
              )}
              <span className="hinweis">{zuegeAb(v.folge, 0)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
