/**
 * Daten der Druckansicht laden: das Kapitel der Auswahl oder die Aufgaben des Taktiktrainers,
 * dazu das Verzeichnis der Kapitel für die Auswahlliste.
 *
 * Rolle im Gesamtbild: Funktion C „Druckansicht“. Ein einziger Ladevorgang je Quelle, damit beim
 * Druck von Abbildungen die Taktikdatei nicht mitgeladen wird und umgekehrt. Offline kommen
 * beide aus dem Speicher des Service Workers wie überall in der App.
 * Abhängigkeiten: daten/laden.ts, daten/trainerdaten.ts, druck/arbeitsblatt.ts, useDaten, i18n.
 */
import { useMemo } from "react";
import { ladeIndex, ladeKapitel, type Kapitel } from "../../../daten/laden";
import { ladeTaktik, type Taktikaufgabe } from "../../../daten/trainerdaten";
import {
  ausAbbildungen,
  ausTaktik,
  ausUebungen,
  type Blattaufgabe,
} from "../../../druck/arbeitsblatt";
import type { Druckwahl } from "../../../druck/druckwahl";
import { sprache } from "../../../i18n/sprache";
import { buchzugInSprache } from "../../../schach/notation";
import { useDaten, type Ladezustand } from "../bausteine/useDaten";

/** Geladene Quelle: ein Kapitel des Buches oder die Aufgaben des Taktiktrainers. */
export type Druckquelldaten =
  | { readonly art: "kapitel"; readonly kapitel: Kapitel }
  | { readonly art: "taktik"; readonly aufgaben: readonly Taktikaufgabe[] };

/** Lädt, was die Auswahl braucht; Schlüssel je Kapitel oder „taktik“. */
function useQuelldaten(wahl: Druckwahl): Ladezustand<Druckquelldaten> {
  const taktik = wahl.quelle === "taktik";
  return useDaten<Druckquelldaten>(
    () =>
      taktik
        ? ladeTaktik().then((d) => ({ art: "taktik", aufgaben: d.aufgaben }))
        : ladeKapitel(wahl.kapitel).then((kapitel) => ({ art: "kapitel", kapitel })),
    taktik ? "druck-taktik" : `druck-kapitel-${wahl.kapitel}`,
  );
}

/** Die Blattaufgaben zu geladenen Daten und Auswahl. */
function blattaufgaben(daten: Druckquelldaten, wahl: Druckwahl): Blattaufgabe[] {
  const code = sprache();
  const zug = (text: string) => buchzugInSprache(text, code);
  if (daten.art === "taktik")
    return wahl.quelle === "taktik" ? ausTaktik(daten.aufgaben, wahl, code) : [];
  if (wahl.quelle === "uebungen") return ausUebungen(daten.kapitel, zug);
  if (wahl.quelle === "abbildungen") {
    return ausAbbildungen(daten.kapitel, wahl.abschnitt, wahl.loesungen, zug);
  }
  return [];
}

/**
 * Lädt die Daten der Auswahl und baut daraus die Aufgaben des Blattes.
 *
 * Eingabe: Auswahl. Ausgabe: Ladezustand der Quelle, Aufgaben (leer, solange geladen wird) und
 * das Verzeichnis der Kapitel. Beispiel: Übungen aus Kapitel 7 → 18 Aufgaben.
 * Sonderfall: Passt die geladene Quelle (noch) nicht zur Auswahl, etwa kurz nach dem Wechsel von
 * Abbildungen zu Taktik, sind die Aufgaben leer.
 */
export function useDruckdaten(wahl: Druckwahl) {
  const quelle = useQuelldaten(wahl);
  const index = useDaten(ladeIndex, "index");
  const aufgaben = useMemo(
    () => (quelle.art === "fertig" ? blattaufgaben(quelle.wert, wahl) : []),
    [quelle, wahl],
  );
  return { quelle, index, aufgaben };
}
