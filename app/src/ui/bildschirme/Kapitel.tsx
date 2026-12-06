/**
 * Kapitelübersicht: Abschnitte des Kapitels mit allen Abbildungen als kleine Bretter.
 *
 * Rolle im Gesamtbild: Bildschirm „Kapitelübersicht“ aus Konzept 10.1 (Pflichtenheft 4
 * „Abbildung aufrufen … Kapitelübersicht mit kleinen Brettern“). Erreichbar über das Buch.
 * Die kleinen Bretter zeigen Pfeile und Felder wie im Buch; ein Tipp öffnet die Abbildung.
 * Das Kapitelbild folgt, sobald die Bilder des Buches final sind. Oben stehen der Fortschritt
 * des Lesers (AP 12), dann Trainer (Pflichtenheft 7) und Übungen in einer Karte, darunter die
 * Galerie der Abbildungen mit den Abhak-Knöpfen (Abbildungsgalerie.tsx).
 * Unter den Trainern führt ein Link zur Trainingsseite des Kapitels auf der Website. Ganz unten
 * steht die Karte „Arbeitsblatt drucken“ (Druckansicht, Funktion C), davor seit 6.12.2026 die
 * Karte „Kapiteltest“ (KapiteltestKarte.tsx).
 * Abhängigkeiten: daten/laden.ts, startseite/trainingsseiten.ts, Abbildungsgalerie,
 * Kapitelfortschritt, KapitelUebungen, druck/Druckeinstieg, i18n.
 */
import { ladeKapitel, type Kapitel as KapitelDaten } from "../../daten/laden";
import { t } from "../../i18n/sprache";
import { Abbildungsgalerie } from "../komponenten/kapitel/Abbildungsgalerie";
import { Kopfzeile } from "../komponenten/rahmen/Kopfzeile";
import { KapitelUebungen } from "../komponenten/kapitel/KapitelUebungen";
import { useDaten } from "../komponenten/bausteine/useDaten";
import { Kapitelfortschritt } from "../komponenten/kapitel/Kapitelfortschritt";
import { trainerZuKapitel } from "../../training/trainer";
import { Trainerkarte } from "../komponenten/training/Trainerkarte";
import { Titelsymbol } from "../komponenten/bausteine/Titelsymbol";
import { kapiteladresse } from "../../startseite/trainingsseiten";
import { Ladefehler } from "../komponenten/bausteine/Ladefehler";
import { KapitelDruck } from "../komponenten/druck/Druckeinstieg";
import { KapiteltestKarte } from "../komponenten/kapiteltest/KapiteltestKarte";

/**
 * Trainer und Übungen des Kapitels in einer Karte (Konzept 10.1: „Trainer des Kapitels“; seit
 * 0.2.80 zusammen, Wunsch des Autors vom 18.10.2026). Ohne beides keine Karte.
 */
function TrainingUndUebungen({ kapitel }: { kapitel: KapitelDaten }) {
  const trainer = trainerZuKapitel(kapitel.kapitel);
  if (trainer.length === 0 && kapitel.uebungen.length === 0) return null;
  return (
    <section className="karte kapitel-training" data-testid="kapitel-training">
      <h2 className="karte-titel">
        <Titelsymbol art="training" />
        {t("kapitel.trainingUndUebungen")}
      </h2>
      {trainer.length > 0 && (
        <div className="kapitel-trainer" data-tour="kapitel-trainer">
          <h3 className="unterteil-titel">{t("training.kapitelTrainer")}</h3>
          {trainer.map((eintrag) => (
            <Trainerkarte key={eintrag.kennung} trainer={eintrag} />
          ))}
          {/* Seit „Training neu“ (31.10.2026) hier statt in der Trainingsübersicht (DS53, DS54). */}
          <a className="knopf-link links" href={kapiteladresse(kapitel.kapitel)}>
            {t("training.kasten")}
          </a>
        </div>
      )}
      <KapitelUebungen kapitel={kapitel} />
    </section>
  );
}

function Inhalt({ kapitel }: { kapitel: KapitelDaten }) {
  return (
    <>
      <p className="kapitel-untertitel">{kapitel.titel}</p>
      <Kapitelfortschritt kapitel={kapitel} />
      <TrainingUndUebungen kapitel={kapitel} />
      <Abbildungsgalerie kapitel={kapitel} />
      {/* Kapiteltest am Ende des Kapitels (Wunsch des Autors, 6.12.2026). */}
      <KapiteltestKarte kapitel={kapitel.kapitel} />
      {/* Funktion C (5.12.2026): Abbildungen und Übungen als Arbeitsblatt drucken. */}
      <KapitelDruck kapitel={kapitel} />
    </>
  );
}

/**
 * Bildschirm eines Kapitels.
 *
 * Eingabe: Kapitelnummer. Beispiel: Kapitel 1 mit Abschnitt 1.4 und den Abb. 1.26 bis 1.29.
 */
export function Kapitel({ nummer }: { nummer: number }) {
  const kapitel = useDaten(() => ladeKapitel(nummer), `kapitel-${nummer}`);
  return (
    <div className="bildschirm">
      <Kopfzeile titel={t("buch.kapitel", { nummer })} zurueckText={t("buch.titel")} />
      {kapitel.art === "laedt" && <p className="lade">…</p>}
      {kapitel.art === "fehler" && <Ladefehler meldung={kapitel.meldung} />}
      {kapitel.art === "fertig" && <Inhalt kapitel={kapitel.wert} />}
    </div>
  );
}
