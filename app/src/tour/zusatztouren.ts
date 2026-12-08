/**
 * Touren weiterer Bildschirme der Ansicht „zusatz“: Drucken, Steckbrief, Kapiteltest, Bot-Album.
 *
 * Rolle im Gesamtbild: Prüfung der Tour (Wunsch des Autors, 8.12.2026: „die Tour auf allen Seiten
 * auf den neuesten Stand“). Diese Bildschirme kamen Anfang Dezember dazu und hatten keinen
 * Rundgang. Eigene Datei, damit touren.ts unter 400 Zeilen bleibt; die Kennungen der Touren sind
 * die Kennungen der Bildschirme in app/zusatzansichten.ts (zusatztouren.test.ts vergleicht sie
 * mit den Konstanten, ohne deren Bildschirme hier zu laden).
 * Bewusst ohne Tour: Fundstückalbum, Rückblick, Fallenchecks, Zielpartie, Herausforderung,
 * Nächster Schritt (je eine Erklärung auf der Seite genügt) und die Vollbilder des Abenteuers.
 * Abhängigkeiten: touren.ts (nur Typen), i18n (Schlüssel).
 */
import type { Textschluessel } from "../i18n/sprache";
import type { Tour, Tourschritt } from "./touren";

/** Kennungen der Touren und zugleich der Bildschirme. */
export type Zusatztour = "druck" | "steckbrief" | "kapiteltest" | "botalbum";

/** Schritt mit Ziel; fehlt das Ziel, steht der Text in der Mitte. */
function am(ziel: string, text: Textschluessel): Tourschritt {
  return { ziel, ersatzMitte: true, text };
}

/** Die Touren der Bildschirme, nach Kennung. */
export const ZUSATZTOUREN: Readonly<Record<Zusatztour, Tour>> = {
  // Arbeitsblatt drucken (5.12.2026): Auswahl, Knöpfe, Vorschau von oben nach unten.
  druck: {
    titel: "tour.titel.druck",
    schritte: [
      am("druck-auswahl", "tour.druck.auswahl"),
      am("druck-knoepfe", "tour.druck.drucken"),
      am("druck-vorschau", "tour.druck.vorschau"),
    ],
  },
  steckbrief: {
    titel: "tour.titel.steckbrief",
    schritte: [
      am("steckbrief-inhalt", "tour.steckbrief.inhalt"),
      am("gabel-knopf", "tour.steckbrief.variante"),
    ],
  },
  // Kapiteltest (6.12.2026): Einstieg mit Regeln, nach dem Test die Karten aus den Fehlern.
  kapiteltest: {
    titel: "tour.titel.kapiteltest",
    schritte: [
      am("kapiteltest-einstieg", "tour.kapiteltest.einstieg"),
      am("kapiteltest-karten", "tour.kapiteltest.karten"),
    ],
  },
  // Bot-Album (6.12.2026): das Gitter, dann das Blatt eines Bots (erst nach einem Tipp sichtbar).
  botalbum: {
    titel: "tour.titel.botalbum",
    schritte: [
      am("botalbum-gitter", "tour.botalbum.gitter"),
      { ziel: null, ersatzMitte: true, text: "tour.botalbum.blatt" },
    ],
  },
};

const KENNUNGEN = Object.keys(ZUSATZTOUREN) as Zusatztour[];

/** Die Tour zu einem dieser Bildschirme, sonst null. Beispiel: „druck“ → „druck“. */
export function zusatzbildschirmtour(kennung: string): Zusatztour | null {
  return KENNUNGEN.find((k) => k === kennung) ?? null;
}
