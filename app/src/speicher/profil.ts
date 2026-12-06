/**
 * Das eigene Spielerprofil: ein Name und ein Porträt, beides freiwillig (Wunsch des Autors vom
 * 25.10.2026).
 *
 * Rolle im Gesamtbild: Oben auf der Profilseite, an der eigenen Seite der Partie, in der
 * Partienliste und als eigener Name im PGN steht dann der Leser mit Bild und Namen statt „Du“.
 * Das Porträt ist eines aus der Sammlung (engine/portraetwahl.ts, dieselbe wie für eigene Bots,
 * Wunsch des Autors vom 6.12.2026) oder das eines besiegten Bots (engine/bildkennung.ts). Selbst gebaute Porträts aus dem früheren Baukasten fallen
 * beim Laden weg (Beta: Speicherformat darf sich ändern); Porträts der früheren Liste
 * (wahl-01 bis wahl-30) gehen auf ein ähnliches der Sammlung über.
 * Zusätzliches Feld der Nutzerdaten wie „zugErraten“, ohne neue Formatversion: Fehlt
 * es, gibt es kein Profil.
 * Abhängigkeiten: engine/portraetwahl.ts, engine/bildkennung.ts.
 */
import { bildkennungAus, type Bildkennung } from "../engine/bildkennung";
import { istPortraetwahl, type Portraetkennung } from "../engine/portraetwahl";

/** Längster Name (wie bei eigenen Bots, speicher/gegner.ts). */
export const MAX_PROFILNAME = 24;

export interface Profilbild {
  readonly art: "wahl";
  readonly kennung: Bildkennung;
}

export interface Spielerprofil {
  /** Leer: kein Name, die App sagt „Du“. */
  readonly name: string;
  readonly bild: Profilbild | null;
}

/** Kein Profil angelegt: ohne Namen und ohne Porträt (die App zeigt dann „Du“). */
export const LEERES_PROFIL: Spielerprofil = { name: "", bild: null };

type Roh = Record<string, unknown>;

function istObjekt(wert: unknown): wert is Roh {
  return typeof wert === "object" && wert !== null && !Array.isArray(wert);
}

/** Ein Porträt aus Rohdaten; ungültig (fremde Kennung, früher selbst gebaut) ergibt null. */
function bildAus(roh: unknown): Profilbild | null {
  if (!istObjekt(roh) || roh.art !== "wahl") return null;
  const kennung = bildkennungAus(roh.kennung);
  return kennung ? { art: "wahl", kennung } : null;
}

/**
 * Das Profil aus Rohdaten (Speicher und Sicherung); fehlt es oder ist es kaputt, das leere.
 * Beispiel: { name: "  Dana  ", bild: { art: "wahl", kennung: "bild-007" } } → Name „Dana“.
 */
export function profilAus(roh: unknown): Spielerprofil {
  if (!istObjekt(roh)) return LEERES_PROFIL;
  const name = typeof roh.name === "string" ? roh.name.trim().slice(0, MAX_PROFILNAME) : "";
  return { name, bild: bildAus(roh.bild) };
}

/** Ordner der Porträtsammlung unter der Basisadresse der App. */
export const SAMMLUNGSORDNER = "gegner/sammlung/";

/**
 * Adresse eines Porträts der Sammlung für ein img.
 * Beispiel: ("bild-007", "/app/") → "/app/gegner/sammlung/bild-007.png".
 */
export function sammlungsadresse(kennung: Portraetkennung, basis: string): string {
  return `${basis}${SAMMLUNGSORDNER}${kennung}.png`;
}

/** Ordner der Pixelporträts der vorgefertigten Bots unter der Basisadresse der App. */
export const BOTBILDORDNER = "gegner/bots/";

/**
 * Das Bild als Adresse für ein img: Datei der Sammlung oder Porträt eines besiegten Bots.
 * Beispiel: "bild-007" → "/app/gegner/sammlung/bild-007.png"; "tom" → "/app/gegner/bots/tom.png".
 */
export function bildadresse(bild: Profilbild, basis: string): string {
  if (istPortraetwahl(bild.kennung)) return sammlungsadresse(bild.kennung, basis);
  return `${basis}${BOTBILDORDNER}${bild.kennung}.png`;
}
