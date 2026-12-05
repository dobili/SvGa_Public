/**
 * Welche Wiederholungskarten haben noch eine Aufgabe? Filter für die Übersicht der Wiederholungen.
 *
 * Rolle im Gesamtbild: Eine Wiederholungskarte bleibt im Speicher, auch wenn ihre Aufgabe
 * wegfällt (aussortierte Strukturaufgabe, eine Stellung, die eine spätere Eignungsregel
 * ausschließt, neue Daten der Pipeline). Der Trainer bietet dann nichts an, die Übersicht zählte
 * die Karte aber weiter („Zähltrainer: 1 fällig“ ohne Knopf; Prüfung beim Übernehmen des
 * Trainer-Feinschliffs 2, 31.10.2026). Hier steht je Trainer, wie er seine Aufgaben aus den
 * Kennungen wiederfindet, und zwar mit denselben Daten wie sein Bereich (TaktikBereich,
 * FallenBereich, EndspielBereich, StrukturBereich, ZaehlBereich, RoentgenBereich, LAP).
 * Seit der Prüfung vom 4.12.2026 zählen auch Taktik, Falle und Endspiel nur vorhandene Aufgaben,
 * Röntgen kennt die Stellungen aus Zugfolgen, und die Übersicht nennt den nächsten Termin nur
 * aus Karten mit Aufgabe. Daten werden nur geladen, wenn es Karten des Trainers gibt.
 * Seit 5.12.2026 (Funktion B) zählen Karten des Repertoire-Trainers, wenn ihre Stelle in den
 * eigenen Abweichungen steht und nicht verworfen ist (training/eigeneabweichungen.ts).
 * Abhängigkeiten: training/wiederholbar.ts, training/buchstellungen.ts, training/roentgenstufen.ts,
 * daten/trainerdaten.ts, daten/laden.ts.
 */
import { useMemo } from "react";
import type { Uebungsverweis } from "../../../app/stapel";
import { ladeZusatzaufgaben } from "../../../daten/laden";
import { ladeEndspiele, ladeFallen, ladeStrukturen, ladeTaktik } from "../../../daten/trainerdaten";
import { useSpeicher } from "../../../speicher/speicher";
import { ladeBuchstellungen, type Buchstellung } from "../../../training/buchstellungen";
import { ladeRoentgenstellungen } from "../../../training/roentgenstufen";
import {
  bilanzkennung,
  haengekennung,
  istHaengeaufgabe,
  lapaufgabenAus,
  lapkennung,
  roentgenaufgabenAus,
  roentgenkennung,
  zaehlaufgabenAus,
} from "../../../training/wiederholbar";
import {
  aufgabenAusKarten,
  faellige,
  trainerkarte,
  uebungAusKarte,
  WIEDERHOLTE_TRAINER,
  type Karten,
  type WiederholterTrainer,
} from "../../../training/wiederholung";
import type { Abweichungsstand } from "../../../training/eigeneabweichungen";
import { useDaten } from "../bausteine/useDaten";

/** Trainer, deren Aufgaben feste Kennungen in den Trainerdaten haben. */
type FesterTrainer = "taktik" | "falle" | "struktur" | "endspiel";
const FESTE_TRAINER: readonly FesterTrainer[] = ["taktik", "falle", "struktur", "endspiel"];

/** Stände der Übungen, soweit die Übersicht sie braucht (Kapitel für die Reihe). */
type Uebungsstaende = Readonly<Record<string, { readonly kapitel: number } | undefined>>;

/** Was die Filter brauchen (null: lädt, nicht nötig oder Ladefehler; dann zählen alle). */
interface Quellen {
  readonly buch: readonly Buchstellung[] | null;
  readonly roentgen: readonly Buchstellung[] | null;
  readonly kennungen: ReadonlyMap<FesterTrainer, ReadonlySet<string>> | null;
  /** Stellen der eigenen Abweichungen, die geübt werden (nicht verworfen). */
  readonly eigene: ReadonlySet<string>;
}

/** Welche der Kennungen gibt es noch? null: Daten fehlen (dann gelten alle). */
type Filter = (ids: readonly string[], q: Quellen) => readonly string[] | null;

/** Filter über Buchstellungen: die gefundenen Aufgaben zurück in Kennungen. */
const ueber =
  <A>(
    quelle: (q: Quellen) => readonly Buchstellung[] | null,
    finde: (b: readonly Buchstellung[], ids: readonly string[]) => readonly A[],
    kennung: (a: A) => string,
  ): Filter =>
  (ids, q) => {
    const stellungen = quelle(q);
    if (!stellungen) return null;
    const da = new Set(finde(stellungen, ids).map(kennung));
    return ids.filter((id) => da.has(id));
  };

