/**
 * Hinweise zur Wertung auf der Ergebniskarte einer Partie (Wunsch des Autors, 8.12.2026):
 * Revanche ohne Münzen, Sieg mit Karte ohne Wertung, Partie gegen einen Bot der App, die auch in
 * der App zählt.
 *
 * Rolle im Gesamtbild: oberwelt/usePartiestart.ts rechnet die Hinweise im Rückweg aus dem Stand
 * vor und nach der Partie und legt sie in die Ergebniskarte des Spielstands (übersteht das
 * Neuladen); oberwelt/Ergebniskarten.tsx zeigt sie mit Texten aus spieltexte
 * (`ergebnis.hinweis.<art>`). Reine Funktion.
 * Abhängigkeiten: regeln/appwertung.ts, regeln/herausforderer.ts (kartenLassenWertung).
 */
import type { Partieergebnis } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { zaehltFuerAppWertung } from "./appwertung";
import { kartenLassenWertung } from "./herausforderer";
import { nurSpiel } from "../../pwa/fassung";

/** Ein Hinweis der Ergebniskarte; der Text steht unter `ergebnis.hinweis.<art>`. */
export type Wertungshinweis = "revanche" | "karte" | "app";

/**
 * Die Hinweise nach einer Partie, in dieser Reihenfolge.
 * Eingaben: Stand vor dem Rückweg (mit `laufendeWertung`), Stand danach (Protokoll mit dieser
 * Partie, Münzen), das Ergebnis.
 * Ausgabe: „karte“ bei einem Sieg, den eine mittlere oder starke Karte aus der Wertung nimmt
 * (R38, auch bei Bots der App); „revanche“ bei einem
 * Sieg gegen einen schon besiegten Gegner ohne Münzen, der zählt; „app“, wenn die App die Partie
 * wertet (Bot der App, ohne Karte, nicht abgebrochen).
 * Beispiel: zweiter Sieg gegen Tom ohne Karte, 10 + 0 → [„revanche“, „app“]; Sieg gegen Big Joe
 * mit Flüstern → [„karte“]. Sonderfall: Partien, die gar nicht zählen (Kurzform, Variante), und
 * Niederlagen bekommen keinen Hinweis außer „app“; in Chessfare allein (`spielAllein`) nie „app“.
 */
export function wertungshinweise(
  vorher: Pick<Abenteuerstand, "laufendeWertung" | "muenzen">,
  nachher: Pick<Abenteuerstand, "protokoll" | "muenzen">,
  ergebnis: Pick<Partieergebnis, "kennung" | "ausgang" | "gespielteKarten" | "ruecknahmen">,
  spielAllein: boolean = nurSpiel(),
): readonly Wertungshinweis[] {
  const laufend = vorher.laufendeWertung;
  const zaehlt = laufend?.zaehlt === true;
  const karten = ergebnis.gespielteKarten;
  const sieg = ergebnis.ausgang === "sieg";
  const mitKarte = zaehlt && !kartenLassenWertung(karten);
  const hinweise: Wertungshinweis[] = [];
  if (sieg && mitKarte) hinweise.push("karte");
  if (sieg && zaehlt && !mitKarte && nachher.muenzen <= vorher.muenzen && schonBesiegt(nachher))
    hinweise.push("revanche");
  const abgebrochen = ergebnis.ausgang === "abgebrochen";
  // Chessfare allein hat keine App mit Wertung daneben (Auftrag des Autors 14.12.2026).
  if (
    !abgebrochen &&
    !spielAllein &&
    zaehltFuerAppWertung(laufend?.appKlasse, karten, ergebnis.ruecknahmen)
  )
    hinweise.push("app");
  return hinweise;
}

/** Hat der Leser den Gegner der letzten Partie im Protokoll schon früher besiegt? */
function schonBesiegt(stand: Pick<Abenteuerstand, "protokoll">): boolean {
  const dieser = stand.protokoll.at(-1);
  if (!dieser) return false;
  return stand.protokoll
    .slice(0, -1)
    .some((e) => e.gegner === dieser.gegner && e.ergebnis.ausgang === "sieg");
}
