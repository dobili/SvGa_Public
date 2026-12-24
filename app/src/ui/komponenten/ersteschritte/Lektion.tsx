/**
 * Eine Lektion aus „Erste Schritte“: Regel, Aufgaben nacheinander, Abschluss.
 *
 * Rolle im Gesamtbild: Geöffnet aus der Übersicht (ErsteSchritte.tsx) oder von der Karte „Heute“.
 * Nach der letzten Aufgabe gilt die Lektion als geschafft; der Hauptknopf führt zur nächsten
 * offenen Lektion oder, wenn alle geschafft sind, zur ersten Partie gegen den leichtesten Bot.
 * Abhängigkeiten: training/ersteschritte, spielstart/vorbelegung.ts, engine/gegner.ts, Navigation.
 */
import { useEffect, useState } from "react";
import { useNavigation } from "../../../app/navigationsKontext";
import { staerkeDesBots } from "../../../engine/botstaerke";
import { gegnerDerStufe } from "../../../engine/gegner";
import { t, type Textschluessel } from "../../../i18n/sprache";
import { zaehleAktivitaet } from "../../../speicher/aktivitaet";
import { aendere } from "../../../speicher/speicher";
import {
  merkeAufgabe,
  merkeLektion,
  naechsteLektion,
  offeneAufgabe,
  vergissAufgabe,
} from "../../../training/ersteschritte/kursstand";
import type { Lektion as Lektionsdaten } from "../../../training/ersteschritte/lektionen";
import { ERSTESCHRITTE } from "../../../training/ersteschritte/kursvorschlag";
import { Kopfzeile } from "../rahmen/Kopfzeile";
import { useSpielvorbelegung } from "../spielstart/vorbelegung";
import { Lektionsaufgabe } from "./Lektionsaufgabe";

/**
 * Der Bot mit der kleinsten gemessenen Zahl. Warum gemessen: Die Spaß-Bots klingen leichter, spielen
 * aber stärker als Stufe 1 (Kiki 409, Frau Schulz 226; engine/botstaerke-daten.ts).
 */
function leichtesterBot() {
  const zahl = (kennung: string) => staerkeDesBots(kennung) ?? Infinity;
  return gegnerDerStufe(1).sort((a, b) => zahl(a.kennung) - zahl(b.kennung))[0];
}

/** Knopf „Erste Partie“: Startseite „Spielen“ mit dem leichtesten Bot als Vorschlag. */
export function ErstePartieKnopf() {
  const spiele = useSpielvorbelegung();
  const bot = leichtesterBot();
  if (!bot) return null;
  return (
    <button
      type="button"
      className="knopf-haupt"
      onClick={() => spiele({ bot: bot.kennung, tempo: null, inRuhe: true })}
    >
      {t("ersteschritte.erstePartie")}
    </button>
  );
}

/** Der Abschluss: Lob und der nächste Schritt. */
function Abschluss() {
  const { ersetze } = useNavigation();
  const naechste = naechsteLektion();
  return (
    <section className="karte erstschritt-ende" data-testid="lektion-ende">
      <h2>{t(naechste ? "ersteschritte.geschafft" : "ersteschritte.alleGeschafft")}</h2>
      <p>{t(naechste ? "ersteschritte.geschafftText" : "ersteschritte.alleGeschafftText")}</p>
      {naechste ? (
        <button
          type="button"
          className="knopf-haupt"
          onClick={() => ersetze({ bildschirm: "zusatz", kennung: ERSTESCHRITTE, wert: naechste })}
        >
          {t("ersteschritte.naechste", { name: t(`ersteschritte.${naechste}`) })}
        </button>
      ) : (
        <ErstePartieKnopf />
      )}
    </section>
  );
}

/** Die Lektion. Beispiel: „Der Turm“ mit zwei Aufgaben, dann „Weiter: Der Läufer“. */
export function Lektion({ lektion }: { lektion: Lektionsdaten }) {
  const { kennung, aufgaben } = lektion;
  const [index, setzeIndex] = useState(() => offeneAufgabe(kennung, aufgaben.length));
  // Neu laden setzt die Lektion fort (auch ihren Abschluss), Verlassen beginnt sie wieder vorn.
  useEffect(() => {
    merkeAufgabe(kennung, index);
    return vergissAufgabe;
  }, [kennung, index]);
  const aufgabe = aufgaben[index];
  const weiter = () => {
    if (index + 1 >= aufgaben.length) {
      merkeLektion(kennung);
      // Eine Lektion macht den Tag zum Lerntag (Wochenziel, Tageskette).
      void aendere((d) => zaehleAktivitaet(d, "trainerAntwort", aufgaben.length, new Date()));
    }
    setzeIndex(index + 1);
  };
  return (
    <div className="bildschirm erstschritt" data-testid="lektion">
      <Kopfzeile titel={t(`ersteschritte.${kennung}`)} zurueckText={t("ersteschritte.zurueck")} />
      {aufgabe ? (
        <>
          <p className="hinweis">
            {t("ersteschritte.stand", { nummer: index + 1, anzahl: aufgaben.length })}
          </p>
          <p>{t(`ersteschritte.${kennung}.regel`)}</p>
          <Lektionsaufgabe
            key={index}
            aufgabe={aufgabe}
            text={`ersteschritte.${kennung}.${index + 1}` as Textschluessel}
            weiter={weiter}
          />
        </>
      ) : (
        <Abschluss />
      )}
    </div>
  );
}
