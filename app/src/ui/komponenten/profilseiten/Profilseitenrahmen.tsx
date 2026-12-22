/**
 * Rahmen einer Unterseite des Profils: Kopfzeile mit Namen; „Profil“ führt zurück.
 *
 * Rolle im Gesamtbild: profilansichten.ts macht daraus je Eintrag einen Bildschirm.
 * Abhängigkeiten: profilseiten.ts (Typ), Kopfzeile, i18n.
 */
import { t } from "../../../i18n/sprache";
import { Kopfzeile } from "../rahmen/Kopfzeile";
import type { Profilseiteneintrag } from "./profilseiten";

/** Eine Unterseite mit Kopfzeile. */
export function Profilseitenrahmen({
  seite,
  wert,
}: {
  seite: Profilseiteneintrag;
  wert: string | null;
}) {
  return (
    <div className="bildschirm" data-testid={seite.kennung}>
      <Kopfzeile titel={t(seite.name)} zurueckText={t("profil.titel")} />
      <seite.Inhalt wert={wert} />
    </div>
  );
}
