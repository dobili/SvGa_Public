/**
 * Lose Buchseite frei über der Welt (dialog/loseseite.ts, Wunsch des Autors 19.12.2026): Papier im
 * Format A4 mit ausgerissener Bindungskante, darauf das Brett im Papierstil, der Bleistiftvermerk
 * und darüber und darunter unleserliche Zeilen, verblichen oder nass geworden
 * (dialog/seitenmuster.ts, je Seitennummer anders).
 *
 * Rolle im Gesamtbild: Teil des Dialogs (dialog/Dialog.tsx) an der Stelle des Brettbeispiels; das
 * Fenster mit Satz und „Weiter“ bleibt darunter. Hoch steht die Seite oben über der Welt, quer in
 * der freien Fläche neben der Textspalte (dialog/loseseite.css), wie ein Großbild.
 * Die Zeilen sind Schmuck ohne Inhalt (aria-hidden); lesbar sind nur Brett und Vermerk.
 * Abhängigkeiten: dialog/Brettbeispiel.tsx, dialog/loseseite.ts, dialog/seitenmuster.ts.
 */
import type { CSSProperties } from "react";
import { Brettbeispiel } from "./Brettbeispiel";
import type { Brettmarke } from "./brettmarke";
import { teileVermerk } from "./loseseite";
import { seitenmuster, seitennummer, type Seitenzeile } from "./seitenmuster";

/** Ein Block unleserlicher Zeilen; `blass` für den verblichenen Teil. */
function Zeilen({ zeilen, blass }: { readonly zeilen: readonly Seitenzeile[]; blass: boolean }) {
  return (
    <div
      className="abenteuer-seitenzeilen"
      data-blass={blass ? "ja" : undefined}
      aria-hidden="true"
    >
      {zeilen.map((z, i) => (
        <span
          key={i}
          data-absatz={z.absatzende ? "ja" : undefined}
          style={{ width: `${z.laenge}%`, "--wort": `${z.wort}px` } as CSSProperties}
        />
      ))}
    </div>
  );
}

/**
 * Zeigt die Seite. Eingaben: Marke `fund.seiteNN` und der Text der Zeile (für den Vermerk).
 * Beispiel: seite07 mit „Mit Bleistift darunter: „Ein Springer, zwei Ziele.““ → Zeilen, Brett,
 * grau „„Ein Springer, zwei Ziele.““, Zeilen.
 */
export function LoseSeite({ marke, text }: { readonly marke: Brettmarke; readonly text: string }) {
  const { vermerk } = teileVermerk(text);
  const muster = seitenmuster(seitennummer(marke.kennung));
  const wasser = { "--wasser-x": `${muster.wasser.x}%`, "--wasser-y": `${muster.wasser.y}%` };
  return (
    <figure
      className="abenteuer-loseseite"
      data-testid="abenteuer-loseseite"
      style={wasser as CSSProperties}
    >
      <Zeilen zeilen={muster.oben} blass={muster.verblichen === "oben"} />
      <Brettbeispiel marke={marke} />
      {vermerk && (
        <figcaption className="abenteuer-dialog-bleistift" data-testid="abenteuer-bleistift">
          {vermerk}
        </figcaption>
      )}
      <Zeilen zeilen={muster.unten} blass={muster.verblichen === "unten"} />
    </figure>
  );
}
