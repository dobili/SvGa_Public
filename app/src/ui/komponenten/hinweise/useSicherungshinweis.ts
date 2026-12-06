/**
 * Zählt die App-Zeit und sagt, wann die Erinnerung an die Datensicherung erscheint.
 *
 * Rolle im Gesamtbild: Verbindet app/sicherungshinweis.ts mit der Oberfläche. Einmal je Minute
 * zählt der Hook eine Minute dazu, aber nur, wenn die App sichtbar ist (nicht im Hintergrund), und
 * rechnet die Fälligkeit mit der neuen Uhrzeit nach (so erscheint die Erinnerung auch, wenn die
 * App über Nacht offen blieb).
 * Abhängigkeiten: app/sicherungshinweis.ts, app/safarihinweis.ts, speicher/, React.
 */
import { useEffect, useState } from "react";
import { safariImBrowser } from "../../../app/safarihinweis";
import {
  erinnerungFaellig,
  liesAppzeit,
  liesRuhe,
  merkeRuhe,
  schreibeAppzeit,
  zaehle,
} from "../../../app/sicherungshinweis";
import { wochenSeitSicherung } from "../../../speicher/sicherung";
import { useSpeicher } from "../../../speicher/speicher";

/** So oft wird gezählt; eine Minute Ungenauigkeit spielt bei Stunden und Wochen keine Rolle. */
const TAKT_MS = 60_000;

export interface Sicherungshinweis {
  readonly faellig: boolean;
  /** Ganze Wochen seit der letzten Sicherung; null: noch nie gesichert. */
  readonly wochen: number | null;
  /** „Später“: eine Woche Ruhe. */
  readonly spaeter: () => void;
}

/**
 * Meldet, ob die Erinnerung an die Datensicherung fällig ist, mit den Wochen seit der letzten
 * Sicherung und „Später“. Zählt dazu die Zeit, in der die App sichtbar ist (Q4: vier Stunden
 * ohne erste Sicherung).
 */
export function useSicherungshinweis(): Sicherungshinweis {
  const daten = useSpeicher((z) => z.daten);
  const geladen = useSpeicher((z) => z.geladen);
  const [appzeit, setzeAppzeit] = useState(liesAppzeit);
  const [ruheBis, setzeRuheBis] = useState(liesRuhe);
  const [jetzt, setzeJetzt] = useState(() => new Date());
  const letzte = daten.letzteSicherung;
  useEffect(() => {
    const takt = window.setInterval(() => {
      setzeJetzt(new Date());
      if (document.visibilityState !== "visible") return;
      const neu = zaehle(liesAppzeit(), letzte, TAKT_MS);
      schreibeAppzeit(neu);
      setzeAppzeit(neu);
    }, TAKT_MS);
    return () => window.clearInterval(takt);
  }, [letzte]);
  const lage = { daten, jetzt, appzeit, ruheBis, safariImBrowser: safariImBrowser() };
  return {
    // Vor dem Laden stehen nur leere Daten im Speicher; erst der echte Stand zählt.
    faellig: geladen && erinnerungFaellig(lage),
    wochen: wochenSeitSicherung(daten, jetzt),
    spaeter: () => setzeRuheBis(merkeRuhe(new Date())),
  };
}
