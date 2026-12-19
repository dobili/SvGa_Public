/**
 * Brettbeispiel aus einer losen Seite (funde.json `brett`, Paket „Buchseiten“, 19.12.2026): Im
 * Fund-Dialog zeigt `#brett:fund.seite03` die Stellung der Seite, ohne Eintrag in
 * brettbeispiele.json.
 *
 * Warum aus funde.json: Die Stellung steht schon beim Fund; eine Kopie in den Brettbeispielen könnte
 * auseinanderlaufen. Das Beispiel hat weder Konzept noch Buchverweis, damit kein „Im Buch
 * nachlesen“ und keine Unterschrift erscheint (Wunsch des Autors: Man soll nicht merken, dass die
 * Seite aus einem echten Buch stammt).
 * Abhängigkeiten: daten/laden.ts (Typ), daten/generiert/abenteuer-brettbeispiele (Typ).
 */
import type { Beispiel } from "../../daten/generiert/abenteuer-brettbeispiele";
import type { Funddaten } from "../daten/laden";

/** Vorsilbe einer Fundmarke: `#brett:fund.seite03`. */
export const FUNDMARKE = "fund.";

/** Ist die Kennung einer Marke eine lose Seite? Beispiel: „fund.seite03“ → ja, „gabel“ → nein. */
export function istFundmarke(kennung: string): boolean {
  return kennung.startsWith(FUNDMARKE);
}

/**
 * Das Beispiel zur Fundmarke oder null (unbekannter Fund, Fund ohne Stellung).
 * Beispiel: („fund.seite03“, Funde mit seite03 und FEN) → ein Bild mit dieser Stellung, ohne
 * Züge, Pfeile, Felder.
 */
export function beispielAusFund(
  kennung: string,
  funde: readonly Pick<Funddaten, "kennung" | "brett">[],
): Beispiel | null {
  if (!istFundmarke(kennung)) return null;
  const fund = funde.find((f) => f.kennung === kennung.slice(FUNDMARKE.length));
  if (!fund?.brett) return null;
  return {
    kennung,
    konzept: "",
    konzeptEn: "",
    fen: fund.brett.fen,
    zuege: [],
    bilder: [{ nach: 0, pfeile: [], felder: [] }],
    // Die Stellung prüft der Dauertest der Funde (FEN legal), nicht brettbeispiel_pruefung.py.
    pruefung: [{ art: "stellung" }],
  };
}
