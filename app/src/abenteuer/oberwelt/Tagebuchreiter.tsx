/**
 * Die Lesezeichen des Clubtagebuchs: je Kategorie ein farbiges Band mit Symbol, das oben aus dem
 * Buch ragt. Antippen schlägt die Seite der Kategorie auf.
 *
 * Warum: Wunsch des Autors (29.11.2026): Das Tagebuch war ein langes Textfenster, das im Lauf des
 * Spiels sehr groß wurde und viel Scrollen verlangte. Jetzt ist es ein Buch mit Seiten; die
 * Kategorien sind Lesezeichen mit passendem Symbol.
 * Rolle im Gesamtbild: Teil von oberwelt/Tagebuch.tsx; die Seiten selbst stehen in
 * oberwelt/TagebuchSeiten.tsx, das Aussehen in tagebuch.css.
 * Symbole seit dem 28.12.2026 vom gemeinsamen Bogen (ui/Symbol.tsx, 32 × 32 Punkte).
 * Abhängigkeiten: ui/Symbol.tsx, texte/texte.ts, oberwelt/tagebuchseiten.ts (Kategorien).
 * Bedienung: Pfeiltasten links und rechts wechseln das Lesezeichen (Muster „Tabs“ der WAI-ARIA).
 */
import type { KeyboardEvent } from "react";
import { tSpiel } from "../texte/texte";
import { Symbol } from "../ui/Symbol";
import { reiterId, seitenId, TAGEBUCHSEITEN, type Tagebuchseitenname } from "./tagebuchseiten";

/** Das Symbol einer Kategorie (auch für die Überschrift der Seite); Namen wie die Seiten. */
export function Seitensymbol({ seite }: { readonly seite: Tagebuchseitenname }) {
  return <Symbol name={seite} />;
}

/**
 * Die Leiste der Lesezeichen. Eingaben: aufgeschlagene Seite und Rückruf beim Wechsel.
 * Beispiel: „funde“ aufgeschlagen → das Band mit der Lupe ist länger und berührt das Blatt.
 */
export function Tagebuchreiter({
  offen,
  beiWahl,
}: {
  readonly offen: Tagebuchseitenname;
  readonly beiWahl: (seite: Tagebuchseitenname) => void;
}) {
  const weiter = (e: KeyboardEvent<HTMLDivElement>) => {
    const schritt = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (schritt === 0) return;
    e.preventDefault();
    const i = TAGEBUCHSEITEN.indexOf(offen);
    const anzahl = TAGEBUCHSEITEN.length;
    const neu = TAGEBUCHSEITEN[(i + schritt + anzahl) % anzahl] ?? offen;
    beiWahl(neu);
    document.getElementById(reiterId(neu))?.focus();
  };
  return (
    <div
      className="abenteuer-buch-reiter"
      role="tablist"
      aria-label={tSpiel("tagebuch.reiterListe")}
      onKeyDown={weiter}
    >
      {TAGEBUCHSEITEN.map((seite) => {
        const name = tSpiel(`tagebuch.reiter.${seite}`);
        const an = seite === offen;
        return (
          <button
            key={seite}
            id={reiterId(seite)}
            type="button"
            role="tab"
            className={`abenteuer-buch-band abenteuer-buch-band-${seite}`}
            aria-selected={an}
            aria-controls={seitenId(seite)}
            aria-label={name}
            title={name}
            tabIndex={an ? 0 : -1}
            data-testid={`abenteuer-tagebuch-reiter-${seite}`}
            onClick={() => beiWahl(seite)}
          >
            <Seitensymbol seite={seite} />
          </button>
        );
      })}
    </div>
  );
}
