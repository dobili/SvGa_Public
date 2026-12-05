/**
 * Liest den Stand der eigenen Eröffnungsabweichungen (Format 12) aus gespeicherten Rohdaten.
 *
 * Rolle im Gesamtbild: Teil der Umwandlung in speicher/format.ts (wandleUm). Was fehlt oder nicht
 * passt, fällt weg; ein Stand aus Format 11 und älter hat das Feld nicht und liest sich als leer.
 * Abhängigkeiten: training/eigeneabweichungen.ts (Typen, leerer Stand).
 */
import {
  LEERER_ABWEICHUNGSSTAND,
  type Abweichungseintrag,
  type Abweichungsstand,
} from "../training/eigeneabweichungen";

type Roh = Readonly<Record<string, unknown>>;

function istObjekt(wert: unknown): wert is Roh {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

function texte(roh: unknown): string[] {
  return Array.isArray(roh) ? roh.filter((t): t is string => typeof t === "string") : [];
}

function textOderNull(roh: unknown): string | null {
  return typeof roh === "string" ? roh : null;
}

/** Ein Eintrag aus Rohdaten; null, wenn Stellung, Buchzüge oder Herkunft fehlen. */
function eintragAus(roh: unknown): Abweichungseintrag | null {
  if (!istObjekt(roh)) return null;
  const { fen, gespielt, partie, datum, kapitel } = roh;
  const buchzuege = texte(roh.buchzuege);
  if (typeof fen !== "string" || buchzuege.length === 0) return null;
  if (typeof gespielt !== "string" || typeof partie !== "string" || typeof datum !== "string")
    return null;
  return {
    fen,
    buchzuege,
    gespielt,
    eroeffnung: textOderNull(roh.eroeffnung),
    kapitel: typeof kapitel === "number" && Number.isInteger(kapitel) ? kapitel : null,
    abbildung: textOderNull(roh.abbildung),
    partie,
    datum,
    verworfen: roh.verworfen === true,
  };
}

/**
 * Der Stand aus Rohdaten.
 * Beispiel: { regeln: 1, geprueft: ["p1"], eintraege: { "…": {…} } } → derselbe Stand;
 * fehlend oder kaputt → leerer Stand (die App prüft die Partien dann neu).
 */
export function abweichungsstandAus(roh: unknown): Abweichungsstand {
  if (!istObjekt(roh)) return LEERER_ABWEICHUNGSSTAND;
  const regeln = typeof roh.regeln === "number" && Number.isInteger(roh.regeln) ? roh.regeln : 0;
  const eintraege: Record<string, Abweichungseintrag> = {};
  if (istObjekt(roh.eintraege)) {
    for (const [kennung, wert] of Object.entries(roh.eintraege)) {
      const eintrag = eintragAus(wert);
      if (eintrag) eintraege[kennung] = eintrag;
    }
  }
  return { regeln, geprueft: texte(roh.geprueft), eintraege };
}
