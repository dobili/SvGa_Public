/**
 * Texte zu den geholten Partien (Funktion E, 5.12.2026): Bedenkzeit wie auf den Plattformen und die
 * Angabenzeile unter dem Gegner („Sieg · 25.11.2026 · 3+2 · Weiß“).
 *
 * Rolle im Gesamtbild: Abrufliste.tsx zeigt diese Texte je Zeile; eigene Datei, damit die
 * Komponentendatei nur Komponenten ausführt (Fast Refresh) und die Texte ohne Oberfläche testbar
 * sind.
 * Abhängigkeiten: spiel/abrufpartien.ts (Typen), i18n.
 */
import { datumText, t, zahlText } from "../../../i18n/sprache";
import type { Abrufpartie, Bedenkzeit } from "../../../spiel/abrufpartien";

const SEKUNDEN_JE_MINUTE = 60;
/** Ungerade Grundzeiten („90+0“) mit einer Stelle nach dem Komma: „1,5+0“. */
const NACHKOMMASTELLEN = 1;
/** Lichess schreibt kurze Grundzeiten als Bruch („½+0“ für 30 Sekunden). */
const BRUECHE: Readonly<Record<number, string>> = { 15: "¼", 30: "½", 45: "¾" };

/**
 * Die Bedenkzeit als kurzer Text wie auf den Plattformen: Minuten und Zuschlag in Sekunden.
 * Warum: „180+2“ in Sekunden versteht kaum jemand; „3+2“ ist die übliche Schreibweise.
 * Eingabe: die Bedenkzeit der Partie. Ausgabe: der Text, bei unbekannter Bedenkzeit "".
 * Beispiel: 180 s + 2 → „3+2“, 30 s + 0 → „½+0“, 90 s → „1,5+0“, Tagespartie → „Fernschach“.
 */
export function bedenkzeitText(zeit: Bedenkzeit | null): string {
  if (zeit === null) return "";
  if (zeit.art === "fern") return t("spielen.abruf.fern");
  const { grundSekunden: grund, zuschlagSekunden: zuschlag } = zeit;
  const minuten = BRUECHE[grund] ?? zahlText(grund / SEKUNDEN_JE_MINUTE, NACHKOMMASTELLEN, false);
  return `${minuten}+${zuschlag}`;
}

/**
 * Die Zeile unter dem Gegner: Ergebnis, Datum, Bedenkzeit, eigene Farbe.
 * Beispiel: Sieg am 25.11.2026 mit Weiß in 3+2 → „Sieg · 25.11.2026 · 3+2 · Weiß“.
 * Sonderfall: Ohne bekannte Bedenkzeit fehlt dieser Teil samt Punkt.
 */
export function angaben(p: Abrufpartie): string {
  return [
    t(`spielen.abruf.ergebnis.${p.ergebnis}`),
    datumText(new Date(p.partie.begonnen)),
    bedenkzeitText(p.bedenkzeit),
    t(p.eigeneFarbe === "white" ? "farbe.w" : "farbe.b"),
  ]
    .filter((teil) => teil !== "")
    .join(" · ");
}
