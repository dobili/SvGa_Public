/**
 * Zeile nach einer gelösten Taktikaufgabe: „Taktikwertung 1230 (+30)“.
 *
 * Rolle im Gesamtbild: Teil von Taktikaufgabe.tsx, nicht im Schach-Abenteuer (dort wertet das
 * Spiel selbst). Sie merkt sich die Zahl beim Öffnen der Aufgabe und zeigt den Unterschied, sobald
 * die Antwort gespeichert ist; eine Wiederholung zählt nicht und zeigt nichts.
 * Abhängigkeiten: speicher, training/taktikwertung.ts, i18n.
 */
import { useState } from "react";
import { t } from "../../i18n/sprache";
import { useSpeicher } from "../../speicher/speicher";
import { TAKTIK_START } from "../../training/taktikwertung";

/** „+30“, „−12“ oder „±0“. */
function vorzeichen(wert: number): string {
  if (wert > 0) return `+${wert}`;
  return wert < 0 ? `−${-wert}` : "±0";
}

/** Die Zeile; leer, solange die Aufgabe läuft oder wenn sie nicht zählte. */
export function Taktikwertungsaenderung({ fertig }: { fertig: boolean }) {
  const stand = useSpeicher((z) => z.daten.fortschritt.taktikwertung);
  const [vorher] = useState(stand);
  if (!fertig || stand.zahl === null || stand.aufgaben === vorher.aufgaben) return null;
  const zahl = Math.round(stand.zahl);
  const aenderung = vorzeichen(zahl - Math.round(vorher.zahl ?? TAKTIK_START));
  return (
    <p className="hinweis" data-testid="taktikwertung-aenderung">
      {t("taktikwertung.aenderung", { zahl, aenderung })}
    </p>
  );
}
