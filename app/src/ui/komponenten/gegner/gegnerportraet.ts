/**
 * Hilfen der Gegnerwahl ohne Oberfläche: Adresse eines Porträts und die offenen Stufen beim
 * ersten Zeigen (Gegnerstufen.tsx).
 * Abhängigkeiten: engine/gegner.ts, engine/portraetwahl.ts, engine/stufen.ts, speicher/profil.ts.
 */
import { gegnerVon, istSpassbot, klasseVon } from "../../../engine/gegner";
import { istPortraetwahl } from "../../../engine/portraetwahl";
import { STUFEN, type Stufennummer } from "../../../engine/stufen";
import { sammlungsadresse } from "../../../speicher/profil";

/** Die Nummern aller Stufen (seit 0.2.117 eins bis zehn). */
export const STUFENNUMMERN: readonly Stufennummer[] = STUFEN.map((s) => s.nummer);
/** Schlüssel der Gruppe „Zum Spaß“ im Merker der offenen Gruppen (0.2.88, vor Stufe 1). */
export const SPASSGRUPPE = 0;
/** Ordner der früheren Baukastenbilder der Bots (app/public/gegner/<name>.svg), Rückfall. */
const PORTRAETS = "gegner/";
/**
 * Ordner der Pixelporträts der vorgefertigten Bots (Wunsch des Autors, 6.12.2026): je Bot
 * `gegner/bots/<kennung>.png`, 144 × 144 Pixel, nach seinem Porträt im Schach-Abenteuer feiner
 * gezeichnet, mit einem Gesichtsausdruck nach seiner Persönlichkeit.
 */
const BOTPORTRAETS = "gegner/bots/";
/**
 * Adresse des Porträts: für einen vorgefertigten Bot sein Pixelporträt, für ein Porträt der
 * Sammlung (eigene Bots, Profil) dessen Datei.
 * Beispiel: "oma-erna" → …/gegner/bots/oma-erna.png; "bild-007" → …/gegner/sammlung/bild-007.png.
 */
export function portraet(kennung: string): string {
  if (istPortraetwahl(kennung)) return sammlungsadresse(kennung, import.meta.env.BASE_URL);
  const bot = gegnerVon(kennung);
  if (bot) return `${import.meta.env.BASE_URL}${BOTPORTRAETS}${kennung}.png`;
  return `${import.meta.env.BASE_URL}${PORTRAETS}${kennung}.svg`;
}

/**
 * Die offenen Stufen beim ersten Zeigen: die aus dem Merker und immer die Stufe des gewählten oder
 * vorgeschlagenen Gegners (bei einem Spaß-Bot die Gruppe „Zum Spaß“, Schlüssel 0). Bis zum
 * 22.12.2026 galt mit Merker nur er: Dann stand Stufe 1 offen, obwohl Stufe 6 vorgeschlagen war.
 * Beispiel: Merker „0,2,5“ → Spaß, Stufen 2 und 5 offen; Gegner Timo (Gruppe 4) → dazu Stufe 4.
 */
export function offeneStufenAnfangs(merker: string | null, bot: string | null): Set<number> {
  const offen = new Set(
    (merker ?? "")
      .split(",")
      // Leere Teile fallen weg: Number("") wäre 0, der Schlüssel der Spaß-Gruppe.
      .filter((teil) => teil.trim() !== "")
      .map(Number)
      .filter((n) => n === SPASSGRUPPE || STUFENNUMMERN.some((s) => s === n)),
  );
  const gewaehlt = gegnerVon(bot);
  if (gewaehlt) offen.add(istSpassbot(gewaehlt) ? SPASSGRUPPE : klasseVon(gewaehlt).nummer);
  return offen;
}
