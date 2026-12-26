/**
 * Ablauf der einmaligen Hinweise zur Steuerung (Erstspieler-Durchgang, 20.11.2026): welcher Hinweis
 * gerade steht und wann er abgehakt wird. Regeln in steuerhinweise.ts, Anzeige in Steuerhinweis.tsx.
 *
 * Warum: Ein neuer Spieler bekam die Bedienung nirgends erklärt. Der Hinweis wird erst abgehakt,
 * wenn er zu Ende stand (Tippen, Gebrauch des Elements, nach einigen Sekunden), damit ein Fenster,
 * das ihn verdeckt, ihn nicht verschluckt.
 * Rolle im Gesamtbild: Teil von oberwelt/Oberwelt.tsx (ausgelagert, Größengrenze).
 * Abhängigkeiten: kern.ts, steuerhinweise.ts, zielsuche.ts.
 */
import { useEffect, useState } from "react";
import type { Oberweltkern } from "./kern";
import {
  faelligerHinweis,
  FREI_MS,
  gelesen,
  hakeAb,
  hinweisvariable,
  type Hinweislage,
  type Steuerhinweis,
} from "./steuerhinweise";
import { hatPfeil } from "./zielsuche";

/** So lange bleibt eine Zeile stehen, wenn niemand sie wegtippt. */
const DAUER_MS = 9000;

/**
 * Messhilfe für tests/e2e/abenteuer-hinweislage.spec.ts: Setzt ein Test
 * `window.__steuerhinweisDauerMs`, steht die Zeile so lange. Unter Last (vier Testläufe zugleich)
 * war sie nach 9 s schon wieder weg, bevor der Test ihre Lage messen konnte (Gate, 21.11.2026).
 */
function dauerMs(): number {
  const wert = (globalThis as { __steuerhinweisDauerMs?: unknown }).__steuerhinweisDauerMs;
  return typeof wert === "number" ? wert : DAUER_MS;
}

/** Der gezeigte Hinweis und wie die Oberwelt ihn beendet. */
export interface Hinweissteuerung {
  readonly aktiv: Steuerhinweis | null;
  /** Das Bedienelement wurde benutzt: Steht sein Hinweis, verschwindet er. */
  readonly benutzt: (hinweis: Steuerhinweis) => void;
  readonly schliesse: () => void;
}

/**
 * Ist die Welt seit FREI_MS frei, auf derselben Karte? Beispiel: neues Spiel, die Karte steht, das erste
 * Gespräch beginnt nach 300 ms → nie; nach dem Gespräch eine Sekunde Ruhe → ja.
 */
function useSeitKurzemFrei(frei: boolean, karte: string | undefined): boolean {
  const [ruhig, setzeRuhig] = useState(false);
  useEffect(() => {
    if (!frei) return;
    const uhr = window.setTimeout(() => setzeRuhig(true), FREI_MS);
    return () => {
      window.clearTimeout(uhr);
      setzeRuhig(false);
    };
  }, [frei, karte]);
  return frei && ruhig;
}

/**
 * Rechnet beim Zeichnen den fälligen Hinweis aus und hakt ihn im Spielstand ab, sobald er endet
 * (Tippen, Gebrauch des Elements, nach DAUER_MS).
 * Eingaben: Kern der Oberwelt, Lage (frei, Erinnerung, Aktionsknopf sichtbar).
 * Beispiel: Einleitung vorbei, Welt frei → „Mit dem Steuerkreuz gehst du …“; der erste Schritt
 * auf dem Kreuz blendet die Zeile aus und hakt sie ab.
 * Sonderfall: Geht ein Fenster auf oder der Aktionsknopf weg, bevor der Hinweis endet, kommt er
 * beim nächsten passenden Moment wieder, außer er stand schon GELESEN_MS lang (steuerhinweise.ts).
 */
export function useSteuerhinweis(k: Oberweltkern, weltlage: Hinweislage): Hinweissteuerung {
  const { stand, welt } = k;
  const daten = welt?.daten;
  const pfeilImTagebuch =
    daten !== undefined && stand !== null && stand.quests.some((q) => hatPfeil(q, daten));
  const frei = useSeitKurzemFrei(weltlage.frei, stand?.position.karte);
  const lage: Hinweislage = { ...weltlage, frei, pfeilImTagebuch };
  const aktiv = stand ? faelligerHinweis(stand, lage) : null;
  const beende = (h: Steuerhinweis) => {
    const aktuell = k.standRef.current;
    if (aktuell && faelligerHinweis(aktuell, lage) === h) k.schreibe(hakeAb(aktuell, h));
  };
  useEffect(() => {
    if (aktiv === null) return;
    const seit = Date.now();
    const uhr = window.setTimeout(() => beende(aktiv), dauerMs());
    return () => {
      window.clearTimeout(uhr);
      // Unterbrochen (Fenster, Kartenwechsel), aber lange genug gelesen: nicht noch einmal zeigen.
      const aktuell = k.standRef.current;
      const offen = aktuell?.dialogvariablen[hinweisvariable(aktiv)] !== true;
      if (aktuell && offen && gelesen(seit, Date.now())) k.schreibe(hakeAb(aktuell, aktiv));
    };
    // Die Uhr läuft je gezeigtem Hinweis neu; beende liest den Stand über die Ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aktiv]);
  return {
    aktiv,
    benutzt: (h) => {
      if (aktiv === h) beende(h);
    },
    schliesse: () => {
      if (aktiv !== null) beende(aktiv);
    },
  };
}