/** Filter über die festen Kennungen eines Trainers. */
const fest =
  (trainer: FesterTrainer): Filter =>
  (ids, q) => {
    const da = q.kennungen?.get(trainer);
    return da ? ids.filter((id) => da.has(id)) : null;
  };

/** Je Trainer: wie er seine Aufgaben wiederfindet. */
const FILTER: Readonly<Record<WiederholterTrainer, Filter>> = {
  taktik: fest("taktik"),
  falle: fest("falle"),
  struktur: fest("struktur"),
  endspiel: fest("endspiel"),
  zaehlen: ueber((q) => q.buch, zaehlaufgabenAus, (a) =>
    istHaengeaufgabe(a) ? haengekennung(a) : bilanzkennung(a),
  ),
  roentgen: ueber((q) => q.roentgen, roentgenaufgabenAus, roentgenkennung),
  planbilanz: ueber((q) => q.buch, lapaufgabenAus, lapkennung),
  repertoire: (ids, q) => ids.filter((id) => q.eigene.has(id)),
};

/** Die Kennungen der Aufgaben mit festen Kennungen; Taktik samt Zusatzaufgaben (Lichess). */
async function ladeKennungen(): Promise<Map<FesterTrainer, Set<string>>> {
  const [taktik, zusatz, falle, struktur, endspiel] = await Promise.all([
    ladeTaktik(),
    ladeZusatzaufgaben(),
    ladeFallen(),
    ladeStrukturen(),
    ladeEndspiele(),
  ]);
  const ids = (liste: readonly { id: string }[]) => liste.map((a) => a.id);
  return new Map<FesterTrainer, Set<string>>([
    ["taktik", new Set([...ids(taktik.aufgaben), ...zusatz.map((z) => z.aufgabe.id)])],
    ["falle", new Set(ids(falle.aufgaben))],
    ["struktur", new Set(ids(struktur.aufgaben))],
    ["endspiel", new Set(ids(endspiel.aufgaben))],
  ]);
}

const nichts = () => Promise.resolve(null);

/** Die Stellen der eigenen Abweichungen mit Karte: alle, die nicht verworfen sind. */
export function geuebteAbweichungen(eintraege: Abweichungsstand["eintraege"]): Set<string> {
  return new Set(
    Object.entries(eintraege)
      .filter(([, e]) => !e.verworfen)
      .map(([kennung]) => kennung),
  );
}

/** Lädt nur, wenn nötig. Ausgabe: Wert (sonst null) und ob noch geladen wird. */
function useQuelle<T>(noetig: boolean, lade: () => Promise<T>, schluessel: string) {
  const zustand = useDaten<T | null>(noetig ? lade : nichts, noetig ? schluessel : `${schluessel}-ohne`);
  return {
    wert: noetig && zustand.art === "fertig" ? zustand.wert : null,
    laedt: noetig && zustand.art === "laedt",
  };
}

/** Gibt es Karten eines dieser Trainer? */
function hatKarten(karten: Karten, trainer: readonly WiederholterTrainer[]): boolean {
  return Object.keys(karten).some((k) => trainer.some((t) => k.startsWith(trainerkarte(t, ""))));
}

/** Die Filterfunktion und ob alle nötigen Daten da sind. */
export interface VorhandeneAufgaben {
  /** Die Kennungen eines Trainers, deren Aufgabe es noch gibt (ohne Daten: alle). */
  readonly filtere: (trainer: WiederholterTrainer, ids: readonly string[]) => readonly string[];
  /** false, solange nötige Daten laden; die Zahlen können dann noch sinken. */
  readonly geladen: boolean;
}

/**
 * Hook: filtert Kennungen auf vorhandene Aufgaben.
 * Beispiel: zwei Karten „zaehlen:bilanz-1.26-d4“ und eine verwaiste → die erste.
 * Sonderfall: Solange die Daten laden oder bei einem Ladefehler zählen alle Karten (wie bisher).
 */
export function useVorhandeneAufgaben(): VorhandeneAufgaben {
  const karten = useSpeicher((z) => z.daten.karten);
  const buch = useQuelle(
    hatKarten(karten, ["zaehlen", "planbilanz"]),
    ladeBuchstellungen,
    "buchstellungen",
  );
  const roentgen = useQuelle(
    hatKarten(karten, ["roentgen"]),
    ladeRoentgenstellungen,
    "roentgenstellungen",
  );
  const kennungen = useQuelle(hatKarten(karten, FESTE_TRAINER), ladeKennungen, "aufgabenkennungen");
  const abweichungen = useSpeicher((z) => z.daten.eigeneAbweichungen.eintraege);
  const quellen = useMemo<Quellen>(
    () => ({
      buch: buch.wert,
      roentgen: roentgen.wert,
      kennungen: kennungen.wert,
      eigene: geuebteAbweichungen(abweichungen),
    }),
    [buch.wert, roentgen.wert, kennungen.wert, abweichungen],
  );
  return {
    filtere: (trainer, ids) => (ids.length === 0 ? [] : (FILTER[trainer](ids, quellen) ?? ids)),
    geladen: !buch.laedt && !roentgen.laedt && !kennungen.laedt,
  };
}

