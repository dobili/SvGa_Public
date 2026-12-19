/**
 * Impressum und Datenschutz im Spielbau Chessfare (Entscheidung des Autors 14.12.2026): Titel
 * „Chessfare“, keine Buchdaten, keine Händler des Buches, kein „Fehler im Buch melden“; die
 * Kontaktadresse bleibt, solange es keine andere gibt, sonst inhaltlich wie die Seiten der App.
 *
 * Rolle im Gesamtbild: spielbau.ts (seiteImBau) wendet die Ersetzungen auf app/impressum/ und
 * app/datenschutz/ an. Eine Quelle für beide Fassungen: Jede Ersetzung muss genau einmal treffen,
 * sonst bricht der Bau ab (ändert jemand den Rechtstext, fällt es hier auf, statt dass Chessfare
 * still wieder Buchteile zeigt). Leerräume und Zeilenumbrüche im Text zählen dabei nicht.
 * Abhängigkeiten: pwa/manifest.ts (Name des Spiels).
 * Beispiel: „<title>Impressum – Schach von Grund auf</title>“ → „<title>Impressum – Chessfare</title>“.
 */
import { SPIELNAME } from "../pwa/manifest";

/** Pfade der beiden Seiten, wie Vite sie nennt. */
export const IMPRESSUM_PFAD = "/impressum/index.html";
export const DATENSCHUTZ_PFAD = "/datenschutz/index.html";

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
    "Bildschirmgröße, Sprache) sowie die Nummer der Abbildung und die Stellung auf dem Brett.",
    "Bildschirmgröße, Sprache).",
  ],
  ["um die App und das Buch zu verbessern", "um die App zu verbessern"],
  ["wenn es um die App oder das Buch geht,", "wenn es um die App geht,"],
];

/**
 * Die Seite im Spielbau, wenn sie eine Rechtsseite ist; sonst null (unverändert lassen).
 * Wirft, wenn eine Ersetzung nicht genau einmal trifft (Rechtstext geändert: hier anpassen).
 */
export function alsSpielrechtsseite(pfad: string, html: string): string | null {
  const liste =
    pfad === IMPRESSUM_PFAD ? IMPRESSUM : pfad === DATENSCHUTZ_PFAD ? DATENSCHUTZ : null;
  if (!liste) return null;
  return liste.reduce((stand, [alt, neu]) => {
    const muster = wortfolge(alt);
    const treffer = stand.match(new RegExp(muster.source, "g"))?.length ?? 0;
    if (treffer !== 1)
      throw new Error(`Spielbau ${pfad}: „${alt}“ kommt ${treffer}-mal vor statt einmal`);
    return stand.replace(muster, neu);
  }, html);
}
