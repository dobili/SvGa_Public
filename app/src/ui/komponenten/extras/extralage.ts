/**
 * Lage des Lesers für die Freischaltregeln der Extras (Gamifizierung P7): Stufe und volle
 * Ordengruppen.
 *
 * Rolle im Gesamtbild: training/extras.ts rechnet rein; diese Datei holt die Eingaben aus den
 * vorhandenen Ständen: die Stufe aus dem Abzeichenstand (abzeichenstand.ts), die Orden aus den
 * Fortschrittsringen (fortschrittsringe.ts). Beide zählen die Probe der Aufgabenseite mit, damit
 * der Autor Extras ohne echte Fortschritte prüfen kann. Eine neue Ordengruppe bekommt eine Zeile
 * in `RINGE_DER_GRUPPE`. Die Stufen der Meisterschaft (P3) kommen aus den Medaillen der
 * Profilkarte „Deine Themen“, ebenfalls mit Probe. Seit 4.12.2026 dazu die verdienten Abzeichen
 * (abzeichenstand.ts, mit Probe) und Akt, Liga und Dialogvariablen des Schach-Abenteuers
 * (training/extramerkmale.ts, nur Typen und eine Lesefunktion), seit 6.12.2026 die Zahl der
 * bestandenen Kapiteltests (speicher/kapiteltests.ts).
 * Abhängigkeiten: training/extras.ts, fortschritt/abzeichenstand.ts, fortschritt/fortschrittsringe.ts,
 * fortschritt/ringrechnung.ts.
 */
import { useMemo } from "react";
import { ORDENGRUPPEN, type Extralage, type Ordengruppe } from "../../../training/extras";
import { useAbzeichenstand } from "../fortschritt/abzeichenstand";
import { useFortschrittsringe } from "../fortschritt/fortschrittsringe";
import { istVoll } from "../fortschritt/ringrechnung";
import { useThemenmedaillen } from "../themen/useMeisterschaft";
import { useSpeicher } from "../../../speicher/speicher";
import { extramerkmale } from "../../../training/extramerkmale";
import { bestandeneKapiteltests } from "../../../speicher/kapiteltests";
import type { Medaillenstufe } from "../../../training/meisterschaft";
import type { Symbolringangabe } from "../fortschritt/Symbolringe";

type Ringe = NonNullable<ReturnType<typeof useFortschrittsringe>>;

/** Je Ordengruppe die Ringe, deren Orden alle verdient sein müssen. */
const RINGE_DER_GRUPPE: Readonly<Record<Ordengruppe, (ringe: Ringe) => Symbolringangabe[]>> = {
  buchteile: (ringe) => ringe.teilringe,
};

/** Volle Ordengruppen; eine Gruppe ohne Ringe zählt nie als voll. */
function volleGruppen(ringe: Ringe | null): ReadonlySet<Ordengruppe> {
  if (!ringe) return new Set();
  return new Set(
    ORDENGRUPPEN.filter((gruppe) => {
      const liste = RINGE_DER_GRUPPE[gruppe](ringe);
      return liste.length > 0 && liste.every((r) => istVoll(r.anteil));
    }),
  );
}

/**
 * Die Lage des Lesers. Solange Speicher oder Index laden, gilt Stufe 1 ohne Orden (alles Neue
 * gesperrt, Gewähltes bleibt nach der Regel „nie wegnehmen“ trotzdem gewählt).
 */
export function useExtralage(): Extralage {
  const stand = useAbzeichenstand();
  const ringe = useFortschrittsringe();
  const stufe = stand?.stufe.nummer ?? 1;
  const schluessel = [...volleGruppen(ringe)].join(",");
  const medaillen = useThemenmedaillen();
  // Funde des Schach-Abenteuers (docs/spiel/08, E3) als Text, damit useMemo stabil bleibt.
  const funde = useSpeicher((z) =>
    (z.daten.abenteuer?.funde ?? []).map((f) => f.kennung).join(","),
  );
  const abenteuerAktiv = useSpeicher((z) => z.daten.abenteuer !== null);
  // Akt, Liga und Dialogvariablen (seit 4.12.2026); der Spielstand ändert sich selten.
  const abenteuer = useSpeicher((z) => z.daten.abenteuer);
  const spiel = useMemo(() => extramerkmale(abenteuer), [abenteuer]);
  const verdient = stand?.verdient;
  // Bestandene Kapiteltests (6.12.2026) als Zahl, damit useMemo stabil bleibt.
  const kapiteltests = useSpeicher((z) => bestandeneKapiteltests(z.daten.fortschritt).length);
  // Neue Lage nur, wenn sich Stufe, Gruppen oder Medaillen ändern (Mengen wären sonst jedes Mal neu).
  return useMemo(() => {
    const voll = new Set(schluessel.split(","));
    const themenstufen: Record<string, Medaillenstufe> = {};
    for (const m of medaillen) if (m.stufe) themenstufen[m.thema] = m.stufe;
    return {
      stufe,
      volleOrdengruppen: new Set(ORDENGRUPPEN.filter((g) => voll.has(g))),
      themenstufen,
      abenteuerfunde: new Set(funde ? funde.split(",") : []),
      abenteuerAktiv,
      abzeichen: verdient ?? new Set<string>(),
      kapiteltests,
      ...(spiel ? { spiel } : {}),
    };
  }, [stufe, schluessel, medaillen, funde, abenteuerAktiv, verdient, spiel, kapiteltests]);
}
