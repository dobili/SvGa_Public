/**
 * „Neben dem Brett ist es still.“ (Entscheidung des Autors, 27.12.2026; docs/spiel/
 * 29_Tischgespraech.md, Abschnitt 9): In der ersten Partie nach Ambroses Abschied steht diese Zeile
 * einmal im Fuß, neben dem leeren Platz, an dem sonst der kleine Ambrose sitzt. Danach nie wieder.
 *
 * Rolle im Gesamtbild: umschließt den Status im Fuß der Partie (anbindung/PartieHuelle.tsx). Nicht im
 * Kopf: Dort stünde sie unter Namen und Porträt des Gegners, als sagte er sie. Wann sie fällig ist,
 * sagt regeln/abwesenheit.ts; der Merker liegt bei den Dialogvariablen im Spielstand.
 * Abhängigkeiten: regeln/abwesenheit.ts, anbindung/dienste.ts, anbindung/tischblasen.ts (Lesedauer).
 */
import { useEffect, useState, type ReactNode } from "react";
import type { Partie } from "../../spiel/partie";
import {
  ambroseVerabschiedet,
  BRETTSTILLE_GEZEIGT,
  brettstilleFaellig,
} from "../regeln/abwesenheit";
import { tSpiel } from "../texte/texte";
import { schreibeDialogvariablen, useAbenteuerstand } from "./dienste";
import { lesedauer } from "./tischblasen";
import "./coachblick.css";

/**
 * Der Status (`children`), davor beim ersten Mal die Zeile. Eingaben: Partie; `verdeckt`: Das
 * Duellbild liegt noch darüber (die Lesedauer liefe sonst ungesehen ab).
 * Sie steht mindestens ihre Lesedauer und bis zum nächsten Zug; der Platz daneben bleibt leer.
 * Sonderfälle: vor dem Abschied nur der Status; beendete Partie → keine Zeile.
 */
export function Brettstille(werte: { partie: Partie; verdeckt: boolean; children: ReactNode }) {
  const { partie, verdeckt, children } = werte;
  const stand = useAbenteuerstand();
  const zuege = partie.zuege.length;
  // Zahl der Halbzüge, als die Zeile kam; null: Sie kam in dieser Partie nicht.
  const [seit, setzeSeit] = useState<number | null>(null);
  const [gelesen, setzeGelesen] = useState(false);
  const variablen = stand?.dialogvariablen ?? {};
  if (seit === null && !verdeckt && !partie.ende && brettstilleFaellig(variablen)) setzeSeit(zuege);
  const text = tSpiel("huelle.brettstille");
  useEffect(() => {
    if (seit === null) return;
    void schreibeDialogvariablen({ ...variablen, [BRETTSTILLE_GEZEIGT]: true });
    const wecker = window.setTimeout(() => setzeGelesen(true), lesedauer(text));
    return () => window.clearTimeout(wecker);
    // Einmal, wenn sie kommt; die Variablen sind bei jedem Zeichnen neu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seit]);
  if (!ambroseVerabschiedet(variablen)) return children;
  const sichtbar = seit !== null && !(gelesen && zuege > seit);
  return (
    <div className="abenteuer-fussmitte" data-leerer-platz={seit !== null}>
      <p className="abenteuer-brettstille" role="status" data-testid="abenteuer-brettstille">
        {sichtbar ? text : ""}
      </p>
      {children}
    </div>
  );
}
