/**
 * Die Touren der App als Daten: je Bildschirm eine Liste von Schritten mit Ziel und Text.
 *
 * Rolle im Gesamtbild: Wunsch des Autors R52 (23.10.2026): eine kurze Haupttour über die Bereiche
 * und je Bildschirm eine ausführliche Tour, leicht anpassbar und ergänzbar. Ein Schritt nennt sein
 * Ziel über eine feste Kennung (Attribut `data-tour` am Element, nicht über CSS-Klassen oder
 * Beschriftungen) und seinen Text über einen Schlüssel in de.json und en.json. Eine Tour
 * ergänzen heißt hier eine Zeile hinzufügen, am Element die Kennung setzen und den Text in beide
 * Sprachdateien schreiben; touren.test.ts meldet Ziele, die es im Code nicht gibt.
 * Ablauf und Anzeige stehen in TourEbene.tsx, das Symbol in TourKnopf.tsx.
 * Abhängigkeiten: app/stapel.ts (Ansichten), training/trainer.ts (Kennungen), i18n (Schlüssel).
 */
import type { Ansicht } from "../app/stapel";
import type { Textschluessel } from "../i18n/sprache";
import type { TrainerKennung } from "../training/trainer";
import { STARTTOUREN } from "./starttouren";
import { VARIANTENTOUREN, zusatztour, type Variantentour } from "./variantentouren";
import { TRAINERTOUREN } from "./trainertouren";
import { ZUSATZTOUREN, type Zusatztour } from "./zusatztouren";

/** Ein Schritt der Tour. */
export interface Tourschritt {
  /** Kennung des Ziels (`data-tour`); ohne Ziel steht der Text in der Mitte des Bildschirms. */
  readonly ziel: string | null;
  /** Fehlt das Ziel gerade, zeigt die Tour den Text in der Mitte, statt den Schritt zu überspringen. */
  readonly ersatzMitte: boolean;
  readonly text: Textschluessel;
  /** Nur zeigen, wenn die Bedingung gilt (tourbedingung.ts); etwa der Hinweis zum Installieren. */
  readonly nurWenn?: Tourbedingung;
  /** Zusätzlicher Knopf, der die Tour beendet und dorthin springt (etwa „Kapitel 0 öffnen“). */
  readonly sprung?: { readonly text: Textschluessel; readonly ansicht: Ansicht };
}

/** Bedingungen für einzelne Schritte (Browser-Tab; Leiste mit oder ohne „Abenteuer“). */
export type Tourbedingung = "nichtInstalliert" | "mitAbenteuer" | "ohneAbenteuer";

/** Eine Tour: Titel der Karte und ihre Schritte in Reihenfolge. */
export interface Tour {
  readonly titel: Textschluessel;
  readonly schritte: readonly Tourschritt[];
}

/** Die Touren: Haupttour, je Bildschirm eine, je Trainer eine (seit Teil B auch Spielen und Partie). */
export type TourKennung =
  | "haupt"
  | "start.buch"
  | "start.spielen"
  | "buch"
  | "kapitel"
  | "abbildung"
  | "uebung"
  | "training"
  | `trainer.${TrainerKennung}`
  | "lernsammlung"
  | Variantentour
  | Zusatztour
  | "nachschlagen"
  | "glossar"
  | "begriff"
  | "denkroutine"
  | "checkliste"
  | "steckbriefe"
  | "werkzeuge"
  | "ich"
  | "lernpfad"
  | "einstellungen"
  | "spielen"
  | "partie";

/** Ein Schritt mit Ziel; mit `ersatzMitte` erscheint er auch ohne Ziel (in der Mitte). */
function ziel(kennung: string, text: Textschluessel, ersatzMitte = false): Tourschritt {
  return { ziel: kennung, ersatzMitte, text };
}

/** Ein Schritt ohne Ziel, immer in der Mitte (Begrüßung, Erklärung einer Runde). */
function mitte(text: Textschluessel): Tourschritt {
  return { ziel: null, ersatzMitte: true, text };
}

