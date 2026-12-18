/**
 * Brett mit Zugseite und den Brettknöpfen (Werkzeuge, drehen).
 *
 * Rolle im Gesamtbild: Oberer Teil des Abbildung-Bildschirms (Pflichtenheft 4
 * „Brettdarstellung“: Brett drehen, Koordinaten ein und aus; „Skelett-Ansicht“). Unten rechts
 * stehen die Werkzeug-Symbole (Brettsymbole.tsx) und „Brett drehen“; die Koordinaten stellt man
 * in den Einstellungen ein (das Gerät merkt sie sich), die Skelett-Ansicht schaltet das Bündel
 * „Skelett-Röntgen“. Einen eigenen Hinweis zu den Markierungen des Buches gibt es nicht (Wunsch
 * des Autors: Platz sparen; die Bildunterschrift erklärt sie ohnehin).
 * Beim Weiterspielen fragt hier eine kleine Auswahl nach der Figur für die Umwandlung.
 * Bildschirmleser hören jeden neuen Zug in einer Live-Region („Schwarz: Sf6, Schach“,
 * schach/zugansage.ts, Prüfung rv2, 12/2026); die Beschriftung des Brettes nennt, wer am Zug ist.
 * Abhängigkeiten: ui/brett, schach/weiterspielen.ts, schach/zugansage.ts, app/merker.ts, i18n,
 * lucide-react.
 */
import { RotateCw } from "lucide-react";
import { useState } from "react";
import type { Markierung } from "../../../analyse/werkzeug";
import { liesMerker } from "../../../app/merker";
import { t } from "../../../i18n/sprache";
import { farbkuerzel, type Stellung } from "../../../schach/stellung";
import { skelettFen } from "../../../schach/weiterspielen";
import { zugansage, zugansageText } from "../../../schach/zugansage";
import { Umwandlung } from "./Umwandlung";
import { Zusatzwahl } from "./Zusatzwahl";
import { Brett } from "../../brett/Brett";
import type { Brettbedienung } from "./useBrettbedienung";

const SYMBOLGROESSE = 20;

/** Ein Schalter mit Symbol (aria-pressed), etwa „Brett drehen“. */
function Schalter({
  an,
  name,
  kurz,
  beiKlick,
  tour,
  children,
}: {
  an: boolean;
  name: string;
  /** Ziel-Kennung für die Tour (tour/touren.ts). */
  tour: string;
  /** Kurzes Wort unter dem Symbol (DS5). */
  kurz: string;
  beiKlick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className="knopf-symbol brettschalter"
      data-tour={tour}
      aria-pressed={an}
      aria-label={name}
      title={name}
      onClick={beiKlick}
    >
      {children}
      <span className="brettschalter-text" aria-hidden="true">
        {kurz}
      </span>
    </button>
  );
}

/**
 * Der Satz zum letzten Zug, neu berechnet, sobald sich die Stellung ändert.
 * Eingaben: Stellung und letzter Zug. Ausgabe: Ansage oder leer (erste Stellung, Sprung).
 * Beispiel: nach 1. e4 gegen den Bot und seiner Antwort e5 → „Schwarz: e5“.
 */
function useZugansage(fen: string, letzterZug: { von: string; nach: string } | null): string {
  // Vorheriger Wert im Zustand statt im Effekt (React: „Storing information from previous renders“).
  const [stand, setzeStand] = useState({ fen, ansage: "" });
  if (stand.fen !== fen) {
    const ansage = letzterZug ? zugansage(stand.fen, fen, letzterZug.von, letzterZug.nach) : null;
    setzeStand({ fen, ansage: ansage ? zugansageText(ansage) : "" });
  }
  return stand.ansage;
}

/**
 * Das Brett der Abbildung.
 *
 * Eingaben: Stellung, Markierungen, ob sie aus dem Buch stammen, letzter Zug, Bedienung,
 * Beschriftung für Bildschirmleser, ob das Brett anfangs gedreht ist (Partie mit Schwarz),
 * Werkzeug-Symbole vor „Brett drehen“, weitere Schalter danach (Partie: ruhige Ansicht), ob die
 * Skelett-Ansicht an ist, eine schmale Leiste links neben dem Brett (Partie: Bewertungsbalken
 * im Rückblick; sie erfährt, ob das Brett gedreht ist), eine Überlagerung des Brettes (Partie:
 * Ergebnis am Ende, R38).
 */
