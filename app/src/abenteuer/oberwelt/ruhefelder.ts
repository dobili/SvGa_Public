/**
 * Felder, auf denen Begleiter nicht stehen bleiben (Spieltest Akt 3 Nr. 10 und Akt 4, 10.12.2026:
 * Juno stand in Pinewood auf dem Sitzstamm am Lagerfeuer, 27,15). Sitz- und Liegemöbel und
 * Feuerstellen zeichnen ihre Bänke und Stämme oft auf begehbaren Feldern; ein Begleiter, der dort
 * hält, steht mitten im Möbel. Durchlaufen darf er sie weiter, nur als Ziel meidet er sie.
 * Rolle im Gesamtbild: gefolgeschicht.ts nimmt die Felder zu den besetzten (folgefelder). Tiere
 * meiden Sitze schon länger (tierweg.ts, festeFelder).
 * Abhängigkeiten: keine.
 */

/** Möbelarten, auf deren Bildfläche kein Begleiter stehen bleibt. */
export const RUHEMOEBEL: readonly string[] = [
  "stuhl",
  "bank",
  "sessel",
  "sofa",
  "hocker",
  "couch",
  "bett",
  "feuer",
];

/** Was die Regel von einem Möbel braucht: Ecke in Kartenpixeln, Größe und Art. */
interface Ruhemoebel {
  readonly x: number;
  readonly y: number;
  readonly angabe: { readonly breite: number; readonly hoehe: number; readonly art?: string };
}

/**
 * Alle Kachelfelder unter den Bildern solcher Möbel, als „x,y“.
 * Beispiel: Feuerstelle 48 × 48 bei (400, 240), Kachel 16 → Felder 25 bis 27 × 15 bis 17.
 */
export function ruhefelder(moebel: readonly Ruhemoebel[], kachel: number): Set<string> {
  const felder = new Set<string>();
  for (const m of moebel) {
    if (!RUHEMOEBEL.includes(m.angabe.art ?? "")) continue;
    for (let y = Math.floor(m.y / kachel); y * kachel < m.y + m.angabe.hoehe; y++) {
      for (let x = Math.floor(m.x / kachel); x * kachel < m.x + m.angabe.breite; x++)
        felder.add(`${x},${y}`);
    }
  }
  return felder;
}
