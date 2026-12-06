/**
 * Hilfen der Gegnerwahl ohne Oberfläche: Adresse eines Porträts und die offenen Stufen beim
 * ersten Zeigen (Gegnerstufen.tsx).
 * Abhängigkeiten: engine/gegner.ts, engine/stufen.ts.
 */
import { gegnerVon, istSpassbot, klasseVon } from "../../../engine/gegner";
import { STUFEN, type Stufennummer } from "../../../engine/stufen";

/** Die Nummern aller Stufen (seit 0.2.117 eins bis zehn). */
export const STUFENNUMMERN: readonly Stufennummer[] = STUFEN.map((s) => s.nummer);
/** Schlüssel der Gruppe „Zum Spaß“ im Merker der offenen Gruppen (0.2.88, vor Stufe 1). */
export const SPASSGRUPPE = 0;
/** Ordner der Porträts zur Wahl (app/public/gegner/wahl-NN.svg, skripte/erzeuge-portraetwahl.mjs). */
const PORTRAETS = "gegner/";
/**
 * Ordner der Pixelporträts der vorgefertigten Bots (Wunsch des Autors, 6.12.2026): je Bot
 * `gegner/bots/<kennung>.png`, 144 × 144 Pixel, nach seinem Porträt im Schach-Abenteuer feiner
 * gezeichnet, mit einem Gesichtsausdruck nach seiner Persönlichkeit.
 */
const BOTPORTRAETS = "gegner/bots/";
/**
 * Bots, deren Pixelporträt noch fehlt (die Gemini-Schnittstelle war am 6.12.2026 an der
 * Ausgabengrenze): Sie zeigen bis dahin ihr Bild aus dem Baukasten. Die Liste schrumpft nur.
 */
export const NOCH_OHNE_PIXELPORTRAET: ReadonlySet<string> = new Set([
  "amaya",
  "frau-wagner",
  "fiona",
  "juna",
  "doktor-falk",
  "gm-novak",
  "trainer-maier",
  "im-becker",
  "wgm-tanaka",
  "frau-prof-reich",
  "gm-okoro",
  "im-lindgren",
  "ole",
  "mats",
  "arjun",
  "nora",
  "melek",
  "tarik",
  "bastian",
  "oma-ilse",
  "fm-duarte",
  "im-kraft",
  "opa-walter",
  "wim-okafor",
  "frau-hoffmann",
  "gm-ivanova",
  "gm-berglund",
  "herr-yilmaz",
  "kiki",
  "onkel-otto",
  "tante-hilde",
  "bodo",
]);

/**
 * Adresse des Porträts: für einen vorgefertigten Bot sein Pixelporträt, sonst das Porträt zur
 * Wahl mit dieser Kennung (eigene Bots, Nachschlagen).
 * Beispiel: "oma-erna" → …/gegner/bots/oma-erna.png; "wahl-07" → …/gegner/wahl-07.svg.
 */
export function portraet(kennung: string): string {
  const bot = gegnerVon(kennung);
  if (bot && !NOCH_OHNE_PIXELPORTRAET.has(kennung)) {
    return `${import.meta.env.BASE_URL}${BOTPORTRAETS}${kennung}.png`;
  }
  return `${import.meta.env.BASE_URL}${PORTRAETS}${bot?.portraet ?? kennung}.svg`;
}

/**
 * Die offenen Stufen beim ersten Zeigen: aus dem Merker, sonst die Stufe des gewählten Gegners
 * (bei einem Spaß-Bot die Gruppe „Zum Spaß“, Schlüssel 0).
 * Beispiel: Merker „0,2,5“ → Spaß, Stufen 2 und 5 offen; kein Merker, Gegner Timo (Gruppe 4) → Stufe 4.
 */
export function offeneStufenAnfangs(merker: string | null, bot: string | null): Set<number> {
  if (merker !== null) {
    return new Set(
      merker
        .split(",")
        // Leere Teile fallen weg: Number("") wäre 0, der Schlüssel der Spaß-Gruppe.
        .filter((teil) => teil.trim() !== "")
        .map(Number)
        .filter((n) => n === SPASSGRUPPE || STUFENNUMMERN.some((s) => s === n)),
    );
  }
  const gewaehlt = gegnerVon(bot);
  if (!gewaehlt) return new Set();
  return new Set([istSpassbot(gewaehlt) ? SPASSGRUPPE : klasseVon(gewaehlt).nummer]);
}
