/**
 * Kopf der Profilseite mit Porträt und Namen des Lesers (Wunsch des Autors vom 25.10.2026);
 * „Name und Porträt“ öffnet den Editor in derselben Karte.
 *
 * Rolle im Gesamtbild: Ganz oben im Profil (bildschirme/Ich.tsx). Ohne Namen und Bild lädt ein
 * Satz dazu ein; beides ist freiwillig. Dieselben Angaben erscheinen in Partie, Partienliste und
 * PGN (spieler.ts).
 * Seit 0.3.2: Sind Name oder Bild gesetzt, steht statt des Textknopfes ein unauffälliger Stift am
 * Rand der Karte (Wunsch des Autors, 26.10.2026); der Textknopf lädt nur zum ersten Mal ein.
 * Seit „Aussehen im Profilkopf“ (Wunsch des Autors, 4.12.2026) zeigt der Kopf das Aussehen genau
 * wie die Vorschau „So siehst du gerade aus“: dieselbe Komponente (extras/Aussehenskopf.tsx) mit
 * Rahmen, Anstecker, Titelband und „Stufe 3 · Zentrum“, dahinter der gewählte Hintergrund
 * (extras/Aussehenshintergrund.tsx). Der Editor zeigt keinen Hintergrund.
 * Abhängigkeiten: ProfilEditor, spieler.ts, extras/Aussehenskopf.tsx,
 * extras/Aussehenshintergrund.tsx, extras/extrawahl.ts, i18n, lucide-react.
 */
import { Pencil } from "lucide-react";
import { useState } from "react";
import { t } from "../../i18n/sprache";
import { Aussehenshintergrund } from "../komponenten/extras/Aussehenshintergrund";
import { Aussehenskopf } from "../komponenten/extras/Aussehenskopf";
import { HINTERGRUND_KONFETTI, useGewaehlteExtras } from "../komponenten/extras/extrawahl";
import { ProfilEditor } from "./ProfilEditor";
import { useSpielerprofil } from "./spieler";

/** Größe des Stiftes zum Bearbeiten. */
const STIFTGROESSE = 18;
/** Testkennungen von Name und Titel im Profilkopf (wie vor dem 4.12.2026). */
const KENNUNGEN = { name: "profilname", titel: "profiltitel" } as const;

/** Einladung und Knopf, solange Name und Bild fehlen. */
function Einladung({ beiBearbeiten }: { beiBearbeiten: () => void }) {
  return (
    <>
      <span className="hinweis">{t("profil.einladung")}</span>
      {/* Unter dem Namen, damit ein langer Name nicht mitten im Wort umbricht. */}
      <button type="button" className="knopf-zweit" onClick={beiBearbeiten}>
        {t("profil.bearbeiten")}
      </button>
    </>
  );
}

/** Der geschlossene Kopf: Hintergrund, Aussehen und Stift. */
function Kopf({ leer, beiBearbeiten }: { leer: boolean; beiBearbeiten: () => void }) {
  const gewaehlt = useGewaehlteExtras();
  return (
    <>
      <Aussehenshintergrund
        wert={gewaehlt.hintergrund ?? HINTERGRUND_KONFETTI}
        konfetti={gewaehlt.konfetti ?? "app"}
      />
      <div className="profilkarte-kopf">
        <Aussehenskopf
          titel={gewaehlt.titel ?? ""}
          kennungen={KENNUNGEN}
          kinder={leer && <Einladung beiBearbeiten={beiBearbeiten} />}
        />
        {!leer && (
          <button
            type="button"
            className="knopf-symbol profilkarte-stift"
            aria-label={t("profil.bearbeiten")}
            title={t("profil.bearbeiten")}
            onClick={beiBearbeiten}
          >
            <Pencil size={STIFTGROESSE} aria-hidden="true" />
          </button>
        )}
      </div>
    </>
  );
}

/** Die Karte; geschlossen Aussehen, Name und Knopf, offen der Editor. */
export function ProfilKarte() {
  const profil = useSpielerprofil();
  const [offen, setzeOffen] = useState(false);
  const leer = !profil.name && !profil.bild;
  return (
    <section
      className={`karte profilkarte${offen ? "" : " aussehensflaeche"}`}
      data-testid="profilkarte"
      data-tour="profil-karte"
    >
      {offen ? (
        <ProfilEditor start={profil} beiFertig={() => setzeOffen(false)} />
      ) : (
        <Kopf leer={leer} beiBearbeiten={() => setzeOffen(true)} />
      )}
    </section>
  );
}
