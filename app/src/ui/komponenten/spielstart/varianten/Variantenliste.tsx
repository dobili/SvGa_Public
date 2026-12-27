/**
 * Liste der Schachvarianten auf der Seite „Schachvarianten“: je Variante Name, Regel in einem Satz und
 * wie sie frei ist; gesperrte zeigen das Ziel, das sie freischaltet (Freigabe des Autors 14.12.2026).
 *
 * Rolle im Gesamtbild: Teil von seiten/VariantenSeite.tsx. Eine Zeile ist ein Auswahlknopf
 * (role „radio“); gesperrte Zeilen lassen sich lesen, aber nicht wählen. Das Schach-Abenteuer als
 * zweiter Weg erscheint nur in Fassungen mit Spiel (pwa/fassung.ts).
 * Abhängigkeiten: useVariantenfreigabe.ts, variantentexte.ts, extras/extratexte.ts, i18n, lucide.
 */
import { Lock } from "lucide-react";
import { t } from "../../../../i18n/sprache";
import { mitSpiel } from "../../../../pwa/fassung";
import { bedingungstext } from "../../extras/extratexte";
import type { Variantenfreigabe } from "./useVariantenfreigabe";
import { variantenname, variantenort, variantenregel } from "./variantentexte";

/** Größe des Schlosses (Bildpunkte). */
const SCHLOSS = 16;

/** Die Zeile unter der Regel: wie die Variante frei ist oder frei wird. */
function Freigabezeile({ f }: { f: Variantenfreigabe }) {
  const ziel = f.angabe.ziel;
  if (f.weg === "immer" || !ziel) return null;
  if (f.weg === "ziel")
    return (
      <span className="hinweis variantenzeile-frei">
        {t("spielvarianten.freiZiel", { bedingung: bedingungstext(ziel) })}
      </span>
    );
  if (f.weg === "spiel")
    return <span className="hinweis variantenzeile-frei">{t("spielvarianten.freiSpiel")}</span>;
  return (
    <span className="hinweis variantenzeile-frei">
      {t("spielvarianten.soFrei", { bedingung: bedingungstext(ziel) })}
      {/* Eigene Zeile: Der zweite Weg ist ein eigener Satz (Prüfung 18.12.2026: „„Erstes Matt“
          Oder im …“ stand groß mitten im Satz). */}
      {mitSpiel() && f.angabe.ersteBegegnung && (
        <>
          <br />
          {t("spielvarianten.soFreiSpiel", { ort: variantenort(f.angabe.ersteBegegnung ?? "") })}
        </>
      )}
    </span>
  );
}

/**
 * Die Liste. Eingaben: Freigaben, gewählte Kennung, Rückruf bei Wahl.
 * Beispiel: Drei-Schach gesperrt → „So wird sie frei: Abzeichen „Erstes Matt““.
 */
export function Variantenliste({
  freigaben,
  gewaehlt,
  waehle,
}: {
  readonly freigaben: readonly Variantenfreigabe[];
  readonly gewaehlt: string;
  readonly waehle: (kennung: string) => void;
}) {
  return (
    <div
      className="variantenliste"
      role="radiogroup"
      aria-label={t("spielvarianten.liste")}
      data-tour="varianten-liste"
    >
      {freigaben.map((f) => {
        const k = f.angabe.kennung;
        const gesperrt = f.weg === "gesperrt";
        return (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={k === gewaehlt}
            aria-disabled={gesperrt}
            className={`karte variantenzeile ${gesperrt ? "variantenzeile-gesperrt" : ""}`}
            data-testid={`variante-${k}`}
            onClick={() => !gesperrt && waehle(k)}
          >
            <span className="variantenzeile-name">
              {gesperrt && <Lock size={SCHLOSS} aria-label={t("spielvarianten.gesperrt")} />}
              {variantenname(k)}
            </span>
            <span className="variantenzeile-regel">{variantenregel(k)}</span>
            <Freigabezeile f={f} />
          </button>
        );
      })}
    </div>
  );
}
