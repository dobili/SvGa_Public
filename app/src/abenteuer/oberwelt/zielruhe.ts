/**
 * Schläft gerade, wer als Nächstes gebraucht wird? Dann sagen das Tagebuch („Was jetzt?“) und die
 * Wahl bei „Warten …“, wann die Person wieder da ist (Hauptchat, 23.12.2026: Der Pfeil zeigt weiter
 * auf den Ort, dort steht nachts aber niemand).
 *
 * Beispiel: Schritt „Partie gegen Sam“, 3 Uhr → „bis zum Morgen“; Verabredung an der Stahlbrücke in
 * Ironwood, 23 Uhr → „am Abend, bis elf“ (`ruht_text` der Figur in orte.json).
 * Rolle im Gesamtbild: reine Regel für TagebuchSeiten.tsx und useWarten.tsx. Abhängigkeiten:
 * regeln/nachtsheim.ts, regeln/tagesablauf.ts, regeln/spieluhr.ts, zielsuche.ts.
 */
import type { Spieldaten } from "../daten/laden";
import { geschichteRuht, hatNachtszene } from "../regeln/nachtsheim";
import { stundeJetzt } from "../regeln/spieluhr";
import { personenDerFiguren, type Tagesablaeufe } from "../regeln/tagesablauf";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { zielangaben } from "./zielsuche";

/** Der Satz für alle ohne eigenen `ruht_text`. */
const BIS_MORGEN = "ruht.morgen";

/**
 * Textschlüssel, wann das nächste Ziel wieder da ist, oder null, wenn es gerade nicht schläft (oder
 * gar keine Figur ist, etwa das Brett im Zimmer). Kinder gehen schon um 21 Uhr heim; das weiß erst,
 * wer die Abläufe kennt (`ablaeufe` null: noch nicht geladen, dann zählt die Ruhe der Erwachsenen).
 */
export function zielruhe(
  stand: Abenteuerstand,
  daten: Spieldaten,
  ablaeufe: Tagesablaeufe | null,
): string | null {
  const ziel = zielangaben(stand, daten)[0];
  const kennung = ziel?.ort ?? ziel?.karte?.split(".")[0];
  const ort = daten.orte.find((o) => o.kennung === kennung);
  if (!ort || !ziel?.objekt) return null;
  const figur = ort.figuren.find((f) => f.kennung === `${ort.kennung}.${ziel.objekt}`);
  if (!figur) return null;
  const person = ablaeufe && personenDerFiguren(ort.figuren, ablaeufe).get(ziel.objekt);
  const kind = person ? ablaeufe.figuren[person]?.kind === true : false;
  const stunde = stundeJetzt(stand);
  const variablen = { ...stand.dialogvariablen, stunde };
  if (hatNachtszene(figur, variablen)) return null;
  if (!geschichteRuht(ort, variablen, stunde, kind)) return null;
  return figur.ruht_text ?? BIS_MORGEN;
}
