/**
 * „Erste Schritte“: elf kurze Lektionen am Brett für alle, die Schach gerade erst lernen.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (22.12.2026): Die App soll auch Menschen ohne Buch
 * ansprechen. Die Lektionen folgen Kapitel 0 (Gangarten, Schach, Matt, Patt, Rochade) und den
 * ersten Eröffnungsgrundsätzen; am Ende wartet die erste Partie. Hier stehen nur die Aufgaben,
 * die Texte in de.json und en.json unter „ersteschritte.<lektion>.<nr>“.
 * Stellungen: aus dem Buch, wo eine Abbildung passt (Nummer im Kommentar), sonst eigene kurze
 * Stellungen wie im Koordinatentrainer. Ohne Könige gilt nur die Gangart (lektionszug.ts).
 * Eine neue Lektion trägt eine Zeile ein; ihre Kennung steht im Merker und bleibt unveränderlich.
 * Abhängigkeiten: keine.
 */

/** Alle Sterne einsammeln; Weiß zieht mehrmals hintereinander, Schwarz wartet. */
export interface Sammelaufgabe {
  readonly art: "sammeln";
  readonly fen: string;
  readonly sterne: readonly string[];
}

/** Was ein einzelner Zug erreichen muss. */
export type Zugziel = "schach" | "matt" | "ausSchach" | "liste";

/** Genau ein Zug mit einem Ziel; bei „liste“ zählen die genannten Züge (englische Kurznotation). */
export interface Zugaufgabe {
  readonly art: "zug";
  readonly fen: string;
  readonly ziel: Zugziel;
  readonly zuege?: readonly string[];
}

export type Lektionsaufgabe = Sammelaufgabe | Zugaufgabe;

/** Kennungen der Lektionen in ihrer Reihenfolge. */
export const LEKTIONSKENNUNGEN = [
  "turm",
  "laeufer",
  "dame",
  "springer",
  "bauer",
  "koenig",
  "schlagen",
  "schach",
  "matt",
  "rochade",
  "eroeffnen",
] as const;
export type Lektionskennung = (typeof LEKTIONSKENNUNGEN)[number];

export interface Lektion {
  readonly kennung: Lektionskennung;
  readonly aufgaben: readonly Lektionsaufgabe[];
}

const sammeln = (fen: string, ...sterne: string[]): Sammelaufgabe => ({
  art: "sammeln",
  fen,
  sterne,
});
const zug = (fen: string, ziel: Zugziel, zuege?: readonly string[]): Zugaufgabe =>
  zuege ? { art: "zug", fen, ziel, zuege } : { art: "zug", fen, ziel };

/** Regel: Kapitel 0, „Wie ziehen die Figuren?“, Schach, Matt und Patt, Rochade. */
const AUFGABEN: Readonly<Record<Lektionskennung, readonly Lektionsaufgabe[]>> = {
  turm: [
    sammeln("8/8/8/8/8/8/R7/8 w - - 0 1", "a7", "g7"),
    // Abb. 0.6: Der eigene Bauer versperrt den Weg, der Springer lässt sich schlagen.
    sammeln("8/8/3P4/8/3R1n2/8/8/8 w - - 0 1", "f4", "f8"),
  ],
  laeufer: [
    sammeln("8/8/8/8/3B4/8/8/8 w - - 0 1", "g7", "f8"),
    sammeln("8/8/8/8/8/8/8/2B2B2 w - - 0 1", "h6", "a6"),
  ],
  dame: [
    sammeln("8/8/8/8/8/8/8/3Q4 w - - 0 1", "d7", "h3", "h8"),
    sammeln("8/8/1p3p2/8/3Q4/8/5p2/8 w - - 0 1", "b6", "f6", "f2"),
  ],
  springer: [
    sammeln("8/8/8/8/8/8/8/1N6 w - - 0 1", "c3", "d5"),
    // Abb. 0.8: Der Springer springt über die eigenen Bauern.
    sammeln("8/8/8/3P4/2PNP3/3P4/8/8 w - - 0 1", "f5", "e7"),
  ],
  bauer: [
    sammeln("8/8/8/8/8/8/4P3/8 w - - 0 1", "e4", "e5"),
    // Abb. 0.9: Der Bauer schlägt schräg.
    sammeln("8/8/8/8/8/3p1p2/4P3/8 w - - 0 1", "d3"),
    // Abb. 0.19: Umwandlung.
    sammeln("4k3/P7/8/8/8/8/8/4K3 w - - 0 1", "a8"),
  ],
  koenig: [
    // Abb. 0.4: Der Turm e8 verwehrt dem König die e-Linie.
    sammeln("4r3/8/8/8/3K4/8/8/8 w - - 0 1", "c5", "d6"),
    sammeln("8/8/8/3r4/4K3/8/8/8 w - - 0 1", "d5"),
  ],
  schlagen: [
    zug("6k1/5ppp/4p3/3n4/b7/8/5PPP/3Q2K1 w - - 0 1", "liste", ["Qxa4"]),
    zug("6k1/5ppp/3q4/8/5B2/8/5PPP/6K1 w - - 0 1", "liste", ["Bxd6"]),
  ],
  schach: [
    zug("4k3/8/8/8/8/8/5PPP/R5K1 w - - 0 1", "schach"),
    zug("4r1k1/5ppp/8/8/8/8/5PPP/4K3 w - - 0 1", "ausSchach"),
    zug("4r1k1/5ppp/8/8/8/8/3P1PPP/3QKB2 w - - 0 1", "ausSchach"),
    zug("4r1k1/5ppp/8/8/B7/8/3P1PPP/3QK2R w - - 0 1", "liste", ["Bxe8"]),
  ],
  matt: [
    // Eine Vorstufe von Abb. 0.10: Die Dame setzt, vom König gedeckt, matt.
    zug("7k/2Q5/6K1/8/8/8/8/8 w - - 0 1", "matt"),
    zug("6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", "matt"),
    // Vor Abb. 0.11: Df7 wäre patt.
    zug("7k/8/6K1/8/8/8/5Q2/8 w - - 0 1", "matt"),
  ],
  rochade: [
    // Abb. 0.12. In der zweiten Stellung bewacht der Läufer g1, deshalb geht nur die lange Rochade.
    zug("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", "liste", ["O-O"]),
    zug("r3k2r/8/8/2b5/8/8/8/R3K2R w KQkq - 0 1", "liste", ["O-O-O"]),
  ],
  eroeffnen: [
    zug("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", "liste", ["e4", "d4"]),
    // Abb. 0.22: nach 1. e4 e5.
    zug("rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", "liste", [
      "Nf3",
      "Nc3",
      "Bc4",
      "Bb5",
    ]),
    zug("r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4", "liste", ["O-O"]),
  ],
};

/** Alle Lektionen in der Reihenfolge des Kurses. */
export const LEKTIONEN: readonly Lektion[] = LEKTIONSKENNUNGEN.map((kennung) => ({
  kennung,
  aufgaben: AUFGABEN[kennung],
}));
