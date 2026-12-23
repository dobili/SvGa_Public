/**
 * Knopf „Was ist neu“ unter „Über die App“ mit allen bisherigen Texten zum Nachlesen.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (23.12.2026). Auf der Beta steht oben der Entwurf für die
 * nächste Version; auf main gibt es keinen (skripte/pruefe-neuigkeiten.mjs).
 * Das Datum wird mit Mittagszeit gelesen, damit es in jeder Zeitzone derselbe Tag bleibt.
 * Abhängigkeiten: app/neuigkeiten.ts, Neuigkeitentext.tsx, Blatt.tsx, Knopfsymbol, i18n.
 */
import { useState } from "react";
import { hatInhalt, NEUIGKEITEN } from "../../../app/neuigkeiten";
import { datumText, t } from "../../../i18n/sprache";
import { Blatt } from "../auswertung/Blatt";
import { Knopfsymbol } from "../bausteine/Knopfsymbol";
import { Neuigkeitentext } from "./Neuigkeitentext";

/** Alle Einträge, der Entwurf zuerst. */
function Eintraege() {
  const { entwurf, versionen } = NEUIGKEITEN;
  return (
    <>
      {entwurf && hatInhalt(entwurf) && (
        <section data-testid="neuigkeiten-entwurf">
          <h3 className="neuigkeiten-version">{t("neuigkeiten.entwurf")}</h3>
          <Neuigkeitentext inhalt={entwurf} />
        </section>
      )}
      {versionen
        .filter((e) => hatInhalt(e))
        .map((e) => (
          <section key={e.version}>
            <h3 className="neuigkeiten-version">
              {t("neuigkeiten.version", {
                version: e.version,
                datum: datumText(new Date(`${e.datum}T12:00:00`)),
              })}
            </h3>
            <Neuigkeitentext inhalt={e} />
          </section>
        ))}
    </>
  );
}

/** Der Knopf; ohne einen einzigen Text für diese Fassung nichts. */
export function NeuigkeitenKnopf() {
  const [offen, setzeOffen] = useState(false);
  const { entwurf, versionen } = NEUIGKEITEN;
  if (![entwurf, ...versionen].some((e) => e !== null && hatInhalt(e))) return null;
  return (
    <>
      <button
        type="button"
        className="knopf-zweit"
        data-testid="neuigkeiten-knopf"
        onClick={() => setzeOffen(true)}
      >
        <Knopfsymbol art="neuigkeiten" />
        {t("neuigkeiten.titel")}
      </button>
      {offen && (
        <Blatt
          titel={t("neuigkeiten.titel")}
          testid="neuigkeiten-liste"
          beiSchliessen={() => setzeOffen(false)}
          kinder={<Eintraege />}
        />
      )}
    </>
  );
}
