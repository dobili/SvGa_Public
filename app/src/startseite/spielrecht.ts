/**
 * Impressum und Datenschutz im Spielbau Chessfare (Entscheidung des Autors 14.12.2026): Titel
 * „Chessfare“, keine Buchdaten, keine Händler des Buches, kein „Fehler im Buch melden“; die
 * Kontaktadresse bleibt, solange es keine andere gibt, sonst inhaltlich wie die Seiten der App.
 *
 * Rolle im Gesamtbild: spielbau.ts (seiteImBau) wendet die Ersetzungen auf app/impressum/ und
 * app/datenschutz/ an, seit 19.12.2026 ebenso auf die englischen Fassungen unter app/en/. Eine Quelle für beide Fassungen: Jede Ersetzung muss genau einmal treffen,
 * sonst bricht der Bau ab (ändert jemand den Rechtstext, fällt es hier auf, statt dass Chessfare
 * still wieder Buchteile zeigt). Leerräume und Zeilenumbrüche im Text zählen dabei nicht.
 * Abhängigkeiten: pwa/manifest.ts (Name des Spiels).
 * Beispiel: „<title>Impressum – Schach von Grund auf</title>“ → „<title>Impressum – Chessfare</title>“.
 */
import { SPIELNAME } from "../pwa/manifest";

/** Pfade der beiden Seiten, wie Vite sie nennt. */
export const IMPRESSUM_PFAD = "/impressum/index.html";
export const DATENSCHUTZ_PFAD = "/datenschutz/index.html";
/** Die englischen Fassungen (Wunsch des Autors, 19.12.2026). */
export const IMPRESSUM_PFAD_EN = "/en/impressum/index.html";
export const DATENSCHUTZ_PFAD_EN = "/en/datenschutz/index.html";

/** Muster zu einer Wortfolge: Leerräume beliebig, alles andere wörtlich. */
function wortfolge(text: string): RegExp {
  const wortlich = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(wortlich.replace(/\s+/g, "\\s+"));
}

const IMPRESSUM: readonly (readonly [string, string])[] = [
  ["<title>Impressum – Schach von Grund auf</title>", `<title>Impressum – ${SPIELNAME}</title>`],
  [
    "Die Inhalte des Buches „Schach von Grund auf“ (Texte und Abbildungen) sind urheberrechtlich geschützt.",
    // Genauer gefasst bei der Lizenzprüfung vor 0.4.0 (19.12.2026): Die gekaufte Grafik gehört
    // ihren Urhebern, bei KI-Bildern ist der Schutz offen; die Lizenzseite nennt jede Quelle.
    "Texte und Musik des Spiels sind urheberrechtlich geschützt. Die Grafik stammt zum Teil aus lizenzierten Paketen ihrer Urheber und ist zum Teil mit KI-Werkzeugen erstellt; Herkunft und Lizenzen nennt die Lizenzseite.",
  ],
  ["Einstellungen › Lizenzen</a>.", "Daten und Rechtliches › Lizenzen</a>."],
];

const DATENSCHUTZ: readonly (readonly [string, string])[] = [
  [
    "<title>Datenschutz – Schach von Grund auf</title>",
    `<title>Datenschutz – ${SPIELNAME}</title>`,
  ],
  ["die Schach-Engine und alle Buchdaten liegen", "die Schach-Engine und alle Spieldaten liegen"],
  [
    "etwa Lichess, GitHub (Quelltext der App) oder Händler des Buches.",
    "etwa Lichess oder GitHub (Quelltext der App).",
  ],
  [
    "Über „Fehler melden“ in den Einstellungen und „Fehler im Buch melden“ an einer Abbildung kannst du uns einen Fehler, einen Wunsch oder einen Fehler im Buch schicken.",
    "Über „Fehler melden“ unter „Daten und Rechtliches“ kannst du uns einen Fehler oder einen Wunsch schicken.",
  ],
  [
    "Bildschirmgröße, Sprache) sowie die Nummer der Abbildung und die Stellung auf dem Brett oder, im Schach-Abenteuer, die Stelle im Spiel (Karte, Feld, Akt, Uhrzeit im Spiel, laufende Partie und Aufträge). Im Schach-Abenteuer kannst du außerdem ein Bild der Spielwelt mitschicken;",
    "Bildschirmgröße, Sprache) und die Stelle im Spiel (Karte, Feld, Akt, Uhrzeit im Spiel, laufende Partie und Aufträge). Du kannst außerdem ein Bild der Spielwelt mitschicken;",
  ],
  ["um die App und das Buch zu verbessern", "um die App zu verbessern"],
  ["wenn es um die App oder das Buch geht,", "wenn es um die App geht,"],
];

