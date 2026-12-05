/**
 * Blindschach, Übung „Feld sehen“: eine Frage zu Feldern ohne Brett, Antwort zum Antippen.
 *
 * Rolle im Gesamtbild: Erste Übung des Trainers „blindschach“ (training/blindfelder.ts). Erst nach
 * der Antwort erscheint ein leeres Brett mit den gefragten Feldern, damit man das Bild im Kopf
 * mit dem echten vergleicht. Die Antwortknöpfe (Antwortwahl) nutzt auch „Stellung merken“.
 * Abhängigkeiten: training/blindfelder.ts, Trainerbrett, Rundenrahmen (Antwortmeldung), i18n.
 */
import { useEffect, useRef, useState } from "react";
import type { Markierung } from "../../analyse/werkzeug";
import { t } from "../../i18n/sprache";
import {
  aufDiagonale,
  feldfarbe,
  FELDFARBEN,
  JA_NEIN,
  type Feldfrage,
} from "../../training/blindfelder";
import { antwortname } from "./blindtexte";
import { Antwortmeldung } from "./Rundenrahmen";
import { Trainerbrett } from "./Trainerbrett";
import type { Runde } from "./useRunde";

const LEERES_BRETT = "8/8/8/8/8/8/8/8 w - - 0 1";

/** Der Name einer Antwort wie „hell“, „ja“ oder „3“; die Aufrufer übersetzen eigene Werte. */
export type Antwortname = (wert: string) => string;

/**
 * Antworten zum Antippen. Nach der Wahl sind die Knöpfe gesperrt; der richtige ist grün, eine
 * falsche Wahl rot (Farbe und Text, nicht Farbe allein: Die Meldung darunter nennt die Antwort).
 * Beim Erscheinen liegt der Fokus auf der ersten Antwort, damit Tastatur und Bildschirmleser
 * gleich weitermachen können, wenn das Brett verschwindet.
 */
export function Antwortwahl({
  titel,
  optionen,
  name,
  antwort,
  gewaehlt,
  waehle,
}: {
  titel: string;
  optionen: readonly string[];
  name: Antwortname;
  antwort: string;
  gewaehlt: string | null;
  waehle: (wert: string) => void;
}) {
  const erster = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    erster.current?.focus();
  }, [titel]);
  const klasse = (wert: string) => {
    if (gewaehlt === null) return "chip";
    if (wert === antwort) return "chip blind-richtig";
    return wert === gewaehlt ? "chip blind-falsch" : "chip";
  };
  return (
    <fieldset className="zahlwahl blind-wahl" data-testid="blind-wahl">
      <legend className="trainer-auftrag">{titel}</legend>
      {optionen.map((wert, i) => (
        <button
          key={wert}
          ref={i === 0 ? erster : undefined}
          type="button"
          className={klasse(wert)}
          aria-pressed={gewaehlt === wert}
          disabled={gewaehlt !== null}
          onClick={() => waehle(wert)}
        >
          {name(wert)}
        </button>
      ))}
    </fieldset>
  );
}

/** Die Frage als Satz. Beispiel: Farbe von e4 → „Welche Farbe hat e4?“ */
function fragesatz(frage: Feldfrage): string {
  if (frage.art === "farbe") return t("blindschach.frage.farbe", { feld: frage.feld });
  const [a, b] = frage.felder;
  return t(`blindschach.frage.${frage.art}`, { a, b });
}

/** Die Erklärung nach der Antwort. Beispiel: e4 → „e4 ist hell.“ */
function erklaerung(frage: Feldfrage): string {
  const farbe = (feld: string) => t(`blindschach.antwort.${feldfarbe(feld)}`);
  if (frage.art === "farbe")
    return t("blindschach.erklaerung.farbe", { feld: frage.feld, farbe: farbe(frage.feld) });
  const [a, b] = frage.felder;
  if (frage.art === "gleicheFarbe")
    return t("blindschach.erklaerung.gleicheFarbe", { a, b, fa: farbe(a), fb: farbe(b) });
  return t(
    aufDiagonale(a, b)
      ? "blindschach.erklaerung.diagonaleJa"
      : "blindschach.erklaerung.diagonaleNein",
    { a, b },
  );
}

/** Die gefragten Felder, golden auf dem leeren Brett. */
function felderDer(frage: Feldfrage): Markierung[] {
  const felder = frage.art === "farbe" ? [frage.feld] : [...frage.felder];
  return felder.map((feld) => ({ typ: "feld", farbe: "gold", feld, text: feld }));
}

/** Eine Frage „Feld sehen“ in der Runde. */
export function BlindFeldfrage({ frage, runde }: { frage: Feldfrage; runde: Runde }) {
  const [gewaehlt, setzeGewaehlt] = useState<string | null>(null);
  const waehle = (wert: string) => {
    if (gewaehlt !== null) return;
    setzeGewaehlt(wert);
    runde.beantworte(wert === frage.antwort);
  };
  const optionen: readonly string[] = frage.art === "farbe" ? FELDFARBEN : JA_NEIN;
  return (
    <>
      <p className="hinweis">{t("blindschach.feldAuftrag")}</p>
      <Antwortwahl
        titel={fragesatz(frage)}
        optionen={optionen}
        name={antwortname}
        antwort={frage.antwort}
        gewaehlt={gewaehlt}
        waehle={waehle}
      />
      {gewaehlt !== null && (
        <>
          <Antwortmeldung richtig={gewaehlt === frage.antwort}>{erklaerung(frage)}</Antwortmeldung>
          <Trainerbrett
            fen={LEERES_BRETT}
            markierungen={felderDer(frage)}
            zeigeAmZug={false}
            beschriftung={t("blindschach.feldbrett")}
          />
        </>
      )}
    </>
  );
}
