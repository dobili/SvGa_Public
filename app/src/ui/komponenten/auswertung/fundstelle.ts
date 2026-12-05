/**
 * Die Fundstelle einer eigenen Eröffnungsabweichung als Text (Funktion B, 5.12.2026).
 *
 * Rolle im Gesamtbild: Die Zeile in der Auswertung (Buchabweichung.tsx) und die Lösung der Karte
 * im Repertoire-Trainer (ui/trainer/Abweichungskarte.tsx) nennen dieselbe Fundstelle.
 * Abhängigkeiten: i18n.
 */
import { t } from "../../../i18n/sprache";

/** Was die Fundstelle braucht: Eröffnung, Kapitel und Abbildung, soweit bekannt. */
export interface Fundstellenangaben {
  readonly eroeffnung: string | null;
  readonly kapitel: number | null;
  readonly abbildung: string | null;
}

/**
 * Die Fundstelle als Text: Eröffnung, Kapitel und Abbildung, soweit bekannt.
 * Beispiel: „Spanische Partie, Kapitel 2, Abb. 2.5“; ohne Abbildung „Spanische Partie, Kapitel 2“.
 */
export function fundstelleText(fund: Fundstellenangaben): string {
  const teile = [
    fund.eroeffnung,
    fund.kapitel !== null ? t("eigeneabweichung.kapitel", { kapitel: fund.kapitel }) : null,
    fund.abbildung !== null ? t("abbildung.titel", { nummer: fund.abbildung }) : null,
  ];
  return teile.filter((teil): teil is string => teil !== null).join(", ");
}
