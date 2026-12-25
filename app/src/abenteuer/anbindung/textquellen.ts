/**
 * Verbindet die Texte und Bilder des Spiels mit dem Spielstand: Rivale oder Rivalin, Heldin,
 * Kleidung der Porträts, Platzhalter wie {rivale}.
 *
 * Warum eine eigene Datei: Bis zur englischen Prüfung vom 25.12.2026 tat das nur der Baustein der
 * Welt (modul/abenteuer.tsx). Wer mitten in einer Partie oder Aufgabenrunde neu lud („Neue
 * Version“), spielte bis zur Rückkehr in die Welt gegen Victor statt gegen Victoria.
 * Rolle im Gesamtbild: Aufruf in modul/abenteuer.tsx (Welt) und Spielbereit.tsx (Partie, Runde,
 * Besprechung). Mehrfach rufen schadet nicht: Jede Quelle liest den Stand erst beim Gebrauch.
 * Abhängigkeiten: regeln/rivalform.ts, regeln/heldfigur.ts, regeln/portraetsatz.ts, texte/texte.ts.
 */
import { verbindeHeldwahl } from "../regeln/heldfigur";
import { verbindePortraetsaetze } from "../regeln/portraetsatz";
import { rivalformen, rivalinGewaehlt, rivalinJetzt, verbindeRivalwahl } from "../regeln/rivalform";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { spielsprache, verbindeTextformen } from "../texte/texte";

/**
 * Eingabe: wie man den laufenden Spielstand liest (null ohne Spielstand). Ausgabe: keine.
 * Beispiel: Stand mit `rivalin: true` → tSpiel("figur.victor.name") ist „Victoria Hale“.
 */
export function verbindeTextquellen(liesStand: () => Abenteuerstand | null): void {
  // Spieltexte mit {rivale}, {rv_er} … folgen der Wahl im Spielstand (regeln/rivalform.ts).
  verbindeRivalwahl(() => rivalinGewaehlt(liesStand()?.dialogvariablen ?? {}));
  // Szenenbilder zeigen die gewählte Figur (dialog/bildsprache.ts).
  verbindeHeldwahl(() => liesStand()?.held.figur ?? null);
  // Porträts folgen der Kleidung der Person (regeln/portraetsatz.ts).
  verbindePortraetsaetze(() => liesStand()?.dialogvariablen ?? {});
  verbindeTextformen(() => rivalformen(rivalinJetzt(), spielsprache()));
}
