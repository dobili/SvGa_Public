/**
 * Kleines Brett über der Dialogzeile (Wunsch des Autors, 22.11.2026): Die Figur zeigt das Konzept,
 * von dem sie spricht, an einem Beispiel mit Pfeilen und Feldern.
 *
 * Seit 16.12.2026 (Wunsch des Autors zur Regelerklärung bei Ambrose: „hier ein Läufer zieht von
 * hier nach da und dann bewegt sich der Läufer auch mit einer Animation dahin“): Kommt die nächste
 * Zeile mit einem späteren Bild desselben Beispiels, gleitet jeder Zug dazwischen einzeln über das
 * Brett (Schlag, Rochade, en passant und Umwandlung wie in der Partie, ui/brett/useZuganimation.ts),
 * etwas langsamer als in der Partie. Pfeile, Felder und Zielpunkte erscheinen erst im Ziel; ein
 * König im Matt leuchtet rot. Wer früh weitertippt, sieht sofort den nächsten Stand; „Bewegung
 * reduzieren“ des Geräts und die Einstellung „Zuganimation aus“ zeigen gleich das Ergebnis.
 *
 * Rolle im Gesamtbild: Teil des Dialogfensters (dialog/Dialog.tsx), wie das Großbild
 * (dialog/Grossansicht.tsx) und mit dessen Lage: hochkant über dem Text, quer groß in der freien
 * Fläche neben der Textspalte (querformat.css). Das Brett ist nur zum Ansehen. Die Daten lädt es
 * einmal aus dem Paket (dialog/brettbeispieldaten.ts); fehlen sie, zeigt es nichts, und die Zeile
 * erscheint wie sonst.
 * Abhängigkeiten: dialog/brettmarke.ts, dialog/brettbeispieldaten.ts, ui/brett/Brett.tsx.
 */
import { useEffect, useState } from "react";
import type { Beispiel } from "../../daten/generiert/abenteuer-brettbeispiele";
import { Brett } from "../../ui/brett/Brett";
import { zuganimationAn } from "../../ui/brett/useZuganimation";
import { ANTWORT_PAUSE_MS } from "../../ui/brett/useZugfolge";
import { spielsprache, tSpiel } from "../texte/texte";
import { useBrettbeispiel } from "./brettbeispieldaten";
import { brettbild, zwischenstaende, type Brettmarke, type Zwischenstand } from "./brettmarke";
import { useDialogbrettstil } from "./dialogbrettstil";
import { istFundmarke } from "./fundbeispiel";
import "../oberwelt/fundbrett.css";

/** Gleitdauer im Brettbeispiel (ms): langsamer als in der Partie, damit man den Zug sieht. */
export const BEISPIEL_GLEITEN_MS = 600;
/** Abstand zwischen zwei Zügen beim Nachspielen (ms): Gleiten und eine kurze Pause. */
export const BEISPIEL_SCHRITT_MS = BEISPIEL_GLEITEN_MS + ANTWORT_PAUSE_MS;

/** Die laufende Folge: zu welchem Bild, welche Stände dazwischen, welcher gerade gezeigt wird. */
interface Folge {
  readonly schluessel: string;
  readonly kennung: string;
  readonly nach: number;
  readonly staende: readonly Zwischenstand[];
  readonly index: number;
}

/**
 * Der gerade gezeigte Zwischenstand beim Nachspielen, oder null im Ziel.
 * Eingaben: Beispiel, Marke und die Zahl der Züge des neuen Bildes. Die vorige Folge merkt sich der
 * Zustand (Muster „vorige Eigenschaft merken“ wie ui/brett/useZugfolge.ts): Kommt ein späteres Bild
 * desselben Beispiels, werden die Stände dazwischen berechnet (dialog/brettmarke.ts).
 * Beispiel: zwei Züge → Stand 1 (Zug gleitet), nach BEISPIEL_SCHRITT_MS Stand 2 (gleitet), danach
 * null: das Bild mit Pfeilen, Feldern und Zielpunkten.
 */
function useNachspielen(
  beispiel: Beispiel | null,
  marke: Brettmarke,
  nach: number,
): Zwischenstand | null {
  const schluessel = `${marke.kennung}.${marke.bild}`;
  const [folge, setzeFolge] = useState<Folge | null>(null);
  let aktuell = folge;
  if (beispiel && folge?.schluessel !== schluessel) {
    // Nur Züge desselben Beispiels werden nachgespielt; ein anderes Beispiel oder zurück springt.
    const gleich = folge?.kennung === marke.kennung && zuganimationAn();
    const staende = gleich ? zwischenstaende(beispiel, folge.nach, nach) : [];
    aktuell = { schluessel, kennung: marke.kennung, nach, staende, index: 0 };
    setzeFolge(aktuell);
  }
  // Auch der letzte Stand bleibt eine Schrittdauer stehen: Pfeile und Punkte erst nach dem Gleiten.
  const letzter = aktuell?.staende.length ?? 0;
  const index = aktuell?.index ?? 0;
  useEffect(() => {
    if (index >= letzter) return undefined;
    const uhr = setTimeout(
      () => setzeFolge((f) => (f?.schluessel === schluessel ? { ...f, index: f.index + 1 } : f)),
      BEISPIEL_SCHRITT_MS,
    );
    return () => clearTimeout(uhr);
  }, [index, letzter, schluessel]);
  return aktuell && index < letzter ? (aktuell.staende[index] ?? null) : null;
}

/** Zeigt das Bild zur Marke; nichts, solange es lädt oder wenn es fehlt. */
export function Brettbeispiel({ marke }: { readonly marke: Brettmarke }) {
  const beispiel = useBrettbeispiel(marke.kennung);
  const bild = beispiel ? brettbild(beispiel, marke.bild) : null;
  const nach = beispiel?.bilder[marke.bild]?.nach ?? 0;
  const zwischen = useNachspielen(beispiel, marke, nach);
  // Im Spielstil, nie im Buchstil der App (dialogbrettstil.ts, 19.12.2026).
  useDialogbrettstil(marke.kennung);
  if (!beispiel || !bild) return null;
  const imZiel = zwischen === null;
  // Lose Seite: auf Papier, ohne Konzept in der Beschriftung (fundbeispiel.ts).
  const fund = istFundmarke(marke.kennung);
  return (
    <figure
      className={`abenteuer-grossansicht abenteuer-brettbeispiel${fund ? " abenteuer-brettbeispiel-fund" : ""}`}
      data-testid="abenteuer-brettbeispiel"
      data-beispiel={`${marke.kennung}.${marke.bild}`}
      data-matt={imZiel && bild.matt ? bild.matt : undefined}
    >
      <Brett
        fen={zwischen?.fen ?? bild.fen}
        markierungen={imZiel ? bild.markierungen : []}
        letzterZug={zwischen?.letzterZug ?? bild.letzterZug}
        ziele={imZiel ? bild.ziele : []}
        beschriftung={
          fund
            ? tSpiel("fund.brett")
            : tSpiel("dialog.brettbeispiel", {
                konzept: spielsprache() === "en" ? beispiel.konzeptEn : beispiel.konzept,
              })
        }
        koordinaten={false}
        gleitdauer={BEISPIEL_GLEITEN_MS}
      />
    </figure>
  );
}
