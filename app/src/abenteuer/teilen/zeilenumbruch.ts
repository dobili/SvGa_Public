/**
 * Zeilenumbruch für Text auf der Leinwand: Wörter so auf Zeilen verteilen, dass keine breiter
 * ist als erlaubt.
 *
 * Rolle im Gesamtbild: Die Leinwand bricht Text nicht selbst um; teilbild.ts braucht das für den
 * Satz unter dem Brett („Alexandra-Marie hat Professor Okafor besiegt.“ passt nicht in eine
 * Zeile). Die Breite misst der Aufrufer, damit sich die Rechnung ohne Browser testen lässt.
 * Abhängigkeiten: keine.
 */

/** Misst die Breite eines Textes in Bildpunkten (auf der Leinwand: measureText). */
export type Breitenmesser = (text: string) => number;

/**
 * Bricht den Text an Leerzeichen um.
 *
 * Eingaben: Text, erlaubte Breite, Messfunktion. Ausgabe: die Zeilen in Lesereihenfolge.
 * Beispiel: „Kim hat Coach Delgado besiegt.“ bei 10 Einheiten je Zeichen und Breite 200 →
 * [„Kim hat Coach Delgado“, „besiegt.“].
 * Sonderfall: Ein einzelnes Wort, das breiter ist als erlaubt, bleibt ganz auf seiner Zeile;
 * der Aufrufer verkleinert dann die Schrift (passendeSchrift).
 */
export function umbrich(text: string, breite: number, messe: Breitenmesser): string[] {
  const zeilen: string[] = [];
  let zeile = "";
  for (const wort of text.split(/\s+/).filter(Boolean)) {
    const versuch = zeile ? `${zeile} ${wort}` : wort;
    if (zeile && messe(versuch) > breite) {
      zeilen.push(zeile);
      zeile = wort;
    } else zeile = versuch;
  }
  if (zeile) zeilen.push(zeile);
  return zeilen;
}

/** Ergebnis von passendeSchrift: Schriftgröße und die Zeilen dazu. */
export interface Textsatz {
  readonly groesse: number;
  readonly zeilen: readonly string[];
}

/**
 * Sucht die größte Schriftgröße von `groesse` abwärts bis `kleinste`, bei der der Text in
 * höchstens `hoechstens` Zeilen der Breite passt.
 *
 * Eingaben: `messeBei(groesse)` liefert die Messfunktion für diese Größe, `schritt` ist die
 * Verkleinerung je Versuch. Beispiel: Ein Satz, der bei 52 px drei Zeilen bräuchte, kommt bei
 * 44 px in zwei. Sonderfall: Passt es auch bei der kleinsten Größe nicht, gilt die kleinste mit
 * allen Zeilen (nichts wird abgeschnitten).
 */
export function passendeSchrift(
  text: string,
  breite: number,
  grenzen: {
    readonly groesse: number;
    readonly kleinste: number;
    readonly schritt: number;
    readonly hoechstens: number;
  },
  messeBei: (groesse: number) => Breitenmesser,
): Textsatz {
  let groesse = grenzen.groesse;
  for (;;) {
    const messe = messeBei(groesse);
    const zeilen = umbrich(text, breite, messe);
    const passt = zeilen.length <= grenzen.hoechstens && zeilen.every((z) => messe(z) <= breite);
    if (passt || groesse - grenzen.schritt < grenzen.kleinste) return { groesse, zeilen };
    groesse -= grenzen.schritt;
  }
}
