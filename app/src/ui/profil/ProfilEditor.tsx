/**
 * Name und Porträt des Lesers bearbeiten (Wunsch des Autors vom 25.10.2026).
 *
 * Rolle im Gesamtbild: Öffnet sich in der Profilkarte (ProfilKarte.tsx). Oben die Vorschau mit
 * Name (bleibt beim Scrollen stehen), darunter die Porträtwahl (Portraetwahl.tsx, dieselbe wie
 * bei eigenen Bots; die Vorschau zeigt das Grundporträt, auch wenn ein Porträt aus dem
 * Schach-Abenteuer angelegt ist, seit 4.12.2026). Erst „Speichern“ schreibt in den Speicher; „Abbrechen“ verwirft den Entwurf.
 * Seit 7.12.2026 auch mit eigenem Bild (Portraetwahl mit `mitEigenem`).
 * Abhängigkeiten: speicher/profil.ts, Portraetwahl, Spielerbild, i18n.
 */
import { useState } from "react";
import { t } from "../../i18n/sprache";
import { MAX_PROFILNAME, type Spielerprofil } from "../../speicher/profil";
import { aendere } from "../../speicher/speicher";
import { Knopfsymbol } from "../komponenten/bausteine/Knopfsymbol";
import { Portraetwahl } from "./Portraetwahl";
import { usePortraetwahl } from "./portraetwahlZustand";
import { Spielerbild } from "./Spielerbild";

/**
 * Der Editor. `start`: das gespeicherte Profil; `beiFertig`: nach Speichern oder Abbrechen.
 * Beispiel: Name „Dana“, Porträt „Selbst gestalten“, Zufällig, Speichern.
 */
export function ProfilEditor({
  start,
  beiFertig,
}: {
  start: Spielerprofil;
  beiFertig: () => void;
}) {
  const [name, setzeName] = useState(start.name);
  const wahl = usePortraetwahl(start.bild);
  const entwurf: Spielerprofil = {
    name: name.trim(),
    bild: wahl.bild,
  };
  const speichere = () => {
    void aendere((d) => ({ ...d, profil: entwurf }));
    beiFertig();
  };
  return (
    // Formular, damit auch die Eingabetaste der Bildschirmtastatur speichert.
    <form
      className="profileditor"
      data-testid="profileditor"
      onSubmit={(e) => {
        e.preventDefault();
        speichere();
      }}
    >
      <div className="profileditor-vorschau">
        <Spielerbild profil={entwurf} portraet="ohne" />
        <label className="profileditor-name">
          <span className="einstellung-name">{t("profil.name")}</span>
          <input
            className="suchfeld"
            value={name}
            maxLength={MAX_PROFILNAME}
            autoComplete="nickname"
            onChange={(e) => setzeName(e.target.value)}
          />
        </label>
      </div>
      <Portraetwahl zustand={wahl} titel={t("profil.bild")} mitEigenem />
      <div className="knopfreihe">
        <button type="submit" className="knopf-haupt">
          <Knopfsymbol art="speichern" />
          {t("profil.speichern")}
        </button>
        <button type="button" className="knopf-zweit" onClick={beiFertig}>
          {t("spielen.editor.abbrechen")}
        </button>
      </div>
    </form>
  );
}
