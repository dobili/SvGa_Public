/**
 * Aufgaben eines Arbeitsblattes: aus Abbildungen, Übungen oder Taktikaufgaben eine einheitliche
 * Liste mit Stellung, Aufgabentext und Lösungstext.
 *
 * Rolle im Gesamtbild: Funktion C „Druckansicht“. Die Oberfläche (ui/komponenten/druck/) zeichnet
 * jede Blattaufgabe als Diagramm mit Nummer und Text und sammelt die Lösungen am Ende. Gedruckt
 * wird nur, was die App ohnehin zeigt: Bildunterschriften, Übungen und ihre Lösungen aus den
 * Buchdaten, Taktikaufgaben aus den Trainerdaten. Reine Funktionen.
 * Abhängigkeiten: daten/laden.ts (Typen), daten/trainerdaten.ts (Typ), schach/notation.ts,
 * training/taktiktrainer.ts, training/zufall.ts, druckwahl.ts.
 */
import type { Abbildung, Kapitel, Textteil } from "../daten/laden";
import type { Taktikaufgabe } from "../daten/trainerdaten";
import type { Mattbild } from "../schach/mattbilder";
import { sanInSprache } from "../schach/notation";
import { taktikrunde, type Taktikmotiv } from "../training/taktiktrainer";
import { festerZufall } from "../training/zufall";
import type { Druckquelle, Druckwahl } from "./druckwahl";

/** Ein Stück Text auf dem Blatt: schlicht, fett oder kursiv; „umbruch“ beginnt eine neue Zeile. */
export type Druckteil =
  | { readonly art: "text"; readonly text: string; readonly stil: "normal" | "fett" | "kursiv" }
  | { readonly art: "umbruch" };

/** Seite am Zug, wie in der FEN: „w“ Weiß, „b“ Schwarz. */
export type Seite = "w" | "b";

/** Stellung eines Diagramms mit den Markierungen des Buches. */
export interface Blattstellung {
  readonly fen: string;
  readonly pfeile: Abbildung["pfeile"];
  readonly felder: Abbildung["felder"];
}

/** Eine Aufgabe auf dem Blatt, gleich aus welcher Quelle. */
export interface Blattaufgabe {
  /** Woher die Aufgabe kommt; bei Taktik ergänzt die Oberfläche „Finde die beste Fortsetzung“. */
  readonly art: Druckquelle;
  readonly kennung: string;
  /** Abbildungsnummer im Buch, etwa „5.4“; null bei Aufgaben von Lichess oder Textübungen. */
  readonly abbildung: string | null;
  /** Nummer der Übung im Buch, etwa 23; sonst null. */
  readonly uebung: number | null;
  /** Diagramm; null bei reinen Textübungen. */
  readonly stellung: Blattstellung | null;
  readonly amZug: Seite;
  /** Text unter dem Diagramm; leer heißt: nur „Weiß am Zug“ (die Oberfläche ergänzt es). */
  readonly aufgabe: readonly Druckteil[];
  /** Text auf der Lösungsseite; leer heißt: keine Lösung zu dieser Aufgabe. */
  readonly loesung: readonly Druckteil[];
  /** Motiv einer Taktikaufgabe, nur auf der Lösungsseite. */
  readonly motiv: Taktikmotiv | null;
  /** Mattbild einer Taktikaufgabe ohne Motiv (Thema „Mattbilder“), nur auf der Lösungsseite. */
  readonly mattbild: Mattbild | null;
  /** Aufgabe aus der Lichess-Datenbank (CC0): Die Quellenzeile nennt sie dann. */
  readonly lichess: boolean;
}

/** Seite am Zug aus dem zweiten Feld der FEN; ohne Angabe Weiß. */
export function amZugAus(fen: string): Seite {
  return fen.split(" ")[1] === "b" ? "b" : "w";
}

/**
 * Textteile des Buches als schlichte Druckteile.
 *
 * Zweck: Auf Papier gibt es nichts anzutippen; Verweise, Begriffe und Stellen werden zu Text, ein
 * Absatz zu einem Zeilenumbruch. Züge kommen in die Notation der Sprache (wie Unterschrift.tsx).
 * Eingaben: Textteile, Funktion für Züge. Beispiel: [„Nach “, Zug „3... c5“] → zwei Textteile.
 * Sonderfälle: leere Texte fallen weg; ein Absatz am Anfang oder Ende ebenso.
 */
export function druckteile(
  teile: readonly Textteil[],
  zug: (text: string) => string = (text) => text,
): Druckteil[] {
  const ergebnis: Druckteil[] = [];
  for (const teil of teile) {
    if (teil.art === "absatz") {
      if (ergebnis.length > 0) ergebnis.push({ art: "umbruch" });
      continue;
    }
    const text = teil.art === "zug" ? zug(teil.text) : teil.text;
    if (text === "") continue;
    ergebnis.push({ art: "text", text, stil: teil.stil ?? "normal" });
  }
  while (ergebnis.at(-1)?.art === "umbruch") ergebnis.pop();
  return ergebnis;
}

/** Diagramm einer Abbildung. */
function stellungAus(abbildung: Abbildung): Blattstellung {
  return { fen: abbildung.fen, pfeile: abbildung.pfeile, felder: abbildung.felder };
}

