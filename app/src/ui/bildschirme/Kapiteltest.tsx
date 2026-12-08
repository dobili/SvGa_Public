/**
 * Bildschirm „Kapiteltest“ (Wunsch des Autors, 6.12.2026: „Kapiteltest am Ende jedes
 * Buchkapitels: 10 gemischte Aufgaben; bestanden schaltet etwas frei“).
 *
 * Rolle im Gesamtbild: Zusatzansicht „kapiteltest“ (app/zusatzansichten.ts, Wert: Kapitelnummer),
 * geöffnet von der Karte „Kapiteltest“ der Kapitelseite und vom Lernpfad. Drei Schritte:
 * Einstieg (Zahl der Aufgaben, Regeln, bestes Ergebnis), Prüfung (Aufgabe für Aufgabe, ein Versuch,
 * keine Hilfe, „Test abbrechen“ speichert nichts), Auswertung (Testauswertung.tsx). Jeder Versuch
 * zieht neu (training/kapiteltest.ts).
 * Abhängigkeiten: kapiteltest/useKapiteltest.ts, Testzug, Testfrage, Testauswertung, i18n.
 */
import { useState } from "react";
import type { Kapitel } from "../../daten/laden";
import { t, tZahl } from "../../i18n/sprache";
import { hatTest, TESTLAENGE, type Testaufgabe } from "../../training/kapiteltest";
import { Ladefehler } from "../komponenten/bausteine/Ladefehler";
import { Kopfzeile } from "../komponenten/rahmen/Kopfzeile";
import { Testauswertung } from "../komponenten/kapiteltest/Testauswertung";
import { Testfrage } from "../komponenten/kapiteltest/Testfrage";
import { Testzug } from "../komponenten/kapiteltest/Testzug";
import { Teststand } from "../komponenten/kapiteltest/KapiteltestKarte";
import {
  neuerVersuch,
  useTestablauf,
  useTestvorrat,
  type Testgrundlage,
} from "../komponenten/kapiteltest/useKapiteltest";

/** Die aktuelle Aufgabe: Brett oder Frage. */
function Aufgabe({
  aufgabe,
  kapitel,
  antworte,
}: {
  aufgabe: Testaufgabe;
  kapitel: Kapitel;
  antworte: (richtig: boolean) => void;
}) {
  if (aufgabe.art === "frage") {
    const abbildung = kapitel.abbildungen.find((a) => a.id === aufgabe.abbildung);
    return <Testfrage frage={aufgabe.frage} abbildung={abbildung} beiErgebnis={antworte} />;
  }
  return <Testzug aufgabe={aufgabe} beiErgebnis={antworte} />;
}

/** Ein Versuch: Aufgaben der Reihe nach, dann die Auswertung. */
function Pruefung({
  grundlage,
  aufgaben,
  abbrechen,
  nochmal,
}: {
  grundlage: Testgrundlage;
  aufgaben: readonly Testaufgabe[];
  abbrechen: () => void;
  nochmal: () => void;
}) {
  const ablauf = useTestablauf(grundlage.kapitel.kapitel, aufgaben);
  const aktuell = aufgaben[ablauf.stelle];
  if (ablauf.fertig || !aktuell) {
    return <Testauswertung aufgaben={aufgaben} antworten={ablauf.antworten} nochmal={nochmal} />;
  }
  const letzte = ablauf.stelle === aufgaben.length - 1;
  return (
    <div className="kapiteltest-pruefung" data-testid="kapiteltest-pruefung">
      <p className="kapiteltest-fortschritt" aria-live="polite">
        {t("kapiteltest.aufgabeVon", { nummer: ablauf.stelle + 1, gesamt: aufgaben.length })}
      </p>
      <Aufgabe
        key={aktuell.kennung}
        aufgabe={aktuell}
        kapitel={grundlage.kapitel}
        antworte={ablauf.antworte}
      />
      <div className="knopfzeile">
        {ablauf.beantwortet ? (
          <button type="button" className="knopf-haupt" onClick={ablauf.weiter}>
            {t(letzte ? "kapiteltest.zurAuswertung" : "kapiteltest.weiter")}
          </button>
        ) : (
          <button type="button" className="knopf-link" onClick={abbrechen}>
            {t("kapiteltest.abbrechen")}
          </button>
        )}
      </div>
    </div>
  );
}

/** Einstieg: Zahl der Aufgaben, Regeln, bisheriger Stand, „Test starten“. */
function Einstieg({ grundlage, starte }: { grundlage: Testgrundlage; starte: () => void }) {
  const anzahl = Math.min(grundlage.vorrat.length, TESTLAENGE);
  return (
    <section
      className="karte kapiteltest-einstieg"
      data-testid="kapiteltest-einstieg"
      data-tour="kapiteltest-einstieg"
    >
      <p>{tZahl("kapiteltest.einstieg", anzahl, { anzahl })}</p>
      <p className="hinweis">{t("kapiteltest.regeln")}</p>
      <Teststand kapitel={grundlage.kapitel.kapitel} />
      <button type="button" className="knopf-haupt" onClick={starte}>
        {t("kapiteltest.starten")}
      </button>
    </section>
  );
}

/** Inhalt nach dem Laden: Einstieg oder ein Versuch (neu gezogen bei jedem Start). */
function Inhalt({ grundlage }: { grundlage: Testgrundlage }) {
  const [versuch, setzeVersuch] = useState<{ nr: number; aufgaben: readonly Testaufgabe[] } | null>(
    null,
  );
  const starte = () =>
    setzeVersuch({ nr: (versuch?.nr ?? 0) + 1, aufgaben: neuerVersuch(grundlage.vorrat) });
  if (!hatTest(grundlage.vorrat)) return <p className="hinweis">{t("kapiteltest.keinTest")}</p>;
  if (!versuch) return <Einstieg grundlage={grundlage} starte={starte} />;
  return (
    <Pruefung
      key={versuch.nr}
      grundlage={grundlage}
      aufgaben={versuch.aufgaben}
      abbrechen={() => setzeVersuch(null)}
      nochmal={starte}
    />
  );
}

/** Der Bildschirm. `wert`: Kapitelnummer als Text („7“). */
export function Kapiteltest({ wert }: { wert: string | null }) {
  const nummer = Number.parseInt(wert ?? "", 10);
  const daten = useTestvorrat(Number.isNaN(nummer) ? -1 : nummer);
  return (
    <div className="bildschirm bildschirm-kapiteltest">
      <Kopfzeile
        titel={t("kapiteltest.titel", { nummer })}
        zurueckText={t("buch.kapitel", { nummer })}
      />
      {daten.art === "laedt" && <p className="lade">…</p>}
      {daten.art === "fehler" && <Ladefehler meldung={daten.meldung} />}
      {daten.art === "fertig" && <Inhalt grundlage={daten.wert} />}
    </div>
  );
}
