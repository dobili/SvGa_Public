/**
 * Lädt die Quellen für die eigenen Eröffnungsabweichungen: den Eröffnungsindex und die
 * Abbildungen der Kapitel 2 und 3.
 *
 * Rolle im Gesamtbild: Funktion B. Die Zeile „Hier verlässt du das Buch“ in der Auswertung
 * (Buchabweichung.tsx) und der Nachtrag der Karten (useAbweichungsNachtrag.ts) brauchen dieselben
 * Daten; der Index kommt aus dem Vorrat (useEroeffnungsindex.ts), die Kapitel aus dem Zwischen-
 * speicher von daten/laden.ts. Scheitert das Laden, wird beim nächsten Aufruf neu geladen; der
 * Fehler geht an den Aufrufer.
 * Abhängigkeiten: daten/laden.ts, bausteine/useEroeffnungsindex.ts, bausteine/useDaten.ts.
 */
import { ladeKapitel } from "../../../daten/laden";
import type { Abweichungsquellen } from "../../../spiel/eroeffnungsabweichung";
import { KAPITEL_MIT_VARIANTEN, ladeEroeffnungsindex } from "../bausteine/useEroeffnungsindex";
import { useDaten } from "../bausteine/useDaten";

let ladung: Promise<Abweichungsquellen> | null = null;

async function lade(): Promise<Abweichungsquellen> {
  const [index, kapitel] = await Promise.all([
    ladeEroeffnungsindex(),
    Promise.all(KAPITEL_MIT_VARIANTEN.map(ladeKapitel)),
  ]);
  return { index, abbildungen: kapitel.flatMap((k) => k.abbildungen) };
}

/**
 * Die Quellen, einmal je Sitzung geladen.
 * Beispiel: erste Auswertung nach dem Start → lädt Kapitel 2 und 3; jede weitere bekommt sie sofort.
 */
export function ladeAbweichungsquellen(): Promise<Abweichungsquellen> {
  ladung ??= lade().catch((fehler: unknown) => {
    ladung = null;
    throw fehler;
  });
  return ladung;
}

/** Die Quellen; während des Ladens oder nach einem Fehler null (dann keine Zeile). */
export function useAbweichungsquellen(): Abweichungsquellen | null {
  const daten = useDaten(ladeAbweichungsquellen, "abweichungsquellen");
  return daten.art === "fertig" ? daten.wert : null;
}
