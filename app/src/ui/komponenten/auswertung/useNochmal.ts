/**
 * Stand eines Versuchs „Nochmal versuchen“: nimmt den Zug des Lesers, urteilt sofort, wo es ohne
 * Engine geht, und lässt sonst die Engine den eigenen gegen den besten Zug rechnen.
 *
 * Rolle im Gesamtbild: Nochmalversuch.tsx zeigt Brett und Meldungen; die Regeln stehen in
 * nochmal.ts. Die Engine rechnet wie bei „Zug erraten“ genau die beiden Züge
 * (ui/trainer/useRatevergleich.ts, vergleicheZuege; Schwelle „gleichwertig“ aus
 * training/rateurteil.ts). Ein neuer Zug oder das Schließen verwirft eine laufende Rechnung.
 * Regel: Kapitel 12, Denkroutine („erst selbst denken und dann vergleichen“).
 * Abhängigkeiten: nochmal.ts, ui/trainer/useRatevergleich.ts, engine/engineDienst.ts, React.
 */
import { useEffect, useRef, useState } from "react";
import { AuftragAbgebrochen } from "../../../engine/engineDienst";
import { vergleicheZuege } from "../../trainer/useRatevergleich";
import {
  ANFANG,
  nachUrteil,
  soforturteil,
  urteilAusVergleich,
  type Nochmalaufgabe,
  type Nochmalstand,
} from "./nochmal";

/** Was das Brett und die Knöpfe brauchen. */
export interface Nochmalsteuerung {
  readonly stand: Nochmalstand;
  /** Darf der Leser gerade ziehen? */
  readonly ziehbar: boolean;
  /** Nimmt einen Zug in Kurznotation (englisch) in der Stellung vor dem Fehler. */
  readonly ziehe: (san: string) => void;
  /** Fängt von vorn an (ohne Hinweis, ohne Lösung). */
  readonly neu: () => void;
}

/**
 * Der Versuch zu einer Aufgabe.
 * Beispiel: 12. O-O-O?? → „O-O-O“ ist sofort falsch (Hinweis), „Bxd7+“ sofort gefunden, „Qb4“
 * rechnet die Engine.
 * Sonderfälle: Bricht ein anderer Auftrag die Rechnung ab oder schlägt sie fehl, bleibt der Zug
 * „unpruefbar“, und der Leser darf noch einmal ziehen (kein Fehlversuch).
 */
export function useNochmal(aufgabe: Nochmalaufgabe): Nochmalsteuerung {
  const [stand, setzeStand] = useState<Nochmalstand>(ANFANG);
  // Zählt die Züge: Ein Ergebnis zu einem älteren Zug bleibt unbeachtet.
  const lauf = useRef(0);
  useEffect(
    () => () => {
      lauf.current += 1;
    },
    [],
  );
  const ziehe = (eigen: string) => {
    lauf.current += 1;
    const meiner = lauf.current;
    const sofort = soforturteil(aufgabe, eigen);
    if (sofort !== "pruefen") {
      setzeStand((alt) => nachUrteil(alt, eigen, sofort));
      return;
    }
    setzeStand((alt) => ({ ...alt, art: "rechnet", letzter: eigen, unpruefbar: false }));
    const versuch = { vorherFen: aufgabe.fen, eigen, partie: aufgabe.besterSan };
    vergleicheZuege(versuch)
      .then((urteil) => urteilAusVergleich(urteil))
      .catch((fehler: unknown) => {
        if (!(fehler instanceof AuftragAbgebrochen))
          console.error("Prüfung des Zuges fehlgeschlagen:", fehler);
        return null;
      })
      .then((urteil) => {
        if (lauf.current === meiner) setzeStand((alt) => nachUrteil(alt, eigen, urteil));
      });
  };
  const neu = () => {
    lauf.current += 1;
    setzeStand(ANFANG);
  };
  const ziehbar = stand.art === "offen";
  return { stand, ziehbar, ziehe, neu };
}
