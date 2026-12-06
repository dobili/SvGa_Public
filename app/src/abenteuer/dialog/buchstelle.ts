/**
 * „Im Buch nachlesen“ aus dem Dialog (Auftrag H, vom Autor freigegeben 5.12.2026): Welche Stelle des
 * Buches gehört zu einem Brettbeispiel, und gibt es das Buch in dieser Fassung überhaupt?
 *
 * Rolle im Gesamtbild: Erklärt eine Figur ein Schachkonzept, zeigt sie es am Brett (Marke `#brett`,
 * dialog/brettmarke.ts). Jedes Beispiel nennt sein Konzept (etwa „Gabel“) und oft die Abbildung des
 * Buches, aus der die Stellung stammt (Feld `buch`, etwa „7.2“). Daraus wird hier die Buchstelle:
 * der Glossareintrag des Konzepts und die Abbildung, die das Blatt zeigt (dialog/Buchblatt.tsx).
 * Fassung: In „Chessfare allein“ (pwa/fassung.ts, nurSpiel) gibt es kein Buch; dort erscheint kein
 * Knopf, und nichts lädt Buchdaten (Bedingung des Autors).
 * Abhängigkeiten: pwa/fassung.ts, ui/komponenten/nachschlagen/lexikon.ts, daten/laden.ts (Typen).
 */
import type { Glossareintrag } from "../../daten/laden";
import { fassung, mitSpiel, nurSpiel, type Fassung } from "../../pwa/fassung";
import { ersteAbbildungDesBegriffs } from "../../ui/komponenten/nachschlagen/lexikon";

/** Was ein Beispiel über das Buch weiß: Konzept und, wenn bekannt, die Abbildung. */
export interface Buchangabe {
  readonly konzept: string;
  /** Englischer Glossarbegriff (brettbeispiele.json, geprüft gegen die Übersetzungstabelle). */
  readonly konzeptEn?: string;
  readonly buch?: string;
}

/** Die Stelle im Buch: Glossarbegriff und Abbildung; mindestens eines ist gesetzt. */
export interface Buchstelle {
  readonly begriff: string | null;
  readonly abbildung: string | null;
}

/**
 * Gibt es in dieser Fassung das Buch neben dem Spiel? Nur dann darf der Dialog ins Buch führen.
 * Beispiel: „voll“ → ja; „spiel“ (Chessfare allein) → nein; „buch“ → nein (dort gibt es kein Spiel).
 */
export function buchVorhanden(f: Fassung = fassung()): boolean {
  return mitSpiel(f) && !nurSpiel(f);
}

/**
 * Die Buchstelle eines Beispiels. Eingaben: Konzept und Abbildung des Beispiels, die Begriffe des
 * Glossars. Ausgabe: Begriff (nur wenn das Glossar ihn kennt) und Abbildung, oder null, wenn das Buch
 * zu diesem Beispiel nichts hat.
 * Beispiel: Gabel mit Abb. 7.2 → { begriff: "Gabel", abbildung: "7.2" }; Springer ohne Abbildung
 * (kein Glossareintrag „Springer“) → null.
 * Sonderfall: In der englischen App heißt der Eintrag „Fork“; dann trifft `konzeptEn` (seit 0.3.129,
 * vorher blieb dort nur die Abbildung).
 */
export function buchstelle(angabe: Buchangabe, begriffe: ReadonlySet<string>): Buchstelle | null {
  const begriff =
    [angabe.konzept, angabe.konzeptEn].find((b) => b !== undefined && begriffe.has(b)) ?? null;
  const abbildung = angabe.buch ?? null;
  return begriff === null && abbildung === null ? null : { begriff, abbildung };
}

/**
 * Die Abbildung, die das Blatt zeigt: die des Beispiels, sonst die erste Abbildung des Begriffs.
 * Beispiel: Spieß ohne eigene Abbildung → erste Stelle des Glossareintrags mit Abbildung.
 */
export function abbildungDerStelle(
  stelle: Buchstelle,
  eintrag: Glossareintrag | null,
): string | null {
  return stelle.abbildung ?? (eintrag ? ersteAbbildungDesBegriffs(eintrag) : null);
}

const ABBILDUNGSNUMMER = /^(\d+)\.\d+$/;

/** Das Kapitel einer Abbildungsnummer. Beispiel: „7.2“ → 7; Unsinn → null. */
export function kapitelDerAbbildung(nummer: string): number | null {
  const treffer = ABBILDUNGSNUMMER.exec(nummer);
  return treffer?.[1] ? Number(treffer[1]) : null;
}
