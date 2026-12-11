/**
 * Sitzende als Hindernis für den Planer des Spieler-Durchlaufs: Eine Figur oder ein Statist mit
 * der Eigenschaft `sitzt` macht die Kacheln links und rechts daneben zu Umwegkacheln: Die erste,
 * strenge Stufe der Wegsuche (wegsuche.ts, freiStreng) meidet sie, die späteren Stufen und die
 * Zielfelder nicht.
 *
 * Warum (Auftrag 11.12.2026, Durchlauf S1 Akt 1 und 2): Im Park von Maple Falls lief der Held am
 * Eingang Schritt für Schritt gegen Abernathy auf der Parkbank (3,12) und wurde auf mehreren
 * Kacheln „aufgehalten“. Die App sperrt eine Sitzende mit dem Rechteck ihres auf das Möbel
 * gerückten Bilds (sitzplatz.ts, sitzsperre: bis eine Kachel zur Seite und nach oben); der Planer
 * kannte nur ihre Kachel und die darüber (begehbar.ts, sitzkacheln). Ganz gesperrt waren sie
 * zu viel (Kontrolllauf Akt 4, 11.12.2026): Kit sitzt am Brett und wird von der Kachel daneben
 * angesprochen, Haraldsen war nur an seiner Seite vorbei erreichbar.
 * Rolle im Gesamtbild: welt.ts (kartenwissen) zieht diese Kacheln von `freiStreng` ab.
 */
import type { Tiledkarte } from "../../src/abenteuer/oberwelt/begehbar";

/** Die Kacheln „x,y“ links und rechts jeder Sitzenden der Karte. Beispiel: Sitz auf 3,12 → 2,12, 4,12. */
export function sitznachbarn(karte: Tiledkarte, kachel: number): ReadonlySet<string> {
  const kacheln = new Set<string>();
  for (const o of karte.layers.flatMap((e) => e.objects ?? [])) {
    const sitzt = o.properties?.some((e) => e.name === "sitzt" && typeof e.value === "string");
    if (!sitzt || (o.type !== "figur" && o.type !== "statist")) continue;
    const x = Math.floor((o.x ?? 0) / kachel);
    const y = Math.floor((o.y ?? 0) / kachel);
    kacheln.add(`${x - 1},${y}`).add(`${x + 1},${y}`);
  }
  return kacheln;
}
