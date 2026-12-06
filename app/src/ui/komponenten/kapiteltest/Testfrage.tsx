/**
 * Eine Warum-Frage im Kapiteltest: Abbildung als Brett, Frage, Antwortwahl.
 *
 * Rolle im Gesamtbild: Dieselben freigegebenen Fragen wie an der Abbildung (WarumFrage.tsx,
 * analyse/warumfragen.ts), hier aufgeklappt und mit Brett, weil der Leser die Abbildung nicht vor
 * sich hat. Eine Wahl, danach richtig oder falsch mit der Erklärung (erst nach der Antwort).
 * Abhängigkeiten: analyse/warumfragen.ts, ui/brett/Brett.tsx, buchmarkierungen, i18n.
 */
import { useState } from "react";
import { istRichtig, type Frage } from "../../../analyse/warumfragen";
import type { Abbildung } from "../../../daten/laden";
import { t } from "../../../i18n/sprache";
import { Brett } from "../../brett/Brett";
import { buchmarkierungen } from "../abbildung/buchmarkierungen";

/** Klasse eines Antwortknopfs nach der Wahl (wie an der Abbildung). */
function klasse(frage: Frage, stelle: number, gewaehlt: number | null): string {
  if (gewaehlt === null) return "antwort";
  if (stelle === frage.richtig) return "antwort antwort-richtig";
  return stelle === gewaehlt ? "antwort antwort-falsch" : "antwort";
}

/**
 * Eine Frage. `beiErgebnis` meldet einmal richtig oder falsch.
 * Beispiel: Abb. 1.6, „Warum muss Weiß den Bauern d4 im Moment nicht zusätzlich decken?“.
 */
export function Testfrage({
  frage,
  abbildung,
  beiErgebnis,
}: {
  frage: Frage;
  abbildung: Abbildung | undefined;
  beiErgebnis: (richtig: boolean) => void;
}) {
  const [gewaehlt, setzeGewaehlt] = useState<number | null>(null);
  const waehle = (stelle: number) => {
    if (gewaehlt !== null) return;
    setzeGewaehlt(stelle);
    beiErgebnis(istRichtig(frage, stelle));
  };
  return (
    <div className="kapiteltest-frage" data-testid="kapiteltest-frage">
      {abbildung && (
        <div className="kapiteltest-frage-brett">
          <Brett
            fen={abbildung.fen}
            markierungen={buchmarkierungen(abbildung)}
            koordinaten={false}
            beschriftung={t("abbildung.titel", { nummer: abbildung.id })}
          />
        </div>
      )}
      <p className="trainer-auftrag">
        {abbildung && (
          <span className="hinweis">{t("abbildung.titel", { nummer: abbildung.id })} · </span>
        )}
        {frage.frage}
      </p>
      <div className="antworten" role="group" aria-label={frage.frage}>
        {frage.antworten.map((antwort, stelle) => (
          <button
            key={antwort}
            type="button"
            className={klasse(frage, stelle, gewaehlt)}
            disabled={gewaehlt !== null}
            aria-pressed={gewaehlt === stelle}
            onClick={() => waehle(stelle)}
          >
            {antwort}
          </button>
        ))}
      </div>
      {gewaehlt !== null && (
        <p className={`meldung ${istRichtig(frage, gewaehlt) ? "gut" : "schlecht"}`} role="status">
          {t(istRichtig(frage, gewaehlt) ? "kapiteltest.richtig" : "kapiteltest.falschFrage")}{" "}
          {frage.erklaerung}
        </p>
      )}
    </div>
  );
}
