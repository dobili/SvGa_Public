/**
 * Die Karten der Pakete im Profil (Gamifizierung G4), alle sichtbaren nach Rang.
 * Jede liegt in einer Klappkarte (zuklappbar, 7.12.2026).
 * Abhängigkeiten: profilkarten.ts, Klappkarte, Speicher.
 */
import { useSpeicher } from "../../../speicher/speicher";
import { Klappkarte } from "../klappkarte/Klappkarte";
import { PROFILKARTEN } from "./profilkarten";

/** Die sichtbaren Profilkarten; ohne Eintrag nichts. */
export function Profilkarten() {
  const daten = useSpeicher((z) => z.daten);
  const karten = PROFILKARTEN.filter((k) => k.sichtbar(daten)).sort((a, b) => a.rang - b.rang);
  if (karten.length === 0) return null;
  return (
    <>
      {karten.map(({ kennung, titel, Karte }) => (
        <Klappkarte key={kennung} kennung={kennung} titel={titel()}>
          <Karte />
        </Klappkarte>
      ))}
    </>
  );
}
