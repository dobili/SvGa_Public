/**
 * Eine Partie gegen die Engine: Einstellung, Züge beider Seiten, Rücknahme, Ende.
 *
 * Rolle im Gesamtbild: Pflichtenheft 5.2 „Spielen gegen die Engine“: aus jeder Stellung (Grund-
 * stellung, Buchabbildung, Trainerstellung) zu Ende spielen, Seite und Stufe wählen, Züge
 * zurücknehmen (abschaltbar). Ziel ist immer der Sieg, ein eigenes Spielziel gibt es nicht
 * (Entscheidung des Autors, 16.10.2026). Alle Funktionen sind rein: Sie geben eine neue Partie
 * zurück und ändern die alte nicht. So lässt sich die Partie speichern (speicher/) und nach
 * einem Neuladen fortsetzen.
 * Abhängigkeiten: chessops, spiel/zuege.ts, spiel/ergebnis.ts, spiel/uhr.ts, engine/fehlerart.ts.
 */
import type { Probeherkunft } from "./probepartie";
import { freieRegeln, freiSpielbar } from "./varianten/freieregeln";
import type { Variantenkennung } from "./varianten/variante";
import { varianteDerEinstellung, type Appvariante } from "./appvariante";
import type { Stilmix, Stilname } from "../engine/stile";
import type { Color } from "chessops/types";
import type { BlinderFleck } from "../engine/blindeFlecken";
import type { Fehlerart } from "../engine/fehlerart";
import type { Stufennummer } from "../engine/stufen";
import type { Wertungstempo } from "./elomodell";
import type { Phase } from "../schach/phase";
import { partieendeDurchZeit, partieendeNach, type Partieende } from "./ergebnis";
import { makeFen } from "chessops/fen";
import { steineMoeglich } from "./umwandlung";
import { neueUhr, type Uhreinstellung, type Uhrstand } from "./uhr";
import { fenNach, regelstellung, regelstellungFuer } from "./zuege";

/** Wert von `eroeffnung`, wenn die Engine irgendeiner Variante des Buches folgen soll. */
export const EROEFFNUNG_BUCH = "buch";
/**
 * Wert von `eroeffnung` seit 0.2.128 (Vorgabe): Der Bot eröffnet wie Menschen seiner Stärke
 * (engine/praxisbuch.ts). Mit Vorsilbe PRAXIS_VORSILBE folgt er einer benannten Eröffnung aus der
 * Praxis („praxis:Sicilian Defense“) und danach dem Praxisbuch.
 */
export const EROEFFNUNG_PRAXIS = "praxis";
/** Vorsilbe vor dem Namen einer benannten Eröffnung aus der Praxis („praxis:Sicilian Defense“). */
export const PRAXIS_VORSILBE = "praxis:";

/** Gegner: die Engine oder ein Mensch am selben Gerät (beide Seiten selbst spielen). */
export type Gegnerart = "engine" | "mensch";

/** Spielhilfen während der Partie (vor der Partie zuschaltbar). */
export interface Spielhilfen {
  /** Die Symbole am Brett: Zählen, Röntgen, Warnsignale. */
  readonly symbole: boolean;
  /** Die Bündel mit den Werkzeugen unter dem Brett und der Hinweis. */
  readonly werkzeuge: boolean;
}

