/**
 * Spielstand des Abenteuers: das Feld `abenteuer` in den Nutzerdaten der App (Format 11,
 * Entscheidung A3).
 *
 * Rolle im Gesamtbild: Alles, was der Leser im Spiel erreicht, steht hier und nirgends sonst.
 * Weil es ein Feld der Nutzerdaten ist, kommen Sicherung, Import, „Alle Daten löschen“ und der
 * dauerhafte Speicher der App mit (speicher/sicherung.ts, app/loeschen.ts). Das Zusatzpaket
 * (Programm und Grafik) kann fehlen oder neu geladen werden, der Spielstand bleibt.
 * Der Stand hat eine eigene kleine Versionsnummer (`version`), damit das Spiel sein Format ändern
 * kann, ohne das Format der App zu erhöhen; die Umwandlung ist eine reine Funktion in einer
 * späteren Datei (spielstandformat.ts).
 * Hier Typen und die Vorgaben, mit denen der Speicher den Stand liest (Version, Startposition,
 * Startwertung, Figuren; seit 4.12.2026 hier, damit speicher/abenteuerstandLesen.ts ohne Spielcode
 * auskommt: kein Spielcode im Startpfad der Buch-Fassung, bau/startpfad.ts). Zustände der Oberwelt (Ort, Position, offene Quests) liegen auch hier, nicht in
 * Phaser, damit Zurück-Taste, Neuladen und Gerätewechsel sie behalten.
 * Abhängigkeiten: schnittstelle/partie.ts, schnittstelle/karten.ts.
 */
/**
 * Die wählbaren Figuren des Helden, als Name des Bogens im Paket (figuren32/<name>.png). Die
 * Heldin erstellt der Autor noch in PixelLab; bis dahin gilt im Spiel der Bogen held-0.
 */
export type Heldfigur = "held-0" | "heldin-0";
import type {
  Aufgabenauftrag,
  Aufgabenergebnis,
  Rundenstand,
  Tagesraetselergebnis,
} from "./aufgaben";
import type { GezeigteAktseite } from "./aktseiten";
import type { Kartenbesitz, Kartenspiel } from "./karten";
import type { Nadelstufe, Partieergebnis } from "./partie";
import type { Revanche, Staerkevergleich } from "./revanche";
export type { Revanche, Staerkevergleich } from "./revanche";
import type { Partie } from "../../spiel/partie";

/** Version dieses Spielstandformats; wächst unabhängig von SCHEMA_VERSION der App. */
export const ABENTEUER_VERSION = 1;

/** Stand einer Quest (Haupt- oder Nebenaufgabe); die Schritte stehen in den Questdaten (Schritt 4). */
export interface Queststand {
  readonly kennung: string;
  /** Erreichter Schritt (0 = angenommen, letzter Schritt = erledigt). */
  readonly schritt: number;
  readonly erledigt: boolean;
  /** Wann angenommen und erledigt (ISO). */
  readonly angenommen: string;
  readonly erledigtAm: string | null;
}

/** Was der Leser in einem Club erreicht hat. */
export interface Clubstand {
  /** Kennung des Clubs, zum Beispiel „ironwood“. */
  readonly kennung: string;
  /** Beste erreichte Clubnadel; null: noch keine. Eine Nadel lässt sich durch eine neue Partie verbessern. */
  readonly nadel: Nadelstufe | null;
  /** Aufgabenreihe des Clubs bestanden? */
  readonly aufgabenreihe: boolean;
  /** Versuche gegen den Clubchef, für die sichtbare Überheblichkeit nach Niederlagen (Dokument 02, 2.7). */
  readonly versuche: number;
}

/** Zustand einer Figur der Welt, soweit er sich ändert (Gegnerzustand, Dialogfortschritt). */
export interface Figurenstand {
  readonly kennung: string;
  /** Faktor auf die Fehlerhäufigkeit und Grund, wie Gegnerzustand; null: normal. */
  readonly abgelenkt: { readonly faktor: number; readonly grund: string } | null;
  readonly analysiert: boolean;
  /**
   * Freigeschaltete Steckbriefzeilen dieses Gegners (Index in Gegnerprofil.steckbrief), in der
   * Reihenfolge des Freischaltens. Seit 15.11.2026 je Gegner statt je Club (N2621: Jo und Sam
   * teilten sich sonst den Eintrag von Maple Falls). Fehlend: keine.
   */
  readonly steckbrief?: readonly number[];
  /** Ink-Variablen dieser Figur, die über Szenen hinweg gelten (etwa „begruesst“: 1). */
  readonly dialogvariablen: Readonly<Record<string, number | string | boolean>>;
}

