/**
 * Was eine Werkzeugkarte sagt und ob ihr Werkzeug in dieser Stellung überhaupt gilt.
 *
 * Rolle im Gesamtbild: Schicht zwischen den Werkzeugen des Buches (analyse/) und der Karte
 * (anbindung/kartenwirkungen.ts, werkzeugkarte). Rechnung, Satz und „Hier nicht“ sind dieselben wie
 * in der App (ui/werkzeuge/leerfall.ts, mitLeerfall); die Karte weicht nur im Umfang ab: Sie zeigt
 * keine Befundliste (Entscheidung vom 25.12.2026, Kartenprobe). Zwei Karten versprechen mehr als
 * das Fazit und holen es deshalb aus den Befunden: das Erkennungsbild den Plan, der
 * Endspielkompass die Regeln, zu denen in dieser Stellung etwas zu sehen ist.
 * Abhängigkeiten: ui/werkzeuge/leerfall.ts, schach/phase.ts, i18n, texte/texte.ts.
 */
import { aufzaehlung } from "../../analyse/texte";
import type { Werkzeugergebnis } from "../../analyse/werkzeug";
import { t, type Textschluessel } from "../../i18n/sprache";
import { phasenregel } from "../../schach/phase";
import type { Stellung } from "../../schach/stellung";
import { mitLeerfall } from "../../ui/werkzeuge/leerfall";
import { tSpiel } from "../texte/texte";

/** Das Ergebnis für die Karte und ob das Werkzeug gilt. */
export interface Werkzeugbefund {
  readonly ergebnis: Werkzeugergebnis;
  /** false: „Hier nicht“; die Karte bleibt dann ungespielt in der Hand. */
  readonly gilt: boolean;
}

/** Befund der Werkzeuge, die selbst sagen, dass sie hier nicht gelten (Turm, Matt, Bild). */
const KEINS = "keins";
/**
 * Werkzeuge, deren Leerfall eine echte Auskunft über die Stellung ist: „alle vier Faktoren gleich“,
 * „kein Warnsignal auf dem Brett“. Der Satz ist der der App, die Karte ist damit aber gespielt.
 */
const AUSKUNFT: ReadonlySet<string> = new Set(["k3-faktorenbilanz", "k7-warnsignale"]);

/**
 * Das Ergebnis eines Werkzeugs wie in der App, dazu ob es hier gilt.
 * Beispiel: Zielkompass im Endspiel → „Die Zielbilanz gilt in Eröffnung und Mittelspiel. Hier
 * nicht: Es ist Endspiel.“, gilt false; Warnsignale ohne Signal → gilt true.
 */
export function werkzeugbefund(roh: Werkzeugergebnis, stellung: Stellung): Werkzeugbefund {
  const ergebnis = mitLeerfall(roh, { stellung, regel: phasenregel(false) });
  const leer = ergebnis.status !== undefined && !AUSKUNFT.has(roh.werkzeug);
  return { ergebnis, gilt: !leer && !roh.befunde.some((b) => b.kennung === KEINS) };
}

/** Zeilen des Endspielkompasses, die nichts zur Stellung sagen: Diese Regel nennt die Karte nicht. */
const OHNE_AUSSAGE: readonly Textschluessel[] = [
  "regeln.r2.keine",
  "regeln.r3.geduld",
  "regeln.r3.geduldNah",
  "regeln.r4.gleich",
  "regeln.r5.aktiv",
  "regeln.r5.aktivKoenig",
  "regeln.r6.keiner",
];
/** Regel 1 nennt schon das Fazit („Der König kommt in 3 Zügen sicher nach e4“). */
const REGEL_1 = "regel1";

/** Endspielkompass: Regel 1 aus dem Fazit, dazu die Titel der Regeln mit einer Aussage. */
function regelsatz(e: Werkzeugergebnis): string {
  const stumm = new Set(OHNE_AUSSAGE.map((s) => t(s)));
  const weg = e.fazit === t("regeln.fazit") ? "" : e.fazit;
  const regeln = e.befunde
    .filter((b) => b.kennung !== REGEL_1 && b.zeilen.some((z) => !stumm.has(z)))
    // „Regel 4: Tausche klug“ → „Regel 4 (Tausche klug)“, damit die Aufzählung lesbar bleibt.
    .map((b) => b.titel.replace(/: (.*)$/, " ($1)"));
  if (regeln.length === 0) return weg || tSpiel("karte.endspielkompass.keine");
  const satz = tSpiel(weg ? "karte.endspielkompass.dazu" : "karte.endspielkompass.regeln", {
    regeln: aufzaehlung(regeln),
  });
  return weg ? `${weg} ${satz}` : satz;
}

/** Erkennungsbild: Name des Bildes und der Plan dazu. */
function bildsatz(e: Werkzeugergebnis): string {
  const plan = e.befunde.find((b) => b.kennung === "plan")?.zeilen[0];
  return plan ? `${e.fazit} ${plan}` : e.fazit;
}

/**
 * Der Satz der Karte zu einem Werkzeug, das hier gilt.
 * Beispiel: Erkennungsbild bei Lucena → „Lucena-Stellung: Die Standardstellung … Brückenbau: …“;
 * Endspielkompass mit Freibauer → „Achte hier auf Regel 6 (Rechne bis zur Umwandlung).“; jede andere
 * Karte → das Fazit des Werkzeugs.
 */
export function kartensatz(e: Werkzeugergebnis): string {
  if (e.werkzeug === "k8-regeln") return regelsatz(e);
  if (e.werkzeug === "k9-erkennungsbilder") return bildsatz(e);
  return e.fazit;
}