export interface Partieeinstellung {
  readonly startFen: string;
  /** Die Seite des Lesers. */
  readonly eigeneFarbe: Color;
  /** Stufe im Mittelspiel (zugleich die „Stufe“ der Partie in Anzeige und PGN). */
  readonly stufe: Stufennummer;
  /**
   * Stufe je Phase (Wunsch des Autors): Die Engine folgt der Phase der Stellung
   * (spiel/phasen.ts) und wechselt Zug für Zug um höchstens eine Stufe (engine/stufen.ts).
   */
  readonly stufenJePhase: Readonly<Record<Phase, Stufennummer>>;
  /** null: ohne Uhr. */
  readonly uhr: Uhreinstellung | null;
  readonly ruecknahmeErlaubt: boolean;
  /** Abbildungsnummer, wenn die Partie an einer Abbildung begann („1.26“), sonst null. */
  readonly abbildung: string | null;
  /** Gegner: die Engine oder ein Mensch am selben Gerät. */
  readonly gegner: Gegnerart;
  /**
   * Seit 0.2.143: Der Bot wählt mit Maia (Paket geladen und eingeschaltet beim Beginn). Gilt für
   * die ganze Partie, auch wenn der Schalter mitten in der Partie umgestellt wird; fehlend: ohne.
   */
  readonly maia?: boolean;
  /** Kennung eines vorgefertigten oder eigenen Gegners (engine/gegner.ts), sonst null. */
  readonly bot: string | null;
  /** Name des Gegners zur Zeit der Partie (eigene Gegner lassen sich löschen). */
  readonly botName?: string | null;
  /** Eigener Gegner: erlaubte Fehlerarten (null oder fehlend: alle) und Stil (−2 bis 2). */
  readonly fehlerarten?: readonly Fehlerart[] | null;
  readonly stil?: number;
  /** Blinde Flecken des Gegners (engine/blindeFlecken.ts); fehlend: keine. */
  readonly blindeFlecken?: readonly BlinderFleck[];
  /**
   * Erweiterter Modus eigener Gegner: Gewicht je Fehlerart und Fleck (0 aus, 1 wie
   * Menschen), Fehlerhäufigkeit insgesamt, Höchstverlust je Art in Bauern; fehlend: wie Menschen.
   */
  readonly gewichte?: Readonly<Partial<Record<Fehlerart | BlinderFleck, number>>>;
  readonly haeufigkeit?: number;
  readonly hoechstverlust?: Readonly<Partial<Record<Fehlerart, number>>>;
  /** Stil eines eigenen Gegners (engine/stile.ts); fehlend: der Regler `stil`. */
  readonly stilname?: Stilname;
  /**
   * Stil-Mischung (Wunsch des Autors, engine/stile.ts): je Stil 50 bis 125 %, je Achse
   * höchstens einer. Vorhanden: gilt statt `stilname` (der dann der erste Stil ist).
   */
  readonly stilmix?: Stilmix;
  readonly hilfen: Spielhilfen;
  /** Variantenpartie der App (seit 14.12.2026, spiel/appvariante.ts): Variante, Elo des Gegners. */
  readonly variante?: Appvariante;
  /** Zählt die Partie für die Wertung des Lesers (spiel/wertung.ts)? */
  readonly gewertet: boolean;
  /**
   * Eröffnung, der die Engine folgen soll (Name aus dem Eröffnungsindex);
   * EROEFFNUNG_BUCH: irgendeine Variante des Buches (Buchtreue 0,85); null: die Engine spielt die
   * Eröffnung selbst, ohne Buch (Wunsch des Autors); EROEFFNUNG_PRAXIS (Vorgabe seit
   * 0.2.128): wie Menschen ihrer Stärke; „praxis:Name“: eine benannte Eröffnung aus der Praxis.
   */
  readonly eroeffnung: string | null;
  /**
   * Seit 8.12.2026 (Abenteuer, Ansage gegen Spiel): Der Bot spielt die eigenen Züge der Linie
   * aus „praxis:Name“ auch nach einer Abweichung des Gegenübers, solange sie regelgerecht sind
   * (engine/praxisbuch.ts systemzug). Fehlt: nur solange die Partie der Linie folgt.
   */
  readonly eroeffnungSystem?: boolean;
  /**
   * Seit 0.2.117: eine aus PGN eingelesene Partie mit den Namen aus White und Black
   * (spiel/pgnimport.ts); fehlend bei allen in der App gespielten Partien.
   */
  readonly importiert?: { readonly weiss: string; readonly schwarz: string };
  /**
   * Seit Format 8: eine Probepartie „von hier“ aus einer Variante oder einer Auswertung
   * (spiel/probepartie.ts); sie zählt nirgends und liegt nur im Feld „probe“ des Spielstands.
   */
  readonly probe?: Probeherkunft;
  /**
   * Seit Format 11: eine Begegnung des Schach-Abenteuers (app/src/abenteuer/, Entscheidung A2).
   * Die Kennung nennt den Partieauftrag des Spiels; die Partieansicht zeigt dann die Kartenleiste
   * und „Zurück zur Stadt“, und das Spiel übernimmt das Ergebnis beim Rückweg in den Spielstand.
   * Fehlend bei allen gewöhnlichen Partien. `zeitnotBis` (seit Schritt 13 des Abenteuers): Bis
   * vor diesen Halbzug spielt der Bot wie in Zeitnot, weil der Leser den Spruch „Großes Maul“
   * gespielt hat (spiel/botzeit.ts, wahlRestzeit); die echte Uhr bleibt unberührt.
   */
  readonly abenteuer?: {
    readonly kennung: string;
    /**
     * Speicherplatz des Abenteuers, zu dem die Partie gehört: Beginn seines Spielstands
     * (Abenteuerstand.begonnen, seit 27.11.2026, beliebig viele Spielstände). Tagebuch und
     * Rückweg zählen so nur die Partien des eigenen Platzes; fehlt bei älteren Partien.
     */
    readonly spielstand?: string;
    /**
     * Zählt die Partie für Tagesprotokoll, Rekorde und Ziele der App (Partieauftrag.zaehltFuerApp,
     * Entscheidung A2)? Fehlt bei älteren Abenteuerpartien: dann zählt sie nicht. Für Wertung,
     * Rivalen und Duelle zählt eine Abenteuerpartie nie (training/duelle.ts).
     */
    readonly zaehltFuerApp?: boolean;
    readonly zeitnotBis?: number;
    /** Zeit, die Karten oder die Vorgabe dem Leser schenkten (ms); zählt nicht als genutzt (partieergebnis.uhrbilanzAus). */
    readonly zeitgeschenkMs?: number;
    /** Bully-Modus: Mit mehr Zeit und schlechterer Stellung spielt der Bot auf Zeit (spiel/flaggen.ts). */
    readonly flaggen?: boolean;
    /** Stärkewechsel (Halbfinale, Konzern-Junior ohne Gerät): ab Halbzug `faktor`-mal häufiger Fehler (spiel/botzeit.ts). */
    readonly abgelenktAb?: { readonly halbzug: number; readonly faktor: number };
    /**
     * Schon angewandte Stärkewechsel der Begegnung (Nummern in `staerkeNach`, begegnungen.json):
     * Ein Dialog in der Partie hat den Gegner stärker gemacht (abenteuer/regeln/staerkewechsel.ts).
     */
    readonly staerkeWechsel?: readonly number[];
    /** Schachvariante einer Begegnung (spiel/varianten/variante.ts; „blind“ blendet Figuren aus). */
    readonly variante?: Variantenkennung;
    /** Lehrpartie einer Variante: Der Gegner schont den Leser (spiel/varianten/lehrpartie.ts). */
    readonly lehrpartie?: true;
    /** Kandidatenwahl für den ersten Zug des Gegners (spiel/vorgabezug.ts, Stream auf Weg 4). */
    readonly kandidaten?: readonly string[];
    /** Buch und Bruch (spiel/vorgabezug.ts, Z-1 auf Weg 10): Linie, danach schwache Stufe. */
    readonly buchbruch?: { readonly linie: readonly string[]; readonly stufe: Stufennummer };
    /** Vorspiel (B7, spiel/vorgabezug.ts): die App spielt die Linie beider Seiten, dann der Leser. */
    readonly vorspiel?: readonly string[];
    /** Lebendschach (Weg 9): Karte, deren Hintergrundbild hinter dem Brett steht. */
    readonly kulisse?: string;
    /**
     * Porträt des Gegners im Zusatzpaket („portraets/jo.svg“), für den Kopf der Spielhülle
     * (abenteuer/anbindung/PartieHuelle.tsx, docs/spiel/18_Spielhuelle.md).
     */
    readonly portraet?: string;
    /**
     * Vorgeschichte (Vorrat Bot gegen Bot, abenteuer/regeln/vorrat.ts): die Züge ab der
     * Grundstellung bis zur Startstellung, für den erzählten Einstieg; fehlend sonst.
     */
    readonly vorgeschichte?: readonly string[];
    /**
     * Kurze Partieform (Regelwerk R13 bis R13b, abenteuer/regeln/kurzform.ts): Nach `zuege`
     * eigenen Zügen entscheidet die Bewertung der Stellung; fehlend bei ganzen Partien.
     */
    readonly kurzform?: {
      readonly art: "stellungsduell" | "vorteil" | "endspiel";
      readonly zuege: number;
      readonly mindestvorteil?: number;
      readonly ziel?: "sieg" | "remis";
    };
  };
}