/** Wo der Held gerade steht; Phaser liest das beim Aufbau und schreibt es beim Verlassen. */
export interface Weltposition {
  /** Kennung der Karte (Tiled-Datei), zum Beispiel „ironwood.aussen“. */
  readonly karte: string;
  /** Kachelkoordinaten und Blickrichtung. */
  readonly x: number;
  readonly y: number;
  readonly richtung: "oben" | "unten" | "links" | "rechts";
}

/** Fortschritt in der Haupthandlung, als Kapitelmarke statt Wahrheitstabelle. */
export interface Handlungsstand {
  /** Akt 1 bis 4, Post-Game 5. */
  readonly akt: number;
  /** Letzte erreichte Szene der Haupthandlung, zum Beispiel „akt2.perfectMoveKauftRiverton“. */
  readonly szene: string;
  /** Liga nach der Landesmeisterschaft; null: noch nicht qualifiziert. */
  readonly liga: "bronze" | "silber" | "gold" | null;
  /** Zweiter Durchlauf (Post-Game) begonnen? */
  readonly durchlauf: number;
  /**
   * Kartenregel, beim „Neuen Spiel+“ gewählt (regeln/kartenregel.ts, 6.12.2026). Fehlt im ersten
   * Durchlauf und in älteren Ständen: wie „mitnehmen“ (Deck aus fünf Karten, R24).
   */
  readonly kartenregel?: Kartenregel;
}

/**
 * Wie viel Karten im neuen Durchlauf helfen: behalten (Deck 5), neu sammeln (Besitz leer,
 * Deck 5), höchstens drei im Deck, ganz ohne Karten.
 */
export type Kartenregel = "mitnehmen" | "neuSammeln" | "hoechstensDrei" | "ohneKarten";

/** Ein Eintrag im Partieprotokoll des Abenteuers; die Partie der App kann längst gelöscht sein. */
export interface Protokolleintrag {
  readonly ergebnis: Partieergebnis;
  /** Ort und Rolle, damit das Clubtagebuch die Partie einordnen kann. */
  readonly ort: string;
  readonly gegner: string;
  /** War diese Partie ein Wiedereinstieg (R14: einmal je Begegnung)? Fehlend: nein. */
  readonly wiedereinstieg?: boolean;
  /** Stärke von Gegner und Held beim Start (6.12.2026, Erfolg „stärker“, regeln/erfolge.ts). */
  readonly staerkevergleich?: Staerkevergleich;
}

/**
 * Die Karten der laufenden Partie (Regelwerk R24): das gewählte Deck, was davon schon gespielt
 * wurde, und ob die Partie ein Wiedereinstieg ist (R20). Liegt im Spielstand, nicht in der Partie
 * der App, damit ein Neuladen mitten in der Partie nichts vergisst.
 */
export interface Partiekarten {
  readonly deck: readonly string[];
  readonly gespielt: readonly Kartenspiel[];
  readonly wiedereinstieg: boolean;
  /** Halbzug, in dem zuletzt eine Karte gespielt wurde (höchstens eine je eigenem Zug). */
  readonly letzterHalbzug: number | null;
  /**
   * Gegnerkennung der Partie (Schritt 13): Die Kartenleiste liest daraus, ob Sprüche erlaubt sind
   * (nur Straßengegner), gegen welche er immun ist und wie er antwortet. Fehlt in älteren Ständen.
   */
  readonly gegner?: string;
  /** Bedenkzeit der Partie (Schritt 13); ein Wiedereinstieg spielt mit derselben Uhr. */
  readonly uhr?: { readonly sekunden: number; readonly zuschlag: number } | null;
  /** Freie Karten der Begegnung (R29), liegen zusätzlich im Deck und kosten nichts. */
  readonly frei?: readonly string[];
  /**
   * Kennungen, die der Refresh (R24a) wieder ins Deck gelegt hat, Kopie für Kopie; sie stehen auch
   * in `deck`. Fehlt ohne Refresh. Beispiel: Fingerzeig und Zweite Chance gespielt, dann Refresh →
   * ["fingerzeig", "zweiteChance"].
   */
  readonly erneuert?: readonly string[];
}

