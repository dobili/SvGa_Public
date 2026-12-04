/**
 * Porträt, Name, Titel und Stufe des Lesers, wie die Vorschau „So siehst du gerade aus“ sie zeigt
 * (Wunsch des Autors, 4.12.2026: oben im Profil genauso wie in der Karte „Dein Aussehen“).
 *
 * Rolle im Gesamtbild: Eine gemeinsame Darstellung für den Profilkopf (profil/ProfilKarte.tsx)
 * und die Vorschau (Extrabuehne.tsx), damit beide nie auseinanderlaufen: Porträt mit Rahmen,
 * Anstecker und Porträt aus dem Spiel (Spielerbild), der Name, der Titel als goldenes Band mit
 * Zeichen und darunter „Stufe 3 · Zentrum“. `kinder` hängt Weiteres unter die Zeilen (Einladung
 * und Knopf im leeren Profil). Der Name ist die Überschrift der Karte für Bildschirmleser.
 * Abhängigkeiten: profil/Spielerbild, profil/spieler.ts, fortschritt/abzeichenstand.ts,
 * Extravorschau.tsx (Titelband), i18n, Stil in ui/stil/aussehen.css.
 */
import type { ReactNode } from "react";
import { t } from "../../../i18n/sprache";
import { Spielerbild } from "../../profil/Spielerbild";
import { useSpielerprofil } from "../../profil/spieler";
import { useAbzeichenstand } from "../fortschritt/abzeichenstand";
import { Titelband } from "./Extravorschau";

/** Testkennungen von Name und Titel (der Profilkopf behält seine bisherigen). */
interface Kennungen {
  readonly name?: string;
  readonly titel?: string;
}

/** Die Zeile „Stufe 3 · Zentrum“; solange der Speicher lädt, nichts. */
function Stufenzeile() {
  const stand = useAbzeichenstand();
  if (!stand) return null;
  return (
    <span className="aussehenskopf-stufe">
      {t("extrasneu.stufe", {
        nummer: stand.stufe.nummer,
        name: t(`erfahrung.stufe.${stand.stufe.kennung}`),
      })}
    </span>
  );
}

/**
 * Der Kopf. `titel`: gewählter Titel („ohne“, „taktiker“ …); `kennungen`: Testkennungen.
 * Beispiel: Dana, Titel „taktiker“, Stufe 3 → Porträt, „Dana“, [Orden] Taktiker, „Stufe 3 · Zentrum“.
 */
export function Aussehenskopf({
  titel,
  kennungen = {},
  kinder,
}: {
  titel: string;
  kennungen?: Kennungen;
  kinder?: ReactNode;
}) {
  const profil = useSpielerprofil();
  return (
    <div className="aussehenskopf">
      <span className="aussehenskopf-portraet">
        <Spielerbild profil={profil} />
      </span>
      <div className="aussehenskopf-text">
        <strong className="aussehenskopf-name" data-testid={kennungen.name}>
          {profil.name || t("profil.ohneName")}
        </strong>
        <Titelband wert={titel} testid={kennungen.titel} />
        <Stufenzeile />
        {kinder}
      </div>
    </div>
  );
}
