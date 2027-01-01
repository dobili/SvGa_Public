/**
 * Zielhinweis der Oberwelt (Spieltest „einstieg“, 15.11.2026, R1): rechnet nach jedem Kartenwechsel
 * und jedem Questschritt das Feld aus, auf das der Hinweis zeigt, und gibt es der Szene.
 *
 * Seit dem 19.11.2026 (Wunsch des Autors) nur auf Wunsch: Der Pfeil zeigt auf das Ziel der Quest,
 * die im Tagebuch verfolgt wird (regeln/verfolgung.ts); ohne verfolgte Quest gibt es keinen.
 * Behoben zugleich (Befund des Autors: Pfeil auf dem Spiegel des Dachbodens): Ein Feld wurde in
 * die gerade laufende Szene gesetzt, auch wenn es für eine andere Karte gerechnet war, und fuhr die
 * Szene noch hoch, versuchte es das noch Sekunden später. So landete der Treppenausgang des
 * Wohnzimmers (1, 4) auf dem Dachboden, wo an derselben Stelle der Spiegel steht, und blieb dort.
 * Jetzt gilt ein Feld nur für seine Karte und nur, solange keine neuere Rechnung begonnen hat.
 *
 * Rolle im Gesamtbild: Bindeglied zwischen Spielstand (verfolgte Quest) und Szene (szene.ts,
 * setzeZiel). Das Feld rechnet zielfeld.ts nach den Regeln in zielsuche.ts, das Zeichnen in zielmarker.ts, das Symbol im Tagebuch in Tagebuch.tsx.
 * Abhängigkeiten: kern.ts, zielfeld.ts, zielsuche.ts, useTagesbrief.ts, useFundglitzern.ts.
 */
import { useEffect, useState } from "react";
import { szeneAus, type Oberweltkern } from "./kern";
import { verfolgteLaufendeQuest } from "../regeln/verfolgung";
import { zielfeld } from "./zielfeld";
import type { Feld } from "./zielsuche";
import { useFundglitzern } from "./useFundglitzern";
import { useTagesbrief } from "./useTagesbrief";

/** So oft und so lange wartet der Hinweis auf die Szene, die gerade hochfährt. */
const VERSUCHE = 25;
const WARTEN_MS = 200;

/** Zähler der Rechnungen: Nur die jüngste darf ihr Feld der Szene geben. */
let rechnung = 0;

/**
 * Gibt das Feld der Szene, wenn es noch gilt: dieselbe Rechnung (keine neuere begonnen) und dieselbe
 * Karte wie die Welt. Fährt die Szene noch hoch, wird es kurz später noch einmal versucht.
 */
function gibSzene(
  k: Oberweltkern,
  karte: string,
  feld: Feld | null,
  nummer: number,
  gesetzt: (feld: Feld | null) => void,
  versuch = 0,
) {
  if (nummer !== rechnung || k.weltRef.current?.kennung !== karte) return;
  const szene = szeneAus(k.spiel);
  if (szene) {
    szene.setzeZiel(feld, feld !== null);
    gesetzt(feld);
    return;
  }
  if (versuch < VERSUCHE) {
    setTimeout(() => gibSzene(k, karte, feld, nummer, gesetzt, versuch + 1), WARTEN_MS);
  }
}

/**
 * Hält den Zielhinweis der Szene aktuell. Neu gerechnet wird bei neuer Karte, neuem Questschritt
 * und wenn im Tagebuch eine andere Quest verfolgt wird. Ausgabe: das Feld, auf das der Hinweis in
 * der Szene gerade zeigt, oder null (für ein verstecktes Testfeld, Orientierung.tsx).
 */
export function useZielhinweis(k: Oberweltkern): Feld | null {
  // Brief des Gegners des Tages: richtet den Pfeil auf ihn, einmal je Tag (useTagesbrief.ts).
  useTagesbrief(k);
  // Leichtes Glitzern auf Fundstellen ohne Bild (useFundglitzern.ts).
  useFundglitzern(k);
  const [gezeigt, setzeGezeigt] = useState<Feld | null>(null);
  const { welt, stand } = k;
  const quests = stand?.quests.map((q) => `${q.kennung}:${q.schritt}:${q.erledigt}`).join(",");
  const verfolgt = stand ? verfolgteLaufendeQuest(stand) : null;
  const schluessel = `${welt?.kennung ?? ""}|${quests ?? ""}|${verfolgt ?? ""}`;
  useEffect(() => {
    const w = k.weltRef.current;
    const s = k.standRef.current;
    if (!w || !s) return;
    const nummer = ++rechnung;
    // Sofort das alte Feld weg, damit nichts Falsches stehen bleibt, bis die Rechnung fertig ist;
    // nur einmal (ohne Wiederholung), sonst könnte das Leeren das fertige Feld überschreiben.
    gibSzene(k, w.kennung, null, nummer, setzeGezeigt, VERSUCHE);
    zielfeld(w, s)
      .then((feld) => gibSzene(k, w.kennung, feld, nummer, setzeGezeigt))
      .catch((fehler: unknown) => console.warn("Zielhinweis nicht berechnet:", fehler));
    // Nur Welt und Schlüssel zählen (die Welt, weil sie sich nachts und morgens neu aufstellt); Kern und Refs sind über die Sitzung gleich.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [welt, schluessel]);
  return gezeigt;
}
