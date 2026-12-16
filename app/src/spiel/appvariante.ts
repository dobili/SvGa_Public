/**
 * Variantenpartien der App (Freigabe des Autors 14.12.2026, „Varianten in der App“, Teil A): Eine
 * Partie trägt ihre Schachvariante seit heute auch ohne das Schach-Abenteuer, im Feld `variante`
 * der Einstellung, mit der Stärke des Variantengegners in Elo.
 *
 * Warum ein eigenes Feld: Bisher kannte nur eine Begegnung des Abenteuers eine Variante
 * (`einstellung.abenteuer.variante`). Varianten in der App spielen gegen eigene Variantengegner auf
 * den gemessenen Skalen (spiel/varianten/variantenstaerke.ts), nicht gegen die acht Stufen der App
 * (Vorgabe des Autors); deshalb gehört die Elo des Gegners dazu. Alle Leser der Variante fragen
 * über varianteDerEinstellung, so bleibt es gleich, woher die Variante kommt.
 * Abhängigkeiten: spiel/varianten/alle.ts (bekannte Varianten), spiel/partie.ts (nur Typen).
 */
import type { Partieeinstellung } from "./partie";
import { bekannteVariante } from "./varianten/alle";
import type { Variantenkennung } from "./varianten/variante";

/** Die Variante einer Partie der App: Kennung und Elo des Variantengegners (null: Stufe der App). */
export interface Appvariante {
  readonly kennung: Variantenkennung;
  /**
   * Elo des Variantengegners auf der Skala der Variante; null bei Blindschach, das gegen die Bots
   * der App spielt (ihre Stufe gilt).
   */
  readonly elo: number | null;
}

/** Kleinste und größte Elo, die eine gespeicherte Variantenpartie tragen darf. */
const ELO_MIN = 100;
const ELO_MAX = 3000;

/**
 * Die Variante einer Einstellung, gleich ob aus der App oder aus dem Abenteuer.
 * Beispiel: { variante: { kennung: "dreischach", elo: 1000 } } → "dreischach";
 * { abenteuer: { kennung: "jo", variante: "drache" } } → "drache"; gewöhnliche Partie → undefined.
 */
export function varianteDerEinstellung(
  einstellung: Pick<Partieeinstellung, "variante" | "abenteuer">,
): Variantenkennung | undefined {
  return einstellung.variante?.kennung ?? einstellung.abenteuer?.variante;
}

/**
 * Elo des Variantengegners einer Partie der App; null ohne eigene Stärke (Abenteuer, Blindschach):
 * dann gilt die Stufe der Partie.
 */
export function variantenelo(einstellung: Pick<Partieeinstellung, "variante">): number | null {
  return einstellung.variante?.elo ?? null;
}

/**
 * Liest das Feld `variante` einer gespeicherten Einstellung. Unbekannte Varianten (etwa nach
 * einem Update) und kaputte Angaben fallen weg; die Partie gilt dann als gewöhnliche Partie, und
 * das Laden prüft ihre Stellung (partieregelnLesen.ts).
 * Beispiel: { kennung: "atomschach", elo: 1400 } → { variante: { kennung: "atomschach", elo: 1400 } }.
 */
export function appvarianteAus(roh: unknown): { variante?: Appvariante } {
  if (typeof roh !== "object" || roh === null) return {};
  const { kennung, elo } = roh as { kennung?: unknown; elo?: unknown };
  if (typeof kennung !== "string" || !bekannteVariante(kennung)) return {};
  const gilt = typeof elo === "number" && Number.isFinite(elo) && elo >= ELO_MIN && elo <= ELO_MAX;
  return { variante: { kennung, elo: gilt ? Math.round(elo) : null } };
}
