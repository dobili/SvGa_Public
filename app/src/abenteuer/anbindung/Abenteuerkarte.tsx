/**
 * Die Kachel „Chessfare“ auf der Seite „Spielen“: der sichtbare Einstieg ins Spiel neben der
 * Adresse #abenteuer (docs/spiel/04_Architektur.md, Einhängepunkt 1). Seit 8.12.2026 (Wunsch des
 * Autors: „Chessfare bitte als Kachel neben das Monatsturnier, damit es nicht so leer ist“) steht
 * sie als letzte Kachel im Raster der Spielkacheln statt als eigene breite Karte darunter.
 *
 * Sichtbar nur, wenn das Zusatzpaket geladen ist oder ein Spielstand existiert: Ohne das Spiel
 * soll die App aussehen und arbeiten wie bisher (Wunsch des Autors, 8.11.2026).
 * Rolle im Gesamtbild: Gehört zum Kern der App (klein); sie zeigt ohne Spielstand die Einladung,
 * mit Spielstand den Namen des Helden und „Weiterspielen“. Alles Weitere (Paket laden, Namenswahl)
 * macht die Zusatzansicht (anbindung/AbenteuerAnsicht.tsx).
 * Abhängigkeiten: anbindung/dienste.ts (Spielstand), app/navigationsKontext.ts, i18n.
 */
import { Ghost } from "lucide-react";
import { useNavigation } from "../../app/navigationsKontext";
import "../abenteuer.css";
import "../abenteuer-atmosphaere.css";
import { t } from "../../i18n/sprache";
import { ANSICHT_ABENTEUER } from "../schnittstelle/modul";
import { useAbenteuerstand } from "./dienste";
import { useEffect, useState } from "react";
import { weiterText } from "./abenteuerkartentext";
import { beiPaketAenderung, paketzustand } from "../paket/paketlader";

/** Größe des Geists (Ambrose) in der Kachel, wie die Zeichen der übrigen Spielkacheln. */
const KACHELZEICHEN = 28;

/** Kachel „Chessfare“ auf „Spielen“; nur sichtbar mit Paket oder Spielstand (Wunsch des Autors, 8.11.2026, Dateikopf). */
export function Abenteuerkarte() {
  const { navigiere } = useNavigation();
  const stand = useAbenteuerstand();
  const installiert = useInstalliert();
  // Ohne geladenes Spiel und ohne Spielstand bleibt die App wie ohne Spiel (Wunsch des Autors,
  // 8.11.2026); der Einstieg ist dann nur die Adresse #abenteuer.
  if (!stand && !installiert) return null;
  return (
    <button
      type="button"
      className="spielkachel abenteuer-kachel"
      data-testid="abenteuer-karte-knopf"
      data-tour="spielen-abenteuer"
      aria-label={`${t("abenteuer.titel")}: ${stand ? t("abenteuer.karteWeiterKnopf") : t("abenteuer.karteKnopf")}`}
      onClick={() => navigiere({ bildschirm: "zusatz", kennung: ANSICHT_ABENTEUER })}
    >
      <span className="spielkachel-bild">
        <Ghost size={KACHELZEICHEN} aria-hidden="true" />
      </span>
      <span className="spielkachel-titel">{t("abenteuer.titel")}</span>
      <span className="spielkachel-text">
        {stand ? weiterText(stand.held.name) : t("abenteuer.karteEinladung")}
      </span>
    </button>
  );
}

/** Ist das Zusatzpaket geladen (vorhanden oder veraltet)? Prüft einmal und bei jeder Änderung. */
function useInstalliert(): boolean {
  const [installiert, setzeInstalliert] = useState(false);
  useEffect(() => {
    let aktiv = true;
    const pruefe = () => {
      paketzustand()
        .then((z) => {
          if (aktiv) setzeInstalliert(z.art === "vorhanden" || z.art === "veraltet");
        })
        // Ohne Antwort bleibt die Karte bei „nicht installiert“; der Grund steht in der Konsole.
        .catch((fehler: unknown) => console.warn("Abenteuer: Paketzustand nicht lesbar", fehler));
    };
    pruefe();
    const ende = beiPaketAenderung(pruefe);
    return () => {
      aktiv = false;
      ende();
    };
  }, []);
  return installiert;
}
