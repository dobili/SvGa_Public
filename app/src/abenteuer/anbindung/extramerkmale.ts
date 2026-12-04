/**
 * Was die Extras der App aus dem Spielstand des Schach-Abenteuers lesen: Akt, Liga und
 * Dialogvariablen (Freischaltungen aus dem Spiel, Liste des Spiel-Chats vom 4.12.2026).
 *
 * Rolle im Gesamtbild: Die Profilkarte „Dein Aussehen“ (ui/komponenten/extras/extralage.ts) liest
 * hierüber den Spielstand, wie sie schon die Funde liest. Die Datei lädt nur Typen, damit die
 * Buch-Fassung über diesen Weg nichts vom Spiel mitbringt; die Regeln stehen in
 * training/extras.ts.
 * Abhängigkeiten: schnittstelle/spielstand.ts (Typ), training/extratypen.ts (Typ).
 */
import type { Spielmerkmale } from "../../training/extratypen";
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/**
 * Die Merkmale eines Spielstands; ohne Spielstand null.
 * Beispiel: Akt 2, Liga „silber“, { victorGesehen: true } → genau diese drei Angaben.
 */
export function extramerkmale(
  stand: Pick<Abenteuerstand, "handlung" | "dialogvariablen"> | null,
): Spielmerkmale | null {
  if (!stand) return null;
  return {
    akt: stand.handlung.akt,
    liga: stand.handlung.liga,
    variablen: stand.dialogvariablen,
  };
}
