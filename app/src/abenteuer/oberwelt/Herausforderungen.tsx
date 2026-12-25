/**
 * Die Liste „Herausforderungen“ auf der Gegnerseite des Tagebuchs: die Bots der App, die der Leser
 * in der Welt getroffen hat, mit Gruppe und Bilanz (docs/spiel/33_Botbegegnungen.md, Abschnitt 3).
 *
 * Warum: Die Bots spielen fest so stark wie in der App; die Liste zeigt, wie weit der Leser auf der
 * Leiter von Gruppe 1 bis 10 gekommen ist, und lockt zu den noch fehlenden („7 von 84“).
 * Rolle im Gesamtbild: reine Anzeige für oberwelt/TagebuchSeiten.tsx (GegnerSeite).
 * Abhängigkeiten: regeln/herausforderer.ts, texte/texte.ts.
 */
import { alleHerausforderer, figurDesBots, herausforderungen } from "../regeln/herausforderer";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";

/** Der Satz zur Bilanz: besiegt (mit Zahl), zuletzt verloren oder remis, noch nicht gespielt. */
function bilanz(siege: number, zuletzt: string): string {
  if (siege > 0) return tSpiel("tagebuch.herausforderung.besiegt", { siege });
  if (zuletzt === "niederlage" || zuletzt === "remis") {
    return tSpiel(`tagebuch.herausforderung.${zuletzt}`);
  }
  return tSpiel("tagebuch.herausforderung.offen");
}

/**
 * Die Liste; ohne getroffene Bots nichts. Beispiel: Tom getroffen und besiegt →
 * „Herausforderungen: 1 von 84“ und „Tom (Gruppe 1): besiegt, 1-mal“.
 */
export function Herausforderungen({ stand }: { readonly stand: Abenteuerstand }) {
  const liste = herausforderungen(stand.dialogvariablen);
  if (liste.length === 0) return null;
  return (
    <>
      <h3>
        {tSpiel("tagebuch.herausforderungen", {
          anzahl: liste.length,
          alle: alleHerausforderer(),
        })}
      </h3>
      <ul data-testid="abenteuer-herausforderungen">
        {liste.map((h) => (
          <li key={h.bot.kennung}>
            {/* Name aus den Spieltexten: Die App kennt „Frau Schulz“ nur deutsch, englisch heißt sie
                „Mrs. Schulz“ (Prüfung 25.12.2026). */}
            <strong>{tSpiel(`figur.${figurDesBots(h.bot.kennung)}.name`)}</strong>{" "}
            {tSpiel("tagebuch.herausforderung.gruppe", { gruppe: h.gruppe })}{" "}
            {bilanz(h.siege, h.zuletzt)}
          </li>
        ))}
      </ul>
    </>
  );
}