/**
 * Die Ergebniskarte, die nach einer Partie oder Aufgabenrunde offen ist (Spieltest „einstieg“,
 * 15.11.2026, R6): Sie liegt im Spielstand, damit sie ein Neuladen übersteht (vorher war sie nach
 * dem Schließen der App weg). „Weiter“ auf der Karte löscht sie.
 */
export type Ergebniskarte =
  | {
      readonly art: "partie";
      readonly ergebnis: Partieergebnis;
      readonly nadel: Nadelstufe | null;
      /** Deck der Partie, für den Wiedereinstieg am Kipppunkt (R15). */
      readonly karten: Partiekarten | null;
      /** Wiedereinstieg möglich? Hinweise zur Wertung (regeln/wertungshinweis.ts), fehlt: keine. */
      readonly wiedereinstieg: boolean;
      readonly hinweise?: readonly ("revanche" | "karte" | "app")[];
    }
  | {
      readonly art: "runde";
      readonly auftrag: Aufgabenauftrag;
      readonly punkte: number;
      readonly moeglich: number;
      readonly bestanden: boolean;
      readonly reiheGeschafft: boolean;
      /** Nach dem Tagesrätsel: Serie, Münzen, Satz (regeln/tagesraetsel.ts). */
      readonly tagesraetsel?: Tagesraetselergebnis;
    };

/** Gesammelte Partiefragmente von Ambroses alter Partie (Dokument 02, 3.3), als Halbzugindizes. */
export interface Fragmente {
  readonly gefunden: readonly number[];
}

/**
 * Der vollständige Spielstand. Alles readonly; Änderungen erzeugen einen neuen Stand (wie überall
 * im Speicher der App). Größe: wenige Kilobyte; das Partieprotokoll trägt PGN-Texte und ist der
 * größte Teil (bei 60 Partien etwa 60 KB).
 */
