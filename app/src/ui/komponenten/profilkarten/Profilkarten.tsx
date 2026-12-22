/**
 * Die Karten der Pakete im Profil (Gamifizierung G4), je Unterseite die sichtbaren
 * nach Rang. Stehen auf der Seite mehrere Karten, liegt jede in einer Klappkarte (zuklappbar,
 * 7.12.2026); eine einzelne Karte steht immer offen.
 * Abhängigkeiten: profilkarten.ts, Klappkarte, Speicher.
 */
import { useSpeicher } from "../../../speicher/speicher";
import { Klappkarte } from "../klappkarte/Klappkarte";
import { PROFILKARTEN, type Kartenseite } from "./profilkarten";

/**
 * Die sichtbaren Karten einer Unterseite; ohne Eintrag nichts. `einzeln`: ohne Pfeil zum Zuklappen.
 * Beispiel: Seite „rekorde“ → Rekorde, Erreichte Ziele, Rückblicke.
 */
export function Profilkarten({
  seite,
  einzeln = false,
}: {
  seite: Kartenseite;
  einzeln?: boolean;
}) {
  const daten = useSpeicher((z) => z.daten);
  const karten = PROFILKARTEN.filter((k) => k.seite === seite && k.sichtbar(daten)).sort(
    (a, b) => a.rang - b.rang,
  );
  return (
    <>
      {karten.map(({ kennung, titel, Karte }) =>
        einzeln ? (
          <Karte key={kennung} />
        ) : (
          <Klappkarte key={kennung} kennung={kennung} titel={titel()}>
            <Karte />
          </Klappkarte>
        ),
      )}
    </>
  );
}
