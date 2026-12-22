/**
 * Inhalte der Unterseiten des Profils: je Seite die Karten, die dort stehen.
 *
 * Rolle im Gesamtbild: Die Liste profilseiten.ts ordnet sie Kennung und Name zu. Die Karten sind
 * dieselben wie vor dem Umbau des Profils (22.12.2026), nur auf Seiten verteilt.
 * Abhängigkeiten: Karten des Profils, Profilkarten.tsx, Klappkarte.tsx, Speicher, i18n.
 */
import { t } from "../../../i18n/sprache";
import { useSpeicher } from "../../../speicher/speicher";
import { WERTUNGSTEMPI } from "../../../spiel/elomodell";
import { Erfolge } from "../erfolge/Erfolge";
import { Fortschrittsuebersicht } from "../fortschritt/Fortschrittsuebersicht";
import { LetzteSpielstaerke } from "../fortschritt/LetzteSpielstaerke";
import { Klappkarte } from "../klappkarte/Klappkarte";
import { LernpfadKnopf } from "../lernpfad/LernpfadKnopf";
import { Partienliste } from "../partienliste/Partienliste";
import { Profilkarten } from "../profilkarten/Profilkarten";
import { Taktikwertungskarte } from "../wertung/Taktikwertungskarte";
import { Wertungskarte } from "../wertung/Wertungskarte";

/** Wertung mit Verlauf und Phasen, darunter „Deine Spielstärke“ (bis 22.12.2026 auf
 * Spielen) und die Taktikwertung. */
export function Wertungsseite({ wert }: { readonly wert: string | null }) {
  const punkte = useSpeicher((z) => z.daten.spiel.wertung);
  const partien = useSpeicher((z) => z.daten.spiel.partien);
  const start = WERTUNGSTEMPI.find((tempo) => tempo === wert) ?? null;
  return (
    <>
      <Wertungskarte punkte={punkte} partien={partien} start={start} />
      <LetzteSpielstaerke partien={partien} />
      <Taktikwertungskarte />
    </>
  );
}

export function Erfolgsseite() {
  return (
    <>
      <Klappkarte kennung="erfolge" titel={t("profil.erfolge.titel")} symbol="erfolge">
        <Erfolge />
      </Klappkarte>
      <Profilkarten seite="erfolge" />
    </>
  );
}

export function Wegseite() {
  return (
    <>
      <LernpfadKnopf ort="profil" />
      <Fortschrittsuebersicht />
    </>
  );
}

export function Partienseite() {
  const partien = useSpeicher((z) => z.daten.spiel.partien);
  return <Partienliste partien={partien} />;
}

export function Rekordseite() {
  return <Profilkarten seite="rekorde" />;
}

export function Aussehenseite() {
  return <Profilkarten seite="aussehen" einzeln />;
}
