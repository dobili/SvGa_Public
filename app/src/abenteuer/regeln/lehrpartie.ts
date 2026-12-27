/**
 * Lehrpartie einer Variante (Idee des Autors, 27.12.2026): Bei der ersten Begegnung mit einer
 * Variante schont die Figur den Leser, „weil du ja noch lernen musst“.
 *
 * Ink ruft `beginneLehrpartie("cedarCreek.atomschach")` statt `beginnePartie(…)`: dieselbe
 * Begegnung, dasselbe Brett, aber ein Gegner, der die Partie zum Leser kippen lässt
 * (spiel/varianten/lehrpartie.ts). Danach läuft der gewohnte `danach`-Knoten; er erkennt sie an
 * `lehrpartieGespielt` und liest den Ausgang aus `lehrpartieAusgang`, die Art des Endes aus
 * `lehrpartieEnde` (nach dem Aufgeben passt „Er ist im Schlaf gewandert“ nicht).
 *
 * Warum eigene Variablen statt `ausgang…`: Quests gelten als erledigt, sobald die Ausgangsvariable
 * passt (regeln/quests.ts); das Drachenfest wäre sonst mit einer geschenkten Partie gewonnen.
 * Warum kein Protokoll: Sonst wären die Münzen des ersten echten Siegs gegen diese Person
 * verbraucht, und eine der fünf Partien der Eingewöhnung (varianteneingewoehnung.ts) auch.
 * Abhängigkeiten: regeln/gegnerstaerke.ts, schnittstelle/partie.ts, schnittstelle/spielstand.ts.
 */
import type { Partieauftrag, Partieergebnis } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { gerechneteStaerke } from "./gegnerstaerke";

/** Ink-Variable: Die gerade beendete Partie war eine Lehrpartie (bis zur nächsten Partie). */
export const LEHRPARTIE_GESPIELT = "lehrpartieGespielt";
/** Ink-Variable: ihr Ausgang („sieg“, „remis“, „niederlage“, „abgebrochen“). */
export const LEHRPARTIE_AUSGANG = "lehrpartieAusgang";
/** Ink-Variable: Art des Endes wie `ende…` („matt“, „aufgabe“, „patt“, „variante“ …), sonst leer. */
export const LEHRPARTIE_ENDE = "lehrpartieEnde";

/** Zeichen in der Kennung des Versuchs, nach dem „#“: „cedarCreek.atomschach#lehre-m3k9“. */
const ZEICHEN = "#lehre-";
/**
 * Zielstärke, wo der schonende Gegner nicht spielt (Ente, Nebel, Tandem, Blindschach, Gehör,
 * Schach960 haben eigene Bots): die Stufe der ersten Schritte, meist zufällige Züge.
 */
export const LEHR_ELO = 400;

/** Gehört die Kennung eines Versuchs zu einer Lehrpartie? */
export function istLehrpartie(kennung: string): boolean {
  return kennung.includes(ZEICHEN);
}

/**
 * Macht aus dem Auftrag einer Begegnung die Lehrpartie: gleiche Figur und gleiches Brett, feste
 * niedrige Stärke ohne Zustand und Aufschläge, keine Uhr, zählt für nichts.
 * Beispiel: Dex im Atomschach (Ziel 620) → Ziel 400, `lehrpartie`, Kennung „…#lehre-m3k9“.
 */
export function alsLehrpartie(auftrag: Partieauftrag): Partieauftrag {
  const zustand = { haeufigkeitsfaktor: 1, grund: null, analysiert: false, ueberheblich: 1 };
  const staerke = gerechneteStaerke({ staerke: { art: "fest", elo: LEHR_ELO } }, zustand, {
    aktuell: null,
    eingang: null,
  });
  return {
    ...auftrag,
    kennung: auftrag.kennung.replace("#", ZEICHEN),
    zustand,
    staerke,
    uhr: null,
    zeitwahl: false,
    zaehltFuerApp: false,
    lehrpartie: true,
  };
}

/** Der Rückweg einer Lehrpartie: Partie beendet, drei Variablen für den Dialog, sonst nichts. */
export function lehrrueckweg(
  stand: Abenteuerstand,
  ergebnis: Pick<Partieergebnis, "kennung" | "ausgang" | "ende">,
): { readonly stand: Abenteuerstand; readonly nadel: null; readonly begegnung: string } {
  return {
    begegnung: ergebnis.kennung.split("#")[0] ?? "",
    nadel: null,
    stand: {
      ...stand,
      laufendePartie: null,
      laufendeWertung: null,
      partiekarten: null,
      dialogvariablen: {
        ...stand.dialogvariablen,
        [LEHRPARTIE_GESPIELT]: true,
        [LEHRPARTIE_AUSGANG]: ergebnis.ausgang,
        [LEHRPARTIE_ENDE]: ergebnis.ende?.art ?? "",
      },
    },
  };
}

/**
 * Die Lehrpartie wurde nicht zu Ende gespielt: Kartenfenster geschlossen oder über „Zurück“
 * verlassen und „Aufgeben und hierbleiben“ gewählt. Der Dialog bietet sie dann wieder an
 * („abgebrochen“); wer in der Partie aufgibt, hat sie dagegen verloren (`lehrpartieEnde` „aufgabe“).
 * Beispiel: lehrabbruch(stand, "wegMapleCedar.drache#lehre-m3k9") → lehrpartieAusgang „abgebrochen“.
 */
export function lehrabbruch(stand: Abenteuerstand, kennung: string): Abenteuerstand {
  return lehrrueckweg(stand, { kennung, ausgang: "abgebrochen", ende: null }).stand;
}

/** Nach einer gewöhnlichen Partie gilt die letzte nicht mehr als Lehrpartie. */
export function ohneLehrvariablen(stand: Abenteuerstand): Abenteuerstand {
  if (!stand.dialogvariablen[LEHRPARTIE_GESPIELT]) return stand;
  const dialogvariablen = { ...stand.dialogvariablen, [LEHRPARTIE_GESPIELT]: false };
  return { ...stand, dialogvariablen };
}
