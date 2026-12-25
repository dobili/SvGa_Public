/**
 * Knopf „Teilen“ auf der Ergebniskarte nach einem gewonnenen Clubkampf: gibt ein Bild mit der
 * Schlussstellung an das Teilen-Menü des Geräts (oder lädt es herunter).
 *
 * Warum so: Wer einen Clubchef besiegt hat, erzählt es gern weiter; das Bild nennt Spiel, Ort
 * und Adresse (Empfehlung von Spieler zu Spieler, ohne Werbung im Spiel). Der Knopf ist klein und
 * steht in der Kopfzeile der Karte neben dem Ergebnis: Dort ändert er weder Reihenfolge noch
 * Lage der Hauptknöpfe, und er ist kein direktes Kind der Karte, sodass die Regeln für den
 * letzten Knopf (klebt unten) und den Knopf davor (abenteuer.css) ihn nicht treffen.
 * Das Bild entsteht schon beim Erscheinen der Karte: Das Teilen-Menü öffnet nur direkt aus dem
 * Antippen heraus (Safari), dazwischen darf nicht erst gezeichnet werden. Solange es kein Bild
 * gibt (keine Leinwand, kein PNG, Fehler beim Zeichnen), gibt es auch keinen Knopf.
 * Eingabe: der Plan (teilbildplan.ts). Ausgabe: der Knopf oder nichts.
 * Beispiel: <Siegteilen plan={plan} /> neben „Gewonnen gegen Coach Delgado!“.
 * Sonderfälle: Schließt der Spieler das Menü, passiert nichts; andere Fehler nennt die Konsole.
 * Abhängigkeiten: teilbild.ts, teile.ts, texte/texte.ts.
 */
import { useEffect, useState } from "react";
import { tSpiel } from "../texte/texte";
import { kannBildZeichnen, schriftDesSpiels, teilbildAlsPng } from "./teilbild";
import type { Teilbildplan } from "./teilbildplan";
import { teilePng } from "./teile";
import "./teilen.css";

/** Das fertige Bild zum Plan; null, solange oder wenn es keins gibt. */
function useTeilbild(plan: Teilbildplan): Blob | null {
  const [bild, setzeBild] = useState<{ plan: Teilbildplan; png: Blob } | null>(null);
  useEffect(() => {
    if (!kannBildZeichnen()) return undefined;
    let aktuell = true;
    teilbildAlsPng(plan, schriftDesSpiels())
      .then((png) => {
        if (aktuell) setzeBild({ plan, png });
      })
      .catch((fehler: unknown) => console.warn("Teilbild nicht erzeugt", fehler));
    return () => {
      aktuell = false;
    };
  }, [plan]);
  return bild?.plan === plan ? bild.png : null;
}

/** Der Knopf; siehe Dateikopf. */
export function Siegteilen({ plan }: { readonly plan: Teilbildplan }) {
  const png = useTeilbild(plan);
  if (!png) return null;
  const angaben = { dateiname: plan.dateiname, titel: plan.titel, text: plan.teiltext };
  return (
    <button
      type="button"
      className="knopf-zweit abenteuer-teilen"
      data-testid="abenteuer-teilen"
      onClick={() => {
        teilePng(png, angaben).catch((fehler: unknown) =>
          console.warn("Teilen nicht möglich", fehler),
        );
      }}
    >
      {tSpiel("teilen.knopf")}
    </button>
  );
}
