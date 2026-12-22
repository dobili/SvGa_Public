/**
 * Unterseite „Monatsturnier“ von „Spielen“ (Wunsch des Autors, 6.12.2026): Anmeldung mit Wahl
 * der Zeitklasse, danach Stand und nächste Partie, Tabelle, Paarungen je Runde und die
 * Turnierhistorie.
 *
 * Rolle im Gesamtbild: Eintrag in SPIELSEITEN (spielseiten.tsx), Kachel auf der Startseite von
 * „Spielen“. Anmelden geht einmal im Monat; die Zeitklasse wählt der Leser dabei (Vorgabe: die
 * meistgespielte, sonst Schnellschach), die Bots legt der Monat mit der Wertung fest
 * (training/monatsturnier.ts). Gespielt wird wie jede gewertete Partie (useTurnierpartie.ts).
 * Abhängigkeiten: Turnierkarte, Turniertabelle, turnierangaben.ts, training/turnierfolge.ts,
 * Segmentwahl, Kopfzeile, Speicher, i18n.
 */
import { useState } from "react";
import { t } from "../../../../i18n/sprache";
import { WERTUNGSTEMPI, type Wertungstempo } from "../../../../spiel/elomodell";
import { aendere, useSpeicher } from "../../../../speicher/speicher";
import {
  istAbgeschlossen,
  monatsschluessel,
  ZIELABSTAENDE,
} from "../../../../training/monatsturnier";
import { meldeAn, turnierDesMonats } from "../../../../training/turnierfolge";
import { Segmentwahl } from "../../bausteine/Segmentwahl";
import { zeitartname } from "../../bausteine/zeitartzeichen";
import { Kopfzeile } from "../../rahmen/Kopfzeile";
import { Turnierkarte } from "../../turnier/Turnierkarte";
import { Historie, Paarungen, Tabelle } from "../../turnier/Turniertabelle";
import { anmeldewertung, monatsname, vorgabeTempo } from "../../turnier/turnierangaben";
import { useTurnierpartie } from "../../turnier/useTurnierpartie";

/** Die Anmeldung: Zeitklasse wählen, Wertung und Spanne der Bots sehen, anmelden. */
function Anmeldung({ jetzt }: { jetzt: Date }) {
  const daten = useSpeicher((z) => z.daten);
  const [tempo, setzeTempo] = useState<Wertungstempo>(() => vorgabeTempo(daten));
  const wertung = Math.round(anmeldewertung(daten, tempo));
  const von = wertung + Math.min(...ZIELABSTAENDE);
  const bis = wertung + Math.max(...ZIELABSTAENDE);
  const anmelden = () => {
    void aendere((d) => meldeAn(d, tempo, anmeldewertung(d, tempo), new Date()));
  };
  return (
    <section className="karte turnier-anmeldung" data-testid="turnier-anmeldung">
      <h2 className="karte-titel">
        {t("turnier.titelMonat", { monat: monatsname(monatsschluessel(jetzt)) })}
      </h2>
      <p>{t("turnier.erklaerung")}</p>
      <Segmentwahl
        name={t("turnier.zeitklasse")}
        werte={WERTUNGSTEMPI}
        gewaehlt={tempo}
        text={zeitartname}
        beiWahl={setzeTempo}
      />
      <p className="turnier-leise" data-testid="turnier-spanne">
        {t("turnier.spanne", { wertung, von, bis })}
      </p>
      <button
        type="button"
        className="knopf-haupt"
        data-testid="turnier-anmelden"
        onClick={anmelden}
      >
        {t("turnier.anmelden")}
      </button>
    </section>
  );
}

/** Die Seite. Beispiel: angemeldet, zwei Partien gespielt → Karte, Tabelle, Paarungen. */
export function TurnierSeite() {
  const daten = useSpeicher((z) => z.daten);
  const jetzt = new Date();
  const turnier = turnierDesMonats(daten, jetzt);
  const spiele = useTurnierpartie(turnier);
  // Direkt aus den Paarungen nur ohne laufende Partie; sonst fragt der Knopf der Karte zuerst.
  const offen = turnier !== null && !istAbgeschlossen(turnier, jetzt) && !daten.spiel.laufend;
  return (
    <div className="bildschirm bildschirm-spielen turnierseite" data-testid="turnierseite">
      <Kopfzeile titel={t("turnier.titel")} zurueckText={t("spielenneu.zurueck")} />
      {turnier ? (
        <>
          <Turnierkarte turnier={turnier} mitTabelle={false} />
          <section className="karte">
            <h2 className="karte-titel">
              {t("turnier.tabelleTitel", { zeitklasse: zeitartname(turnier.tempo) })}
            </h2>
            <Tabelle turnier={turnier} jetzt={jetzt} />
            <p className="turnier-leise">{t("turnier.feinErklaerung")}</p>
          </section>
          <section className="karte">
            <h2 className="karte-titel">{t("turnier.paarungen")}</h2>
            <Paarungen turnier={turnier} jetzt={jetzt} spiele={offen ? spiele : null} />
          </section>
        </>
      ) : (
        <Anmeldung jetzt={jetzt} />
      )}
      <Historie historie={daten.turnier.historie} />
    </div>
  );
}
