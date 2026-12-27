/**
 * „Neben dem Brett ist es still.“ (Entscheidung des Autors, 27.12.2026; docs/spiel/
 * 29_Tischgespraech.md, Abschnitt 9): In der ersten Partie nach Ambroses Abschied steht einmal
 * diese Erzählzeile, danach nie wieder.
 *
 * Rolle im Gesamtbild: Teil der Spielhülle (anbindung/PartieHuelle.tsx), zeichnet selbst nichts; die
 * Zeile geht in die gemeinsame Sprechblase. Wann sie fällig ist, sagt regeln/abwesenheit.ts; der
 * Merker liegt bei den Dialogvariablen im Spielstand, wie die anderen Einmalhinweise.
 * Abhängigkeiten: regeln/abwesenheit.ts, anbindung/tischsprecher.ts, anbindung/dienste.ts.
 */
import { useEffect } from "react";
import type { Partie } from "../../spiel/partie";
import { BRETTSTILLE_GEZEIGT, brettstilleFaellig } from "../regeln/abwesenheit";
import { tSpiel } from "../texte/texte";
import { schreibeDialogvariablen, useAbenteuerstand } from "./dienste";
import { useTischblasen } from "./tischkontext";
import { erzaehlzeile } from "./tischsprecher";

/**
 * Zeigt und merkt die Zeile, sobald das Brett frei ist. Eingaben: Partie; `verdeckt`: Das Duellbild
 * liegt noch darüber (die Lesedauer liefe sonst ungesehen ab). Sonderfall: beendete Partie → nichts.
 */
export function Brettstille({ partie, verdeckt }: { partie: Partie; verdeckt: boolean }) {
  const stand = useAbenteuerstand();
  const blasen = useTischblasen();
  const faellig =
    stand !== null && !partie.ende && !verdeckt && brettstilleFaellig(stand.dialogvariablen);
  useEffect(() => {
    if (!faellig || !blasen) return;
    blasen.zeige(
      erzaehlzeile(tSpiel("huelle.brettstille"), {
        schluessel: `${partie.id}:brettstille`,
        vorrang: "geschrieben",
        testid: "abenteuer-brettstille",
      }),
    );
    void schreibeDialogvariablen({ ...stand.dialogvariablen, [BRETTSTILLE_GEZEIGT]: true });
    // Einmal, sobald sie fällig ist; Stand und Blasen sind bei jedem Zeichnen neu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [faellig, blasen !== null]);
  return null;
}