/** Ein Halbzug der Partie. Bei Engine-Zügen mit Herkunft und, falls absichtlich, Fehlerart. */
export interface Partiezug {
  readonly san: string;
  readonly von: "leser" | "engine";
  readonly quelle: "leser" | "buch" | "engine" | "fehler";
  readonly fehler: Fehlerart | null;
  /** Verlust des absichtlichen Fehlers in Bauerneinheiten, sonst 0. */
  readonly verlust: number;
  /** Bei Zügen der Engine: die Stufe, mit der sie diesen Zug gespielt hat. */
  readonly stufe?: Stufennummer;
  /** Restzeit des Ziehenden beim Ziehen, vor dem Zuschlag (spiel/zugzeiten.ts); ohne Uhr fehlt sie. */
  readonly uhrMs?: number;
  /** Bully-Modus: So hat der Bot diesen Zug beim Spielen auf Zeit gewählt (spiel/flaggen.ts). */
  readonly flagg?: "patt" | "schach" | "mauern" | "sicher";
}

export interface Partie {
  readonly id: string;
  /** Beginn als ISO-Zeit („2026-10-15T08:00:00.000Z“). */
  readonly begonnen: string;
  readonly einstellung: Partieeinstellung;
  readonly zuege: readonly Partiezug[];
  /** Wie oft der Leser zurückgenommen hat (für die Auswertung). */
  readonly ruecknahmen: number;
  readonly uhr: Uhrstand | null;
  readonly ende: Partieende | null;
  /** Zeitklasse der Wertung, am Ende nach der genutzten Zeit festgelegt (spiel/genutztezeit.ts). */
  readonly zeitklasse?: Wertungstempo;
}

