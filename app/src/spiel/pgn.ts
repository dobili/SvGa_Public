/**
 * Eine Partie gegen die Engine als PGN (Pflichtenheft 5.3 „Export als PGN“).
 *
 * Rolle im Gesamtbild: Der Leser kann seine Partie kopieren oder als Datei sichern und in
 * anderen Programmen öffnen. Die Züge stehen in der international üblichen Schreibweise (englische
 * Buchstaben), damit jedes Programm sie lesen kann. Absichtliche Fehler der Engine stehen als
 * Kommentar hinter dem Zug, seit 0.3 auch der Uhrstand nach dem Zug als „[%clk 0:04:32]“ wie bei
 * Lichess (spiel/zugzeiten.ts; Wunsch des Autors, 8.12.2026), den andere Programme anzeigen.
 * Abhängigkeiten: spiel/partie.ts, spiel/ergebnis.ts, spiel/zugzeiten.ts.
 */
import { pgnErgebnis } from "./ergebnis";
import { stellungen, type Partie } from "./partie";
import { uhrNachZug } from "./zugzeiten";

/** Kopfangaben, die die Oberfläche in der Sprache des Lesers liefert. */
export interface Pgnkopf {
  readonly ereignis: string;
  readonly leser: string;
  readonly engine: string;
  /**
   * Namen nach Brettfarbe; gehen vor `leser` und `engine` (Mensch gegen Mensch, eingelesene
   * Partie: dort gibt es keinen Leser gegen eine Engine, siehe namenNachFarbe).
   */
  readonly namen?: Spielernamen;
}

/** Die Namen der beiden Spieler nach Brettfarbe. */
export interface Spielernamen {
  readonly weiss: string;
  readonly schwarz: string;
}

/**
 * Die Namen nach Brettfarbe für Partien ohne Engine, sonst undefined.
 *
 * Warum: Bis 0.3.110 schrieb der Export für Mensch gegen Mensch „Weiß“ als Leser und „Schwarz“ als
 * Gegner und ordnete beide dann nach der Farbe des Lesers zu; hatte der Leser beim Einlesen
 * Schwarz gewählt, stand [White "Schwarz"] im Kopf, und die Namen aus der PGN fehlten (Prüfung
 * RV2, Befund 4). Eingaben: Partie, die Farbnamen der Oberfläche („Weiß“, „Schwarz“).
 * Beispiel: eingelesen „Anna“ gegen „Ben“ → { weiss: „Anna“, schwarz: „Ben“ }, auch als Schwarz.
 * Sonderfall: Partie gegen die Engine → undefined (dann gelten Leser und Engine).
 */
export function namenNachFarbe(partie: Partie, farbnamen: Spielernamen): Spielernamen | undefined {
  const { gegner, importiert } = partie.einstellung;
  if (importiert) return importiert;
  return gegner === "mensch" ? farbnamen : undefined;
}

const GRUNDSTELLUNG = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
/** Zeilenlänge der Zugfolge, wie im PGN-Standard empfohlen. */
const ZEILENLAENGE = 80;
const SEKUNDE_MS = 1000;
const MINUTE_S = 60;
const STUNDE_S = 3600;

function kopfzeile(name: string, wert: string): string {
  return `[${name} "${wert.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"]`;
}

/** Die Zugfolge mit Zugnummern und Kommentaren, ohne Zeilenumbruch. */
function zugtext(
  partie: Partie,
  kommentare: ReadonlyMap<number, string>,
  zeichen: ReadonlyMap<number, string>,
): string[] {
  const alle = stellungen(partie);
  const teile: string[] = [];
  let nachKommentar = false;
  partie.zuege.forEach((zug, index) => {
    const [, seite = "w", , , , nummer = "1"] = (alle[index] ?? "").split(" ");
    if (seite === "w") teile.push(`${nummer}.`);
    else if (index === 0 || nachKommentar) teile.push(`${nummer}...`);
    teile.push(zug.san + (zeichen.get(index) ?? ""));
    const kommentar = zugkommentar(uhrNachZug(partie, index), kommentare.get(index));
    if (kommentar) teile.push(`{${kommentar}}`);
    nachKommentar = kommentar !== null;
  });
  return teile;
}

