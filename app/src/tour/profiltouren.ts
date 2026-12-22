/**
 * Touren des Profils: die Übersicht und je Unterseite eine.
 *
 * Rolle im Gesamtbild: Seit dem Umbau des Profils (22.12.2026) stehen die Karten auf Unterseiten;
 * ihre Erklärungen sind mit ihnen umgezogen. Die Kennungen sind die der Bildschirme
 * (ui/komponenten/profilseiten/kennungen.ts). Karten, die es noch nicht gibt (Ziele, Rückblicke,
 * Fundstücke) oder die zugeklappt sind, überspringt die Tour.
 * Abhängigkeiten: touren.ts (nur Typen), kennungen.ts (nur Typ), i18n (Schlüssel).
 */
import type { Textschluessel } from "../i18n/sprache";
import type { Profilseite } from "../ui/komponenten/profilseiten/kennungen";
import type { Tour, Tourschritt } from "./touren";

/** Schritt mit Ziel; fehlt das Ziel, entfällt er. */
function ziel(kennung: string, text: Textschluessel): Tourschritt {
  return { ziel: kennung, ersatzMitte: false, text };
}

/** Schritt, der auch ohne Ziel erscheint (in der Mitte): So bleibt keine Tour leer. */
function immer(kennung: string, text: Textschluessel): Tourschritt {
  return { ziel: kennung, ersatzMitte: true, text };
}

/** Die Touren, nach Kennung. */
export const PROFILTOUREN: Readonly<Record<Profilseite | "ich", Tour>> = {
  ich: {
    titel: "tour.titel.ich",
    schritte: [
      ziel("profil-karte", "tour.ich.profilkarte"),
      ziel("profil-einstellungen", "einstellungenneu.tour.einstieg"),
      ziel("profil-weitergeben", "tour.ich.weitergeben"),
      ziel("profil-wertung-kurz", "tour.profil.wertung"),
      ziel("profil-stufe", "tour.profil.stufe"),
      ziel("profil-zeile-wertung", "tour.profil.zeileWertung"),
      ziel("profil-zeile-erfolge", "tour.profil.zeileErfolge"),
      ziel("profil-zeile-rekorde", "tour.profil.zeileRekorde"),
      ziel("profil-zeile-weg", "tour.profil.zeileWeg"),
      ziel("profil-zeile-aussehen", "tour.profil.zeileAussehen"),
      ziel("profil-botalbum", "tour.profil.zeileBotalbum"),
      ziel("profil-zeile-partien", "tour.profil.zeilePartien"),
    ],
  },
  "profil-wertung": {
    titel: "profilseiten.wertung",
    schritte: [
      immer("einstellungen-wertung", "tour.ich.wertung"),
      ziel("spielen-spielstaerke", "tour.spielen.spielstaerke"),
      ziel("profil-taktikwertung", "tour.profil.taktikwertung"),
    ],
  },
  "profil-erfolge": {
    titel: "profilseiten.erfolge",
    schritte: [
      immer("profil-klappen", "tour.ich.klappen"),
      ziel("profil-erfolge", "tour.ich.erfolge"),
      ziel("profil-themen", "tour.ich.themen"),
      ziel("profil-fundstuecke", "tour.ich.fundstuecke"),
    ],
  },
  "profil-rekorde": {
    titel: "profilseiten.rekorde",
    schritte: [
      immer("profil-rekorde", "tour.ich.rekorde"),
      ziel("profil-ziele", "tour.ich.ziele"),
      ziel("profil-rueckblicke", "tour.ich.rueckblicke"),
    ],
  },
  "profil-weg": {
    titel: "profilseiten.weg",
    schritte: [
      immer("profil-lernpfad", "tour.ich.lernpfad"),
      ziel("einstellungen-fortschritt", "tour.ich.fortschritt"),
    ],
  },
  "profil-aussehen": {
    titel: "profilseiten.aussehen",
    schritte: [immer("profil-extras", "tour.ich.extras")],
  },
  "profil-partien": {
    titel: "profilseiten.partien",
    schritte: [
      immer("spielen-partien", "tour.spielen.partien"),
      ziel("spielen-filter", "tour.spielen.filter"),
    ],
  },
};

const KENNUNGEN = Object.keys(PROFILTOUREN) as (Profilseite | "ich")[];

/** Die Tour zu einer Unterseite des Profils, sonst null. Beispiel: „profil-weg“ → „profil-weg“. */
export function profiltour(kennung: string): Profilseite | null {
  const tour = KENNUNGEN.find((k) => k === kennung);
  return tour === undefined || tour === "ich" ? null : tour;
}
