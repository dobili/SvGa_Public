/**
 * Ergebnisse der Kapiteltests im Speicher (Wunsch des Autors, 6.12.2026): bestes Ergebnis, Datum
 * des ersten Bestehens, Zahl der Versuche; dazu „Fehler als Wiederholungskarten“.
 *
 * Rolle im Gesamtbild: Feld `fortschritt.kapiteltests` (Kapitelnummer als Text → Ergebnis), ein
 * zusätzliches Feld ohne neue Formatversion wie „warum“ und „eingeschaetzt“: Ältere Stände ohne
 * Feld bekommen ein leeres (kapiteltestsLesen.ts, aufgerufen von format.ts). Der Bildschirm
 * Kapiteltest.tsx schreibt über notiereKapiteltest; Kapitelseite, Lernpfad und Profil-Aussehen
 * lesen über bestandeneKapiteltests.
 * Abhängigkeiten: training/kapiteltest.ts (Bestehensgrenze), training/wiederholung.ts,
 * speicher/fortschritt.ts (Karten), speicher/format.ts (Typen).
 */
import { istBestanden } from "../training/kapiteltestgrenzen";
import { trainerkarte, uebungskarte } from "../training/wiederholung";
import type { Fortschritt, Nutzerdaten } from "./format";
import { notiereTrainerantwort } from "./fortschritt";
import type { Kapiteltestergebnis } from "./kapiteltestsLesen";

export { kapiteltestsAus, type Kapiteltestergebnis, type Kapiteltests } from "./kapiteltestsLesen";

/** Ist a besser als b? Erst der Anteil, bei Gleichstand die Zahl der richtigen Antworten. */
function besser(a: { richtig: number; gesamt: number }, b: Kapiteltestergebnis | undefined) {
  if (!b || b.besteGesamt === 0) return a.gesamt > 0;
  const differenz = a.richtig * b.besteGesamt - b.besteRichtig * a.gesamt;
  return differenz > 0 || (differenz === 0 && a.richtig > b.besteRichtig);
}

/**
 * Trägt einen beendeten Versuch ein.
 *
 * Eingaben: Daten, Kapitel, richtige Antworten und Zahl der Aufgaben, jetzt.
 * Ausgabe: neue Daten; das beste Ergebnis bleibt, wenn der Versuch schlechter war; das Datum des
 * ersten Bestehens bleibt für immer.
 * Beispiel: Kapitel 7, erst 6 von 10, dann 9 von 10 → bestes 9/10, bestanden am Tag des zweiten.
 */
export function notiereKapiteltest(
  daten: Nutzerdaten,
  versuch: { kapitel: number; richtig: number; gesamt: number },
  jetzt: Date,
): Nutzerdaten {
  const schluessel = String(versuch.kapitel);
  const alt = daten.fortschritt.kapiteltests[schluessel];
  const neuBestes = besser(versuch, alt);
  const datum = jetzt.toISOString();
  const neu: Kapiteltestergebnis = {
    versuche: (alt?.versuche ?? 0) + 1,
    besteRichtig: neuBestes ? versuch.richtig : (alt?.besteRichtig ?? 0),
    besteGesamt: neuBestes ? versuch.gesamt : (alt?.besteGesamt ?? 0),
    bestanden: alt?.bestanden ?? (istBestanden(versuch.richtig, versuch.gesamt) ? datum : null),
    zuletzt: datum,
  };
  const kapiteltests = { ...daten.fortschritt.kapiteltests, [schluessel]: neu };
  return { ...daten, fortschritt: { ...daten.fortschritt, kapiteltests } };
}

/** Die Kapitel mit bestandenem Test, aufsteigend. Beispiel: { "7": bestanden, "8": nicht } → [7]. */
export function bestandeneKapiteltests(fortschritt: Pick<Fortschritt, "kapiteltests">): number[] {
  return Object.entries(fortschritt.kapiteltests)
    .filter(([, e]) => e.bestanden !== null)
    .map(([k]) => Number(k))
    .sort((a, b) => a - b);
}

/** Eine falsch beantwortete Aufgabe, soweit die Wiederholung sie als Karte kennt. */
export interface Testfehler {
  readonly art: "uebung" | "taktik" | "frage";
  readonly kennung: string;
}

/** Kennung der Wiederholungskarte; Warum-Fragen haben keine (null). */
export function karteZumFehler(fehler: Testfehler): string | null {
  if (fehler.art === "uebung") return uebungskarte(fehler.kennung);
  if (fehler.art === "taktik") return trainerkarte("taktik", fehler.kennung);
  return null;
}

/**
 * Legt die Fehler eines Tests als Wiederholungskarten an (Kasten 1, morgen fällig).
 *
 * Warum: Die Wiederholung kennt Übungen („uebung:…“) und Taktikaufgaben („taktik:…“); eine falsche
 * Antwort setzt die Karte zurück wie im Trainer (notiereTrainerantwort). Warum-Fragen haben keine
 * Karten und fallen weg. Der Übungsstand (gelöst) bleibt unberührt: Der Test ist eine Prüfung,
 * kein Üben.
 * Beispiel: Fehler bei Übung 32 und bei „taktik-b-7.6“ → Karten „uebung:ueb:taktik-rettung“ und
 * „taktik:taktik-b-7.6“ in Kasten 1.
 */
export function fehlerAlsKarten(
  daten: Nutzerdaten,
  fehler: readonly Testfehler[],
  jetzt: Date,
): Nutzerdaten {
  return fehler.reduce((stand, f) => {
    const karte = karteZumFehler(f);
    return karte ? notiereTrainerantwort(stand, karte, false, jetzt) : stand;
  }, daten);
}
