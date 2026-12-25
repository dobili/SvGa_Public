/**
 * „Akt N geschafft“: Zahlen und Reiseroute am Ende eines Akts (regeln/aktseite.ts, 25.12.2026).
 *
 * Rolle im Gesamtbild: Fenster über der Welt, gezeigt von oberwelt/useSchlussseiten.tsx nach dem
 * Schlussgespräch. „Weiter“ oder Zurück schließt es. Nur Anzeige.
 * Abhängigkeiten: regeln/aktseite.ts, anbindung/platztext.ts (Spielzeit), texte/texte.ts.
 */
import { useZurueckSchliesst } from "../../app/blattstapel";
import { useTipppause } from "../anbindung/useKurzsperre";
import { spielzeittext } from "../anbindung/platztext";
import type { Aktbilanz, Aktstation, Aktzahl } from "../regeln/aktseite";
import { tSpiel } from "../texte/texte";
import "./aktseite.css";

/** Kürzer gespielt (nur in Prüfständen): „0 Min.“ sagt nichts. */
const SEKUNDEN_JE_MINUTE = 60;

/** Der Wert als Text. Beispiel: 6 von 7 → „6 von 7“; ohne `von` → „6“. */
function zahltext(z: Aktzahl): string {
  return z.von === undefined
    ? String(z.wert)
    : tSpiel("aktseite.vonZahl", { wert: z.wert, von: z.von });
}

/** Die Route als senkrechte Linie: Städte mit Namen, Wege als kleine Punkte dazwischen. */
function Route({ stationen }: { readonly stationen: readonly Aktstation[] }) {
  return (
    <ol className="abenteuer-aktroute" aria-label={tSpiel("aktseite.route")}>
      {stationen.map((s) => (
        <li key={s.kennung}>
          {tSpiel(s.name)}
          {Array.from({ length: s.wege }, (_, i) => (
            <span key={i} className="abenteuer-aktroute-weg" aria-hidden />
          ))}
        </li>
      ))}
    </ol>
  );
}

/** Die Seite. Beispiel: <Aktseite bilanz={aktbilanz(stand, daten, 1)} beiSchliessen={…} />. */
export function Aktseite({
  bilanz,
  beiSchliessen,
}: {
  readonly bilanz: Aktbilanz;
  readonly beiSchliessen: () => void;
}) {
  useZurueckSchliesst(true, beiSchliessen);
  const bereit = useTipppause();
  const titel = tSpiel("aktseite.titel", { akt: bilanz.akt });
  return (
    <section
      className="abenteuer-menue abenteuer-aktseite"
      role="dialog"
      aria-label={titel}
      data-testid="abenteuer-aktseite"
    >
      <div className="abenteuer-menue-inhalt">
        <h2>{titel}</h2>
        <div className="abenteuer-aktseite-spalten">
          <div>
            <dl>
              {bilanz.zahlen.map((z) => (
                <div key={z.name}>
                  <dt>{tSpiel(`aktseite.${z.name}`)}</dt>
                  <dd>{zahltext(z)}</dd>
                </div>
              ))}
              {bilanz.staerke && (
                <div data-testid="abenteuer-aktseite-staerke">
                  <dt>{tSpiel("aktseite.staerke")}</dt>
                  <dd>
                    {bilanz.staerke.zuwachs > 0
                      ? tSpiel("aktseite.staerkeZuwachs", {
                          jetzt: bilanz.staerke.jetzt,
                          zuwachs: bilanz.staerke.zuwachs,
                        })
                      : bilanz.staerke.jetzt}
                  </dd>
                </div>
              )}
              {bilanz.spielzeitSekunden >= SEKUNDEN_JE_MINUTE && (
                <div>
                  <dt>{tSpiel("aktseite.spielzeit")}</dt>
                  <dd>{spielzeittext(bilanz.spielzeitSekunden)}</dd>
                </div>
              )}
            </dl>
            {bilanz.staerke?.wie && (
              <p className="abenteuer-aktseite-wie">
                {tSpiel("aktseite.staerkeWie", { gegner: tSpiel(bilanz.staerke.wie) })}
              </p>
            )}
          </div>
          <div>
            <h3>{tSpiel("aktseite.route")}</h3>
            <Route stationen={bilanz.route} />
          </div>
        </div>
      </div>
      <div className="abenteuer-menue-fuss">
        <button type="button" className="knopf-haupt" disabled={!bereit} onClick={beiSchliessen}>
          {tSpiel("ergebnis.weiter")}
        </button>
      </div>
    </section>
  );
}