/** Uhrstand als „[%clk 0:04:32]“ (Stunden, Minuten, Sekunden wie bei Lichess). */
function clk(ms: number): string {
  const sekunden = Math.floor(ms / SEKUNDE_MS);
  const zwei = (zahl: number) => String(zahl).padStart(2, "0");
  const stunden = Math.floor(sekunden / STUNDE_S);
  const minuten = Math.floor((sekunden % STUNDE_S) / MINUTE_S);
  return `[%clk ${stunden}:${zwei(minuten)}:${zwei(sekunden % MINUTE_S)}]`;
}

/** Kommentar hinter einem Zug: Uhrstand und Text, ohne geschweifte Klammern; null ohne beides. */
function zugkommentar(uhrMs: number | null, text: string | undefined): string | null {
  const teile = [uhrMs === null ? "" : clk(uhrMs), (text ?? "").replace(/[{}]/g, "")];
  const kommentar = teile.filter((teil) => teil.length > 0).join(" ");
  return kommentar.length > 0 ? kommentar : null;
}

/** Bricht die Wörter in Zeilen bis zur empfohlenen Länge um. */
function umbrechen(woerter: readonly string[]): string {
  const zeilen: string[] = [];
  let zeile = "";
  for (const wort of woerter) {
    if (zeile && zeile.length + 1 + wort.length > ZEILENLAENGE) {
      zeilen.push(zeile);
      zeile = wort;
    } else {
      zeile = zeile ? `${zeile} ${wort}` : wort;
    }
  }
  if (zeile) zeilen.push(zeile);
  return zeilen.join("\n");
}

/**
 * Der Tag eines Zeitpunkts nach Ortszeit für PGN-Kopf und Dateinamen.
 *
 * Warum: Mit dem UTC-Tag stand bei einer Partie kurz nach Mitternacht der Vortag im Kopf
 * (Fehlertest 1.11.2026). Beispiel: „2026-10-15T08:00:00.000Z“ → „2026.10.15“; mit Trenner „-“
 * → „2026-10-15“. Sonderfall: Unlesbare Angabe → ihre ersten zehn Zeichen wie bisher.
 */
export function pgnDatum(iso: string, trenner = "."): string {
  const zeit = new Date(iso);
  if (Number.isNaN(zeit.getTime())) return iso.slice(0, "JJJJ-MM-TT".length).replace(/-/g, trenner);
  const zweistellig = (z: number) => String(z).padStart(2, "0");
  return [zeit.getFullYear(), zweistellig(zeit.getMonth() + 1), zweistellig(zeit.getDate())].join(
    trenner,
  );
}

/**
 * Schreibt die Partie als PGN.
 *
 * Eingaben: Partie, Kopfangaben, Kommentare je Halbzug (Index → Text, etwa „Absichtlicher
 * Fehler: eine Figur hängen lassen (W1)“), Zugzeichen der Auswertung je Halbzug („?“). Ausgabe: PGN-Text mit den sieben Pflichtangaben,
 * bei eigener Startstellung mit „SetUp“ und „FEN“.
 * Beispiel: Grundstellung, 1. e4 e5, Leser Weiß → „[White "Du"] … 1. e4 e5 *“.
 */
export function alsPgn(
  partie: Partie,
  kopf: Pgnkopf,
  kommentare: ReadonlyMap<number, string> = new Map(),
  zeichen: ReadonlyMap<number, string> = new Map(),
): string {
  const leserWeiss = partie.einstellung.eigeneFarbe === "white";
  const namen = kopf.namen ?? {
    weiss: leserWeiss ? kopf.leser : kopf.engine,
    schwarz: leserWeiss ? kopf.engine : kopf.leser,
  };
  const datum = pgnDatum(partie.begonnen);
  const ergebnis = pgnErgebnis(partie.ende);
  const start = partie.einstellung.startFen;
  const kopfzeilen = [
    kopfzeile("Event", kopf.ereignis),
    kopfzeile("Site", "Schach von Grund auf"),
    kopfzeile("Date", datum),
    kopfzeile("Round", "-"),
    kopfzeile("White", namen.weiss),
    kopfzeile("Black", namen.schwarz),
    kopfzeile("Result", ergebnis),
    ...(start === GRUNDSTELLUNG ? [] : [kopfzeile("SetUp", "1"), kopfzeile("FEN", start)]),
  ];
  const zuege = umbrechen([...zugtext(partie, kommentare, zeichen), ergebnis]);
  return `${kopfzeilen.join("\n")}\n\n${zuege}\n`;
}