const IMPRESSUM_EN: readonly (readonly [string, string])[] = [
  [
    "<title>Legal notice – Chess from the Ground Up</title>",
    `<title>Legal notice – ${SPIELNAME}</title>`,
  ],
  [
    "The contents of the book “Chess from the Ground Up” (German edition “Schach von Grund auf”; texts and figures) are protected by copyright.",
    "The texts and music of the game are protected by copyright. Some of the graphics come from licensed packs by their creators, and some were made with AI tools; their origin and licenses are listed on the licenses page.",
  ],
  ["Settings › Licenses</a>.", "Data and legal › Licenses</a>."],
];

const DATENSCHUTZ_EN: readonly (readonly [string, string])[] = [
  [
    "<title>Privacy Policy – Chess from the Ground Up</title>",
    `<title>Privacy Policy – ${SPIELNAME}</title>`,
  ],
  ["the chess engine and all book data are", "the chess engine and all game data are"],
  [
    "such as Lichess, GitHub (source code of the app) or retailers of the book.",
    "such as Lichess or GitHub (source code of the app).",
  ],
  [
    "With “Report a bug” in the settings and “Report an error in the book” at a figure, you can send us a bug report, a suggestion or an error in the book.",
    "With “Report a bug” under “Data and legal” you can send us a bug report or a suggestion.",
  ],
  [
    "screen size, language) as well as the number of the figure and the position on the board or, in the chess adventure, where you are in the game (map, square, act, time of day in the game, current game and quests). In the chess adventure you can also include a picture of the game world;",
    "screen size, language) and where you are in the game (map, square, act, time of day in the game, current game and quests). You can also include a picture of the game world;",
  ],
  ["to improve the app and the book", "to improve the app"],
  ["if it concerns the app or the book,", "if it concerns the app,"],
];

/** Ersetzungen je Rechtsseite, deutsch und englisch. */
const LISTEN: Readonly<Record<string, readonly (readonly [string, string])[]>> = {
  [IMPRESSUM_PFAD]: IMPRESSUM,
  [DATENSCHUTZ_PFAD]: DATENSCHUTZ,
  [IMPRESSUM_PFAD_EN]: IMPRESSUM_EN,
  [DATENSCHUTZ_PFAD_EN]: DATENSCHUTZ_EN,
};

/**
 * Die Seite im Spielbau, wenn sie eine Rechtsseite ist; sonst null (unverändert lassen).
 * Wirft, wenn eine Ersetzung nicht genau einmal trifft (Rechtstext geändert: hier anpassen).
 */
export function alsSpielrechtsseite(pfad: string, html: string): string | null {
  const liste = Object.hasOwn(LISTEN, pfad) ? LISTEN[pfad] : null;
  if (!liste) return null;
  return liste.reduce((stand, [alt, neu]) => {
    const muster = wortfolge(alt);
    const treffer = stand.match(new RegExp(muster.source, "g"))?.length ?? 0;
    if (treffer !== 1)
      throw new Error(`Spielbau ${pfad}: „${alt}“ kommt ${treffer}-mal vor statt einmal`);
    return stand.replace(muster, neu);
  }, html);
}
