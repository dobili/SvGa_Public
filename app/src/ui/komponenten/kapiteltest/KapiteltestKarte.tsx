/**
 * Karte „Kapiteltest“ am Ende der Kapitelseite und der Stand eines Tests (Wunsch des Autors,
 * 6.12.2026).
 *
 * Rolle im Gesamtbild: Die Kapitelseite (Kapitel.tsx) zeigt die Karte am Ende des Kapitels, nach
 * der Galerie der Abbildungen und vor dem Arbeitsblatt (wie die Übungen am Ende jedes Buchkapitels);
 * der Lernpfad
 * führt über die Nebenaufgabe „Kapiteltest“ hierher bzw. direkt in den Test. Die Karte sagt, wie
 * viele Aufgaben der Test hat, ob er bestanden ist (mit Haken und Datum) und das beste Ergebnis.
 * Kapitel ohne Test (Kapitel 0) zeigen keine Karte (training/kapiteltestgrenzen.ts).
 * Abhängigkeiten: speicher (Kapiteltests), kapiteltestansicht.ts, Navigation, i18n.
 */
import { Check } from "lucide-react";
import { useNavigation } from "../../../app/navigationsKontext";
import { datumText, t, tZahl } from "../../../i18n/sprache";
import { useSpeicher } from "../../../speicher/speicher";
import { KAPITEL_MIT_TEST, TESTLAENGE } from "../../../training/kapiteltestgrenzen";
import { Titelsymbol } from "../bausteine/Titelsymbol";
import { ansichtKapiteltest } from "./kapiteltestansicht";

const HAKEN = 16;

/**
 * Stand des Tests eines Kapitels: bestanden mit Datum, bestes Ergebnis, sonst „noch nicht“.
 * Beispiel: Kapitel 7, 9 von 10 am 6.12.2026 → „Bestanden am 6.12.2026 · Bestes Ergebnis 9 von 10“.
 */
export function Teststand({ kapitel }: { kapitel: number }) {
  const ergebnis = useSpeicher((z) => z.daten.fortschritt.kapiteltests[String(kapitel)]);
  if (!ergebnis || ergebnis.versuche === 0) {
    return <p className="kapiteltest-stand">{t("kapiteltest.nochNicht")}</p>;
  }
  const bestes = t("kapiteltest.bestes", {
    richtig: ergebnis.besteRichtig,
    gesamt: ergebnis.besteGesamt,
  });
  return (
    <p
      className={`kapiteltest-stand${ergebnis.bestanden ? " bestanden" : ""}`}
      data-testid="kapiteltest-stand"
    >
      {ergebnis.bestanden && <Check size={HAKEN} aria-hidden="true" />}
      {ergebnis.bestanden
        ? t("kapiteltest.bestandenAm", { datum: datumText(new Date(ergebnis.bestanden)) })
        : t("kapiteltest.nichtBestandenKurz")}
      {" · "}
      {bestes}
    </p>
  );
}

/** Die Karte auf der Kapitelseite; null für Kapitel ohne Test. */
export function KapiteltestKarte({ kapitel }: { kapitel: number }) {
  const { navigiere } = useNavigation();
  if (!KAPITEL_MIT_TEST.includes(kapitel)) return null;
  return (
    <section
      className="karte kapiteltest-karte"
      data-testid="kapiteltest-karte"
      data-tour="kapitel-test"
    >
      <h2 className="karte-titel">
        <Titelsymbol art="kapiteltest" />
        {t("kapiteltest.karte")}
      </h2>
      <p className="hinweis">{tZahl("kapiteltest.kurz", TESTLAENGE, { anzahl: TESTLAENGE })}</p>
      <Teststand kapitel={kapitel} />
      <button
        type="button"
        className="knopf-haupt"
        onClick={() => navigiere(ansichtKapiteltest(kapitel))}
      >
        {t("kapiteltest.oeffnen")}
      </button>
    </section>
  );
}
