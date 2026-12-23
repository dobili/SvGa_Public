/**
 * Welche Statisten sind zu einer Stunde da? Für Szenen an Dingen, die einen Statisten brauchen
 * (regeln/brauchtfigur.ts): Henrik steht im Gasthaus von Lockport nur von 6 bis 22 Uhr hinter dem
 * Tresen, sprach dort aber auch um drei Uhr (S2, 23.12.2026).
 * Rolle im Gesamtbild: reine Regel für weltdaten.ts und wiederda.ts. Abhängigkeiten: belebung.ts.
 */
import { passtZurStunde, type Tageszeit } from "./belebung";

/** Ein Objekt der Karte, soweit die Regel es liest. */
interface Objekt {
  readonly name?: string;
  readonly type?: string;
  readonly properties?: readonly { readonly name?: string; readonly value?: unknown }[];
}

/** Name → Tageszeit aller Statisten einer Karte (Eigenschaft `wann`, ohne Angabe „immer“). */
export function statistenzeiten(karte: object): ReadonlyMap<string, Tageszeit> {
  const ebenen = (karte as { layers?: readonly { objects?: readonly Objekt[] }[] }).layers ?? [];
  const zeiten = new Map<string, Tageszeit>();
  for (const o of ebenen.flatMap((e) => e.objects ?? [])) {
    if (o.type !== "statist" || !o.name) continue;
    const wann = o.properties?.find((p) => p.name === "wann")?.value;
    zeiten.set(o.name, typeof wann === "string" ? (wann as Tageszeit) : "immer");
  }
  return zeiten;
}

/** Die Statisten, die zur Stunde da sind. Beispiel: Gasthaus in Lockport, 3 Uhr → ohne „henrik“. */
export function statistenUm(karte: object, stunde: number): string[] {
  return [...statistenzeiten(karte)].flatMap(([name, wann]) =>
    passtZurStunde(wann, stunde) ? [name] : [],
  );
}

/** Alle, die auf der aufgestellten Karte gerade da sind: Figuren, Statisten der Stunde, Begleiter. */
export function anwesende(karte: object, stunde: number, begleiter: readonly string[]): string[] {
  const ebenen = (karte as { layers?: readonly { objects?: readonly Objekt[] }[] }).layers ?? [];
  const figuren = ebenen
    .flatMap((e) => e.objects ?? [])
    .flatMap((o) => (o.type === "figur" && o.name ? [o.name] : []));
  return [...figuren, ...statistenUm(karte, stunde), ...begleiter];
}