/**
 * Beginnt eine neue Partie.
 *
 * Eingaben: Einstellung, eindeutige Kennung, Beginn als ISO-Zeit (für Tests fest).
 * Ausgabe: Partie ohne Züge, oder null, wenn die Startstellung keine spielbare Stellung ist
 * (Lehrbild ohne König, regelwidrige Stellung, schon Matt oder Patt).
 * Beispiel: Abb. 1.26, Leser spielt Weiß, Stufe 1 → Partie, Weiß am Zug.
 */
export function neuePartie(
  einstellung: Partieeinstellung,
  id: string,
  begonnen: string,
): Partie | null {
  if (!spielbar(einstellung.startFen, varianteDerEinstellung(einstellung))) return null;
  const uhr = einstellung.uhr ? neueUhr(einstellung.uhr) : null;
  return { id, begonnen, einstellung, zuege: [], ruecknahmen: 0, uhr, ende: null };
}

/**
 * Kann man aus dieser Stellung eine Partie beginnen (legal, mit Zügen, beide Könige, und nicht
 * mehr Figuren, als durch Umwandlung entstehen können; sonst verweigert Stockfish die Stellung)?
 */
export function spielbar(fen: string, variante?: string): boolean {
  const frei = freieRegeln(variante);
  if (frei) return freiSpielbar(frei, fen);
  // Varianten mit eigenen Regeln (Räuberschach ohne König, Königsrennen, nur Könige am Hügel):
  // spielbar, solange die Stellung nach ihren Regeln gilt und noch nicht zu Ende ist.
  if (variante && regelstellungFuer(fen, variante)?.rules !== "chess") return ladbar(fen, variante);
  const pos = ladbar(fen) ? regelstellung(fen) : null;
  return pos !== null && steineMoeglich(pos.board, "white") && steineMoeglich(pos.board, "black");
}

