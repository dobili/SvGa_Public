/**
 * Porträtwahl aus der Sammlung (Wunsch des Autors vom 6.12.2026): erst die Altersgruppe, dann
 * eines ihrer 24 Porträts, oder kein Bild.
 *
 * Rolle im Gesamtbild: Gemeinsam für das Profil des Lesers (ProfilEditor.tsx) und eigene Bots
 * (GegnerEditor.tsx). Den Zustand hält usePortraetwahl (portraetwahlZustand.ts), damit der
 * Aufrufer das Ergebnis für Vorschau und Speichern kennt. Je Gruppe nur 24 Bilder, damit die
 * Seite auf dem Handy kurz bleibt und nur die Bilder der offenen Gruppe laden.
 * Seit 6.12.2026 nachmittags dazu die Gruppe „Besiegte Bots“ (Botbildgitter.tsx, Belohnung).
 * Seit 7.12.2026 im Profil des Lesers (`mitEigenem`) die dritte Art „Eigenes Bild“
 * (EigenesBildWahl.tsx); eigene Bots bleiben bei der Sammlung.
 * Abhängigkeiten: portraetwahlZustand.ts, Auswahl, Botbildgitter, engine/portraetwahl.ts,
 * gegnerportraet.ts, i18n.
 */
import { ALTERSGRUPPEN, PORTRAETWAHL, type Portraetkennung } from "../../engine/portraetwahl";
import { t, type Textschluessel } from "../../i18n/sprache";
import { Auswahl } from "../komponenten/bausteine/Auswahl";
import { portraet } from "../komponenten/gegner/gegnerportraet";
import { Botbildgitter } from "./Botbildgitter";
import { EigenesBildWahl } from "./EigenesBildWahl";
import {
  BOTGRUPPE,
  type Bildart,
  type Bildgruppe,
  type Portraetwahlzustand,
} from "./portraetwahlZustand";

/** Die Gruppen der Auswahl: fünf Altersgruppen, dann die Bot-Porträts als Belohnung. */
const GRUPPEN: readonly Bildgruppe[] = [...ALTERSGRUPPEN, BOTGRUPPE];
/** Die Arten im Profil des Lesers und bei eigenen Bots (dort ohne eigenes Bild). */
const ARTEN_MIT_EIGENEM: readonly Bildart[] = ["wahl", "eigen", "keins"];
const ARTEN: readonly Bildart[] = ["wahl", "keins"];

/**
 * Die Bildbeschreibung eines Porträts (i18n „portraet.bild-001“ …; dass es sie zu jedem gibt,
 * prüft engine/portraetwahl.test.ts). Beispiel: "bild-001" → „Mädchen, zwei Zöpfe“.
 */
function beschreibung(kennung: Portraetkennung): string {
  return t(`portraet.${kennung}` as Textschluessel);
}

/** Gitter der Porträts einer Altersgruppe; ein Tipp wählt. */
function Portraetgitter({ titel, zustand }: { titel: string; zustand: Portraetwahlzustand }) {
  return (
    <div className="portraetgitter" role="radiogroup" aria-label={titel}>
      {PORTRAETWAHL.filter((p) => p.gruppe === zustand.gruppe).map((p) => (
        <button
          key={p.kennung}
          type="button"
          role="radio"
          aria-checked={zustand.wahl === p.kennung}
          aria-label={beschreibung(p.kennung)}
          title={beschreibung(p.kennung)}
          className="portraetkachel"
          onClick={() => zustand.setzeWahl(p.kennung)}
        >
          <img className="gegner-portraet" src={portraet(p.kennung)} alt="" loading="lazy" />
        </button>
      ))}
    </div>
  );
}

/**
 * Art, Altersgruppe und Gitter. `titel`: Name der Gruppe („Dein Porträt“, „Porträt“);
 * `mitEigenem`: dazu „Eigenes Bild“ (nur im Profil des Lesers).
 * Beispiel: „Auswählen“, Gruppe „Ältere“ → 24 Porträts älterer Menschen; ein Tipp wählt eines.
 */
export function Portraetwahl({
  zustand,
  titel,
  mitEigenem = false,
}: {
  zustand: Portraetwahlzustand;
  titel: string;
  mitEigenem?: boolean;
}) {
  return (
    <div className="portraetwahl-teil" data-testid="portraetwahl">
      <Auswahl
        name={titel}
        werte={mitEigenem ? ARTEN_MIT_EIGENEM : ARTEN}
        gewaehlt={zustand.art}
        text={(a) => t(`profil.bildart.${a}`)}
        beiWahl={zustand.setzeArt}
      />
      {zustand.art === "wahl" && (
        <div className="portraetliste">
          <Auswahl
            name={t("portraet.gruppen")}
            werte={GRUPPEN}
            gewaehlt={zustand.gruppe}
            text={(g) => t(`portraet.gruppe.${g}`)}
            beiWahl={zustand.setzeGruppe}
          />
          {zustand.gruppe === BOTGRUPPE ? (
            <Botbildgitter titel={titel} zustand={zustand} />
          ) : (
            <Portraetgitter titel={titel} zustand={zustand} />
          )}
        </div>
      )}
      {zustand.art === "eigen" && <EigenesBildWahl zustand={zustand} />}
    </div>
  );
}
