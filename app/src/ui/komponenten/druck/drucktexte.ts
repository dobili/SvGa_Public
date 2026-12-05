/**
 * Texte des Arbeitsblattes: Überschrift, Kopf je Aufgabe, Namen der Taktikthemen.
 *
 * Rolle im Gesamtbild: Funktion C „Druckansicht“. Kleine Textfunktionen ohne React, damit sie
 * sich testen lassen und Auswahl, Blatt und Bildschirm dieselben Namen benutzen.
 * Abhängigkeiten: druck/arbeitsblatt.ts, druck/druckwahl.ts (Typen), training/taktiktrainer.ts
 * (Typ), i18n.
 */
import type { Blattaufgabe } from "../../../druck/arbeitsblatt";
import type { Druckwahl } from "../../../druck/druckwahl";
import { t } from "../../../i18n/sprache";
import type { Taktikthema } from "../../../training/taktiktrainer";

/**
 * Name eines Themas des Taktiktrainers, wie auf seiner Startkarte.
 *
 * Beispiel: „spiess“ → „Spieß“, „gemischt“ → „Gemischt“.
 */
export function themenname(thema: Taktikthema): string {
  if (thema === "gemischt") return t("taktiktrainer.gemischt");
  if (thema === "mattbilder") return t("taktiktrainer.mattbilder");
  return t(`taktiktrainer.motiv.${thema}`);
}

/**
 * Die Überschrift des Blattes.
 *
 * Beispiele: Abbildungen aus Abschnitt 5.2 → „Abbildungen aus Abschnitt 5.2“; Übungen aus
 * Kapitel 7 → „Übungen aus Kapitel 7“; Taktik zum Spieß → „Taktikaufgaben: Spieß“.
 */
export function ueberschrift(wahl: Druckwahl): string {
  if (wahl.quelle === "taktik") return t("druck.kopf.taktik", { thema: themenname(wahl.thema) });
  if (wahl.quelle === "uebungen") return t("druck.kopf.uebungen", { kapitel: wahl.kapitel });
  return wahl.abschnitt
    ? t("druck.kopf.abschnitt", { abschnitt: wahl.abschnitt })
    : t("druck.kopf.abbildungen", { kapitel: wahl.kapitel });
}

/**
 * Die Kopfzeile einer Aufgabe: laufende Nummer, dann Übung und Abbildung des Buches.
 *
 * Beispiele: 3, Übung 23 mit Abb. 5.45 → „3. Übung 23 · Abb. 5.45“; Lichess-Aufgabe →
 * „5. Lichess“. Sonderfall: ohne jede Angabe nur die Nummer („4.“).
 */
export function aufgabenkopf(nummer: number, aufgabe: Blattaufgabe): string {
  const teile = [
    aufgabe.uebung !== null ? t("druck.uebung", { nummer: aufgabe.uebung }) : null,
    aufgabe.abbildung !== null ? t("abbildung.titel", { nummer: aufgabe.abbildung }) : null,
    aufgabe.lichess ? t("druck.lichess") : null,
  ].filter((teil): teil is string => teil !== null);
  return teile.length > 0 ? `${nummer}. ${teile.join(" · ")}` : `${nummer}.`;
}