export interface Abenteuerstand {
  readonly version: typeof ABENTEUER_VERSION;
  /** Wann das Abenteuer begann (ISO). */
  readonly begonnen: string;
  /**
   * Eingangswertung E (Entscheidung A6, Architektur Abschnitt 4): läuft in den ersten 10 gewerteten
   * Partien mit der aktuellen Wertung mit und ist danach fest; `eingangPartien` zählt sie.
   */
  readonly eingangswertung: number;
  readonly eingangPartien: number;
  /**
   * Abenteuerwertung A (Regelwerk R2, Vorschlag V1): startet mit der Wertung der App oder 600,
   * folgt Änderungen der App-Wertung und wächst mit Story-Partien, die nach R38 zählen.
   */
  readonly wertung: number;
  /** Zuletzt gelesene Wertung der App, um ihre Änderung auf A zu übertragen; null ohne Wertung. */
  readonly appWertungZuletzt: number | null;
  /** Zahl der Story-Partien, die für A gezählt haben (K = 32 in den ersten 10, dann 20). */
  readonly wertungPartien: number;
  /** Aufholmodus (R2b, regeln/wertung.ts): Datum, Serie, offene Partien, gleitende Abweichung. */
  readonly letzteWertungspartie?: string;
  readonly aufholserie?: number;
  readonly aufholPartien?: number;
  readonly aufholverlauf?: readonly number[];
  /**
   * Zielstärke der laufenden Partie vor dem Zustandsfaktor und ob sie für A zählt (R38, geprüft
   * beim Start); null ohne laufende Partie.
   */
  readonly laufendeWertung: {
    readonly zielElo: number;
    readonly zaehlt: boolean;
    /** Sichtbarer Zustand des Gegners (R8, R9): Textschlüssel von Name und Grund; null ohne. */
    readonly zustand: { readonly gegner: string; readonly grund: string } | null;
    /** Begegnung mit Zeitwahl (19.11.2026): dann zählt A je Zeitklasse (regeln/zeitklassenwertung.ts). */
    readonly zeitwahl?: boolean;
    /** Abzug der Uhr für den Bot in Elo, beim Start gerechnet (engine/botstaerke.ts). */
    readonly uhrAbzug?: number;
    /** Zeitklasse der App-Wertung (Bot der App, A2 seit 8.12.2026, regeln/appwertung.ts). */
    readonly appKlasse?: "blitz" | "rapid" | "classical";
  } | null;
  /**
   * Name und Figur des Helden (nur Vorname oder Spitzname, bleibt lokal). Die Figur wählt der
   * Leser beim Spielbeginn: Held oder Heldin (Wunsch des Autors, 22.11.2026; regeln/heldfigur.ts).
   */
  readonly held: { readonly name: string; readonly figur: Heldfigur };
  readonly handlung: Handlungsstand;
  readonly position: Weltposition;
  readonly clubs: readonly Clubstand[];
  readonly quests: readonly Queststand[];
  readonly figuren: readonly Figurenstand[];
  readonly karten: readonly Kartenbesitz[];
  /** Münzen, reine Spielwährung ohne Echtgeld (docs/spiel/08, G1). */
  readonly muenzen: number;
  /** Gegenstände im Besitz (docs/spiel/08: fahrrad, taschenlampe, fahrkarte …). */
  readonly gegenstaende: readonly string[];
  /** Gefundene Dinge (docs/spiel/08, E1): Kennung aus funde.json und Zeitpunkt (ISO). */
  readonly funde: readonly { readonly kennung: string; readonly gefunden: string }[];
  /**
   * Eigene Seiten im Tagebuch (Roman Kap. 9, „Ich will besser werden.“): Name des Eintrags
   * (Text tagebuch.eintrag.<name>) und Zeitpunkt (ISO). Fehlt bei älteren Spielständen.
   */
  readonly eintraege?: readonly { readonly name: string; readonly geschrieben: string }[];
  /** Gespielte Stellungen aus dem Vorrat Bot gegen Bot (regeln/vorrat.ts); fehlt: keine. */
  readonly vorratGenutzt?: readonly string[];
  /** Orte, die der Held schon betreten hat (W2: Schnellreise erst nach dem ersten Fußweg). */
  readonly besuchteOrte: readonly string[];
  readonly fragmente: Fragmente;
  readonly protokoll: readonly Protokolleintrag[];
  /** Kennung der laufenden Begegnung, solange die Partie in der App offen ist; null sonst. */
  readonly laufendePartie: string | null;
  /** Deck und gespielte Karten der laufenden Partie; null ohne laufende Partie. */
  readonly partiekarten: Partiekarten | null;
  /** Die Aufgabenrunde, die gerade in der App läuft (R30); null sonst. */
  readonly laufendeAufgaben: Aufgabenauftrag | null;
  /** Offene Ergebniskarte nach Partie oder Runde (R6); fehlt oder null: keine. */
  readonly ergebniskarte?: Ergebniskarte | null;
  /**
   * Rückmeldung nach dem Ergebnis (Wunsch des Autors, 19.11.2026): der Dialog („datei.knoten“),
   * der die laufende Partie, Runde, das Simultan oder die Gedächtnisstellung gestartet hat. Nach
   * der Ergebniskarte öffnet die Oberwelt ihn wieder (oberwelt/nachergebnis.ts); fehlt oder null:
   * keiner.
   */
  readonly nachErgebnis?: string | null;
  /**
   * Das Gespräch, das gerade offen ist (geöffnet, aber nicht zu Ende gelesen): bis 0.4.26 nur die
   * Rückmeldung nach einem Ergebnis, seitdem jedes außer am Übergang. Lädt der Spieler mitten darin
   * neu, öffnet die Oberwelt es wieder (oberwelt/nachergebnis.ts); fehlt oder null: keins.
   */
  readonly rueckmeldungOffen?: string | null;
  /** Wie oft es sich nach dem Laden schon wieder öffnete (oberwelt/offenesgespraech.ts); fehlt: nie. */
  readonly gespraechVersuche?: number;
  /** Ergebnis der zuletzt beendeten Runde, bis die Oberwelt es ausgewertet hat. */
  readonly aufgabenergebnis: Aufgabenergebnis | null;
  /** Antworten der laufenden Runde bis jetzt (R5, Weitermachen mit fester Saat); null: keine. */
  readonly aufgabenzwischenstand?: Aufgabenergebnis | null;
  /** Wann jede Aufgabe zuletzt kam (ms), damit sich Rätsel nicht wiederholen (aufgabengedaechtnis.ts). */
  readonly aufgabenGesehen?: Readonly<Record<string, number>>;
  /** Im Spiel gewonnene Varianten, für die App (regeln/freievarianten.ts); fehlt: keine. */
  readonly freieVarianten?: readonly string[];
  /** Farben aller begonnenen Partien, Weiß minus Schwarz (regeln/farbausgleich.ts). */
  readonly farbbilanz?: number;
  /** Betretene Karten je Fassung; Vorstellungen laufen dort nicht wieder (regeln/vorstellungen.ts). */
  readonly vorstellungen?: readonly string[];
  /** Stand je gespielter Runde (bestanden, Versuche), Grundlage für Clubstand.aufgabenreihe. */
  readonly runden: readonly Rundenstand[];
  /** Globale Ink-Variablen (über alle Szenen), etwa „ambroseVertrauen“: 3. */
  readonly dialogvariablen: Readonly<Record<string, number | string | boolean>>;
  /** Gesamte Spielzeit in Sekunden, für den Vergleich mit dem Zeitbudget je Club (Entscheidung A7). */
  readonly spielzeitSekunden: number;
  /** Spielzeit je Ort in Sekunden (Vorschlag V7), um die Richtwerte R39/R40 nachzumessen. */
  readonly spielzeitJeOrt: Readonly<Record<string, number>>;
  /**
   * Die Quest, zu deren Ziel der Pfeil zeigt (Kennung), sonst keine. Wunsch des Autors (19.11.2026):
   * Pfeile nur auf Wunsch, angetippt im Tagebuch; der Pfeil folgt den Schritten dieser Quest, bis
   * sie erledigt ist. Im Spielstand, damit er ein Neuladen übersteht. Fehlt in älteren Ständen.
   */
  readonly verfolgteQuest?: string | null;
  /**
   * Wann zuletzt gespielt wurde (ISO), gesetzt beim Sichern der Sitzung (Kartenwechsel, App in den
   * Hintergrund). Daraus die Erinnerung nach einer Pause (regeln/wiedereinstieg.ts, 20.11.2026).
   * Fehlt in älteren Ständen.
   */
  readonly zuletztGespielt?: string;
  /**
   * Spieluhr (Wunsch des Autors, 22.11.2026): Spielminuten seit Spielbeginn, ein Tag hat 1440.
   * Läuft nur in freier Oberwelt, ein Spieltag dauert 2 echte Stunden (regeln/spieluhr.ts). Fehlt:
   * erster Morgen, 6 Uhr.
   */
  readonly spieluhr?: number;
  /** Wer den Helden schon ansprach: „quest#schritt:figur“ (regeln/ansprechen.ts); fehlt: niemand. */
  readonly ansprachen?: readonly string[];
  /**
   * Kartensorten, die Ambrose schon ausführlich erklärt hat (Kartenlehre, Wunsch des Autors,
   * 6.12.2026; regeln/kartenlehre.ts): beim allerersten Spielen jeder Sorte erklärt er vor der
   * Wirkung, danach nur noch auf Langdruck. Fehlt in älteren Ständen (dann noch keine erklärt).
   */
  readonly erklaerteKarten?: readonly string[];
  /**
   * Kartensorten, die schon einmal als „Neue Karte“ eingeblendet wurden (Wunsch des Autors,
   * 7.12.2026; regeln/kartenvorstellung.ts). Fehlt in älteren Ständen: Dann gelten alle Karten im
   * Besitz als vorgestellt, und erst die nächste neue erscheint.
   */
  readonly vorgestellteKarten?: readonly string[];
  /** Gezeigte Seiten „Akt N geschafft“ (regeln/aktseite.ts); fehlt: alle fertigen Akte. */
  readonly aktseiten?: readonly GezeigteAktseite[];
  /** Gespielte Revanchen aus der Gegnergalerie (regeln/revanche.ts). Fehlt in älteren Ständen. */
  readonly revanchen?: readonly Revanche[];
}

