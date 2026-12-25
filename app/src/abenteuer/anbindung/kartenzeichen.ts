/**
 * Alle Zeichen einer Karte im Spiel: was jede Spielkarte auf dem Brett markieren kann, mit
 * Stichwort, und was jede Kennung bedeutet („W4“, „I“, „3x!“, „!“).
 *
 * Rolle im Gesamtbild: Wunsch des Autors (10.12.2026): „bei allen Karten, die man ausspielen kann,
 * die irgendwas markieren auf dem Feld … sind die ausreichend erläutert für jemanden, der das Buch
 * nicht hat“; das Spiel muss auch ohne Buch verständlich sein. Die Kartenlehre erklärte bis dahin
 * nur die Zeichen ihres Beispielbretts (Sieben Warnsignale: W1, W2, W6 von sieben), und am Brett
 * der Partie stand gar keine Erklärung. Dieses Modul liefert beides:
 * - `kartenzeichen`: die vollständige Erklärung einer Karte für die letzte Seite der Kartenlehre;
 * - `spielquelle`: die Quelle, aus der die Partie erklärt, was gerade am Brett steht
 *   (anbindung/Brettzeichen.tsx).
 * Werkzeugkarten nehmen die Zeichenreihe ihres Werkzeugs (ui/werkzeuge/legenden.ts, dieselbe wie
 * in der App) und alle Kennungen, die es schreiben kann (ui/werkzeuge/kennungen.ts); Karten mit
 * eigener Anzeige (Fingerzeig, Flüstern, Gefahrenradar, Was droht?) haben ihre Liste hier, passend
 * zu anbindung/kartenwirken.ts und kartenwirkungen.ts. Der Dauertest kartenspielzeichen.test.ts
 * prüft, dass jedes Zeichen, das eine Karte im Spiel setzt, hier erklärt ist.
 * Abhängigkeiten: anbindung/zeichenerklaerung.ts, ui/werkzeuge/legenden.ts,
 * ui/werkzeuge/kennungen.ts, schnittstelle/karten.ts (Typen), i18n, texte/texte.ts.
 */
import { istTextschluessel, t, type Textwerte } from "../../i18n/sprache";
import { alleKennungen, type Kennungseintrag } from "../../ui/werkzeuge/kennungen";
import {
  legendenreihe,
  type Legendenfarbe,
  type Legendenzeichen,
} from "../../ui/werkzeuge/legenden";
import type { Kartenwirkung } from "../schnittstelle/karten";
import { tSpiel } from "../texte/texte";
import type { Zeichenerklaerung, Zeichenquelle, Zeichenzeile } from "./zeichenerklaerung";

/** Eine Gruppe der vollständigen Erklärung: bei Karten mit Auswahl je Werkzeug eine mit Titel. */
export interface Zeichengruppe {
  readonly titel: string | null;
  readonly erklaerung: Zeichenerklaerung;
}

/** Ein Zeichen einer Karte ohne Werkzeug: Art, Farbe und Spieltext des Stichworts. */
interface Kartenzeichen {
  readonly zeichen: Legendenzeichen;
  readonly farbe: Legendenfarbe;
  readonly text: string;
}

/** Das Ausrufezeichen des Gefahrenradars (anbindung/gefahrenradar.ts). */
const GEFAHRZEICHEN = "!";

/**
 * Was Karten ohne Werkzeug im Spiel setzen, je Wirkung (anbindung/kartenwirken.ts, kartenbild):
 * Fingerzeig das Startfeld des besten Zuges, Flüstern die besten Züge, Mentor-Zug seinen Zug, Gefahrenradar rote Felder
 * mit „!“, Was droht? die Drohung rot oder den ruhigen Plan blau. Die Waage zeigt nichts.
 */
const ANZEIGEN: Partial<Record<Kartenwirkung["art"], readonly Kartenzeichen[]>> = {
  fingerzeig: [{ zeichen: "feld", farbe: "gold", text: "kartenzeichen.fingerzeig.feldGold" }],
  fluestern: [{ zeichen: "pfeil", farbe: "gold", text: "kartenzeichen.fluestern.pfeilGold" }],
  mentorzug: [{ zeichen: "pfeil", farbe: "gold", text: "kartenzeichen.mentorzug.pfeilGold" }],
  gefahrenradar: [
    { zeichen: "kennung", farbe: "rot", text: "kartenzeichen.gefahrenradar.kennungRot" },
  ],
  drohung: [
    { zeichen: "pfeil", farbe: "rot", text: "kartenzeichen.wasDroht.pfeilRot" },
    { zeichen: "pfeil", farbe: "blau", text: "kartenzeichen.wasDroht.pfeilBlau" },
  ],
};

