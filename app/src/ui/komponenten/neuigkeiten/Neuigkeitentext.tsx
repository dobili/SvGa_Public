/**
 * Die Sätze eines Eintrags „Was ist neu“ als Liste, je Fassung nur ihr Teil.
 *
 * Rolle im Gesamtbild: gemeinsam für das Fenster nach einem Update (Neuigkeitenfenster.tsx) und die
 * Übersicht unter „Über die App“ (Neuigkeitenliste.tsx). Stehen App und Spiel nebeneinander (volle
 * Fassung), bekommt jeder Teil seine Überschrift.
 * Abhängigkeiten: app/neuigkeiten.ts, i18n.
 */
import { saetzeFuer } from "../../../app/neuigkeiten";
import type { Neuigkeiteninhalt } from "../../../daten/generiert/neuigkeiten";
import { sprache, t } from "../../../i18n/sprache";

/** Ein Teil (App oder Spiel); ohne Sätze nichts. */
function Teil({ titel, saetze }: { titel: string | null; saetze: readonly string[] }) {
  if (saetze.length === 0) return null;
  return (
    <>
      {titel && <p className="neuigkeiten-teil">{titel}</p>}
      <ul className="neuigkeiten-saetze">
        {saetze.map((satz) => (
          <li key={satz}>{satz}</li>
        ))}
      </ul>
    </>
  );
}

/** Beispiel: <Neuigkeitentext inhalt={eintrag} />. */
export function Neuigkeitentext({ inhalt }: { inhalt: Neuigkeiteninhalt }) {
  const { app, spiel } = saetzeFuer(inhalt, sprache());
  const beide = app.length > 0 && spiel.length > 0;
  return (
    <div className="neuigkeiten">
      <Teil titel={beide ? t("neuigkeiten.app") : null} saetze={app} />
      <Teil titel={beide ? t("neuigkeiten.spiel") : null} saetze={spiel} />
    </div>
  );
}
