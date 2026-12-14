/**
 * Ein Zug in gesprochenen Worten, wie ihn eine Spielerin am Brett ansagt: „Springer f3“, „Läufer
 * schlägt e5“, „Rochade kurz“, „Bauer e8, wird Dame“, „…, Schach“, „…, Matt“.
 *
 * Warum: Befund des Autors 14.12.2026: Beim Blindschach sieht man die Figuren nicht und merkt kaum,
 * was gespielt wird. Beide Seiten sagen deshalb jeden Zug an (anbindung/Zugansagen.tsx; die Ansage für Bildschirmleser steht in zugansage.ts); ebenso
 * im Funkschach (Variante „gehoer“). Regel: Kapitel 0, Notation der Züge (Figur, Schlag, Zielfeld,
 * Rochade, Umwandlung, Schach und Matt); gesprochen wird ohne Abkürzungen.
 * Abhängigkeiten: i18n (Wörter aus de.json und en.json, Figurennamen figur.*).
 */
import { t, type Textschluessel } from "../i18n/sprache";

/** Figurenbuchstaben der Kurznotation (englisch, wie gespeichert) → Schlüssel der Figurennamen. */
const FIGUR: Readonly<Record<string, Textschluessel>> = {
  K: "figur.k",
  Q: "figur.q",
  R: "figur.r",
  B: "figur.b",
  N: "figur.n",
};

/** Zielfeld und Umwandlung am Ende eines Zugs ohne Schachzeichen, etwa „e8=Q“. */
const ZIEL = /([a-h][1-8])(?:=([QRBN]))?$/;

/** Der Zug ohne Schach und Matt, gesprochen. */
function grundzug(san: string): string {
  if (san.startsWith("O-O-O")) return t("zugansage.rochadeLang");
  if (san.startsWith("O-O")) return t("zugansage.rochadeKurz");
  const treffer = ZIEL.exec(san);
  if (!treffer) return san;
  const figur = t(FIGUR[san[0] ?? ""] ?? "figur.p");
  const feld = treffer[1] ?? "";
  const zug = t(san.includes("x") ? "zugansage.schlaegt" : "zugansage.zieht", { figur, feld });
  const neu = treffer[2] ? FIGUR[treffer[2]] : undefined;
  return neu ? t("zugansage.umwandlung", { zug, figur: t(neu) }) : zug;
}

/**
 * Die Ansage eines Zugs in der Kurznotation der Partie (englische Buchstaben, wie gespeichert).
 * Beispiel: „Nf3“ → „Springer f3“; „Bxe5+“ → „Läufer schlägt e5, Schach“; „O-O“ → „Rochade
 * kurz“; „exd8=Q#“ → „Bauer schlägt d8, wird Dame, Matt“.
 * Sonderfälle: Die Herkunft bei zwei möglichen Figuren („Nbd2“) sagt man am Brett selten mit; sie
 * fällt weg. Unlesbares bleibt, wie es ist.
 */
export function sprechansage(san: string): string {
  const matt = san.endsWith("#");
  const schach = san.endsWith("+");
  const zug = grundzug(san.replace(/[+#]+$/, ""));
  if (matt) return t("zugansage.matt", { zug });
  return schach ? t("zugansage.schach", { zug }) : zug;
}
