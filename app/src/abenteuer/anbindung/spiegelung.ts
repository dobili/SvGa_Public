/**
 * Gespiegelte Wiederholung eines Stellungsduells (Befund des Autors 10.12.2026, „fast immer Weiß“;
 * Empfehlung des Hauptchats nach Regel 9): Wer ein Stellungsduell aus dem Buch wiederholt, spielt
 * es jedes zweite Mal gespiegelt, also mit der anderen Farbe. Versuch 1 zeigt die Stellung wie im
 * Buch, Versuch 2 gespiegelt, Versuch 3 wieder wie im Buch.
 * Nur Duelle aus der Liste spiegelduelle.json (pipeline/abenteuer/spiegelduelle.py: ohne
 * Farbwörter und Feldnamen in Ansage und Rückmeldung, ohne Kandidatenzüge und Momente).
 * Rolle im Gesamtbild: anbindung/dienste.ts ruft mitSpiegelung, nachdem die Abbildung in ihre FEN
 * aufgelöst ist. Spiegeln: spiel/stellungsspiegel.ts.
 * Abhängigkeiten: spiel/stellungsspiegel.ts, paket/paketlader.ts.
 */
import { spiegleFen } from "../../spiel/stellungsspiegel";
import { liesPaketJson } from "../paket/paketlader";
import type { Partieauftrag } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";

/** Pfad der Liste im Paket (skripte/baue-abenteuerpaket.mjs kopiert sie aus inhalte/abenteuer). */
export const SPIEGELDUELLE_PFAD = "daten/spiegelduelle.json";

/** Die Kennungen aus dem Inhalt von spiegelduelle.json; Unbrauchbares ergibt eine leere Liste. */
export function spiegelduelleAus(roh: unknown): ReadonlySet<string> {
  const duelle = (roh as { duelle?: unknown } | null)?.duelle;
  return new Set(Array.isArray(duelle) ? duelle.filter((d) => typeof d === "string") : []);
}

/** Wie oft die Begegnung schon gespielt wurde (Protokoll des Spielstands). */
export function versucheBisher(stand: Pick<Abenteuerstand, "protokoll">, begegnung: string) {
  return stand.protokoll.filter((e) => e.ergebnis.kennung.split("#")[0] === begegnung).length;
}

/**
 * Der Auftrag, gespiegelt, wenn er es diesmal sein soll; sonst unverändert.
 * Eingaben: Auftrag mit aufgelöster FEN, Liste der spiegelbaren Duelle, bisherige Versuche.
 * Beispiel: Skater Jo, 1 Versuch bisher → Stellung der Abbildung 1.21 gespiegelt, Held Schwarz.
 * Sonderfälle: kein Duell der Liste, Startstellung keine FEN, gerade Zahl bisher → unverändert.
 */
export function gespiegelterAuftrag(
  auftrag: Partieauftrag,
  liste: ReadonlySet<string>,
  bisher: number,
): Partieauftrag {
  const s = auftrag.startstellung;
  if (!liste.has(auftrag.begegnung) || s.art !== "fen" || bisher % 2 === 0) return auftrag;
  const fen = spiegleFen(s.fen);
  return {
    ...auftrag,
    startstellung: { art: "fen", fen },
    farbe: fen.split(" ")[1] === "b" ? "black" : "white",
  };
}

/** Lädt die Liste (ohne Datei im Paket: keine) und spiegelt, wenn es diesmal dran ist. */
export async function mitSpiegelung(
  auftrag: Partieauftrag,
  stand: Pick<Abenteuerstand, "protokoll"> | null,
): Promise<Partieauftrag> {
  if (!stand) return auftrag;
  const liste = await liesPaketJson<unknown>(SPIEGELDUELLE_PFAD)
    .then(spiegelduelleAus)
    .catch(() => new Set<string>());
  return gespiegelterAuftrag(auftrag, liste, versucheBisher(stand, auftrag.begegnung));
}
