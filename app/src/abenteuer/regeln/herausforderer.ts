/**
 * Herausforderungen: die Bots der Schach-App als Figuren der Welt (Wunsch des Autors, 1.12.2026;
 * Konzept docs/spiel/33_Botbegegnungen.md).
 *
 * Jeder vorgefertigte Bot der App (engine/gegnerliste.ts) wohnt irgendwo im Abenteuer und spielt
 * dort genau so stark wie in der App: feste Stufen, Persönlichkeit und Häufigkeit des Bots, nicht
 * angepasst an den Helden (anders als regeln/gegnerstaerke.ts). Diese Datei hält die Namen und
 * Rechnungen an einer Stelle:
 *
 * - Figur „botOmaErna“ (orte.json „<ort>.botOmaErna“, Ink `#sprecher:botOmaErna`) ↔ Bot „oma-erna“,
 *   Begegnung und Gegnerprofil „herausforderer.omaErna“, Figurenbild figuren/bot-oma-erna.png.
 * - Ambroses Einschätzung (Dialogvariablen `einschaetzung` und `einschaetzungGrob`) aus der
 *   Abenteuerwertung des Lesers gegen die gemessene Zahl des Bots.
 * - Stärke der Partie, Münzen für den ersten Sieg, die Liste im Tagebuch.
 *
 * Rolle im Gesamtbild: reine Regeln; oberwelt/auftraege.ts (Stärke), anbindung/partiestart.ts
 * (Bot der Partie), oberwelt/useAusloeser.ts (Variablen beim Ansprechen), regeln/rueckweg.ts
 * (Münzen), oberwelt/Herausforderungen.tsx (Tagebuch) lesen sie.
 * Abhängigkeiten: engine/gegner.ts, engine/botstaerke.ts, engine/botgruppen-daten.ts.
 */
import { BOTGRUPPEN } from "../../engine/botgruppen-daten";
import { staerkeDesBots } from "../../engine/botstaerke";
import { GEGNER, gegnerVon, istSpassbot, type Gegner } from "../../engine/gegner";
import type { Gerechnetestaerke } from "../schnittstelle/gegnerprofil";
import type { Kartenspiel } from "../schnittstelle/karten";

/** Erster Teil der Kennung von Begegnung und Gegnerprofil („herausforderer.omaErna“). */
export const HERAUSFORDERER = "herausforderer";
/** Vorsilbe der Figurennamen in orte.json und Ink („botOmaErna“). */
const FIGUR_VORSILBE = "bot";
/** Vorsilbe der Figurenbilder (figuren-neu/bot-<kennung>/, Auftrag PixelLab des Hauptchats). */
const BILD_VORSILBE = "bot-";
/** Gruppe der Spaß-Bots in der Rechnung der Münzen (sie stehen in keiner Stufe). */
const GRUPPE_SPASS = 1;

/** „oma-erna“ → „omaErna“. */
export function kamel(kennung: string): string {
  return kennung.replace(/-([a-z])/g, (_, b: string) => b.toUpperCase());
}

/** „omaErna“ → „oma-erna“. */
function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (b) => `-${b.toLowerCase()}`);
}

/** Großer Anfangsbuchstabe: „omaErna“ → „OmaErna“. */
function gross(wort: string): string {
  return wort.charAt(0).toUpperCase() + wort.slice(1);
}

/** Figurname eines Bots. Beispiel: „oma-erna“ → „botOmaErna“. */
export function figurDesBots(bot: string): string {
  return `${FIGUR_VORSILBE}${gross(kamel(bot))}`;
}

/** Bildname (Bogen) eines Bots. Beispiel: „oma-erna“ → „bot-oma-erna“. */
export function bildDesBots(bot: string): string {
  return `${BILD_VORSILBE}${bot}`;
}

/** Kennung von Begegnung und Gegnerprofil. Beispiel: „oma-erna“ → „herausforderer.omaErna“. */
export function begegnungDesBots(bot: string): string {
  return `${HERAUSFORDERER}.${kamel(bot)}`;
}

/**
 * Der Bot zu einem Figurnamen, sonst null (auch für Namen, die nur mit „bot“ anfangen).
 * Beispiel: „botOmaErna“ → Oma Erna; „botanikerin“ → null.
 */
export function botDerFigur(name: string): Gegner | null {
  const rest = name.startsWith(FIGUR_VORSILBE) ? name.slice(FIGUR_VORSILBE.length) : "";
  if (!/^[A-Z]/.test(rest)) return null;
  return gegnerVon(kebab(rest.charAt(0).toLowerCase() + rest.slice(1)));
}

