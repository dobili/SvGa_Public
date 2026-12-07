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
 * Seit 7.12.2026 auch ein eigenes Bild (Wunsch des Autors): auf dem Gerät quadratisch
 * zugeschnitten und auf EIGENES_BILD_SEITE Bildpunkte verkleinert (ui/profil/eigenesBild.ts), als
 * JPEG-Daten-URL direkt in den Nutzerdaten. So kommt es ohne eigene Ablage in die Sicherungsdatei
 * und verlässt das Gerät nie; größer als EIGENES_BILD_HOECHSTENS Zeichen wird es nicht gelesen.
 * Zusätzliches Feld der Nutzerdaten wie „zugErraten“, ohne neue Formatversion: Fehlt
 * es, gibt es kein Profil.
 * Abhängigkeiten: engine/portraetwahl.ts, engine/bildkennung.ts.
 */
import { bildkennungAus, type Bildkennung } from "../engine/bildkennung";
import { istPortraetwahl, type Portraetkennung } from "../engine/portraetwahl";

/** Längster Name (wie bei eigenen Bots, speicher/gegner.ts). */
export const MAX_PROFILNAME = 24;

/** Seitenlänge des eigenen Bildes in Bildpunkten: scharf auch groß im Profilkopf auf dem Handy. */
export const EIGENES_BILD_SEITE = 256;
/** Längste Daten-URL eines eigenen Bildes in Zeichen (rund 150 KB; üblich sind 15 bis 30 KB). */
export const EIGENES_BILD_HOECHSTENS = 200_000;
/** So beginnt ein gültiges eigenes Bild (die App schreibt nur JPEG). */
const EIGENES_BILD_ANFANG = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;

/** Ein Porträt aus der Sammlung oder das Porträt eines besiegten Bots. */
export interface Wahlbild {
  readonly art: "wahl";
  readonly kennung: Bildkennung;
}

/** Ein eigenes Bild des Lesers als Daten-URL (seit 7.12.2026). */
export interface EigenesBild {
  readonly art: "eigen";
  readonly daten: string;
}

export type Profilbild = Wahlbild | EigenesBild;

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

/**
 * Ist das eine gültige Daten-URL für ein eigenes Bild? Beispiel: "data:image/jpeg;base64,/9j/…" → ja;
 * "https://…" oder zu lang → nein (fremde Adressen lädt die App nie).
 */
export function istEigenesBild(daten: unknown): daten is string {
  return (
    typeof daten === "string" &&
    daten.length <= EIGENES_BILD_HOECHSTENS &&
    EIGENES_BILD_ANFANG.test(daten)
  );
}

/** Ein Porträt aus Rohdaten; ungültig (fremde Kennung, früher selbst gebaut) ergibt null. */
function bildAus(roh: unknown): Profilbild | null {
  if (!istObjekt(roh)) return null;
  if (roh.art === "eigen")
    return istEigenesBild(roh.daten) ? { art: "eigen", daten: roh.daten } : null;
  if (roh.art !== "wahl") return null;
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
 * Das Bild als Adresse für ein img: Datei der Sammlung, Porträt eines besiegten Bots oder die
 * Daten-URL des eigenen Bildes.
 * Beispiel: "bild-007" → "/app/gegner/sammlung/bild-007.png"; "tom" → "/app/gegner/bots/tom.png".
 */
export function bildadresse(bild: Profilbild, basis: string): string {
  if (bild.art === "eigen") return bild.daten;
  if (istPortraetwahl(bild.kennung)) return sammlungsadresse(bild.kennung, basis);
  return `${basis}${BOTBILDORDNER}${bild.kennung}.png`;
}
