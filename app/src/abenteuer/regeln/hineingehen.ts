/**
 * Auslöser an einem Eingang, die beim Hineingehen beginnen (Befund des Autors, 25.12.2026).
 *
 * Warum: In Silicon Bay soll der Held laut Geschichte im Hotel schlafen. Er lief in die Tür, und
 * nichts geschah; nur „Ansehen“ auf dem richtigen Feld davor ging weiter. Wer auf eine Tür zugeht,
 * will hinein. Der Vorbeilauf (ortsvorbei.ts) passt nicht: Er beginnt auch, wenn man auf dem
 * Gehweg nur vorbeigeht.
 * Daten: orte.json, Auslöser, `hinein`: Bedingung (bedingung.ts), unter der es hier etwas zu
 * erzählen gibt; die Felder an der Schwelle und die Richtung stehen in der Szene
 * (oberwelt/ausloeserebene.ts, Eigenschaft `hinein`). Gilt die Bedingung nicht, bleibt die Tür
 * still, und „Ansehen“ sagt den üblichen Satz.
 * Rolle im Gesamtbild: reine Regel für oberwelt/useAusloeser.ts; geprüft wird der Bestand mit
 * pipeline/abenteuer/eingangslauf.py. Abhängigkeiten: regeln/bedingung.ts.
 */
import { erfuellt } from "./bedingung";

/** Der Teil eines Auslösers (orte.json), der für die Regel zählt. */
export interface Eingangsausloeser {
  readonly dialog?: string;
  readonly hinein?: string;
}

/**
 * Beginnt der Dialog dieses Auslösers, wenn der Held jetzt auf den Eingang zugeht?
 * Eingaben: Auslöser und Bedingungen (Dialogvariablen und Besitz). Ausgabe: true, wenn er einen
 * Dialog und `hinein` hat und die Bedingung gilt.
 * Beispiel: Hotel mit „nadelSiliconBay > 0 und nicht tabletNachtGesehen“, nach dem Clubkampf → true;
 * am Morgen danach → false.
 * Sonderfälle: unbekannter Auslöser oder ohne `hinein` → false; unlesbare Bedingung → wirft
 * (bedingung.ts), die Daten prüft hineingehen.test.ts.
 */
export function beginntBeimHineingehen(
  a: Eingangsausloeser | undefined,
  bedingungen: Readonly<Record<string, unknown>>,
): boolean {
  return Boolean(a?.dialog) && a?.hinein !== undefined && erfuellt(a.hinein, bedingungen);
}
