/**
 * Eine Zeile, die während der ganzen Partie stehen bleibt: die Tasche der Märchenfiguren
 * (Taschenzeile.tsx) und der Zähler einer Variante (etwa die Schachs im Drei-Schach).
 *
 * Warum nicht wie Sprechzeilen oben am Rand (BrettfreieZeile in Tischblase.tsx): Dort lag die Zeile
 * auf schmalen Handys dauerhaft über Gesicht und Namen des Gegners (360 px Breite, 26.12.2026).
 * Sie steht jetzt im Fluss der Spalte: hoch unter dem Brett, quer rechts daneben; das Brett selbst
 * rückt nicht (huellenlage.css).
 * Eingaben: Kennung für Tests, Inhalt. Beispiel: „Deine Tasche: Drache. Ambrose: leer.“
 * Abhängigkeiten: huelle.css (abenteuer-standzeile).
 */
import type { ReactNode } from "react";

export function Standzeile({
  testid,
  children,
}: {
  readonly testid: string;
  readonly children: ReactNode;
}) {
  return (
    <p className="abenteuer-standzeile" role="status" data-testid={testid}>
      {children}
    </p>
  );
}
