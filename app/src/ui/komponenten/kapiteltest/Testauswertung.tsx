/**
 * Auswertung eines Kapiteltests: Punkte, bestanden oder nicht, je Aufgabe richtig oder falsch mit
 * Verweis auf die Abbildung, „Fehler als Wiederholungskarten“, neuer Versuch.
 *
 * Rolle im Gesamtbild: Ende des Ablaufs in Kapiteltest.tsx (Wunsch des Autors, 6.12.2026). Das
 * Ergebnis steht beim Erscheinen schon im Speicher (useTestablauf). Die Fehler kommen nur auf
 * Wunsch in die Wiederholung (speicher/kapiteltests.ts, fehlerAlsKarten): Übungen und Taktik ja,
 * Warum-Fragen haben keine Karten; das sagt ein Satz, wenn welche dabei sind.
 * Abhängigkeiten: speicher/kapiteltests.ts, training/kapiteltest.ts, Navigation, i18n.
 */
import { Check, X } from "lucide-react";
import { useState } from "react";
import { useNavigation } from "../../../app/navigationsKontext";
import { t, tZahl } from "../../../i18n/sprache";
import { fehlerAlsKarten, karteZumFehler } from "../../../speicher/kapiteltests";
import { aendere } from "../../../speicher/speicher";
import { bestehensgrenze, istBestanden, type Testaufgabe } from "../../../training/kapiteltest";

const ZEICHEN = 18;

/** Name einer Aufgabe in der Liste. Beispiel: Übung 32 → „Übung 32“; Frage → „Warum-Frage“. */
function aufgabenname(aufgabe: Testaufgabe): string {
  return aufgabe.art === "uebung"
    ? t("uebung.titel", { nummer: aufgabe.nummer })
    : t(`kapiteltest.art.${aufgabe.art}`);
}

/** Eine Zeile: Zeichen, Name, Verweis auf die Abbildung. */
function Zeile({ aufgabe, richtig }: { aufgabe: Testaufgabe; richtig: boolean }) {
  const { navigiere } = useNavigation();
  const Zeichen = richtig ? Check : X;
  return (
    <li className={`kapiteltest-zeile ${richtig ? "gut" : "schlecht"}`}>
      <Zeichen size={ZEICHEN} aria-hidden="true" />
      <span className="kapiteltest-zeile-name">
        {aufgabenname(aufgabe)}
        <span className="nur-vorlesen">
          {" "}
          {t(richtig ? "kapiteltest.zeileRichtig" : "kapiteltest.zeileFalsch")}
        </span>
      </span>
      <button
        type="button"
        className="verweis"
        onClick={() => navigiere({ bildschirm: "abbildung", nummer: aufgabe.abbildung })}
      >
        {t("abbildung.titel", { nummer: aufgabe.abbildung })}
      </button>
    </li>
  );
}

/** Knopf „Fehler als Wiederholungskarten“ und danach die Bestätigung. */
function Fehlerkarten({ fehler }: { fehler: readonly Testaufgabe[] }) {
  const [angelegt, setzeAngelegt] = useState(false);
  const mitKarte = fehler.filter((f) => karteZumFehler(f) !== null);
  const ohneKarte = fehler.length - mitKarte.length;
  if (fehler.length === 0) return null;
  return (
    <div className="kapiteltest-karten" data-tour="kapiteltest-karten">
      {mitKarte.length > 0 &&
        (angelegt ? (
          <p className="meldung gut" role="status">
            {tZahl("kapiteltest.kartenAngelegt", mitKarte.length, { anzahl: mitKarte.length })}
          </p>
        ) : (
          <button
            type="button"
            className="knopf-zweit"
            onClick={() => {
              setzeAngelegt(true);
              void aendere((d) => fehlerAlsKarten(d, mitKarte, new Date()));
            }}
          >
            {tZahl("kapiteltest.alsKarten", mitKarte.length, { anzahl: mitKarte.length })}
          </button>
        ))}
      {ohneKarte > 0 && <p className="hinweis">{t("kapiteltest.fragenOhneKarte")}</p>}
    </div>
  );
}

/**
 * Die Auswertung. Beispiel: 8 von 10 → „Bestanden“, zwei Zeilen mit Kreuz, Knopf „2 Fehler als
 * Wiederholungskarten“ (falls beide Übungen oder Taktik sind).
 */
export function Testauswertung({
  aufgaben,
  antworten,
  nochmal,
}: {
  aufgaben: readonly Testaufgabe[];
  antworten: readonly boolean[];
  nochmal: () => void;
}) {
  const { zurueck } = useNavigation();
  const richtig = antworten.filter(Boolean).length;
  const gesamt = aufgaben.length;
  const bestanden = istBestanden(richtig, gesamt);
  return (
    <section className="karte kapiteltest-auswertung" data-testid="kapiteltest-auswertung">
      <p className="kapiteltest-punkte">{t("kapiteltest.punkte", { richtig, gesamt })}</p>
      <p className={`meldung ${bestanden ? "gut" : "schlecht"}`} role="status">
        {bestanden
          ? t("kapiteltest.bestanden")
          : t("kapiteltest.nichtBestanden", { grenze: bestehensgrenze(gesamt), gesamt })}
      </p>
      <ol className="kapiteltest-liste">
        {aufgaben.map((a, i) => (
          <Zeile key={a.kennung} aufgabe={a} richtig={antworten[i] === true} />
        ))}
      </ol>
      <Fehlerkarten fehler={aufgaben.filter((_, i) => antworten[i] !== true)} />
      <div className="knopfzeile">
        <button type="button" className="knopf-haupt" onClick={nochmal}>
          {t("kapiteltest.nochmal")}
        </button>
        <button type="button" className="knopf-zweit" onClick={zurueck}>
          {t("kapiteltest.zumKapitel")}
        </button>
      </div>
    </section>
  );
}