function tour(titel: Textschluessel, schritte: readonly Tourschritt[]): Tour {
  return { titel, schritte };
}

// Eine Zeile je Schritt; die Texte stehen in de.json und en.json unter „tour.…“.
/** Alle Rundgänge der App mit Titel und Schritten, nach Kennung. */
export const TOUREN: Readonly<Record<TourKennung, Tour>> = {
  ...STARTTOUREN,
  ...VARIANTENTOUREN,
  ...ZUSATZTOUREN,
  haupt: tour("tour.titel.haupt", [
    mitte("tour.haupt.willkommen"),
    ziel("leiste-buch", "tour.haupt.buch"),
    ziel("leiste-training", "tour.haupt.training"),
    ziel("leiste-spielen", "tour.haupt.spielen"),
    // Reiter „Abenteuer“ (27.11.2026); fehlt er (Fassung für die Leser), entfällt der Schritt.
    ziel("leiste-abenteuer", "tour.haupt.abenteuer"),
    ziel("leiste-nachschlagen", "tour.haupt.nachschlagen"),
    ziel("leiste-einstellungen", "tour.haupt.einstellungen"),
    ziel("tour-symbol", "tour.haupt.symbol", true),
    mitte("tour.haupt.los"),
  ]),
  buch: tour("tour.titel.buch", [
    // Lernpfad oben rechts (Prüfung der Tour, 8.12.2026), dann von oben nach unten.
    ziel("buch-lernpfad", "starttour.buch.weg"),
    ziel("buch-nummer", "tour.buch.nummer"),
    ziel("buch-heute", "buchlook.tourHeute"),
    ziel("buch-kapitel", "tour.buch.kapitel"),
    mitte("tour.buch.rundgang"),
  ]),
  kapitel: tour("tour.titel.kapitel", [
    ziel("kapitel-fortschritt", "tour.kapitel.fortschritt"),
    ziel("kapitel-trainer", "tour.kapitel.trainer"),
    ziel("kapitel-uebungen", "tour.kapitel.uebungen"),
    ziel("kapitel-galerie", "tour.kapitel.galerie"),
    ziel("kapitel-abhaken", "tour.kapitel.abhaken"),
    // Kapiteltest (6.12.2026) und Arbeitsblatt (5.12.2026) unter der Galerie; Kapitel 0 ohne Test.
    ziel("kapitel-test", "tour.kapitel.test"),
    ziel("kapitel-druck", "tour.kapitel.druck"),
  ]),
  abbildung: tour("tour.titel.abbildung", [
    ziel("abbildung-nummer", "tour.abbildung.nummer"),
    ziel("abbildung-blaettern", "tour.abbildung.blaettern"),
    ziel("zugleiste", "tour.abbildung.zugleiste"),
    ziel("brett", "tour.abbildung.brett"),
    ziel("brett-werkzeuge", "tour.abbildung.werkzeugsymbole"),
    ziel("brett-drehen", "tour.abbildung.drehen"),
    ziel("brett-sammeln", "tour.abbildung.sammeln"),
    ziel("brett-variante", "tour.abbildung.variante"),
    ziel("werkzeugleiste", "tour.abbildung.buendel"),
    ziel("reiterleiste", "tour.abbildung.reiter"),
    ziel("werkzeugkarte", "tour.abbildung.karte", true),
    ziel("warumfragen", "tour.abbildung.warum"),
    ziel("gegen-engine", "tour.abbildung.engine"),
    ziel("unterschrift", "tour.abbildung.unterschrift"),
  ]),
  uebung: tour("tour.titel.uebung", [
    ziel("uebung-auftrag", "tour.uebung.auftrag"),
    ziel("uebung-hilfe", "tour.uebung.hilfe", true),
    ziel("uebung-einschaetzen", "tour.uebung.einschaetzen", true),
    // „Als Variante öffnen“ erscheint erst nach dem Lösen.
    ziel("gabel-knopf", "tour.uebung.variante"),
    ziel("uebung-weiter", "tour.uebung.weiter", true),
  ]),
  training: tour("tour.titel.training", [
    ziel("training-faellig", "tour.training.faellig"),
    ziel("training-prinzip", "tour.training.prinzip"),
    ziel("training-sammlung", "tour.training.sammlung"),
    ziel("training-varianten", "tour.training.varianten"),
    ziel("training-fehler", "tour.training.fehler"),
    ziel("training-website", "tour.training.website"),
    ziel("training-kapitel", "tour.training.kapitel"),
  ]),
  ...TRAINERTOUREN,
  lernsammlung: tour("tour.titel.lernsammlung", [
    ziel("sammlung-einleitung", "tour.lernsammlung.einleitung"),
    ziel("sammlung-abfragen", "tour.lernsammlung.abfragen"),
    // Reihenfolge wie auf dem Bildschirm: PGN steht über den Gruppen.
    ziel("sammlung-pgn", "tour.lernsammlung.pgn"),
    ziel("sammlung-gruppe", "tour.lernsammlung.gruppen"),
    ziel("sammlung-neu", "tour.lernsammlung.neu"),
  ]),
  nachschlagen: tour("tour.titel.nachschlagen", [
    ziel("nachschlagen-glossar", "tour.nachschlagen.glossar"),
    ziel("nachschlagen-denkroutine", "tour.nachschlagen.denkroutine"),
    ziel("nachschlagen-checkliste", "tour.nachschlagen.checkliste"),
    ziel("nachschlagen-steckbriefe", "tour.nachschlagen.steckbriefe"),
    ziel("nachschlagen-werkzeuge", "tour.nachschlagen.werkzeuge"),
  ]),
  glossar: tour("tour.titel.glossar", [
    ziel("glossar-suche", "tour.glossar.suche"),
    ziel("glossar-buchstaben", "nachschlagenneu.tour.glossarBuchstaben"),
    ziel("glossar-liste", "tour.glossar.liste"),
  ]),
  begriff: tour("tour.titel.begriff", [ziel("begriff-karte", "tour.begriff.karte")]),
  denkroutine: tour("tour.titel.denkroutine", [
    ziel("denkroutine-schritte", "tour.denkroutine.schritte"),
    ziel("denkroutine-phasen", "tour.denkroutine.phasen"),
  ]),
  checkliste: tour("tour.titel.checkliste", [
    ziel("checkliste-stand", "tour.checkliste.stand"),
    ziel("checkliste-karte", "tour.checkliste.karte"),
  ]),
  steckbriefe: tour("tour.titel.steckbriefe", [
    ziel("steckbrief-eroeffnungen", "nachschlagenneu.tour.steckbriefeBaum"),
    ziel("steckbrief-fallen", "tour.steckbriefe.fallen"),
  ]),
  werkzeuge: tour("tour.titel.werkzeuge", [ziel("werkzeuge-kapitel", "tour.werkzeuge.kapitel")]),
  // Teil B (P8-44, 24.10.2026): Spielen, Partie mit Auswertung und Rückblick. Schritte ohne Ziel
  // (Gitter der eigenen Bots, Auswertung vor dem Partieende) überspringt die Tour.
  spielen: tour("tour.titel.spielen", [
    ziel("spielen-laufend", "tour.spielen.laufend"),
    // Seit „Spielen neu“ (Entwurf J3, 31.10.2026): Startseite von oben nach unten, danach die
    // Schritte der Unterseiten (Gegner, Eigene Stufe, Eigene Bots, Freie Partie); was gerade fehlt,
    // überspringt die Tour. Das Blatt „Partie einstellen“ deckt das Toursymbol ab: Seine Erklärungen
    // stehen seit 0.3.42 als ⓘ an seinen Abschnitten (Prüfung der Tour, 31.10.2026).
    ziel("spielen-start", "tour.spielen.start"),
    ziel("spielen-vorschlag", "spielenneu.tour.vorschlag"),
    ziel("spielen-rivale", "tour.spielen.rivale"),
    ziel("spielen-turnier", "tour.spielen.turnier"),
    ziel("spielen-spielstaerke", "tour.spielen.spielstaerke"),
    ziel("spielen-kacheln", "spielenneu.tour.kacheln"),
    ziel("spielen-abenteuer", "tour.spielen.abenteuer"),
    ziel("spielen-zuletzt", "spielenneu.tour.zuletzt"),
    ziel("spielen-gegnerart", "tour.spielen.gegnerart"),
    ziel("spielen-gegner", "tour.spielen.gegner"),
    ziel("spielen-sprechblase", "tour.spielen.sprechblase"),
    ziel("spielen-gitter", "tour.spielen.gitter"),
    ziel("spielen-eigene", "tour.spielen.eigene"),
    // Unterseite Varianten (Tourprüfung 18.12.2026): Liste, Regeln, Wahl; die Liste steht immer da,
    // die Tour bleibt dort also nie leer. Kein Ersatz in der Mitte, sonst käme er auf jeder Seite.
    ziel("varianten-liste", "tour.spielen.variantenliste"),
    ziel("varianten-regeln", "tour.spielen.variantenregeln"),
    ziel("varianten-wahl", "tour.spielen.variantenwahl"),
    ziel("spielen-beginnen", "tour.spielen.beginnen"),
  ]),
  // Reihenfolge wie auf dem Bildschirm (Befund der Tourprüfung, 25.10.2026). Der Status gilt nur
  // während der Partie, Rückblick und Auswertung erst danach; beide zugleich gibt es nie.
  partie: tour("tour.titel.partie", [
    // Seit F2 (31.10.2026) steht das Ergebnis als Kopfzeile ganz oben.
    ziel("partie-ende", "auswertungneu.tour.ende"),
    ziel("partie-zuege", "tour.partie.zuege"),
    ziel("partie-uhr", "tour.partie.uhr"),
    // Variantenpartie (bildschirme/Variantenpartie.tsx, Tourprüfung 18.12.2026): Zähler und
    // Tasche, eigenes Brettziel ohne Rückblick, Ergebnis mit „Noch eine Partie“, Regeln.
    ziel("variantenpartie-zusatz", "tour.partie.variantenzusatz"),
    ziel("brett", "tour.partie.brett"),
    ziel("variantenpartie-brett", "tour.partie.variantenbrett"),
    ziel("brett-werkzeuge", "tour.partie.brettwerkzeuge"),
    ziel("partie-merken", "tour.partie.merken"),
    ziel("brett-variante", "tour.partie.variante"),
    ziel("partie-ruhig", "tour.partie.ruhig"),
    ziel("partie-werkzeuge", "tour.partie.werkzeuge"),
    ziel("partie-status", "tour.partie.status"),
    ziel("variantenpartie-ergebnis", "tour.partie.variantenergebnis"),
    ziel("varianten-regeln", "tour.partie.variantenregeln"),
    ziel("rueckblick-karte", "tour.partie.rueckblick"),
    // Auswertung neu (Entwurf F2, 31.10.2026): Ergebnis oben, Zeitleiste, Zahlen, Abschluss.
    ziel("auswertung", "tour.partie.auswertung"),
    ziel("auswertung-buch", "tour.partie.buch"),
    ziel("auswertung-kurve", "tour.partie.kurve"),
    ziel("auswertung-momente", "auswertungneu.tour.momente"),
    ziel("auswertung-staerke", "tour.partie.staerke"),
    ziel("auswertung-pgn", "auswertungneu.tour.abschluss"),
  ]),
  // Lernpfad (seit 31.10.2026): Kopf, Station, ihr Bündel der Nebenaufgaben, Orden der 1. Etappe.
  lernpfad: tour("tour.titel.lernpfad", [
    ziel("lernpfad-kopf", "tour.lernpfad.kopf"),
    ziel("lernpfad-station", "tour.lernpfad.station"),
    ziel("lernpfad-nebenaufgaben", "tour.lernpfad.nebenaufgaben"),
    ziel("lernpfad-orden", "tour.lernpfad.orden"),
  ]),
  // Profil (seit 0.2.134): Name, Porträt, Einstellungen, Wertung, Fortschritt, Partien.
  ich: tour("tour.titel.ich", [
    ziel("profil-karte", "tour.ich.profilkarte"),
    ziel("profil-klappen", "tour.ich.klappen", true),
    ziel("profil-einstellungen", "einstellungenneu.tour.einstieg"),
    ziel("profil-weitergeben", "tour.ich.weitergeben"),
    ziel("einstellungen-wertung", "tour.ich.wertung"),
    ziel("einstellungen-fortschritt", "tour.ich.fortschritt"),
    // Profil neu und Gamifizierung (Prüfung der Tour, 31.10.2026): die Abschnitte darunter.
    ziel("profil-erfolge", "tour.ich.erfolge"),
    ziel("profil-lernpfad", "tour.ich.lernpfad"),
    ziel("profil-themen", "tour.ich.themen"),
    ziel("profil-rekorde", "tour.ich.rekorde"),
    // Karten seit Anfang Dezember (Prüfung der Tour, 8.12.2026).
    ziel("profil-ziele", "tour.ich.ziele"),
    ziel("profil-rueckblicke", "tour.ich.rueckblicke"),
    ziel("profil-fundstuecke", "tour.ich.fundstuecke"),
    ziel("profil-botalbum", "tour.ich.botalbum"),
    ziel("profil-extras", "tour.ich.extras"),
    ziel("spielen-partien", "tour.spielen.partien"),
    ziel("spielen-filter", "tour.spielen.filter"),
  ]),
  einstellungen: tour("tour.titel.einstellungen", [
    // Seit 7.11.2026 (Wunsch des Autors): Brett und Figuren nur im Profil, oben führt eine Zeile hin.
    ziel("einstellungen-aussehen", "einstellungenneu.tour.aussehen"),
    ziel("einstellungen-reiter-bedienung", "tour.ich.reiterBedienung"),
    ziel("einstellungen-reiter-anzeige", "tour.ich.reiterAnzeige"),
    ziel("einstellungen-reiter-hilfe", "tour.ich.reiterHilfe"),
    ziel("einstellungen-reiter-bots", "einstellungenneu.tour.bots"),
    ziel("einstellungen-daten", "tour.ich.daten"),
    ziel("einstellungen-ueber", "tour.ich.ueber"),
  ]),
};

/**
 * Die Tour zum gezeigten Bildschirm, oder null, wenn es für ihn keine gibt.
 *
 * Beispiele: Abbildung 1.26 → „abbildung“; Trainer „taktik“ → „trainer.taktik“; Spielen →
 * „spielen“ (seit Teil B); Lizenzen und Aufgabenseite → null (selbsterklärend).
 */
export function tourFuerAnsicht(ansicht: Ansicht): TourKennung | null {
  switch (ansicht.bildschirm) {
    case "trainer":
      return `trainer.${ansicht.kennung}`;
    case "buch":
    case "kapitel":
    case "abbildung":
    case "uebung":
    case "training":
    case "lernsammlung":
    case "nachschlagen":
    case "glossar":
    case "begriff":
    case "denkroutine":
    case "checkliste":
    case "steckbriefe":
    case "werkzeuge":
    case "ich":
    case "einstellungen":
    case "spielen":
    case "partie":
      return ansicht.bildschirm;
    // Bildschirme der Pakete (app/zusatzansichten.ts): Lernpfad und Varianten (variantentouren.ts).
    case "zusatz":
      return zusatztour(ansicht.kennung);
    case "lizenzen":
    case "autoraufgaben":
      return null;
  }
}
