/**
 * Namenssuche in den Eröffnungen nach Spielstärke: Eröffnungen, Varianten und Gambits zum Suchtext.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (1.1.2027, Filter nach Namen). Die Liste ohne Filter
 * rechnet spiel/eroeffnungsbaender.ts; die Anzeige steht in ui/komponenten/spielstart/Staerketreffer.tsx.
 * Abhängigkeiten: daten/namensfilter.ts, spiel/eroeffnungsbaender.ts.
 */
import { passtZumNamen } from "../daten/namensfilter";
import type { Bandfamilie, Eroeffnungsbaender, Staerkeeintrag } from "./eroeffnungsbaender";

/** Eine einzelne Variante (oder ein Gambit) als Treffer. */
export interface Variantentreffer {
  readonly name: string;
  readonly folge: string;
  readonly gambit: boolean;
}

/** Das Band, in dem eine Eröffnung am häufigsten ist (Index). */
function staerkstesBand(familie: Bandfamilie): number {
  return familie.anteil.indexOf(Math.max(...familie.anteil));
}

/** Anteil im häufigsten Band, zum Ordnen der Treffer. */
function hoechsterAnteil({ familie, band }: Staerkeeintrag): number {
  return familie.anteil[band] ?? 0;
}

/**
 * Alle Treffer zum Suchtext: Eröffnungen (mit dem Band, in dem sie am häufigsten sind, häufige
 * zuerst), dann Varianten und Gambits, deren Eröffnung nicht schon selbst dasteht.
 *
 * Warum: Steht die Eröffnung da, hängen ihre Varianten im Baum darunter; einzeln wären sie doppelt.
 * Beispiel: „London“ → London System; dazu „Scotch Game: Scotch Gambit, London Defense“.
 * Sonderfall: Deutscher Eröffnungsname und englischer Variantenname gelten zusammen
 * („italienisch evans“).
 */
export function bandtreffer(
  daten: Eroeffnungsbaender,
  text: string,
): { familien: readonly Staerkeeintrag[]; varianten: readonly Variantentreffer[] } {
  const familien = daten.familien
    .filter((f) => passtZumNamen(text, f.name, f.nameDe))
    .map((familie) => ({ familie, band: staerkstesBand(familie) }))
    .sort((a, b) => hoechsterAnteil(b) - hoechsterAnteil(a));
  const gezeigt = new Set(
    familien.flatMap(({ familie: f }) => [f.name, ...f.varianten.map((v) => v.name)]),
  );
  const einzelne = [
    ...daten.familien
      .flatMap((f) => f.varianten.map((v) => ({ ...v, familie: f.nameDe })))
      .sort((a, b) => b.anzahl - a.anzahl),
    ...daten.gambits.map((g) => ({ ...g, familie: g.familieDe, gambit: true })),
  ];
  const varianten: Variantentreffer[] = [];
  for (const { name, folge, gambit, familie } of einzelne) {
    if (gezeigt.has(name) || !passtZumNamen(text, name, familie)) continue;
    gezeigt.add(name);
    varianten.push({ name, folge, gambit });
  }
  return { familien, varianten };
}
