/**
 * Die Lesezeichen des Clubtagebuchs: je Kategorie ein farbiges Band mit Symbol, das oben aus dem
 * Buch ragt. Antippen schlägt die Seite der Kategorie auf.
 *
 * Warum: Wunsch des Autors (29.11.2026): Das Tagebuch war ein langes Textfenster, das im Lauf des
 * Spiels sehr groß wurde und viel Scrollen verlangte. Jetzt ist es ein Buch mit Seiten; die
 * Kategorien sind Lesezeichen mit passendem Symbol.
 * Rolle im Gesamtbild: Teil von oberwelt/Tagebuch.tsx; die Seiten selbst stehen in
 * oberwelt/TagebuchSeiten.tsx, das Aussehen in tagebuch.css.
 * Abhängigkeiten: texte/texte.ts, oberwelt/tagebuchseiten.ts (Kategorien).
 * Bedienung: Pfeiltasten links und rechts wechseln das Lesezeichen (Muster „Tabs“ der WAI-ARIA).
 */
import type { KeyboardEvent, ReactNode } from "react";
import { tSpiel } from "../texte/texte";
import { reiterId, seitenId, TAGEBUCHSEITEN, type Tagebuchseitenname } from "./tagebuchseiten";

/**
 * Die Symbole (16 × 16, Pixelstil wie die Leiste). Jedes in `currentColor`, damit es auf jedem
 * Band lesbar bleibt.
 */
const SYMBOLE: Readonly<Record<Tagebuchseitenname, ReactNode>> = {
  // Liste mit Haken: was ich vorhabe.
  aufgaben: (
    <>
      <rect
        x="2"
        y="2"
        width="12"
        height="12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M4 8 l2 2 l5 -5" fill="none" stroke="currentColor" strokeWidth="2" />
    </>
  ),
  // Aufgeschlagenes Buch: was bisher geschah.
  geschichte: (
    <path
      d="M1 3 h5 l2 1 l2 -1 h5 v10 h-5 l-2 1 l-2 -1 h-5 z M8 4 v10"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    />
  ),
  // Clubnadel: Medaille am Band.
  clubs: (
    <>
      <path d="M5 1 l3 5 l3 -5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="10" r="4" fill="currentColor" />
    </>
  ),
  // Zwei Hilfskarten übereinander.
  karten: (
    <>
      <rect x="2" y="3" width="8" height="11" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect x="6" y="1" width="8" height="11" fill="currentColor" />
    </>
  ),
  // Springer: die Gegner.
  gegner: (
    <path
      d="M4 14 h9 v-2 h-1 l-1 -4 l1 -2 l-2 -4 l-4 2 l-3 4 l2 1 l2 -1 l-2 4 h-1 z"
      fill="currentColor"
    />
  ),
  // Lupe: Funde auf den Wegen.
  funde: (
    <>
      <circle cx="6.5" cy="6.5" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M9.5 9.5 l5 5" stroke="currentColor" strokeWidth="2.5" />
    </>
  ),
  // Stern: die Sammlung (Erweiterung K, 5.12.2026), fünf Zacken im Pixelraster.
  sammlung: <path d="M8 1 l2 5 h5 l-4 3 l2 6 l-5 -4 l-5 4 l2 -6 l-4 -3 h5 z" fill="currentColor" />,
  // Bleistift: Notizen, Turnierheft und eigene Seiten.
  notizen: (
    <path
      d="M2 14 l1 -4 l8 -8 l3 3 l-8 8 z M10 3 l3 3"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    />
  ),
  // Schachbrett: meine Partien.
  partien: (
    <>
      <rect x="2" y="2" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1" />
      <path
        d="M2 2 h3 v3 h-3 z M8 2 h3 v3 h-3 z M5 5 h3 v3 h-3 z M11 5 h3 v3 h-3 z M2 8 h3 v3 h-3 z M8 8 h3 v3 h-3 z M5 11 h3 v3 h-3 z M11 11 h3 v3 h-3 z"
        fill="currentColor"
      />
    </>
  ),
};

/** Das Symbol einer Kategorie als SVG (auch für die Überschrift der Seite). */
export function Seitensymbol({ seite }: { readonly seite: Tagebuchseitenname }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="20"
      height="20"
      aria-hidden="true"
      shapeRendering="crispEdges"
      className="abenteuer-buch-symbol"
    >
      {SYMBOLE[seite]}
    </svg>
  );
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