export function Brettbereich({
  stellung,
  markierungen,
  letzterZug,
  bedienung,
  beschriftung,
  anfangsGedreht = false,
  werkzeugSymbole = null,
  zusatzSchalter = null,
  skelett = false,
  seitenleiste = null,
  ueberlagerung = null,
  tour = "brett",
}: {
  stellung: Stellung;
  markierungen: readonly Markierung[];
  letzterZug: { von: string; nach: string } | null;
  bedienung: Brettbedienung;
  beschriftung: string;
  anfangsGedreht?: boolean;
  werkzeugSymbole?: React.ReactNode;
  zusatzSchalter?: React.ReactNode;
  skelett?: boolean;
  seitenleiste?: ((gedreht: boolean) => React.ReactNode) | null;
  /** Über dem Brett, etwa das Ergebnis am Partieende (R38); als Funktion mit der Drehung,
      wenn die Lage vom Feld abhängt (Zugmarke, 0.2.131). */
  ueberlagerung?: React.ReactNode | ((gedreht: boolean) => React.ReactNode);
  /** Ziel-Kennung des Bretts für die Tour; die Variantenpartie hat ihren eigenen Text (ohne Rückblick). */
  tour?: string;
}) {
  const [gedreht, setzeGedreht] = useState(anfangsGedreht);
  // Die Koordinaten stellt man in den Einstellungen ein; der Bildschirm liest sie beim Öffnen.
  const [koordinaten] = useState(liesMerker("koordinaten") !== "aus");
  const amZug = farbkuerzel(stellung.amZug);
  const ansage = useZugansage(stellung.fen, letzterZug);
  return (
    <div className="brettbereich">
      <div className={seitenleiste ? "brett-mit-leiste" : undefined} data-tour={tour}>
        {seitenleiste?.(gedreht)}
        <Brett
          fen={skelett ? skelettFen(stellung.fen) : stellung.fen}
          markierungen={skelett ? [] : markierungen}
          gedreht={gedreht}
          koordinaten={koordinaten}
          letzterZug={letzterZug}
          ausgewaehlt={bedienung.ausgewaehlt}
          ziele={bedienung.ziele}
          gesperrt={bedienung.gesperrt?.feld ?? null}
          beiFeld={bedienung.beiFeld}
          ziehen={bedienung.ziehen}
          ueberlagerung={
            typeof ueberlagerung === "function" ? ueberlagerung(gedreht) : ueberlagerung
          }
          beschriftung={`${beschriftung}, ${t(`abbildung.amZug.${amZug}`)}`}
          zuegeNachspielen
        />
      </div>
      <p className="nur-vorlesen" aria-live="polite" data-testid="zugansage">
        {ansage}
      </p>
      {bedienung.umwandlungOffen && <Umwandlung beiWahl={bedienung.waehleUmwandlung} />}
      {bedienung.zusatzwahl && bedienung.waehleZusatz && (
        <Zusatzwahl zusaetze={bedienung.zusatzwahl} beiWahl={bedienung.waehleZusatz} />
      )}
      {bedienung.gesperrt && (
        <p className="brett-sperre" role="status" data-testid="brett-sperre">
          {t(`brett.sperre.${bedienung.gesperrt.grund}`)}
        </p>
      )}
      <div className="brettzeile">
        <p className="am-zug">
          <span className={`am-zug-marke am-zug-${amZug}`} aria-hidden="true" />
          {t(`abbildung.amZug.${amZug}`)}
        </p>
        <div
          className="brettschalter-gruppe"
          data-tour="brett-werkzeuge"
          role="group"
          aria-label={t("abbildung.brettwerkzeuge")}
        >
          {werkzeugSymbole}
          <Schalter
            an={gedreht}
            name={t("brett.drehen")}
            kurz={t("brett.drehenKurz")}
            tour="brett-drehen"
            beiKlick={() => setzeGedreht(!gedreht)}
          >
            <RotateCw size={SYMBOLGROESSE} aria-hidden="true" />
          </Schalter>
          {zusatzSchalter}
        </div>
      </div>
      {skelett && <p className="hinweis">{t("brett.skelettHinweis")}</p>}
    </div>
  );
}
