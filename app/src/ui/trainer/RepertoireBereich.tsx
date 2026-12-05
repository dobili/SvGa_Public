/**
 * Repertoire-Trainer: Quelle, Eröffnung und Seite auf der Startkarte wählen (Repertoirestart.tsx),
 * dann ihre Varianten Zug für Zug ziehen.
 *
 * Rolle im Gesamtbild: Trainer „repertoire“ (Pflichtenheft 7: „Du wählst dein Starterpaket.
 * Die Hauptvarianten werden Zug für Zug abgefragt.“). Die Zugfolgen laden die Kapitel 2
 * (Eröffnungen) und 3 (Gambits, Wunsch des Autors vom 1.11.2026) über daten/laden.ts; auf Wunsch
 * kommen Varianten aus der Praxis dazu (Lichess, nicht aus dem Buch, training/praxisrepertoire.ts).
 * Die Runde läuft im gemeinsamen Rundenablauf. Warum-Fragen stellt der Trainer nicht mehr (Wunsch
 * des Autors, 30.10.2026; früher W10); sie bleiben an den Abbildungen.
 * Seit 5.12.2026 (Funktion B) bietet die Startkarte „Wiederholen“ an, sobald Karten eigener
 * Eröffnungsabweichungen fällig sind (training/eigeneabweichungen.ts, Abweichungskarte.tsx).
 * Abhängigkeiten: training/repertoiretrainer.ts, training/praxisrepertoire.ts, Rundenablauf,
 * Repertoireaufgabe, Repertoirestart, Abweichungskarte, kartenantwort.ts, i18n.
 */
import { useState } from "react";
import { ladeKapitel } from "../../daten/laden";
import { praxisrunde } from "../../training/praxisrepertoire";
import {
  repertoirerunde,
  type Repertoireaufgabe as Aufgabe,
} from "../../training/repertoiretrainer";
import { ZUFALL } from "../../training/zufall";
import { useDaten } from "../komponenten/bausteine/useDaten";
import { Repertoireaufgabe } from "./Repertoireaufgabe";
import { Repertoirestart, type Repertoirewahl } from "./Repertoirestart";
import { Rundenablauf } from "./Rundenablauf";
import { Ladefehler } from "../komponenten/bausteine/Ladefehler";
import { useSpeicher } from "../../speicher/speicher";
import type { Abweichungseintrag } from "../../training/eigeneabweichungen";
import { Abweichungskarte } from "./Abweichungskarte";
import { useFaelligeAufgaben } from "./kartenantwort";
import { wiederholung } from "./startkarte/einstellung";

const KAPITEL_EROEFFNUNGEN = 2;
const KAPITEL_GAMBITS = 3;
const VARIANTEN_JE_RUNDE = 6;
/** So viele fällige Karten eigener Abweichungen hat eine Runde „Wiederholen“ höchstens. */
const KARTEN_JE_RUNDE = 8;

/** Eine fällige Karte mit ihrem Eintrag. */
interface Faellig {
  readonly kennung: string;
  readonly eintrag: Abweichungseintrag;
}

/** Die fälligen Karten eigener Abweichungen, die geübt werden (nicht verworfen). */
function useFaelligeAbweichungen(): readonly Faellig[] {
  const faellig = useFaelligeAufgaben("repertoire");
  const eintraege = useSpeicher((z) => z.daten.eigeneAbweichungen.eintraege);
  return faellig.flatMap((kennung) => {
    const eintrag = eintraege[kennung];
    return eintrag && !eintrag.verworfen ? [{ kennung, eintrag }] : [];
  });
}

/** Eine Runde „Wiederholen“: die fälligen Karten der Reihe nach, fest beim Start. */
function Wiederholungsrunde({
  karten,
  zurueck,
}: {
  karten: readonly Faellig[];
  zurueck: () => void;
}) {
  return (
    <Rundenablauf
      kennung="repertoire"
      erzeuge={() =>
        karten.map((k) => (r) => (
          <Abweichungskarte kennung={k.kennung} eintrag={k.eintrag} runde={r} />
        ))
      }
      nochmal={zurueck}
      zurAuswahl={zurueck}
    />
  );
}

/** Die Aufgaben der Runde zur Wahl: Varianten des Buches oder gemischte aus der Praxis. */
function aufgabenZu(wahl: Repertoirewahl): Aufgabe[] {
  return wahl.art === "buch"
    ? repertoirerunde(wahl.eroeffnung, wahl.seite, VARIANTEN_JE_RUNDE)
    : praxisrunde(wahl.linien, wahl.seite, VARIANTEN_JE_RUNDE, ZUFALL);
}

/** Schlüssel einer Runde: neue Wahl oder „Nochmal“ beginnt sie neu. */
function rundenschluessel(wahl: Repertoirewahl, durchlauf: number): string {
  const was = wahl.art === "buch" ? wahl.eroeffnung.id : wahl.linien.map((l) => l.wert).join("|");
  return `${wahl.art}-${was}-${wahl.seite}-${durchlauf}`;
}

/**
 * Der Repertoire-Trainer (Kapitel 2 und 3, auf Wunsch die Praxis): Quelle, Eröffnung und Seite
 * wählen, dann die Varianten Zug für Zug ziehen.
 */
export function RepertoireBereich() {
  const daten = useDaten(
    () => ladeKapitel(KAPITEL_EROEFFNUNGEN),
    `kapitel-${KAPITEL_EROEFFNUNGEN}`,
  );
  const gambitdaten = useDaten(() => ladeKapitel(KAPITEL_GAMBITS), `kapitel-${KAPITEL_GAMBITS}`);
  const [wahl, setzeWahl] = useState<Repertoirewahl | null>(null);
  const [durchlauf, setzeDurchlauf] = useState(0);
  const faellig = useFaelligeAbweichungen();
  const [wiederholt, setzeWiederholt] = useState<readonly Faellig[] | null>(null);
  if (wiederholt)
    return <Wiederholungsrunde karten={wiederholt} zurueck={() => setzeWiederholt(null)} />;
  if (daten.art === "laedt") return <p className="lade">…</p>;
  if (daten.art === "fehler") return <Ladefehler meldung={daten.meldung} />;
  if (!wahl)
    return (
      <Repertoirestart
        kapitel2={daten.wert}
        kapitel3={gambitdaten.art === "fertig" ? gambitdaten.wert : null}
        jeRunde={VARIANTEN_JE_RUNDE}
        starte={setzeWahl}
        modi={wiederholung(faellig.length, () =>
          setzeWiederholt(faellig.slice(0, KARTEN_JE_RUNDE)),
        )}
      />
    );
  return (
    <Rundenablauf
      key={rundenschluessel(wahl, durchlauf)}
      kennung="repertoire"
      erzeuge={() =>
        aufgabenZu(wahl).map((a) => (r) => <Repertoireaufgabe aufgabe={a} runde={r} />)
      }
      nochmal={() => setzeDurchlauf(durchlauf + 1)}
      zurAuswahl={() => setzeWahl(null)}
    />
  );
}