/** Fällige Wiederholungen, wie die Übersicht im Training sie zählt. */
export interface FaelligeUebersicht {
  /** Fällige Übungen des Buches als Reihe für den Bildschirm „Übung“. */
  readonly reihe: readonly Uebungsverweis[];
  /** Je Trainer die fälligen Aufgaben, die es noch gibt (nur Trainer mit mehr als null). */
  readonly trainer: readonly { kennung: WiederholterTrainer; anzahl: number }[];
  readonly gesamt: number;
  /** Frühester Termin aller Karten mit Aufgabe (null: keine); bei gesamt 0 der nächste. */
  readonly naechster: Date | null;
  /** false, solange nötige Aufgabendaten laden. */
  readonly geladen: boolean;
}

/** Übungskarten mit bekanntem Kapitel als Reihe (Kartenkennungen in ihrer Reihenfolge). */
function uebungsreihe(kennungen: readonly string[], staende: Uebungsstaende): Uebungsverweis[] {
  return kennungen.flatMap((kennung): Uebungsverweis[] => {
    const id = uebungAusKarte(kennung);
    const kapitel = id ? staende[id]?.kapitel : undefined;
    return id && kapitel !== undefined ? [{ kapitel, id }] : [];
  });
}

/** Die Kartenkennungen mit vorhandener Aufgabe (Übungen mit Kapitel, Trainer nach Filter). */
function mitAufgabe(
  kennungen: readonly string[],
  staende: Uebungsstaende,
  filtere: VorhandeneAufgaben["filtere"],
): string[] {
  const uebungen = uebungsreihe(kennungen, staende).map((u) => `uebung:${u.id}`);
  const trainer = WIEDERHOLTE_TRAINER.flatMap((t) =>
    filtere(t, aufgabenAusKarten(kennungen, t)).map((id) => trainerkarte(t, id)),
  );
  return [...uebungen, ...trainer];
}

/**
 * Die Übersicht der fälligen Wiederholungen ohne verwaiste Karten (rein, für den Hook und Tests).
 * Eingaben: Karten, Stände der Übungen, Filter je Trainer, Zeitpunkt.
 * Beispiel: drei verwaiste Strukturkarten seit November fällig, eine Taktikkarte fällig am 9.12.
 * → gesamt 0, naechster 9.12. (nicht der vergangene Termin der verwaisten Karten).
 */
export function uebersichtAus(
  karten: Karten,
  staende: Uebungsstaende,
  filtere: VorhandeneAufgaben["filtere"],
  jetzt: Date,
): Omit<FaelligeUebersicht, "geladen"> {
  const faellig = faellige(karten, jetzt);
  const reihe = uebungsreihe(faellig, staende);
  const trainer = WIEDERHOLTE_TRAINER.map((kennung) => ({
    kennung,
    anzahl: filtere(kennung, aufgabenAusKarten(faellig, kennung)).length,
  })).filter((z) => z.anzahl > 0);
  const gesamt = reihe.length + trainer.reduce((summe, z) => summe + z.anzahl, 0);
  const termine = mitAufgabe(Object.keys(karten), staende, filtere).flatMap((k) => {
    const karte = karten[k];
    return karte ? [Date.parse(karte.faellig)] : [];
  });
  const naechster = termine.length > 0 ? new Date(Math.min(...termine)) : null;
  return { reihe, trainer, gesamt, naechster };
}

/**
 * Hook: die fälligen Wiederholungen ohne verwaiste Karten, für die Übersicht im Training, den
 * Stapel, die Wochenaufträge und die Karte „Dein nächster Schritt“. Alle zeigen so dieselbe Zahl
 * (beim Übernehmen am 31.10.2026: die Karte meldete 9, das Training 6, weil sie verwaiste Karten
 * mitzählte).
 */
export function useFaelligeUebersicht(): FaelligeUebersicht {
  const karten = useSpeicher((z) => z.daten.karten);
  const staende = useSpeicher((z) => z.daten.fortschritt.uebungen);
  const { filtere, geladen } = useVorhandeneAufgaben();
  return { ...uebersichtAus(karten, staende, filtere, new Date()), geladen };
}
