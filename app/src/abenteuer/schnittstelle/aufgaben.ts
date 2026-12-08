/**
 * Vertrag für Aufgabenrunden (Regelwerk R30 bis R32, Entscheidung A7): Was das Spiel der App
 * übergibt, damit sie eine Runde aus Buchübungen und Motivaufgaben spielt, und was zurückkommt.
 *
 * Rolle im Gesamtbild: Ein Dialog ruft `beginneAufgaben(runde)`; die Oberwelt baut daraus mit
 * runden.json, dem Club des Ortes und der Abenteuerwertung diesen Auftrag (regeln/aufgaben.ts)
 * und übergibt ihn den Appdiensten. Die App spielt die Runde im Trainer (anbindung/
 * AufgabenAnsicht.tsx) und legt das Ergebnis in den Spielstand; die Oberwelt liest es beim
 * Rückweg und wertet es aus (bestanden ab 70 Prozent, R31).
 * Beispiel: Sams Block der Aufgabenreihe in Maple Falls → buchuebungen [„ueb:droh-ignorieren“],
 * themen [„haengend“], anzahl 4, schwierigkeit 2.
 */
import type { Antwortergebnis } from "../../training/wiederholung";

/** Figuren, nach denen eine Runde ihre Motivaufgaben auswählen kann. */
export type Figurname = "bauer" | "springer" | "laeufer" | "turm" | "dame" | "koenig";

export interface Aufgabenauftrag {
  /** Kennung dieses Versuchs (Runde plus Zeitstempel), zum Beispiel „mapleFalls.reiheSam#m3k9“. */
  readonly kennung: string;
  /** Kennung der Runde in runden.json, auf die Quests warten. */
  readonly runde: string;
  /** Textschlüssel des Namens der Figur, die die Aufgaben stellt (Kopfzeile der Runde). */
  readonly steller: string;
  /** Buchkapitel des Clubs, für die Buchübungen. */
  readonly kapitel: number;
  /** Labels der Buchübungen („ueb:…“), die als Aufgaben des Taktiktrainers vorliegen. */
  readonly buchuebungen: readonly string[];
  /** Motive und Themen der Trainer, wie in training/zusatzaufgaben.ts („haengend“, „matt1“ …). */
  readonly themen: readonly string[];
  /**
   * Nur Motivaufgaben, deren erster Lösungszug diese Figur macht (runden.json, `figur`); fehlend:
   * alle. Beispiel: Lilys Springer-Lektion → „springer“ (Spieltest „einstieg“, R4).
   */
  readonly figur?: Figurname;
  /** Zahl der Motivaufgaben (zusätzlich zu den Buchübungen) und Zielschwierigkeit 1–5 (R30). */
  readonly anzahl: number;
  readonly schwierigkeit: number;
  /** Wievielter Versuch dieser Runde (R31: ab dem zweiten eine Stufe leichter). */
  readonly versuch: number;
  /** Zählt die Runde für Wiederholung und Tagesprotokoll der App (R32, Entscheidung A8)? */
  readonly zaehltFuerApp: boolean;
  /**
   * Karte, deren Hintergrundbild hinter dem Brett steht (Lebendschach unter den Mammutbäumen,
   * Weg 9), wie `kulisse` einer Partie (schnittstelle/partie.ts). Beispiel:
   * „wegCrossroadsPinewood.riesenbaeume“.
   */
  readonly kulisse?: string;
  /**
   * Buchrätsel (Auftrag F, 5.12.2026; runden.json `buchraetsel`): statt Buchübungen und Themen
   * bis zu `anzahl` fällige Wiederholungskarten des Taktiktrainers der Buch-App. Die App wertet die
   * Karte nur bei „richtig beim ersten Versuch ohne Hilfe“; ein Fehlversuch wertet nichts.
   * Beispiel: Hectors Tischsets im Diner von Maple Falls → buchraetsel true, anzahl 3.
   */
  readonly buchraetsel?: boolean;
  /**
   * Feste Aufgaben des Taktiktrainers in dieser Reihenfolge (runden.json `aufgaben`) statt
   * Buchübungen und Themen. Beispiel: Ambroses Probe auf dem Dachboden → [„taktik-l-gBG5o“]
   * (Grundreihenmatt in einem Zug; regeln/selbsteinschaetzung.ts).
   */
  readonly aufgaben?: readonly string[];
  /**
   * Probe statt Übung (runden.json `einmal`): kein „Noch einmal“, keine Münzen, und eine Aufgabe
   * mit geholtem Hinweis zählt nur halb (`mitHilfe`), damit die Probe ehrlich misst.
   */
  readonly einmal?: boolean;
  /**
   * Erinnerung Ambroses (docs/spiel/08, F1; Entscheidung C3): statt Motivaufgaben eine
   * Klassikerpartie aus inhalte/zusatzpartien/klassiker.json Zug für Zug erraten, ab `abZug` mit
   * der Seite `seite`, bis `bisZug` (ohne Angabe bis zum Ende der Partie). Beispiel: Paulsen gegen
   * Morphy, New York 1857, ab Zug 13 mit Schwarz.
   */
  readonly erinnerung?: {
    readonly partie: string;
    readonly abZug: number;
    readonly bisZug?: number;
    readonly seite: "white" | "black";
  };
}

/** Ergebnis einer Aufgabenrunde für das Spiel. */
export interface Aufgabenergebnis {
  readonly kennung: string;
  /** Je Aufgabe in der gespielten Reihenfolge; „mitHilfe“ zählt einen halben Punkt (R31). */
  readonly ergebnisse: readonly Antwortergebnis[];
  readonly sekunden: number;
}

/** Was der Leser in einer Runde erreicht hat (im Spielstand, je Runde ein Eintrag). */
export interface Rundenstand {
  readonly kennung: string;
  readonly bestanden: boolean;
  readonly versuche: number;
  /** Punkte und mögliche Punkte des letzten Versuchs. */
  readonly punkte: number;
  readonly moeglich: number;
}

/**
 * Ergebnis des Tagesrätsels (regeln/tagesraetsel.ts) für die Ergebniskarte: gelöst, Münzen,
 * Serie (Tage in Folge, heute mitgezählt), wer den Satz dazu sagt und welcher Satz.
 * `gewertet` ist false, wenn der Tag schon gespielt war (etwa nach einem Rückschritt der Uhr).
 */
export interface Tagesraetselergebnis {
  readonly geloest: boolean;
  readonly muenzen: number;
  readonly serie: number;
  readonly gewertet: boolean;
  /** Textschlüssel des Satzes, etwa „tagesraetsel.satz.ambrose.geloest.2“. */
  readonly satz: string;
  /** Sprecherkennung für Name und Porträt („ambrose“ oder „abernathy“). */
  readonly sprecher: string;
}
