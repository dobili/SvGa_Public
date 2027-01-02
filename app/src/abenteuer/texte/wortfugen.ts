/**
 * Trennstellen für lange zusammengesetzte Wörter in Titeln, Namen und Kartennamen des Spiels.
 *
 * Warum: Mit großer Schrift passt „Landesmeisterschaft“ bei 320 Pixeln in keine Zeile und brach mitten
 * im Wort (Fund N158, 1.1.2027); Kartennamen trennte der Browser nach seinem Wörterbuch
 * („Gefahrenra-dar“). An der Wortfuge steht jetzt ein weiches Trennzeichen: unsichtbar, solange das Wort
 * passt, sonst bricht es dort mit Bindestrich.
 * Rolle im Gesamtbild: Aufgabenkarte, Erfolge, Sammlung und Spielkarte setzen ihre Texte damit. Nur für
 * die Anzeige, nie zum Vergleichen oder Speichern.
 * Auch Wörter, die gerade noch passen („Kartensammlung“), stehen hier: Schriften messen je Gerät anders.
 * Neue lange Wörter findet tests/e2e/abenteuer-wortbruch.spec.ts.
 */

/** Unsichtbares Trennzeichen (soft hyphen). */
export const WEICHES_TRENNZEICHEN = "\u00ad";

/** Wörter mit ihren Fugen; der Anfang genügt („Landes|meister|schaft“ gilt auch für „…schaften“). */
export const WORTFUGEN: readonly string[] = [
  // Titel und Namen
  "Aus|wärts|spiel",
  "Bauern|diplom",
  "Brücken|bauern",
  "Buchsbaum|jagd",
  "Canyon|brücke",
  "Drachen|schuppe",
  "Eidechsen|haut",
  "Heraus|forderung",
  "Hoch|wasser|hilfe",
  "Kapitäns|mütze",
  "Kapitäns|problem",
  "Karten|sammlung",
  "Konserven|dose",
  "Kreide|springer",
  "Königs|angriff",
  "Kürbis|wiegen",
  "Landes|meister|schaft",
  "Lebend|schach",
  "Leuchtturm|linse",
  "Loren|endspiel",
  "Mammut|baum",
  "Mammut|bäumen",
  "Murmeltier|pfeife",
  "Neon|buchstabe",
  "Partie|formular",
  "Post|reiter|abzeichen",
  "Prüfungs|aufgaben",
  "Ranger|abzeichen",
  "Rechen|schieber",
  "Schach|türken",
  "Schluss|stellung",
  "Seilbahn|karte",
  "Sommer|camp",
  "Sommer|jahr|markt",
  "Spiel|berichte",
  "Start|nummern",
  "Taschen|lampe",
  "Teil|nehmer|anstecker",
  "Teil|nehmer|ausweis",
  "Thermos|kanne",
  "Turnier|plakat",
  "Wärter|fenster",
  "Weltschach|tag",
  "zusammen|gebunden",
  "zusammen|gehalten",
  // Kartennamen: Die Karte ist schmal, auch kurze Wörter brauchen dort eine Fuge.
  "Angriffs|regel",
  "Bauern|kompass",
  "Bauern|vorgabe",
  "Elementar|matt",
  "Endspiel|fibel",
  "Endspiel|kompass",
  "Erken|nungs|bild",
  "Faktoren|waage",
  "Figuren|platz",
  "Finger|zeig",
  "Gefahren|radar",
  "Läufer|vorgabe",
  "Phasen|blick",
  "Plan|finder",
  "Remis|angebot",
  "Röntgen|blick",
  "Schutz|engel",
  "Springer|vorgabe",
  "Taktik|spürnase",
  "Warn|signale",
  "Ziel|kompass",
  // Englisch
  "Recog|nition",
  "Steel|workers",
  "Watch|maker",
];

const ERSATZ = new Map(
  WORTFUGEN.map((wort) => [wort.replaceAll("|", ""), wort.replaceAll("|", WEICHES_TRENNZEICHEN)]),
);
const MUSTER = new RegExp([...ERSATZ.keys()].join("|"), "g");

/**
 * Setzt in die langen Wörter eines Textes unsichtbare Trennstellen.
 * Beispiel: „Die Landesmeisterschaft“ → „Die Landes·meister·schaft“ (· steht für das Zeichen).
 * Sonderfall: Ein Text ohne bekanntes langes Wort kommt unverändert zurück.
 */
export function mitFugen(text: string): string {
  return text.replace(MUSTER, (wort) => ERSATZ.get(wort) ?? wort);
}
