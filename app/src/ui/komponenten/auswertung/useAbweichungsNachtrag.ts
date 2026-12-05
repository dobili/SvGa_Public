/**
 * Prüft im Leerlauf ausgewertete Partien auf eigene Eröffnungsabweichungen und nimmt jede
 * gefundene Stelle als Wiederholungskarte auf (Funktion B, training/eigeneabweichungen.ts).
 *
 * Rolle im Gesamtbild: Vorbild ist useBuchkuerzelNachtrag.ts. Sobald die Auswertung einer Partie
 * ihre Werte speichert, gilt die Partie als ungeprüft; kurz danach prüft dieser Hook sie und legt
 * die Karte an („Die Karte entsteht beim Abschluss der Auswertung“). Partien, die schon vor der
 * Funktion gespeichert waren, sind beim ersten Start ebenso ungeprüft und werden so einmalig
 * nachgetragen. Das Finden braucht keine Engine und dauert je Partie nur Millisekunden; deshalb
 * prüft ein Durchgang alle offenen Partien auf einmal. App.tsx ruft den Hook in der Hülle auf.
 * Abhängigkeiten: speicher/speicher.ts, training/eigeneabweichungen.ts, abweichungsquellen.ts.
 */
import { useEffect } from "react";
import type { Partieeintrag } from "../../../speicher/partien";
import { aendere, useSpeicher } from "../../../speicher/speicher";
import { mitGeprueftenPartien, ungepruefte } from "../../../training/eigeneabweichungen";
import { ladeAbweichungsquellen } from "./abweichungsquellen";

/** Pause vor dem Prüfen, damit Start und Auswertung zuerst fertig zeichnen (ms). */
const NACHTRAG_PAUSE_MS = 1500;

/** Lädt die Quellen und speichert Stand und Karten nach dem Prüfen der offenen Partien. */
async function pruefe(aktiv: () => boolean): Promise<void> {
  const quellen = await ladeAbweichungsquellen();
  if (!aktiv()) return;
  await aendere((d) => {
    const offen = ungepruefte(d.spiel.partien, d.eigeneAbweichungen);
    if (offen.length === 0) return d;
    const neu = mitGeprueftenPartien(d, offen, d.spiel.partien, quellen, new Date());
    return { ...d, ...neu };
  });
}

/**
 * Hält die Karten der eigenen Abweichungen aktuell.
 * Beispiel: Nach dem Ende einer Partie schreibt die Auswertung die Werte; gut eine Sekunde später
 * steht die Abweichung 5. Lc4 als Karte im Repertoire-Trainer.
 */
export function useAbweichungsNachtrag(): void {
  const partien = useSpeicher((z) => (z.geladen ? z.daten.spiel.partien : null));
  const stand = useSpeicher((z) => z.daten.eigeneAbweichungen);
  const offen: readonly Partieeintrag[] = partien ? ungepruefte(partien, stand) : [];
  const schluessel = offen.map((e) => e.partie.id).join(",");
  useEffect(() => {
    if (schluessel === "") return undefined;
    let laeuft = true;
    const zeit = window.setTimeout(() => {
      pruefe(() => laeuft).catch((fehler: unknown) => {
        console.error("Eigene Eröffnungsabweichungen nicht geprüft:", fehler);
      });
    }, NACHTRAG_PAUSE_MS);
    return () => {
      laeuft = false;
      window.clearTimeout(zeit);
    };
  }, [schluessel]);
}
