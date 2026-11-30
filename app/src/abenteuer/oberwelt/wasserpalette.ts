/**
 * Wasserpalette (Sichtprüfung 30.11.2026): Möbel mit eigenem Wasser im Bild (Seerosen, Stegenden,
 * Boote aus LimeZu) bekommen den Wasserton der Karte.
 *
 * Warum: Den Hintergrund färbt die Pipeline je Gewässerart (wasserton.py) und im Winter kühler
 * (winter.py). Die Möbel blieben im Türkis des Pakets: Seerosen lagen auf hellcyanfarbenen Quadraten,
 * unter Stegen und Booten lag ein Wasserrechteck in anderer Farbe.
 *
 * Wie: Die Pipeline schreibt für die wenigen Farben des Paketwassers die Farbe, die sie im
 * Hintergrund bekommen (pipeline/abenteuer/wasserpalette.py → wasserpalette.json). Hier wird genau
 * diese Farbe ersetzt; andere Blautöne (Autos, Schilder) bleiben.
 *
 * Rolle im Gesamtbild: jahreszeitfarben.ts ruft `toeneWasserDaten` beim Umfärben der Möbeltexturen;
 * die Gewässerart kommt aus der Karteneigenschaft `wasserton` (kartentiled.py schreibt sie).
 */
import tabelle from "./wasserpalette.json";

type Paare = Readonly<Record<string, readonly number[]>>;
const TABELLE: Readonly<Record<string, { readonly sommer: Paare; readonly winter: Paare }>> =
  tabelle;
const OHNE_TON = "paket";
const KANAELE = 4;

/** Die Gewässerart einer Tiled-Karte (Eigenschaft `wasserton`) oder null. */
export function wassertonDer(karte: object): string | null {
  const eigenschaften = (karte as { properties?: readonly { name?: string; value?: unknown }[] })
    .properties;
  const wert = (eigenschaften ?? []).find((e) => e.name === "wasserton")?.value;
  return typeof wert === "string" && wert in TABELLE ? wert : null;
}

/**
 * Ersetzt die Farben des Paketwassers in RGBA-Daten (an Ort und Stelle) durch die Farbe im
 * Hintergrund der Karte. Beispiel: Seerose im Grubensee (see), Paketwasser (60, 163, 178) → Seeblau.
 * Sonderfall: ohne Wasserton und ohne Schnee bleibt alles, wie es ist.
 */
export function toeneWasserDaten(d: Uint8ClampedArray, art: string | null, winter: boolean): void {
  const paare = TABELLE[art ?? OHNE_TON]?.[winter ? "winter" : "sommer"];
  if (!paare || Object.keys(paare).length === 0) return;
  for (let i = 0; i < d.length; i += KANAELE) {
    if ((d[i + 3] ?? 0) === 0) continue;
    const neu = paare[`${d[i] ?? 0},${d[i + 1] ?? 0},${d[i + 2] ?? 0}`];
    if (neu) [d[i], d[i + 1], d[i + 2]] = [neu[0] ?? 0, neu[1] ?? 0, neu[2] ?? 0];
  }
}