/** Der Bot zu einer Begegnung, sonst null. Beispiel: „herausforderer.omaErna“ → Oma Erna. */
export function botDerBegegnung(begegnung: string): Gegner | null {
  const [vorne, name] = begegnung.split(".");
  return vorne === HERAUSFORDERER && name ? gegnerVon(kebab(name)) : null;
}

/** Gemessene Zahl des Bots (Schnellschach, wie die Gegnerwahl der App); ohne Messung null. */
export function zahlDesBots(bot: string): number | null {
  return staerkeDesBots(bot, "rapid");
}

/**
 * Die Stärke einer Herausforderung: genau der Bot der App. Ziel-Elo ist seine gemessene Zahl (die
 * Abenteuerwertung rechnet damit), Stufen und Häufigkeit sind seine; kein Zustand, kein Aufschlag
 * im zweiten Durchlauf. Beispiel: „tom“ → Ziel 332, Stufen 1·1·1, Häufigkeit 2,5.
 */
export function staerkeDesHerausforderers(bot: Gegner): Gerechnetestaerke {
  const zahl = zahlDesBots(bot.kennung);
  return {
    zielElo: zahl ?? 0,
    stufenJePhase: bot.stufenJePhase,
    haeufigkeit: bot.haeufigkeit,
  };
}

/** Ambroses Einschätzung in sechs Stufen (Dialogvariable `einschaetzung`). */
export type Einschaetzung =
  "leicht" | "machbar" | "ebenbuertig" | "schwer" | "sehrSchwer" | "aussichtslos";

/** Grob in drei Stufen (Dialogvariable `einschaetzungGrob`) für die Zeilen je Bot. */
export type Grobeinschaetzung = "leichter" | "gleich" | "staerker";

/**
 * Grenzen der Einschätzung als Abstand Bot minus Leser (Elo). Warum diese Zahlen: Nach der
 * Elo-Formel gewinnt der Leser bei −400 etwa 91 % der Punkte, bei −150 etwa 70 %, bei +150 etwa
 * 30 %, bei +400 etwa 9 % und bei +700 nur noch etwa 2 %.
 */
export const GRENZEN = {
  leicht: -400,
  machbar: -150,
  schwer: 150,
  sehrSchwer: 400,
  aussichtslos: 700,
} as const;

/**
 * Ambroses Einschätzung aus Abenteuerwertung und Zahl des Bots.
 * Beispiel: Leser 600, Tom 332 (−268) → „machbar“; Leser 600, Yusuf 702 (+102) → „ebenbuertig“.
 */
export function einschaetzung(leser: number, bot: number): Einschaetzung {
  const abstand = bot - leser;
  if (abstand <= GRENZEN.leicht) return "leicht";
  if (abstand <= GRENZEN.machbar) return "machbar";
  if (abstand < GRENZEN.schwer) return "ebenbuertig";
  if (abstand < GRENZEN.sehrSchwer) return "schwer";
  if (abstand < GRENZEN.aussichtslos) return "sehrSchwer";
  return "aussichtslos";
}

/** Die grobe Einschätzung. Beispiel: „machbar“ → „leichter“, „schwer“ → „staerker“. */
export function grob(e: Einschaetzung): Grobeinschaetzung {
  if (e === "leicht" || e === "machbar") return "leichter";
  return e === "ebenbuertig" ? "gleich" : "staerker";
}

/** Dialogvariablen für Ambroses Einschätzung. */
export const EINSCHAETZUNG = "einschaetzung";
export const EINSCHAETZUNG_GROB = "einschaetzungGrob";

/**
 * Die Variablen beim Ansprechen einer Figur: für einen Bot die Einschätzung, sonst nichts.
 * Beispiel: („botTom“, 600) → {einschaetzung: „machbar“, einschaetzungGrob: „leichter“}.
 */
export function herausfordererVariablen(
  figur: string,
  leser: number,
): Readonly<Record<string, string>> {
  const bot = botDerFigur(figur);
  const zahl = bot ? zahlDesBots(bot.kennung) : null;
  if (zahl === null) return {};
  const e = einschaetzung(leser, zahl);
  return { [EINSCHAETZUNG]: e, [EINSCHAETZUNG_GROB]: grob(e) };
}

/** Münzen je Gruppe für den ersten Sieg gegen einen Bot (Gruppe 1: 5, Gruppe 10: 50). */
export const MUENZEN_JE_GRUPPE = 5;

/** Gruppe des Bots in der App (1 bis 10); Spaß-Bots zählen wie Gruppe 1. */
export function gruppeDesHerausforderers(bot: Gegner): number {
  return istSpassbot(bot) ? GRUPPE_SPASS : (BOTGRUPPEN[bot.kennung] ?? GRUPPE_SPASS);
}