/**
 * Die Abbildungen eines Kapitels oder Abschnitts als Blattaufgaben.
 *
 * Warum: Mit Lösungsseite steht die Bildunterschrift erst dort; so fragt der Trainer zuerst,
 * was man in der Stellung sieht. Ohne Lösungsseite steht sie direkt unter dem Diagramm.
 * Eingaben: Kapitel, Abschnitt („5.2“ oder null), mit Lösungsseite, Funktion für Züge.
 * Beispiel: Kapitel 5, Abschnitt 5.2 → unter anderem Abb. 5.4, Schwarz am Zug.
 */
export function ausAbbildungen(
  kapitel: Kapitel,
  abschnitt: string | null,
  mitLoesungen: boolean,
  zug?: (text: string) => string,
): Blattaufgabe[] {
  return kapitel.abbildungen
    .filter((a) => abschnitt === null || a.abschnitt?.nummer === abschnitt)
    .map((a) => {
      const text = druckteile(a.unterschrift, zug);
      return {
        art: "abbildungen" as const,
        kennung: `abb-${a.id}`,
        abbildung: a.id,
        uebung: null,
        stellung: stellungAus(a),
        amZug: amZugAus(a.fen),
        aufgabe: mitLoesungen ? [] : text,
        loesung: mitLoesungen ? text : [],
        motiv: null,
        mattbild: null,
        lichess: false,
      };
    });
}

/**
 * Die Übungen eines Kapitels als Blattaufgaben, mit dem ersten Diagramm der Übung.
 *
 * Beispiel: Kapitel 5 → Übung 23 mit Abb. 5.45, Aufgabe und Lösung aus dem Buch.
 * Sonderfälle: Eine reine Textübung hat kein Diagramm; Weiß gilt dann als am Zug, die
 * Oberfläche zeigt aber keine Seite an. Hat eine Übung mehrere Diagramme, steht das erste da.
 */
export function ausUebungen(kapitel: Kapitel, zug?: (text: string) => string): Blattaufgabe[] {
  const nachNummer = new Map(kapitel.abbildungen.map((a) => [a.id, a]));
  return kapitel.uebungen.map((u) => {
    const erste = u.abbildungen[0];
    const abbildung = erste === undefined ? undefined : nachNummer.get(erste);
    return {
      art: "uebungen" as const,
      kennung: u.id,
      abbildung: abbildung?.id ?? null,
      uebung: u.nummer,
      stellung: abbildung ? stellungAus(abbildung) : null,
      amZug: abbildung ? amZugAus(abbildung.fen) : "w",
      aufgabe: druckteile(u.aufgabe, zug),
      loesung: druckteile(u.loesung, zug),
      motiv: null,
      mattbild: null,
      lichess: false,
    };
  });
}

/**
 * Eine Lösung aus SAN-Zügen mit Zugnummern in der Notation der Sprache.
 *
 * Regel: Kapitel 0, „Wie liest man Schachzüge?“: Weiß mit „1.“, Schwarz am Anfang mit „1...“.
 * Eingaben: FEN (Zugnummer und Seite am Zug), Züge in SAN, Sprachcode.
 * Beispiel: Abb. 7.6 (Schwarz am Zug, Zug 1), [„Rh1+“, „Kd2“, „Rxa1“] → „1... Th1+ 2. Kd2 Txa1“.
 * Sonderfall: Fehlt die Zugnummer in der FEN, zählt sie ab 1.
 */
export function loesungMitNummern(
  fen: string,
  zuege: readonly string[],
  sprachcode: string,
): string {
  const nummerText = fen.split(" ")[5];
  let nummer = nummerText !== undefined && /^\d+$/.test(nummerText) ? Number(nummerText) : 1;
  let weiss = amZugAus(fen) === "w";
  const teile: string[] = [];
  zuege.forEach((san, index) => {
    if (weiss) teile.push(`${nummer}.`);
    else if (index === 0) teile.push(`${nummer}...`);
    teile.push(sanInSprache(san, sprachcode));
    if (!weiss) nummer += 1;
    weiss = !weiss;
  });
  return teile.join(" ");
}

/**
 * Ein Satz Taktikaufgaben zum Thema als Blattaufgaben.
 *
 * Warum: Wie eine Runde des Taktiktrainers (Buchaufgaben zuerst, leichteste vorn), aber mit
 * fester Saat, damit Vorschau und Druck dieselben Aufgaben zeigen; „Andere Aufgaben“ ändert die
 * Saat. Eingaben: alle Aufgaben, Auswahl, Sprachcode.
 * Beispiel: Thema „spiess“, zwölf Aufgaben → zuerst Buchaufgaben wie Abb. 7.6.
 */
export function ausTaktik(
  aufgaben: readonly Taktikaufgabe[],
  wahl: Druckwahl,
  sprachcode: string,
): Blattaufgabe[] {
  const satz = taktikrunde(
    aufgaben,
    { thema: wahl.thema, stufe: null },
    wahl.anzahl,
    festerZufall(wahl.saat),
  );
  return satz.map((a) => ({
    art: "taktik" as const,
    kennung: a.id,
    abbildung: a.herkunft.quelle === "buch" ? a.herkunft.abbildung : null,
    uebung: null,
    stellung: { fen: a.fen, pfeile: [], felder: [] },
    amZug: a.amZug,
    aufgabe: [],
    loesung: [{ art: "text", text: loesungMitNummern(a.fen, a.loesung, sprachcode), stil: "fett" }],
    motiv: a.motiv,
    mattbild: a.mattbild,
    lichess: a.herkunft.quelle === "lichess",
  }));
}