/** Die Kennungen der Karten ohne Werkzeug: nur das „!“ des Gefahrenradars. */
function anzeigekennungen(art: Kartenwirkung["art"]): Kennungseintrag[] {
  if (art !== "gefahrenradar") return [];
  return [
    {
      kennung: GEFAHRZEICHEN,
      text: tSpiel("kartenzeichen.gefahrenradar.kennung"),
      lang: tSpiel("kartenzeichen.gefahrenradar.kennungLang"),
    },
  ];
}

/** Die Werkzeuge einer Werkzeugkarte: die Auswahl oder das eine; [] für andere Karten. */
export function werkzeugeDerKarte(wirkung: Kartenwirkung): readonly string[] {
  if (wirkung.art !== "werkzeug") return [];
  return wirkung.auswahl && wirkung.auswahl.length > 0 ? wirkung.auswahl : [wirkung.werkzeug];
}

/** Die Zeilen der Zeichenreihe eines Werkzeugs mit den Farbnamen der Sicht. */
function werkzeugzeilen(werkzeug: string, farben: Textwerte): Zeichenzeile[] {
  return (legendenreihe(werkzeug) ?? []).map((e) => ({
    zeichen: e.zeichen,
    farbe: e.farbe,
    text: t(e.wort, farben),
  }));
}

/** Der Name eines Werkzeugs für den Titel einer Gruppe („Opposition“). */
function werkzeugname(werkzeug: string): string {
  const schluessel = `werkzeug.${werkzeug}.name`;
  return istTextschluessel(schluessel) ? t(schluessel) : werkzeug;
}

/**
 * Die Quelle, aus der die Partie die Zeichen einer Karte erklärt; null für Karten ohne Anzeige.
 * Eingaben: Wirkung, Farbnamen der Sicht ({eigen}, {gegner}), bei Karten mit Auswahl das gewählte
 * Werkzeug. Beispiel: Sieben Warnsignale → { werkzeug: "k7-warnsignale", farben }; Was droht? →
 * fertige Liste mit rotem und blauem Pfeil.
 */
export function spielquelle(
  wirkung: Kartenwirkung,
  farben: Textwerte,
  werkzeug?: string,
): Zeichenquelle | null {
  if (wirkung.art === "werkzeug") return { werkzeug: werkzeug ?? wirkung.werkzeug, farben };
  const anzeigen = ANZEIGEN[wirkung.art];
  if (!anzeigen) return null;
  return {
    fertig: anzeigen.map((z) => ({ zeichen: z.zeichen, farbe: z.farbe, text: tSpiel(z.text) })),
    kennungen: anzeigekennungen(wirkung.art),
  };
}

/**
 * Die vollständige Erklärung einer Karte: jedes Zeichen, das sie im Spiel setzen kann, und jede
 * Kennung mit ganzem Satz. Eingaben: Wirkung, Farbnamen der Sicht. Ausgabe: eine Gruppe, bei
 * Karten mit Auswahl je Werkzeug eine mit Titel; [] für Karten ohne Anzeige.
 * Beispiel: Sieben Warnsignale → fünf Zeichen und W1 bis W7; Endspielfibel → drei Gruppen
 * „Turmendspiel“, „Opposition“, „Schlüsselfelder“.
 * Sonderfall: Abzählen und die übrigen Werkzeuge ohne Kennungen haben nur Zeichen.
 */
export function kartenzeichen(wirkung: Kartenwirkung, farben: Textwerte): Zeichengruppe[] {
  const werkzeuge = werkzeugeDerKarte(wirkung);
  if (werkzeuge.length > 0)
    return werkzeuge.map((w) => ({
      titel: werkzeuge.length > 1 ? werkzeugname(w) : null,
      erklaerung: { zeichen: werkzeugzeilen(w, farben), kennungen: alleKennungen(w) },
    }));
  const quelle = spielquelle(wirkung, farben);
  if (!quelle || !("fertig" in quelle)) return [];
  return [{ titel: null, erklaerung: { zeichen: quelle.fertig, kennungen: quelle.kennungen } }];
}