/**
 * Ein ruhender Speicherplatz (Wunsch des Autors, 27.11.2026: beliebig viele Spielstände, ein
 * Hauptmenü zum Fortsetzen, Laden und Löschen). Der gespielte Stand liegt wie bisher im Feld
 * `abenteuer` der Nutzerdaten, damit Oberwelt, Partie und Sicherung nichts davon merken; die
 * übrigen ruhen im Feld `abenteuerplaetze` (anbindung/speicherplaetze.ts). Kennung eines Platzes
 * ist der Beginn seines Spielstands (`begonnen`, ISO, je Platz verschieden).
 */
export interface Ruheplatz {
  readonly stand: Abenteuerstand;
  /**
   * Die offene Partie der App, die zu diesem Stand gehörte, als er ruhen ging (die App hält nur
   * eine laufende Partie); null ohne. Beim Laden des Platzes kommt sie zurück.
   */
  readonly laufend: Partie | null;
}

/**
 * Eine Sicherung, die der Leser selbst angelegt hat (Wunsch des Autors, 28.11.2026: „selbst
 * speichern und laden außerhalb von Partien“): eine Kopie des Spielstands seines Platzes zu einem
 * Zeitpunkt. Der Platz speichert danach wie immer von selbst weiter; die Sicherung bleibt, bis der
 * Leser sie lädt oder löscht (anbindung/sicherungen.ts). Ohne offene Partie: Sicherungen entstehen
 * nur in der freien Welt, die Partie der App gehört nie dazu.
 */