/**
 * Lässt sich eine gespeicherte Partie mit dieser Startstellung laden? Wie spielbar, aber ohne
 * die Prüfung der Umwandlungen, damit ältere Partien eines Lesers nicht verloren gehen.
 */
export function ladbar(fen: string, variante?: string): boolean {
  const frei = freieRegeln(variante);
  if (frei) return freiSpielbar(frei, fen);
  const pos = variante ? regelstellungFuer(fen, variante) : regelstellung(fen);
  return pos !== null && !pos.isEnd();
}

/** Die Variante der Partie (App oder Abenteuer, spiel/varianten/), sonst undefined. */
export function varianteDer(partie: Partie): string | undefined {
  return varianteDerEinstellung(partie.einstellung);
}

/**
 * Die Startstellung so geschrieben, wie chessops jede weitere Stellung schreibt.
 *
 * Warum: Buch-FENs nennen oft ein en-passant-Feld, auf dem niemand schlagen kann („… b KQkq e3“
 * nach 1. e4), oder ein Rochaderecht ohne Turm. chessops lässt beides in den folgenden Stellungen
 * weg; ohne Angleichen zählte die Startstellung bei der dreifachen Wiederholung nicht mit
 * (Regel: Kapitel 0, Remisregeln; Befund der Engine-Prüfung, 4.12.2026).
 * Sonderfälle: nur bei Standardregeln (Varianten unverändert); unlesbare FEN bleibt roh.
 */
function startstellung(startFen: string, variante: string | undefined): string {
  if (variante !== undefined) return startFen;
  const pos = regelstellung(startFen);
  return pos ? makeFen(pos.toSetup()) : startFen;
}

/** Alle Stellungen der Partie, von der Startstellung bis zur aktuellen (Regeln der Variante). */
export function stellungen(partie: Partie): string[] {
  const variante = varianteDer(partie);
  const liste = [startstellung(partie.einstellung.startFen, variante)];
  for (const zug of partie.zuege) {
    const naechste = fenNach(liste[liste.length - 1] ?? "", zug.san, variante);
    if (!naechste) break;
    liste.push(naechste);
  }
  return liste;
}

/** Die aktuelle Stellung. */
export function aktuelleFen(partie: Partie): string {
  const alle = stellungen(partie);
  return alle[alle.length - 1] ?? partie.einstellung.startFen;
}

/** Wer ist am Zug? */
export function amZug(partie: Partie): Color {
  return aktuelleFen(partie).split(" ")[1] === "b" ? "black" : "white";
}

/** Halbzüge je Zugpaar: Gerade Halbzüge zieht die Seite, die in der Startstellung am Zug ist. */
const HALBZUEGE_JE_PAAR = 2;

/**
 * Ist der Halbzug ein eigener Zug des Lesers, der in seine Bilanz zählt?
 *
 * Warum: Eine eingelesene Partie führt beide Seiten als „leser“ (spiel/pgnimport.ts), weil die
 * Auswertung beide zeigt. In Bilanzen über die eigenen Partien („Muster aus deinen Partien“)
 * zählten so die Fehler des Gegners mit (Prüfung RV2, Befund 5). Dort zählt nur die gewählte
 * Farbe. Mensch gegen Mensch am selben Gerät: beide Seiten, wie bisher.
 * Beispiel: eingelesen als Weiß, Index 3 (2... g5) → nein; Index 2 (2. d4) → ja; Zug der Engine → nein.
 */
export function zugDesLesers(partie: Partie, index: number): boolean {
  if (partie.zuege[index]?.von !== "leser") return false;
  const { importiert, startFen, eigeneFarbe } = partie.einstellung;
  if (!importiert) return true;
  const startWeiss = startFen.split(" ")[1] !== "b";
  const weiss = (index % HALBZUEGE_JE_PAAR === 0) === startWeiss;
  return (weiss ? "white" : "black") === eigeneFarbe;
}

