/**
 * Erfolgsmelder der Oberwelt (Wunsch des Autors, 6.12.2026): prüft nach jeder Änderung des
 * Spielstands die Erfolge (regeln/erfolge.ts), schreibt neu erreichte in den eigenen
 * Speicherbereich `abenteuererfolge` und meldet sie mit einer kleinen Zeile oben im Bild.
 *
 * Dezent: Die Zeile nimmt keine Eingaben weg (kein Fenster, die Welt bleibt frei), verschwindet nach
 * wenigen Sekunden von selbst und erscheint nur in freier Welt; während eines Gesprächs, einer
 * Ergebniskarte oder im Tagebuch wartet sie. Kommen viele Erfolge auf einmal (älterer Spielstand,
 * dessen Erfolge nachträglich erkannt werden), steht nur eine Sammelzeile da.
 * Für Bildschirmleser ist die Zeile eine Statusmeldung (role="status").
 * Rolle im Gesamtbild: Teil von oberwelt/Oberwelt.tsx; Aussehen in erfolge.css.
 * Abhängigkeiten: regeln/erfolge.ts, regeln/erfolgsliste.ts, speicher/speicher.ts, texte/texte.ts.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { aendere, useSpeicher } from "../../speicher/speicher";
import type { Spieldaten } from "../daten/laden";
import { erfolgsfortschritt } from "../regeln/erfolge";
import { erfolgstext } from "../regeln/erfolgsliste";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import "../erfolge.css";

/** So lange steht eine Meldung (ms). */
const ANZEIGE_MS = 4500;
/** Ab so vielen neuen Erfolgen auf einmal nur eine Sammelzeile. */
const SAMMELZEILE_AB = 3;

/** Der Text einer Meldung: ein Erfolg mit Namen oder die Sammelzeile. */
function meldetext(neue: readonly string[]): string {
  if (neue.length >= SAMMELZEILE_AB) return tSpiel("erfolge.meldungViele", { anzahl: neue.length });
  return neue
    .map((k) => tSpiel("erfolge.meldung", { titel: tSpiel(erfolgstext(k, "titel")) }))
    .join(" · ");
}

/** Prüft und schreibt; gibt die neu erreichten Erfolge an `beiNeuen`. */
function usePruefung(
  stand: Abenteuerstand,
  daten: Spieldaten | null,
  beiNeuen: (neue: readonly string[]) => void,
): void {
  const erfolge = useSpeicher((z) => z.daten.abenteuererfolge);
  const geladen = useSpeicher((z) => z.geladen);
  // Schon gemeldet in dieser Sitzung: Zwei schnelle Läufe vor dem Schreiben melden nichts doppelt.
  const gemeldet = useRef(new Set<string>());
  useEffect(() => {
    if (!geladen || !daten) return;
    const lauf = erfolgsfortschritt(erfolge, stand, daten, new Date());
    if (!lauf) return;
    void aendere((d) => {
      const frisch = erfolgsfortschritt(d.abenteuererfolge, stand, daten, new Date());
      return frisch ? { ...d, abenteuererfolge: frisch.stand } : d;
    });
    const neue = lauf.neue.filter((k) => !gemeldet.current.has(k));
    for (const k of neue) gemeldet.current.add(k);
    if (neue.length > 0) beiNeuen(neue);
  }, [stand, daten, erfolge, geladen, beiNeuen]);
}

/**
 * Der Melder. Eingaben: Spielstand, Spieldaten (null, solange die Welt lädt), ob die Welt frei ist.
 * Beispiel: erster Sieg gegen Skater Jo → nach der Ergebniskarte oben „Erfolg: Erster Sieg“.
 */
export function Erfolgsmelder({
  stand,
  daten,
  frei,
}: {
  readonly stand: Abenteuerstand;
  readonly daten: Spieldaten | null;
  readonly frei: boolean;
}) {
  const [warten, setzeWarten] = useState<readonly (readonly string[])[]>([]);
  const beiNeuen = useCallback((neue: readonly string[]) => setzeWarten((w) => [...w, neue]), []);
  usePruefung(stand, daten, beiNeuen);
  const jetzt = frei ? (warten[0] ?? null) : null;
  useEffect(() => {
    if (!jetzt) return;
    const uhr = window.setTimeout(() => setzeWarten((w) => w.slice(1)), ANZEIGE_MS);
    return () => window.clearTimeout(uhr);
  }, [jetzt]);
  if (!jetzt) return null;
  return (
    <p
      className="abenteuer-erfolgsmeldung"
      role="status"
      data-testid="abenteuer-erfolgsmeldung"
      onClick={() => setzeWarten((w) => w.slice(1))}
    >
      <span aria-hidden="true">★ </span>
      {meldetext(jetzt)}
    </p>
  );
}
