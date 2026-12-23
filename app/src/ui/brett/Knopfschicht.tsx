/**
 * Die 64 unsichtbaren Knöpfe über dem Brett: Antippen, Wischen, Tastatur und Bildschirmleser.
 *
 * Rolle im Gesamtbild: Liegt in Brett.tsx über dem SVG. Jedes Feld ist ein Knopf mit Namen wie
 * „e4, Bauer (Weiß)“. Für die Tastatur ist das Brett ein einziger Tabstopp (roving tabindex):
 * Pfeiltasten wechseln das Feld in Richtung des Bildschirms (tastatur.ts), Eingabe- und
 * Leertaste wählen wie ein Tipp. Vorher führte Tab über alle 64 Felder (Prüfung rv2, 12/2026).
 * Abhängigkeiten: tastatur.ts, useZiehen.ts (Wischen), i18n.
 */
import { useState, type KeyboardEvent } from "react";
import { t } from "../../i18n/sprache";
import { istFeldtaste, nachbarfeld, tabfeld } from "./tastatur";
import type { useZiehen } from "./useZiehen";

/** Name einer Figur für Bildschirmleser, etwa „Springer (Weiß)“. */
function figurenname(zeichen: string): string {
  const farbe = zeichen === zeichen.toUpperCase() ? t("farbe.w") : t("farbe.b");
  // Falke, Bison und Drache (Märchenfiguren des Schach-Abenteuers) haben eigene Namen.
  const rolle = zeichen.toLowerCase() as "p" | "n" | "b" | "r" | "q" | "k" | "h" | "e" | "d";
  return `${t(`figur.${rolle}`)} (${farbe})`;
}

/**
 * Die Knopfschicht. Felder mit ziehbaren Figuren bekommen beim Wischen touch-action „none“, damit
 * der Finger dort die Figur nimmt statt die Seite zu scrollen; alle anderen Felder lassen das
 * Scrollen frei. Ist eine Figur gewählt (Klasse „wahl“), scrollt das Brett gar nicht: Sonst brach
 * ein leicht rutschender Finger den Tipp aufs Zielfeld als Scrollen ab (R35).
 * Eingaben: Felder in Bildschirmreihenfolge, Figuren je Feld, Auswahl, was ein Feld tut, ziehbare
 * Felder, ob eine Figur gewählt ist, Wischen, ob das Brett gedreht ist.
 * Beispiel: Tab aufs Brett → Fokus auf „e2, Bauer (Weiß)“; Pfeil hoch → „e3“; Eingabetaste → Zug.
 */
export function Knopfschicht({
  felder,
  figuren,
  ausgewaehlt,
  beiFeld,
  greifbar,
  wahl,
  wischen,
  gedreht,
}: {
  felder: readonly string[];
  figuren: ReadonlyMap<string, string>;
  ausgewaehlt: string | null;
  beiFeld: (feld: string) => void;
  greifbar: readonly string[];
  wahl: boolean;
  wischen: Omit<ReturnType<typeof useZiehen>, "gezogen">;
  gedreht: boolean;
}) {
  const { ereignisse, klickGilt } = wischen;
  const [besucht, setzeBesucht] = useState<string | null>(null);
  const tabstopp = tabfeld(besucht, ausgewaehlt, greifbar, felder);
  const taste = (ereignis: KeyboardEvent<HTMLDivElement>) => {
    if (!istFeldtaste(ereignis.key)) return;
    const jetzt = document.activeElement;
    const feld = jetzt instanceof HTMLElement ? (jetzt.dataset.feld ?? null) : null;
    const ziel = feld ? nachbarfeld(feld, ereignis.key, gedreht) : null;
    if (!ziel) return;
    ereignis.preventDefault();
    setzeBesucht(ziel);
    ereignis.currentTarget.querySelector<HTMLElement>(`[data-feld="${ziel}"]`)?.focus();
  };
  return (
    <div
      className={wahl ? "brett-tasten wahl" : "brett-tasten"}
      role="group"
      aria-label={t("brett.felder")}
      onKeyDown={taste}
      {...ereignisse}
    >
      {felder.map((feld) => {
        const figur = figuren.get(feld);
        const name = figur ? `${feld}, ${figurenname(figur)}` : feld;
        return (
          <button
            key={feld}
            type="button"
            data-feld={feld}
            tabIndex={feld === tabstopp ? 0 : -1}
            aria-label={name}
            aria-pressed={feld === ausgewaehlt}
            className={greifbar.includes(feld) ? "greifbar" : undefined}
            onFocus={() => setzeBesucht(feld)}
            onClick={(e) => {
              if (klickGilt(e.timeStamp)) beiFeld(feld);
            }}
          />
        );
      })}
    </div>
  );
}
