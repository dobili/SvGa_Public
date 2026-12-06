/**
 * Vorrat und Ablauf eines Kapiteltests (Wunsch des Autors, 6.12.2026).
 *
 * Rolle im Gesamtbild: useTestvorrat lädt Kapitel und Taktikaufgaben und rechnet den Vorrat
 * (training/kapiteltest.ts); useTestablauf führt einen Versuch: Aufgabe für Aufgabe, ein Versuch
 * je Aufgabe, am Ende einmal das Ergebnis in den Speicher (speicher/kapiteltests.ts).
 * Fehlen die Taktikdaten (etwa ohne Netz vor dem ersten Laden), zieht der Test ohne sie; die
 * Warnung steht in der Konsole, der Leser merkt nur eine andere Mischung.
 * Abhängigkeiten: daten/laden.ts, daten/trainerdaten.ts, training/kapiteltest.ts, speicher.
 */
import { useState } from "react";
import { ladeKapitel, type Kapitel } from "../../../daten/laden";
import { ladeTaktik, type Taktikaufgabe } from "../../../daten/trainerdaten";
import { notiereKapiteltest } from "../../../speicher/kapiteltests";
import { aendere } from "../../../speicher/speicher";
import { testvorrat, zieheTest, type Testaufgabe } from "../../../training/kapiteltest";
import { ZUFALL } from "../../../training/zufall";
import { useDaten, type Ladezustand } from "../bausteine/useDaten";

/** Kapitel und Vorrat des Tests. */
export interface Testgrundlage {
  readonly kapitel: Kapitel;
  readonly vorrat: readonly Testaufgabe[];
}

/** Taktikaufgaben; ohne sie (Ladefehler) ein leerer Satz, mit Warnung. */
async function taktikOderLeer(): Promise<readonly Taktikaufgabe[]> {
  try {
    return (await ladeTaktik()).aufgaben;
  } catch (fehler) {
    console.warn("Kapiteltest ohne Taktikaufgaben:", fehler);
    return [];
  }
}

/** Lädt Kapitel und Taktik und rechnet den Vorrat. Beispiel: 7 → 49 Aufgaben. */
export async function ladeTestgrundlage(nummer: number): Promise<Testgrundlage> {
  const [kapitel, taktik] = await Promise.all([ladeKapitel(nummer), taktikOderLeer()]);
  return { kapitel, vorrat: testvorrat(kapitel, taktik) };
}

/** Der Vorrat eines Kapitels als Ladezustand. */
export function useTestvorrat(nummer: number): Ladezustand<Testgrundlage> {
  return useDaten(() => ladeTestgrundlage(nummer), `kapiteltest-${nummer}`);
}

/** Stand eines Versuchs: gezogene Aufgaben, Antworten (richtig/falsch) und aktuelle Stelle. */
export interface Testablauf {
  readonly aufgaben: readonly Testaufgabe[];
  readonly antworten: readonly boolean[];
  readonly stelle: number;
  /** Ist die aktuelle Aufgabe beantwortet? */
  readonly beantwortet: boolean;
  readonly fertig: boolean;
  readonly antworte: (richtig: boolean) => void;
  readonly weiter: () => void;
}

/**
 * Ein Versuch über die gezogenen Aufgaben. Nach der letzten Antwort und „weiter“ ist er fertig;
 * dann steht das Ergebnis einmal im Speicher.
 * Sonderfall: Eine zweite Antwort auf dieselbe Aufgabe zählt nicht (ein Versuch je Aufgabe).
 */
export function useTestablauf(kapitel: number, aufgaben: readonly Testaufgabe[]): Testablauf {
  const [antworten, setzeAntworten] = useState<readonly boolean[]>([]);
  const [stelle, setzeStelle] = useState(0);
  const beantwortet = antworten.length > stelle;
  const fertig = stelle >= aufgaben.length;
  return {
    aufgaben,
    antworten,
    stelle,
    beantwortet,
    fertig,
    antworte: (richtig) => {
      if (!beantwortet && !fertig) setzeAntworten([...antworten, richtig]);
    },
    weiter: () => {
      if (!beantwortet) return;
      const naechste = stelle + 1;
      setzeStelle(naechste);
      if (naechste < aufgaben.length) return;
      const richtig = antworten.filter(Boolean).length;
      void aendere((daten) =>
        notiereKapiteltest(daten, { kapitel, richtig, gesamt: aufgaben.length }, new Date()),
      );
    },
  };
}

/** Zieht einen neuen Versuch (jeder Versuch zieht neu). */
export function neuerVersuch(vorrat: readonly Testaufgabe[]): readonly Testaufgabe[] {
  return zieheTest(vorrat, ZUFALL);
}