export interface Sicherung {
  /** Kennung des Platzes (Beginn seines Stands, anbindung/speicherplaetze.ts). */
  readonly platz: string;
  /** Zeitpunkt der Sicherung (ISO), je Platz verschieden; zugleich ihre Kennung. */
  readonly gesichert: string;
  readonly stand: Abenteuerstand;
}

/** Die wählbaren Figuren in der Reihenfolge der Wahl (regeln/heldfigur.ts, anbindung/Heldwahl.tsx). */
export const HELDFIGUREN: readonly Heldfigur[] = ["held-0", "heldin-0"];

/** Figur ohne Wahl und Ersatz, solange ein Bogen fehlt. */
export const ERSATZFIGUR: Heldfigur = "held-0";

/**
 * Die Figur aus Rohdaten des Spielstands. Sonderfall: Ältere Stände hatten `variante: 0` statt
 * `figur`; sie und alles Unbekannte werden zum Helden.
 * Beispiel: heldfigurAus("heldin-0") → "heldin-0"; heldfigurAus(undefined) → "held-0".
 */
export function heldfigurAus(roh: unknown): Heldfigur {
  return HELDFIGUREN.find((f) => f === roh) ?? ERSATZFIGUR;
}

/**
 * Wo das Abenteuer beginnt: vor dem Haus an der Birch Lane in Maple Falls, Blick zur Haustür.
 * Gleich dem Auslöser „start“ der Karte (Szene maple-falls-aussen.json); ein Test in
 * pipeline/tests/test_abenteuer_karten.py hält beide gleich, weil Umbauten der Karte die Stelle
 * sonst unbemerkt in ein Möbel legen können. Seit der Einleitung (Wunsch des Autors, 19.11.2026)
 * läuft hier von selbst die Einleitung (orte.json, Feld „eingang“), danach geht es mit Mama ins
 * Wohnzimmer und von dort auf den Dachboden; vorher begann das Spiel auf dem Dachboden auf (2, 9).
 */
export const STARTPOSITION: Weltposition = {
  karte: "mapleFalls.aussen",
  x: 3,
  y: 24,
  richtung: "unten",
};

/** Startwert der Abenteuerwertung ohne Wertung der App (Regelwerk R2). */
export const A_START = 600;
