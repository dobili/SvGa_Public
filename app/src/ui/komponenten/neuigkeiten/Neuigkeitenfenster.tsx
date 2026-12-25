/**
 * Fenster „Was ist neu“, einmal nach jedem Update auf eine veröffentlichte Version (Wunsch des
 * Autors, 23.12.2026).
 *
 * Rolle im Gesamtbild: Steht in App.tsx (erlaubt auf den Hauptseiten der fünf Reiter) und in der
 * Hülle des Abenteuers (erlaubt nur vor dem Spiel, im Hauptmenü), nie über Partie, Aufgabe oder
 * Spielszene. Es wartet, bis kein anderes Fenster offen ist (Startwahl, Sprache, Tour, Beta-Hinweis,
 * Startanimation). Ob etwas
 * fällig ist, rechnet app/neuigkeiten.ts; gemerkt wird beim Schließen.
 * Abhängigkeiten: app/neuigkeiten.ts, Blatt.tsx, app/blattstapel.ts, speicher, i18n.
 */
import { useEffect, useRef, useState } from "react";
import { useZurueckSchliesst } from "../../../app/blattstapel";
import {
  faelligeNeuigkeit,
  merkeGesehen,
  merkeNeuesGeraet,
  schonBenutzt,
  type Neuigkeitenversion,
} from "../../../app/neuigkeiten";
import { t } from "../../../i18n/sprache";
import { speicherzustand, useSpeicher } from "../../../speicher/speicher";
import { tourmerker } from "../../../tour/tourMerker";
import { Blatt } from "../auswertung/Blatt";
import { Neuigkeitentext } from "./Neuigkeitentext";

/** Kurz warten, damit andere Fenster des Starts zuerst kommen. */
const WARTEN_MS = 800;
/**
 * Was das Fenster nicht überdecken darf. „Partie einstellen“ ist ein natives <dialog> ohne role und
 * läge sonst über dem Fenster, das dann ungelesen als gesehen gälte (Fund N84, 25.12.2026).
 */
const ANDERES = '[role="dialog"], dialog[open], .startanimation';

/** Wartet auf einen freien Augenblick und liefert dann den fälligen Text. */
function useFaellig(erlaubt: boolean) {
  const [eintrag, setzeEintrag] = useState<Neuigkeitenversion | null>(null);
  // Vor diesem Start gestellt? Die Startwahl selbst merkt sich ihre Antwort erst danach.
  const [startwahlGestellt] = useState(() => tourmerker().angeboten);
  const geladen = useSpeicher((z) => z.geladen);
  useEffect(() => {
    if (geladen) merkeNeuesGeraet(schonBenutzt(speicherzustand().daten, startwahlGestellt));
  }, [geladen, startwahlGestellt]);
  useEffect(() => {
    if (!geladen || !erlaubt || faelligeNeuigkeit() === null) return;
    const uhr = window.setInterval(() => {
      if (document.querySelector(ANDERES)) return;
      window.clearInterval(uhr);
      setzeEintrag(faelligeNeuigkeit());
    }, WARTEN_MS);
    return () => window.clearInterval(uhr);
  }, [geladen, erlaubt]);
  const schliesse = () => {
    if (eintrag) merkeGesehen(eintrag.version);
    setzeEintrag(null);
  };
  return { eintrag: erlaubt ? eintrag : null, schliesse };
}

interface Fensterwerte {
  readonly eintrag: Neuigkeitenversion;
  readonly schliesse: () => void;
}

/** Im Spiel: ein Fenster im Stil des Spielmenüs. Fokus auf „Weiter“, Escape schließt. */
function Spielfenster({ eintrag, schliesse }: Fensterwerte) {
  const knopf = useRef<HTMLButtonElement>(null);
  useZurueckSchliesst(true, schliesse);
  useEffect(() => {
    knopf.current?.focus();
  }, []);
  return (
    <section
      className="abenteuer-menue"
      role="dialog"
      aria-labelledby="neuigkeiten-titel"
      data-testid="neuigkeiten-fenster"
      onKeyDown={(e) => {
        if (e.key === "Escape") schliesse();
      }}
    >
      <h2 id="neuigkeiten-titel">{t("neuigkeiten.titel")}</h2>
      <Neuigkeitentext inhalt={eintrag} />
      <button
        type="button"
        ref={knopf}
        className="knopf-haupt"
        data-testid="neuigkeiten-weiter"
        onClick={schliesse}
      >
        {t("neuigkeiten.weiter")}
      </button>
    </section>
  );
}

/** Eingaben: ob es jetzt erscheinen darf, und ob es im Spiel steht (Aussehen). */
export function Neuigkeitenfenster({
  erlaubt,
  imSpiel = false,
}: {
  readonly erlaubt: boolean;
  readonly imSpiel?: boolean;
}) {
  const { eintrag, schliesse } = useFaellig(erlaubt);
  if (!eintrag) return null;
  if (imSpiel) return <Spielfenster eintrag={eintrag} schliesse={schliesse} />;
  return (
    <Blatt
      titel={t("neuigkeiten.titel")}
      testid="neuigkeiten-fenster"
      beiSchliessen={schliesse}
      kinder={
        <>
          <Neuigkeitentext inhalt={eintrag} />
          <button
            type="button"
            className="knopf-haupt"
            data-testid="neuigkeiten-weiter"
            onClick={schliesse}
          >
            {t("neuigkeiten.weiter")}
          </button>
        </>
      }
    />
  );
}
