/**
 * „Die drei besten Züge“ unter dem Brett der Variante: der Schalter neben „Stift“ und die Zeile.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (1.1.2027, useKandidaten.ts). Die Zeile ist bewusst nur
 * zum Lesen: Ein Tipp auf einen Zug legte sonst wieder eine ungewollte Variante an.
 * Abhängigkeiten: useKandidaten.ts, engine/wertInWorten.ts, schach/notation.ts, i18n, lucide-react.
 */
import { ListOrdered } from "lucide-react";
import { wertAlsZahl } from "../../../engine/wertInWorten";
import { sprache, t } from "../../../i18n/sprache";
import { sanInSprache } from "../../../schach/notation";
import { KANDIDATENZAHL, useKandidaten } from "./useKandidaten";

const SYMBOL = 20;

/** Der Schalter unter dem Brett, neben „Drehen“ und „Stift“. */
export function Kandidatenschalter({ an, schalte }: { an: boolean; schalte: () => void }) {
  return (
    <button
      type="button"
      className="knopf-symbol brettschalter"
      data-tour="variante-kandidaten"
      data-testid="kandidatenschalter"
      aria-pressed={an}
      aria-label={t("varianten.kandidaten.name")}
      title={t("varianten.kandidaten.name")}
      onClick={schalte}
    >
      <ListOrdered size={SYMBOL} aria-hidden="true" />
      <span className="brettschalter-text" aria-hidden="true">
        {t("varianten.kandidaten.kurz")}
      </span>
    </button>
  );
}

/**
 * Die Zeile: drei Felder nebeneinander, der beste Zug zuerst, Wert aus Sicht von Weiß.
 * Beispiel: Schwarz am Zug → „1. Lf5 −2,46“, „2. Ld7 −2,10“, „3. Le6 −2,02“.
 * Sonderfall: Solange die Engine rechnet, stehen die Felder leer da, damit nichts springt.
 */
export function Kandidatenzeile({ fen }: { fen: string }) {
  const stand = useKandidaten(fen);
  if (stand.art === "fehler")
    return <p className="fehlertext">{t("engine.fehler", { fehler: stand.meldung })}</p>;
  const fertig = stand.art === "fertig";
  if (fertig && stand.zuege.length === 0)
    return (
      <p className="hinweis" data-testid="kandidaten">
        {t("varianten.kandidaten.keine")}
      </p>
    );
  const plaetze = fertig ? stand.zuege : Array.from({ length: KANDIDATENZAHL }, () => null);
  return (
    <ol
      className="kandidatenzeile"
      data-testid="kandidaten"
      aria-label={t("varianten.kandidaten.name")}
      aria-busy={!fertig}
    >
      {plaetze.map((zug, i) => (
        <li key={i}>
          <span className="kandidat-platz">{i + 1}.</span>
          <span className="kandidat-zug">{zug ? sanInSprache(zug.san, sprache()) : "…"}</span>
          <span className="kandidat-wert">{zug ? wertAlsZahl(zug.wert) : " "}</span>
        </li>
      ))}
    </ol>
  );
}
