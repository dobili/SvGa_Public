/**
 * Stimmige Spielstärken je Zeile der Balken „In Zahlen“: Die Zahl hinter den Prozent einer Phase
 * (oder von Strategie und Taktik) bleibt nur, wenn sie zur Gesamtschätzung und zu den anderen
 * Zeilen passt.
 *
 * Rolle im Gesamtbild: Die Teilmodelle je Phase rechnen bei sehr schwachem Spiel über ihren
 * Bereich hinaus. Befund der Selbstprüfung (6.12.2026): „Eröffnung 38 % · 0, Mittelspiel 20 % ·
 * 800, gesamt 23 % ≈ 100 (Spanne 0–800)“; die Zahlen widersprachen sich und der Gesamtzahl. Die
 * Prozent bleiben immer stehen, nur die Spielstärke fällt weg.
 * Abhängigkeiten: spiel/genauigkeit.ts (Typ), Genauigkeitsbalken.tsx (Typ der Zeile).
 */
import type { Seitenbilanz } from "../../../spiel/genauigkeit";
import type { Balkenzeile } from "./Genauigkeitsbalken";

/** Eine Zeile mit Schätzung und innerer Genauigkeit. */
type Geschaetzt = Balkenzeile & {
  readonly b: Seitenbilanz & {
    readonly innen: number;
    readonly schaetzung: NonNullable<Seitenbilanz["schaetzung"]>;
  };
};

function geschaetzt(zeile: Balkenzeile): zeile is Geschaetzt {
  return zeile.b.innen !== null && zeile.b.schaetzung !== null;
}

/** Widerspricht die Reihenfolge? Höhere Genauigkeit mit niedrigerer Spielstärke. */
function widerspruechlich(zeilen: readonly Geschaetzt[]): boolean {
  return zeilen.some((a) =>
    zeilen.some((b) => a.b.innen > b.b.innen && a.b.schaetzung.mitte < b.b.schaetzung.mitte),
  );
}

/**
 * Die Zeilen, bei denen die Spielstärke nur bleibt, wenn sie in der Spanne der Gesamtschätzung
 * liegt und alle gezeigten Zahlen der Reihenfolge der Genauigkeit folgen; sonst ohne Schätzung.
 * Beispiel: gesamt 0–800, Eröffnung 38 % · 0 und Mittelspiel 20 % · 800 → beide ohne Zahl.
 * Sonderfall: Ohne Gesamtschätzung zeigt keine Zeile eine Zahl.
 */
export function stimmigeSchaetzungen(
  zeilen: readonly Balkenzeile[],
  gesamt: Seitenbilanz["schaetzung"],
): readonly Balkenzeile[] {
  const ohne = (z: Balkenzeile): Balkenzeile => ({ ...z, b: { ...z.b, schaetzung: null } });
  if (gesamt === null) return zeilen.map(ohne);
  const inSpanne = (z: Balkenzeile) =>
    geschaetzt(z) && z.b.schaetzung.mitte >= gesamt.von && z.b.schaetzung.mitte <= gesamt.bis;
  const bleiben = zeilen.filter(inSpanne).filter(geschaetzt);
  const alleWeg = widerspruechlich(bleiben);
  return zeilen.map((z) => (!alleWeg && inSpanne(z) ? z : ohne(z)));
}