/**
 * Münzen nach einer Herausforderung: nur der erste Sieg gegen diesen Bot, nach seiner Gruppe.
 * Warum nur der erste: Die Stärke bleibt fest; wer den leichtesten Bot wiederholt schlägt, soll
 * nicht reich werden. Beispiel: erster Sieg gegen Yusuf (Gruppe 3) → 15; zweiter → 0.
 */
export function herausfordererMuenzen(
  protokoll: readonly {
    readonly gegner: string;
    readonly ergebnis: { readonly ausgang: string };
  }[],
  gegner: string,
  ausgang: string,
): number {
  const bot = botDerBegegnung(gegner);
  if (!bot || ausgang !== "sieg") return 0;
  const schon = protokoll.some((e) => e.gegner === gegner && e.ergebnis.ausgang === "sieg");
  return schon ? 0 : MUENZEN_JE_GRUPPE * gruppeDesHerausforderers(bot);
}

/**
 * Lassen die gespielten Karten eine Partie gewertet (R38)? Freie Karten der Begegnung und leichte
 * Karten ja, mittlere und starke nein. Entscheidung des Autors, 8.12.2026: „keine Karte außer
 * freien oder leichten (wie R38)“, für die Abenteuerwertung A und die Wertung der App gleich.
 * Beispiel: [Fingerzeig (leicht)] → true; [Flüstern (mittel)] → false; [] → true.
 */
export function kartenLassenWertung(
  karten: readonly Pick<Kartenspiel, "frei" | "stufe">[],
): boolean {
  return karten.every((k) => k.frei === true || k.stufe === "leicht");
}

/**
 * Zählt eine Herausforderung nach den eingesetzten Karten für die Abenteuerwertung? Herausforderungen
 * erlauben Karten (Wunsch des Autors, 7.12.2026: einen zu starken Bot „mit intensivem
 * Karteneinsatz“ schlagen). Seit 8.12.2026 (Entscheidung des Autors) gilt dafür R38 wie überall:
 * freie und leichte Karten lassen die Partie gewertet, mittlere und starke nicht
 * (kartenLassenWertung); die Wertung der App folgt derselben Regel (regeln/appwertung.ts).
 * Andere Begegnungen: true (dort prüft nachStoryPartie R38 selbst).
 * Beispiel: „herausforderer.luca“ mit Fingerzeig → true; mit Flüstern → false.
 */
export function herausforderungGewertet(
  begegnung: string,
  karten: readonly Pick<Kartenspiel, "frei" | "stufe">[],
): boolean {
  if (!botDerBegegnung(begegnung)) return true;
  return kartenLassenWertung(karten);
}

/** Eine Zeile der Liste im Tagebuch. */
export interface Herausforderung {
  readonly bot: Gegner;
  readonly gruppe: number;
  readonly siege: number;
  readonly zuletzt: string;
}

/**
 * Stamm der Ergebnisvariablen wie regeln/dialogvariablen.ts (variablenNachPartie).
 * Beispiel: „oma-erna“ → „HerausfordererOmaErna“ (ausgangHerausfordererOmaErna, siege…).
 */
export function variablenstamm(bot: string): string {
  return `${gross(HERAUSFORDERER)}${gross(kamel(bot))}`;
}

/** Variable „getroffen“ eines Bots, gesetzt vom Dialog. Beispiel: „tom“ → „getroffenBotTom“. */
export function getroffenVariable(bot: string): string {
  return `getroffen${gross(figurDesBots(bot))}`;
}

/**
 * Die Bots, die der Leser schon getroffen hat, nach Gruppe und Zahl, mit Siegen und letztem
 * Ausgang (Variablen aus regeln/dialogvariablen.ts: „siegeHerausfordererTom“,
 * „ausgangHerausfordererTom“). Beispiel: Tom getroffen, einmal besiegt → [{Tom, 1, 1, „sieg“}].
 */
export function herausforderungen(
  variablen: Readonly<Record<string, number | string | boolean>>,
): readonly Herausforderung[] {
  return GEGNER.filter((g) => variablen[getroffenVariable(g.kennung)] === true)
    .map((bot) => {
      const name = variablenstamm(bot.kennung);
      const siege = variablen[`siege${name}`];
      const zuletzt = variablen[`ausgang${name}`];
      return {
        bot,
        gruppe: gruppeDesHerausforderers(bot),
        siege: typeof siege === "number" ? siege : 0,
        zuletzt: typeof zuletzt === "string" ? zuletzt : "",
      };
    })
    .sort((a, b) => (zahlDesBots(a.bot.kennung) ?? 0) - (zahlDesBots(b.bot.kennung) ?? 0));
}

/** Zahl aller Bots, die es zu treffen gibt (für „7 von 84“). */
export function alleHerausforderer(): number {
  return GEGNER.length;
}
