/**
 * Erinnerung oben in der App: „Deine Daten liegen nur auf diesem Gerät“ mit „Jetzt sichern“.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (6.12.2026): „Sicherung als Datei mit Erinnerung, sobald
 * es echte Leser gibt: der Speicher liegt nur im Browser.“ Bis dahin stand die Erinnerung nach
 * vier Wochen nur als oranger Punkt in den Einstellungen; wer dort nie hinschaute, sicherte nie.
 * Jetzt erscheint sie als Band wie der Update- und der Safari-Hinweis, sobald sie fällig ist
 * (useSicherungshinweis.ts, app/sicherungshinweis.ts), aber nur auf den Startseiten der Bereiche
 * (Buch, Training, Spielen, Nachschlagen, Profil), die der Leser täglich sieht: nie mitten in einer
 * Partie, Übung, einem Trainer oder im Schach-Abenteuer, nie während Rundgang, Startwahl oder
 * Sprachfrage. „Jetzt sichern“ legt die Datei mit einem Tipp an (auf dem iPhone über das
 * Teilen-Menü, sicherungAnlegen.ts, derselbe Weg wie auf der Seite „Deine Daten“) und bestätigt
 * kurz mit Datum; „Später“ gibt eine Woche Ruhe. Den Abstand (zwei, vier Wochen, nie) wählt der
 * Leser auf der Seite „Deine Daten“.
 * Abhängigkeiten: useSicherungshinweis.ts, einstellungen/sicherungAnlegen.ts, Navigation, Tour,
 * app/sprachangebot.ts, i18n.
 */
import { useEffect, useState } from "react";
import { useNavigation } from "../../../app/navigationsKontext";
import { useSprachangebotFaellig } from "../../../app/sprachangebot";
import type { Ansicht } from "../../../app/stapel";
import { datumText, t, tZahl } from "../../../i18n/sprache";
import { useTourMerker } from "../../../tour/tourMerker";
import { useLaufendeTour, useStartwahlOffen } from "../../../tour/tourStand";
import { bevorzugterSicherungsweg, legeSicherungAn } from "../einstellungen/sicherungAnlegen";
import { useSicherungshinweis } from "./useSicherungshinweis";

/** So lange steht die Bestätigung „Gesichert am …“, bevor das Band verschwindet. */
const BESTAETIGUNG_MS = 6000;

type Meldung =
  | { readonly art: "gesichert"; readonly jetzt: Date }
  | { readonly art: "fehler"; readonly text: string };

/** Startseiten der Bereiche: ruhige Stellen, an denen der Leser gerade nichts anderes tut. */
function istStartseite(ansicht: Ansicht): boolean {
  switch (ansicht.bildschirm) {
    case "buch":
    case "training":
    case "nachschlagen":
    case "ich":
      return true;
    case "spielen":
      // Nur die Startseite, nicht die Vorbereitung einer Partie (Unterseite, Stellung, Probe).
      return !ansicht.seite && !ansicht.startFen && !ansicht.probe;
    default:
      return false;
  }
}

/** Darf die Erinnerung jetzt erscheinen? Startseite, kein Rundgang, keine Startfrage. */
function useRuhigerMoment(): boolean {
  const { ansicht } = useNavigation();
  const tour = useLaufendeTour();
  const startwahl = useStartwahlOffen();
  const merker = useTourMerker();
  const sprachfrage = useSprachangebotFaellig();
  // Wie TourAngebot.tsx: Beim ersten Start kommt noch die Startwahl.
  const startwahlKommt = !merker.angeboten && merker.symbolAn;
  return istStartseite(ansicht) && tour === null && !startwahl && !startwahlKommt && !sprachfrage;
}

/** „Letzte Sicherung: vor 5 Wochen.“ oder „Noch nie gesichert.“ */
function letzteText(wochen: number | null): string {
  if (wochen === null) return t("sicherung.hinweis.nie");
  return tZahl("sicherung.hinweis.vorWochen", wochen, { anzahl: wochen });
}

/** Die Erinnerung an die Datensicherung oben, mit „Jetzt sichern“ und „Später“. */
export function SicherungsHinweis() {
  const hinweis = useSicherungshinweis();
  const ruhig = useRuhigerMoment();
  const [meldung, setzeMeldung] = useState<Meldung | null>(null);
  const [laeuft, setzeLaeuft] = useState(false);
  useEffect(() => {
    if (meldung?.art !== "gesichert") return;
    const zeitgeber = window.setTimeout(() => setzeMeldung(null), BESTAETIGUNG_MS);
    return () => window.clearTimeout(zeitgeber);
  }, [meldung]);
  if (meldung?.art === "gesichert") return <Bestaetigung jetzt={meldung.jetzt} />;
  if (!hinweis.faellig || !ruhig) return null;
  const sichere = async () => {
    setzeLaeuft(true);
    const ergebnis = await legeSicherungAn(bevorzugterSicherungsweg());
    setzeLaeuft(false);
    if (ergebnis.art === "gesichert") setzeMeldung({ art: "gesichert", jetzt: ergebnis.jetzt });
    if (ergebnis.art === "fehler")
      setzeMeldung({
        art: "fehler",
        text: t("sicherung.exportFehler", { fehler: ergebnis.meldung }),
      });
  };
  return (
    <div
      className="update-hinweis sicherungs-hinweis"
      role="status"
      data-testid="sicherungshinweis"
    >
      <span>
        {t("sicherung.hinweis.text")} {letzteText(hinweis.wochen)}
      </span>
      {meldung?.art === "fehler" && (
        <span className="sicherungs-hinweis-fehler">{meldung.text}</span>
      )}
      <div className="sicherungs-hinweis-knoepfe">
        <button type="button" disabled={laeuft} onClick={() => void sichere()}>
          {t("sicherung.hinweis.jetzt")}
        </button>
        <button type="button" className="leise" onClick={hinweis.spaeter}>
          {t("sicherung.hinweis.spaeter")}
        </button>
      </div>
    </div>
  );
}

/** Kurze Bestätigung nach dem Sichern, mit Datum; verschwindet von selbst. */
function Bestaetigung({ jetzt }: { jetzt: Date }) {
  return (
    <div
      className="update-hinweis sicherungs-hinweis"
      role="status"
      data-testid="sicherungshinweis-bestaetigt"
    >
      <span>{t("sicherung.hinweis.gesichert", { datum: datumText(jetzt) })}</span>
    </div>
  );
}
