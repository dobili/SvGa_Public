/**
 * Saisonturniere (Erweiterung, 6.12.2026): Nach dem Kalender des Geräts gibt es zwei Ereignisse,
 * im Winter das Schneeturnier in der Bergstation von Summit City (Berge, Schnee am Gletscher) und
 * im Sommer das Strandturnier am Sandstrand von Pinewood Camp. Hier steht nur der Kalender: welche
 * Saison heute ist und zu welchem Jahr sie zählt.
 *
 * Rolle im Gesamtbild: regeln/dialogvariablen.ts (variablenAusBesitz) gibt jedem Dialog und jeder
 * Bedingung in orte.json die Variablen `saison` („winter“, „sommer“ oder leer) und `saisonJahr`
 * (Jahr der Saison, 0 ohne). Die Turnierleiterin steht nur in der Saison auf der Karte
 * (`wenn: saison == "winter"`); Ink (saisonturniere.ink) vergibt den Preis einmal je Saison und
 * Jahr, indem es das Jahr des letzten Preises merkt und nur ein späteres Jahr belohnt. Wer die Uhr
 * zurückdreht, bekommt so keinen zweiten Preis.
 * Warum der Gerätekalender (lokal) und nicht die Spieluhr: Die Saison soll draußen gelten, wie der
 * Gegner des Tages (regeln/tageskalender.ts).
 * Abhängigkeiten: keine.
 */

/** Die beiden Saisons. */
export type Saison = "winter" | "sommer";

/** Monate in der Zählweise des Kalenders (Januar = 1). */
const JANUAR = 1;
const FEBRUAR = 2;
const JUNI = 6;
const JULI = 7;
const AUGUST = 8;
const DEZEMBER = 12;
/** Erster Tag des Sommers im Juni (Sommeranfang, 21. Juni). */
const SOMMERBEGINN_IM_JUNI = 21;

/** Namen der Dialogvariablen (Ink deklariert dieselben Namen). */
export const SAISONVARIABLEN = {
  /** „winter“, „sommer“ oder "" außerhalb der Saison. */
  saison: "saison",
  /** Jahr der Saison: Winter zählt zum Jahr seines Dezembers, Sommer zu seinem Jahr; 0 ohne. */
  jahr: "saisonJahr",
} as const;

/** Monat (1 bis 12) und Tag des Geräts, lokal. */
function monatUndTag(jetzt: Date): { readonly monat: number; readonly tag: number } {
  return { monat: jetzt.getMonth() + 1, tag: jetzt.getDate() };
}

/**
 * Die Saison am Gerätedatum, oder null. Winter: 1. Dezember bis Ende Februar (28. oder 29.),
 * Sommer: 21. Juni bis 31. August.
 * Beispiel: 6.12.2026 → „winter“; 29.2.2028 → „winter“; 1.3.2027 → null; 21.6.2027 → „sommer“.
 */
export function saisonAm(jetzt: Date): Saison | null {
  const { monat, tag } = monatUndTag(jetzt);
  if (monat === DEZEMBER || monat === JANUAR || monat === FEBRUAR) return "winter";
  if (monat === JUNI && tag >= SOMMERBEGINN_IM_JUNI) return "sommer";
  if (monat === JULI || monat === AUGUST) return "sommer";
  return null;
}

/**
 * Das Jahr der Saison, oder 0 außerhalb. Ein Winter zählt zum Jahr seines Dezembers, damit
 * Dezember bis Februar eine Saison bleiben (Jahreswechsel).
 * Beispiel: 6.12.2026 → 2026; 15.1.2027 → 2026; 10.7.2027 → 2027; 1.4.2027 → 0.
 */
export function saisonJahr(jetzt: Date): number {
  const saison = saisonAm(jetzt);
  if (!saison) return 0;
  const jahr = jetzt.getFullYear();
  return saison === "winter" && jetzt.getMonth() + 1 !== DEZEMBER ? jahr - 1 : jahr;
}

/**
 * Die Variablen für Dialoge und Bedingungen. Beispiel: 6.12.2026 → {saison: „winter“,
 * saisonJahr: 2026}; 1.4.2027 → {saison: "", saisonJahr: 0}.
 */
export function saisonvariablen(jetzt: Date): Readonly<Record<string, string | number>> {
  return {
    [SAISONVARIABLEN.saison]: saisonAm(jetzt) ?? "",
    [SAISONVARIABLEN.jahr]: saisonJahr(jetzt),
  };
}

/**
 * Gibt es in diesem Jahr der Saison noch einen Preis? Nur, wenn das Jahr nach dem des letzten
 * Preises liegt (0: noch keiner). So bringt ein Rückschritt der Uhr nichts. Ink rechnet dasselbe
 * (saisonturniere.ink, `saisonJahr > schneeturnierJahr`); diese Funktion hält die Regel für Tests.
 * Beispiel: Preis 2026, jetzt Winter 2026 → false; jetzt Winter 2027 → true; Uhr auf 2025 → false.
 */
export function preisOffen(jahrDerSaison: number, jahrDesLetztenPreises: number): boolean {
  return jahrDerSaison > 0 && jahrDerSaison > jahrDesLetztenPreises;
}
