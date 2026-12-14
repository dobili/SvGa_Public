/**
 * Zugansagen in Blind- und Funkschach (Befund des Autors 14.12.2026): Unter dem Brett, in der
 * Kartenleiste, sagen beide Seiten ihre Züge an, „Ambrose: „Springer f3““, „Du: „Bauer e4““; die
 * letzten drei bleiben lesbar. Im Funkschach steht davor wie bisher der Zug, der über Funk kommt,
 * bevor er auf dem Brett ist (Funkansage.tsx).
 *
 * Rolle im Gesamtbild: Teil der Kartenleiste (KartenleisteAnzeige.tsx) statt der Funkansage
 * allein. Die Zeilen stehen in einer Live-Region (role „log“), damit Bildschirmleser sie vorlesen.
 * Sprachausgabe gibt es in der App nicht; die Ansage bleibt Text.
 * Abhängigkeiten: zugansagen.ts, huellentexte.ts, Funkansage.tsx, i18n.
 */
import { t } from "../../i18n/sprache";
import type { Partie } from "../../spiel/partie";
import { Funkansage } from "./Funkansage";
import { gegnerName } from "./huellentexte";
import { letzteAnsagen } from "./zugansagen";

/** Funkansage und die letzten Zugansagen der Partie (nur Blind- und Funkschach). */
export function Zugansagen({
  partie,
  partiekennung,
}: {
  readonly partie: Partie | null;
  readonly partiekennung: string;
}) {
  const liste = partie ? letzteAnsagen(partie) : [];
  const gegner = gegnerName(partie);
  return (
    <>
      <Funkansage partiekennung={partiekennung} />
      {liste.length > 0 && (
        <ol
          className="abenteuer-zugansagen"
          role="log"
          aria-label={t("zugansage.liste")}
          data-testid="abenteuer-zugansagen"
        >
          {liste.map((a) => (
            <li key={a.halbzug} className={a.leser ? "vom-leser" : "vom-gegner"}>
              {t("zugansage.sprecher", {
                name: a.leser ? t("zugansage.du") : gegner,
                ansage: a.text,
              })}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
