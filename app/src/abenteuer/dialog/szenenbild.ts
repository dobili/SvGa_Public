/**
 * Szenenbild im Dialog (Befund des Autors 29.11.2026, Busfahrt am Ende von Akt 1): `#szenenbild:kennung`
 * legt ein Bild über die ganze Karte, das über mehrere Zeilen und Wahlen stehen bleibt, bis
 * `#szenenbild:aus` kommt oder der Dialog endet.
 *
 * Warum: Erzählt der Text eine Fahrt, eine Nacht im Hotelzimmer oder eine Szene an einem anderen
 * Ort, stand bisher die Karte still, und alle Figuren warteten an der Haltestelle, während der Text
 * „Sam schläft nach der dritten Kurve ein“ sagte. Ein Bild (Bus von der Seite) trägt solche
 * Momente, ohne dass die Karte sie spielen muss.
 * Anders als `#bild` (dialog/grossbild.ts, nur die eine Zeile) gilt das Szenenbild, bis es endet.
 * Damit Neuladen, ein neuer Dialog oder ein Sprung in einen späteren Knoten nie ein Bild stehen
 * lassen oder verlieren, rechnet dialog/geschichte.ts den gültigen Wert beim Lesen jeder Zeile aus
 * und schreibt ihn in ihre Tags (`mitSzenenbild`): Die aktuelle Zeile allein sagt, welches Bild
 * steht. Ein Knoten, in den man auch direkt einsteigen kann, wiederholt die Marke an seinem Kopf
 * (Regel für Ink-Autoren, inhalte/abenteuer/README.md).
 * Rolle im Gesamtbild: dialog/Szenenbild.tsx zeigt das Bild; die Pipeline kennt dieselbe Regel
 * (pipeline/abenteuer/szenenbild.py) und nimmt Zeilen unter einem Szenenbild aus Prüfungen der
 * Karte aus (Sprecher muss nicht auf der Karte zu sehen sein).
 * Abhängigkeiten: dialog/grossbild.ts (Pfad im Paket).
 */
import { pfadZurKennung } from "./grossbild";

/** Name des Tags (`#szenenbild:busfahrt`) und der Wert, der das Bild beendet. */
export const SZENENBILD = "szenenbild";
const AUS = "aus";

type Tags = Readonly<Record<string, string>>;

/**
 * Das Szenenbild nach einer Zeile: Ihre Marke setzt oder beendet es, ohne Marke bleibt es.
 * Beispiel: vorher null, `#szenenbild:busfahrt` → „busfahrt“; dann eine Zeile ohne Marke →
 * „busfahrt“; dann `#szenenbild:aus` → null. Sonderfall: leere Marke beendet wie „aus“.
 */
export function szenenbildNach(vorher: string | null, tags: Tags): string | null {
  const marke = tags[SZENENBILD];
  if (marke === undefined) return vorher;
  const kennung = marke.trim();
  return kennung === "" || kennung === AUS ? null : kennung;
}

/**
 * Die Tags einer Zeile mit dem gültigen Szenenbild: gesetzt, wenn eines steht, sonst ohne die
 * Marke (auch ohne „aus“). So trägt jede Zeile ihren Zustand selbst.
 * Beispiel: { sprecher: "sam" } mit „busfahrt“ → { sprecher: "sam", szenenbild: "busfahrt" }.
 */
export function mitSzenenbild(tags: Tags, szenenbild: string | null): Tags {
  if (szenenbild !== null) return { ...tags, [SZENENBILD]: szenenbild };
  if (!(SZENENBILD in tags)) return tags;
  return Object.fromEntries(Object.entries(tags).filter(([name]) => name !== SZENENBILD));
}

/**
 * Pfad des Szenenbilds im Paket zur Zeile, oder null. Die Bilder liegen bei den Großbildern
 * (`bilder/<kebab>.webp`). Beispiel: { szenenbild: "hotelzimmerNacht" } →
 * „bilder/hotelzimmer-nacht.webp“.
 */
export function szenenbildpfad(tags: Tags): string | null {
  return pfadZurKennung(tags[SZENENBILD]);
}

/**
 * Waagrechte Bildmitte im Hochformat (`object-position`, Vorgabe 50 %). Ein Handy zeigt hochkant nur
 * etwa ein Drittel eines Bilds von 1024 × 768; wer am Rand sitzt, fehlte. Befund im Spieler-Durchlauf
 * (22.12.2026): Im Schulvormittag war von Juno nur der Ärmel zu sehen.
 */
const BILDMITTE: Readonly<Record<string, string>> = {
  "bilder/bruecke-schul-vormittag.webp": "78%",
  "bilder/bruecke-rucksack-abend.webp": "55%",
  "bilder/bruecke-freitag-morgen.webp": "57%",
};

/**
 * Die Bildmitte zum Pfad eines Szenenbilds. Beispiel: „bilder/bruecke-schul-vormittag.webp“ → „78%“,
 * „bilder/busfahrt.webp“ → „50%“.
 */
export function bildmitte(pfad: string): string {
  return BILDMITTE[pfad] ?? "50%";
}