/** Ist der Leser am Zug und läuft die Partie noch? */
export function leserAmZug(partie: Partie): boolean {
  if (partie.ende) return false;
  // Mensch gegen Mensch: Es zieht immer ein Mensch.
  if (partie.einstellung.gegner === "mensch") return true;
  return amZug(partie) === partie.einstellung.eigeneFarbe;
}

/**
 * Hängt einen Zug an und prüft danach das Ende.
 *
 * Warum: Leser und Engine ziehen über dieselbe Funktion; die Oberfläche drückt danach die Uhr
 * (spiel/uhr.ts). Ausgabe: neue Partie oder null, wenn der Zug nicht legal ist oder die Partie
 * schon zu Ende ist. Beispiel: Grundstellung, Leser Weiß, „e4“ → ein Zug, Schwarz am Zug.
 */
export function ziehe(partie: Partie, zug: Partiezug): Partie | null {
  if (partie.ende) return null;
  const vorher = stellungen(partie);
  const variante = varianteDer(partie);
  const danach = fenNach(vorher[vorher.length - 1] ?? "", zug.san, variante);
  if (!danach) return null;
  const ende = partieendeNach([...vorher, danach], variante);
  return { ...partie, zuege: [...partie.zuege, zug], ende };
}

/** Ein Zug des Lesers. */
export function leserzug(san: string): Partiezug {
  return { san, von: "leser", quelle: "leser", fehler: null, verlust: 0 };
}

/**
 * Nimmt den letzten eigenen Zug zurück, samt der Antwort der Engine, falls schon gespielt.
 *
 * Warum: Pflichtenheft 5.2 „Zugrücknahme (abschaltbar)“. Danach ist wieder der Leser am Zug.
 * Ausgabe: neue Partie oder null, wenn Rücknahme abgeschaltet ist, kein eigener Zug existiert oder
 * die Partie beendet ist.
 * Beispiel: 1. e4 e5 → Rücknahme → Grundstellung, Weiß am Zug.
 * Sonderfall: Nach dem Ende (auch ungewertet) gibt es keine Rücknahme mehr (Entscheidung des
 * Autors Q12-2, 1.11.2026). Bis 0.3.44 hob sie das Ende auf; eine erneut beendete Partie zählten
 * Tagesprotokoll, Siege, Rekorde, Rivale und Ziele dann doppelt.
 */
export function nimmZurueck(partie: Partie): Partie | null {
  if (!partie.einstellung.ruecknahmeErlaubt || partie.ende) return null;
  const letzterEigener = partie.zuege.map((z) => z.von).lastIndexOf("leser");
  if (letzterEigener < 0) return null;
  return {
    ...partie,
    zuege: partie.zuege.slice(0, letzterEigener),
    ruecknahmen: partie.ruecknahmen + 1,
    ende: null,
  };
}

/** Der Leser gibt auf; die Engine gewinnt. Bei Mensch gegen Mensch gibt die Seite am Zug auf. */
export function gibAuf(partie: Partie): Partie {
  if (partie.ende) return partie;
  const verlierer =
    partie.einstellung.gegner === "mensch" ? amZug(partie) : partie.einstellung.eigeneFarbe;
  const sieger: Color = verlierer === "white" ? "black" : "white";
  return { ...partie, ende: { art: "aufgabe", sieger } };
}

/** Die Zeit einer Seite ist abgelaufen. */
export function zeitUeberschritten(partie: Partie, farbe: Color): Partie {
  if (partie.ende) return partie;
  return { ...partie, ende: partieendeDurchZeit(aktuelleFen(partie), farbe) };
}

/** Neuer Uhrstand (die Oberfläche rechnet ihn mit spiel/uhr.ts aus). */
export function mitUhr(partie: Partie, uhr: Uhrstand): Partie {
  return { ...partie, uhr };
}
