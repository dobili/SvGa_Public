/**
 * Tönung nach der Spieluhr (Wunsch des Autors, 22.11.2026): Auf Außenkarten wird es morgens
 * dämmrig, abends warm, nachts dunkelblau; mittags gibt es keinen Schleier. Seit dem 30.11.2026
 * gleitet das Licht über die Stunden (tageslicht.ts): Ab dem Feierabend der Figuren sieht man
 * den Unterschied zum Mittag. Innenräume dezent, nachts nur etwas gedämpft; offene Hallen
 * (orte.json `offen`) wie draußen, etwas heller.
 *
 * Geschichte geht vor: Was Dialog, orte.json oder Szene festlegen (Nebel, Sepia, dunkel, die erste
 * Nacht …), gilt vor der Uhr. Reihenfolge: Dialogvariable `toenung.<karte>` („keine“ hebt auf),
 * dann ein Licht aus orte.json, dann die Tönung der Szene, dann die Uhr. `licht: tag` in orte.json
 * heißt hier „kein besonderes Licht“: Dann gilt die Uhr. `dunst` ist Wetter bei Tag (Zedernpfad,
 * Riesenbäume, Befund vom 22.12.2026: um 22 Uhr heller als mittags), `nebel` ebenso (Steinbruch und Bayou, Nachtblick 26.12.2026: um 22 Uhr
 * taghell): Sobald die Uhr Abend oder Nacht
 * sagt, gilt die Uhr. Erinnerungen (Ambroses Zeit) bleiben ohne
 * Uhr. Die Tönungsschicht blendet beim Wechsel weich über (toenungsschicht.ts). Im Winter
 * (WINTERLICHT) dunkelt es früher (tageslicht.ts, lichtminute).
 * Rolle im Gesamtbild: gerufen beim Laden der Karte (useWeltladen.ts), bei Dialogwirkungen
 * (dialogwirkungen.ts) und beim Stundenwechsel (useSpieluhr.ts). Abhängigkeiten: toenung.ts,
 * regeln/spieluhr.ts.
 */
import { erfuellt } from "../regeln/bedingung";
import { spielminuteJetzt } from "../regeln/spieluhr";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { offenesLicht, tageslicht } from "./tageslicht";
import {
  istToenung,
  KEINE_TOENUNG,
  lichtAus,
  lichtAusOrten,
  toenungAusKarte,
  toenungsvariable,
  type Licht,
  type Lichtangabe,
  type Toenung,
} from "./toenung";

/** Karteneintrag aus orte.json: `offen` ist ein Innenraum ohne Wände (Pavillon von Riverton). */
interface Lichteintrag extends Lichtangabe {
  readonly kennung: string;
  readonly offen?: boolean;
}

/** Was von der Welt für die Tönung zählt. */
export interface Toenungswelt {
  readonly karte: object;
  readonly kennung: string;
  readonly innen: boolean;
  readonly erinnerung: boolean;
  readonly ort: { readonly karten: readonly Lichteintrag[] };
}

type Uhrstand = Pick<Abenteuerstand, "dialogvariablen" | "spieluhr">;

/**
 * Wann die Tage kurz sind: vom ersten Schnee (Kauf des Werks, Akt 2, kartenjahreszeit.ts) bis zum
 * Sommer in Desert Springs („Es ist Sommer, und du bist fünfzehn“, Aufbruch zum Highway). Dazwischen
 * liegen Januar in Ironwood und der Winter von Akt 3; im ganzen Land, auch im Süden.
 */
export const WINTERLICHT = "kaufGesehen und nicht highwayAufbruchGesehen";

/** Wetter bei Tag: Es weicht der Uhr, sobald es dunkel wird; Sepia, Nacht und Abend sind Erzählung. */
const WETTER: readonly Toenung[] = ["dunst", "nebel"];
/** Ab hier weicht das Wetter der Uhr. */
const DUNKLE_STUNDEN: readonly (Toenung | null)[] = ["abend", "nacht"];

/**
 * Das feste Licht aus orte.json oder Szene gegen das Licht der Uhr.
 * Beispiel: Dunst um 12 Uhr → Dunst, um 22 Uhr → Nacht; Nebel ebenso; Sepia um 22 Uhr → Sepia.
 * Sonderfall: Erinnerungen haben keine Uhr, dort bleiben auch Dunst und Nebel.
 */
function festesLicht(fest: Toenung, uhr: Licht, erinnerung: boolean): Licht {
  const dunkel = DUNKLE_STUNDEN.includes(uhr.toenung);
  return WETTER.includes(fest) && dunkel && !erinnerung ? uhr : lichtAus(fest);
}

/**
 * Das Licht, das jetzt gilt (Reihenfolge im Dateikopf): Tönung mit Namen und Schleier.
 * Beispiel: Maple Falls außen ohne Szenentönung um 22 Uhr → „nacht“; um 17 Uhr → „nachmittag“
 * mit dem Licht der Viertelstunde; Bayou um 12 Uhr → „nebel“, um 22 Uhr → „nacht“.
 */
export function lichtJetzt(w: Toenungswelt, stand: Uhrstand): Licht {
  const variablen = stand.dialogvariablen;
  const gesetzt = variablen[toenungsvariable(w.kennung)];
  if (gesetzt === KEINE_TOENUNG) return lichtAus(null);
  if (istToenung(gesetzt)) return lichtAus(gesetzt);
  const eintrag = w.ort.karten.find((x) => x.kennung === w.kennung);
  const [minute, winter] = [spielminuteJetzt(stand), erfuellt(WINTERLICHT, variablen)];
  const uhr = eintrag?.offen ? offenesLicht(minute, winter) : tageslicht(minute, w.innen, winter);
  const ausOrten = lichtAusOrten(eintrag, variablen);
  if (ausOrten) return festesLicht(ausOrten, uhr, w.erinnerung);
  const ausKarte = ausOrten === undefined ? toenungAusKarte(w.karte) : null;
  if (ausKarte) return festesLicht(ausKarte, uhr, w.erinnerung);
  if (w.erinnerung) return lichtAus(null);
  return uhr;
}

/** Nur der Name der Tönung, die jetzt gilt (für Tests und Hülle). Beispiel: 22 Uhr → „nacht“. */
export function toenungJetzt(w: Toenungswelt, stand: Uhrstand): Toenung | null {
  return lichtJetzt(w, stand).toenung;
}
