/**
 * Knopf „Im Buch nachlesen“ an einer Dialogzeile mit Brettbeispiel (Auftrag H, 5.12.2026).
 *
 * Rolle im Gesamtbild: Zeigt eine Figur ein Konzept am Brett (Marke `#brett`, dialog/Brettbeispiel.tsx),
 * steht im Kopf der Zeile neben dem Namen ein kleiner Knopf. Er öffnet das Blatt mit Glossareintrag
 * und Abbildung des Buches (dialog/Buchblatt.tsx) über dem Spiel; das Gespräch bleibt stehen.
 * Fassung (Bedingung des Autors): Nur wenn es das Buch gibt (dialog/buchstelle.ts, buchVorhanden).
 * In Chessfare allein rendert die Komponente nichts, ruft keinen Hook auf, lädt weder Glossar noch
 * das Blatt.
 * Sichtbar nur, wenn das Buch zum Beispiel etwas hat: Begriff im Glossar oder eigene Abbildung.
 * Abhängigkeiten: dialog/brettbeispieldaten.ts, dialog/buchstelle.ts, daten/laden.ts, i18n.
 */
import { BookOpen } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { ladeGlossar } from "../../daten/laden";
import { t } from "../../i18n/sprache";
import { useBrettbeispiel } from "./brettbeispieldaten";
import type { Brettmarke } from "./brettmarke";
import { buchstelle, buchVorhanden, type Buchstelle } from "./buchstelle";
import { istFundmarke } from "./fundbeispiel";
import "./buchblatt.css";

const Buchblatt = lazy(() => import("./Buchblatt"));
const SYMBOLGROESSE = 16;

/** Die Begriffe des Glossars, sobald geladen; null bis dahin (dann kein Knopf, kein Flackern). */
function useGlossarbegriffe(): ReadonlySet<string> | null {
  const [begriffe, setzeBegriffe] = useState<ReadonlySet<string> | null>(null);
  useEffect(() => {
    let aktiv = true;
    ladeGlossar()
      .then((glossar) => {
        if (aktiv) setzeBegriffe(new Set(glossar.eintraege.map((e) => e.begriff)));
      })
      .catch((fehler: unknown) => {
        // Ohne Glossar (offline vor dem ersten Laden) bleibt die Abbildung des Beispiels.
        console.warn("Glossar für „Im Buch nachlesen“ nicht geladen:", fehler);
        if (aktiv) setzeBegriffe(new Set());
      });
    return () => {
      aktiv = false;
    };
  }, []);
  return begriffe;
}

/** Die Buchstelle zur Marke; null, solange Daten laden oder wenn das Buch nichts dazu hat. */
function useBuchstelle(marke: Brettmarke): Buchstelle | null {
  const beispiel = useBrettbeispiel(marke.kennung);
  const begriffe = useGlossarbegriffe();
  if (!beispiel || !begriffe) return null;
  return buchstelle(beispiel, begriffe);
}

/**
 * Knopf und, wenn offen, das Blatt; ohne eigenen Zustand (testbar ohne Browser).
 * Eingaben: die Buchstelle, ob das Blatt offen ist, Öffnen und Schließen.
 */
export function Buchknopf({
  stelle,
  offen,
  beiOeffnen,
  beiSchliessen,
}: {
  readonly stelle: Buchstelle;
  readonly offen: boolean;
  readonly beiOeffnen: () => void;
  readonly beiSchliessen: () => void;
}) {
  return (
    <>
      <button
        type="button"
        className="knopf-zweit abenteuer-dialog-buch"
        data-testid="abenteuer-imbuch"
        data-begriff={stelle.begriff ?? undefined}
        data-abbildung={stelle.abbildung ?? undefined}
        onClick={(e) => {
          // Der Tipp gehört dem Knopf, nicht dem Dialog (kein „Weiter“, kein Sprung der Kamerafahrt).
          e.stopPropagation();
          beiOeffnen();
        }}
      >
        <BookOpen size={SYMBOLGROESSE} aria-hidden="true" />
        {t("abenteuer.buch.nachlesen")}
      </button>
      {offen && (
        <Suspense fallback={null}>
          <Buchblatt stelle={stelle} beiSchliessen={beiSchliessen} />
        </Suspense>
      )}
    </>
  );
}

/** Knopf und Blatt, nur in Fassungen mit Buch eingehängt (Hooks erst hier). */
function KnopfMitBlatt({ marke }: { readonly marke: Brettmarke }) {
  const stelle = useBuchstelle(marke);
  const [offen, setzeOffen] = useState(false);
  if (!stelle) return null;
  return (
    <Buchknopf
      stelle={stelle}
      offen={offen}
      beiOeffnen={() => setzeOffen(true)}
      beiSchliessen={() => setzeOffen(false)}
    />
  );
}

/**
 * Der Knopf zur Marke einer Dialogzeile; nichts in Chessfare allein (ohne Buch).
 * Beispiel: Lily, „Und zwei auf einmal, das ist die Gabel!“ (#brett:springergabel) → Knopf, Blatt
 * „Gabel“ mit Abb. 7.2. Sonderfall: Mrs. Calloways Springer hat weder Glossareintrag noch
 * Abbildung → kein Knopf.
 */
export function ImBuchKnopf({ marke }: { readonly marke: Brettmarke }) {
  // Lose Seiten verraten das Buch nie (Paket „Buchseiten“, 19.12.2026), auch nicht in der Fassung „voll“.
  if (!buchVorhanden() || istFundmarke(marke.kennung)) return null;
  return <KnopfMitBlatt marke={marke} />;
}
