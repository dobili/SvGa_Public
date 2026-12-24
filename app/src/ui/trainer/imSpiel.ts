/**
 * Schalter „im Spiel“ für die Trainerkomponenten: Läuft eine Runde im Schach-Abenteuer, blenden
 * Rundenrahmen und Aufgaben alles aus, was die Geschichte nicht braucht (Lernsammlung, „Als
 * Variante öffnen“, „Aufgabe wiederholen“, Kombo, Herkunftszeile, „Freunde herausfordern“).
 *
 * Rolle im Gesamtbild: Wunsch des Autors (10.11.2026, docs/spiel/18_Spielhuelle.md): Die Logik
 * der Trainer bleibt, nur die Darstellung wird knapper. Der Rundenrahmen setzt den Schalter über
 * seine Eigenschaft `imSpiel` (Vorgabe aus) und reicht ihn als Kontext an die Aufgaben weiter,
 * damit nicht jede Aufgabenkomponente eine eigene Eigenschaft braucht. In der Buch-App ist der
 * Schalter immer aus; dort ändert sich nichts.
 * Abhängigkeiten: React, i18n/sprache.ts.
 */
import { createContext, useContext, type ReactNode } from "react";
import { t } from "../../i18n/sprache";

/** Der Kontext; ohne Rundenrahmen des Spiels immer false. */
export const ImSpielKontext = createContext(false);

/**
 * Läuft die Aufgabe in einer Runde des Schach-Abenteuers?
 * Beispiel: Taktikaufgabe in Sams Aufgabenreihe → true, im Taktiktrainer der App → false.
 */
export function useImSpiel(): boolean {
  return useContext(ImSpielKontext);
}

/**
 * Meldung „Ambrose gefragt“ (docs/spiel/29_Tischgespraech.md, Ereignis `hinweis`): Die Runde des
 * Abenteuers reicht hier einen Rückruf herein; die Aufgaben rufen ihn, wenn der Leser die Hilfe
 * holt. In der Buch-App ist nichts gesetzt (null).
 */
export const HinweisKontext = createContext<(() => void) | null>(null);

/** Der Rückruf für „Ambrose fragen“ oder null außerhalb des Spiels. */
export function useHinweismeldung(): (() => void) | null {
  return useContext(HinweisKontext);
}

/**
 * Meldung „Fehlversuch“ (Regelwerk R31, Prüfrunde 24.12.2026): Die Runde des Abenteuers erfährt,
 * dass der Leser in dieser Aufgabe einen falschen Zug versucht hat. Löst er sie danach, zählt sie
 * „mit Hilfe“ (halber Punkt) wie nach einem Hinweis. Anders als die Hinweismeldung löst diese kein
 * Tischgespräch aus. In der Buch-App ist nichts gesetzt (null).
 */
export const FehlversuchKontext = createContext<(() => void) | null>(null);

/** Der Rückruf für „Fehlversuch“ oder null außerhalb des Spiels. */
export function useFehlversuchmeldung(): (() => void) | null {
  return useContext(FehlversuchKontext);
}

/**
 * Hilft gerade niemand mit Namen? Im Schach-Abenteuer heißt der Hinweisknopf „Ambrose fragen“;
 * ist Ambrose nicht da (Tiefpunkt, nach dem Abschied; abenteuer/regeln/abwesenheit.ts), setzt die
 * Runde diesen Schalter, und der Knopf heißt schlicht „Hinweis“. Der Hinweis selbst (Warnsignal,
 * Motiv, Figur) ist die Hilfe der App und bleibt; nur Ambroses Name fällt weg.
 */
export const OhneMentorKontext = createContext(false);

/**
 * Die Beschriftung des Hinweisknopfs im Spiel.
 * Beispiel: Ambrose ist da → „Ambrose fragen“; nach dem Abschied → „Hinweis“.
 */
export function useHinweistext(): string {
  return useContext(OhneMentorKontext) ? t("imSpiel.hinweisAllein") : t("imSpiel.hinweis");
}

/**
 * Darstellung der Runde im Spiel (docs/spiel/30_Bedienung_und_Brettstile.md, Abschnitt 4: „Rätsel
 * verlieren die weiße Trainerkarte“): Das Schach-Abenteuer reicht hier zwei Zeichenfunktionen
 * herein. `fortschritt` ersetzt den Fortschrittsbalken (dort eine Reihe kleiner Figuren),
 * `meldung` die grün-roten Rückmeldungen (dort Ambrose in einer Sprechblase). Fehlt eine, bleibt
 * die Darstellung der App; in der Buch-App ist nichts gesetzt (null).
 */
export interface Spielanzeige {
  readonly fortschritt?: (index: number, anzahl: number) => ReactNode;
  readonly meldung?: (richtig: boolean, text: string) => ReactNode;
}

/** Der Kontext der Spielanzeige; außerhalb des Spiels null. */
export const SpielanzeigeKontext = createContext<Spielanzeige | null>(null);

/** Die Spielanzeige der Runde oder null in der Buch-App. */
export function useSpielanzeige(): Spielanzeige | null {
  return useContext(SpielanzeigeKontext);
}

/**
 * Meldung „Ich komme nicht drauf“ (Spieltest „einstieg“, R4): Die Runde des Abenteuers erfährt,
 * dass die nächste falsche Antwort keine falsche Lösung ist, sondern die gezeigte. Dann sagt am
 * Tisch niemand „Fast“ oder „Nicht ganz“. In der Buch-App ist nichts gesetzt (null).
 */
export const LoesungGezeigtKontext = createContext<(() => void) | null>(null);

/** Der Rückruf für „Lösung gezeigt“ oder null außerhalb des Spiels. */
export function useLoesungGezeigtmeldung(): (() => void) | null {
  return useContext(LoesungGezeigtKontext);
}

/** Rückruf einer eigenen Kartenwertung: Kennung der Aufgabe, richtig ohne Fehler und Hilfe. */
export type Kartenwertung = (aufgabe: string, richtig: boolean) => void;

/**
 * Eigene Wertung der Wiederholungskarte (Auftrag F, 5.12.2026: fällige Buchrätsel im Spiel): Die
 * Runde des Abenteuers reicht hier einen Rückruf herein, der statt antworteMitKarte
 * (kartenantwort.ts) entscheidet, was in der Karte landet. Am Rätselbrett zählt nur „richtig beim
 * ersten Versuch ohne Hilfe“; ein Fehlversuch wertet nichts, die Karte bleibt fällig. Ohne
 * Rückruf (null: Buch-App und alle übrigen Runden) wertet der Trainer selbst.
 */
export const KartenwertungKontext = createContext<Kartenwertung | null>(null);

/** Der Rückruf der eigenen Kartenwertung oder null (dann wertet der Trainer selbst). */
export function useKartenwertung(): Kartenwertung | null {
  return useContext(KartenwertungKontext);
}
