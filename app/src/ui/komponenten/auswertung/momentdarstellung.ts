/**
 * Darstellung der Momente: Titel, Text, Marke und Sprung je Momentart (Entwurf F2).
 *
 * Rolle im Gesamtbild: momente.ts rechnet, welche Züge Momente sind; diese Datei sagt, wie eine
 * Karte der Zeitleiste dazu aussieht (Momentkarte in Zeitleiste.tsx). Eine neue Momentart braucht
 * hier einen Eintrag in MOMENTDARSTELLUNG; TypeScript meldet ihn, wenn er fehlt.
 * Texte kurz und ohne Fachsprache (Wunsch des Autors, 31.10.2026: die alte Auswertung war zu
 * textlastig): Gewinnchance statt Bauerneinheiten (seit 0.2.85), Pfeil „72 % → 31 %“.
 * Seit 4.12.2026 (Q15-1) auch die Karten zum Beginn von Mittel- und Endspiel (spiel/phasenkarte.ts).
 * Abhängigkeiten: momente.ts, sprung.ts, gewinnchance.ts, schach/theorienamen.ts,
 * spiel/phasenkarte.ts, i18n.
 */
import type { Color } from "chessops/types";
import { sprache, t, tZahl } from "../../../i18n/sprache";
import { sanInSprache } from "../../../schach/notation";
import type { Theoriequellen } from "../../../schach/theorie";
import { theorienamen } from "../../../schach/theorienamen";
import { zugnummer, type Zugklasse, type Zugurteil } from "../../../spiel/auswertung";
import { stellungen } from "../../../spiel/partie";
import { phasenkarte, type Kartenmerkmal, type Phasenkarte } from "../../../spiel/phasenkarte";
import { sanZuUci, uciZuSan } from "../../../spiel/zuege";
import type { Partieeintrag } from "../../../speicher/partien";
import { kurzergebnis } from "../partie/partietexte";
import { gewinnchanceVorNach } from "./gewinnchance";
import type { Moment, Momentart } from "./momente";
import { sprungNach, sprungZu, zugtext, type Sprung } from "./sprung";

/** Marke links an der Zeitleiste: eine Zugklasse oder ein eigenes Zeichen (auch je Phase). */
export type Momentmarke =
  Zugklasse | "engine" | "entschieden" | "ende" | "mittelspiel" | "endspiel";

/** Was eine Karte zeigt. */
export interface Momentbild {
  readonly marke: Momentmarke;
  readonly titel: string;
  readonly text: string;
  /** Leiser Zusatz unter dem Text (Hast du es gesehen?), sonst leer. */
  readonly zusatz: string;
  /** Besserer Zug als Text („18. Sxd4“), sonst leer. */
  readonly besser: string;
  /** Sprung aufs Brett oben; null: Karte ohne „Zur Stellung“. */
  readonly sprung: Sprung | null;
  /** Kleines Brett mit der Stellung des Sprungs? */
  readonly brett: boolean;
  /**
   * Wohin „Zur Stellung“ das große Brett stellt, wenn es nicht der Sprung des kleinen Bretts ist:
   * bei einem Fehler die Stellung nach dem Fehlerzug, damit Karte und „Merken“ diesen Zug meinen
   * (Befund 1.11.2026: „Merken“ trug bei 12. O-O-O?? den Zug davor ein). Das kleine Brett zeigt
   * weiter die Stellung davor mit goldenem und rotem Pfeil.
   */
  readonly ziel?: Sprung;
  /**
   * Das Urteil, zu dem die Karte Warum- und Findezeile sucht (Konzept „Fehler mit Buchbezug“ 4.1,
   * seit 7.11.2026): bei Fehler, Patzer, Verpasst und der ersten klaren Abweichung; bei den
   * übrigen Momenten null. Bei „Verpasst“ gibt es nur die Findezeile (spiel/buchzuege.ts).
   */
  readonly buchbezug: Zugurteil | null;
  /** Bei den Karten „Mittelspiel“ und „Endspiel“: Buchstelle und Trainer (Q15-1), sonst fehlt es. */
  readonly phasenkarte?: Phasenkarte;
}

/** Was die Darstellung braucht. */
export interface Darstellungsgrund {
  readonly eintrag: Partieeintrag;
  readonly urteile: readonly Zugurteil[];
  readonly theorie: Theoriequellen | null;
}

/** Klassen einer Antwort, die einen Fehler der Engine sicher genutzt haben. */
const GENUTZT: ReadonlySet<Zugklasse> = new Set<Zugklasse>(["brillant", "stark", "bester"]);
/** Volle und halbe Gewinnchance in Prozent (Karte „Entschieden“). */
const PROZENT = 100;
const HALBE_CHANCE = 50;
/** Ohne Moment: alles leer. */
const LEER = { zusatz: "", besser: "", sprung: null, brett: false, buchbezug: null } as const;

/** Der Zug mit seinem Zeichen („2. g4??“). */
function titelVon(g: Darstellungsgrund, index: number): string {
  const zeichen = g.urteile.find((u) => u.index === index)?.zeichen ?? "";
  return zugtext(g.eintrag.partie, index, zeichen);
}

/**
 * Der bessere Zug als Text, leer ohne. Beispiel: „18. Sxd4“.
 * Sonderfall: Ist der beste Zug der gespielte (der Wert fiel trotzdem, etwa weil die Engine die
 * Stellung danach kurz anders sah), bleibt es leer; sonst stünde „9... b5?? Besser war 9... b5“
 * (Befund der Vorprüfung, 1.11.2026).
 */
function besserVon(g: Darstellungsgrund, index: number): string {
  const p = g.eintrag.partie;
  const fen = stellungen(p)[index] ?? "";
  const bester = g.eintrag.beste[index] ?? "";
  const san = uciZuSan(fen, bester);
  if (!san || sanZuUci(fen, p.zuege[index]?.san ?? "") === bester) return "";
  return `${zugnummer(p, index)} ${sanInSprache(san, sprache())}`;
}

/** Gewinnchance der ziehenden Seite vor und nach dem Zug. */
function chance(g: Darstellungsgrund, index: number) {
  const weiss = (stellungen(g.eintrag.partie)[index] ?? "").split(" ")[1] !== "b";
  return gewinnchanceVorNach(g.eintrag.werte, index, weiss);
}

/** Name der Eröffnung am Ende der Theorie, wenn die Quellen geladen sind. */
function eroeffnungsname(g: Darstellungsgrund, index: number): string | null {
  if (!g.theorie) return null;
  const p = g.eintrag.partie;
  const fens = stellungen(p).slice(0, index + 2);
  const sans = p.zuege.slice(0, index + 1).map((z) => z.san);
  return theorienamen(g.theorie, fens, sans).aktuell;
}

/** Hat der Leser den Fehler der Engine genutzt? Nach der Klasse seiner Antwort. */
function reaktion(g: Darstellungsgrund, index: number): string {
  const antwort = g.urteile.find((u) => u.index === index + 1);
  if (!antwort || g.eintrag.partie.zuege[index + 1]?.von !== "leser") return "";
  if (GENUTZT.has(antwort.klasse)) return t("auswertungneu.engine.genutzt");
  if (antwort.klasse === "verpasst") return t("auswertungneu.engine.verpasst");
  return t("auswertungneu.engine.frage");
}

/**
 * Das Urteil für Warum- und Findezeile. Bei „Verpasst“ entfällt die Warum-Zeile, dort zählt die
 * Findezeile (Konzept 4.1); das regelt spiel/buchzuege.ts.
 */
function buchbezugVon(g: Darstellungsgrund, m: Moment): Zugurteil | null {
  return g.urteile.find((u) => u.index === m.index) ?? null;
}

type Darstellung = (g: Darstellungsgrund, m: Moment) => Momentbild;

/** „Weiß“ oder „Schwarz“; leer ohne Seite. */
function farbname(seite: Color | null): string {
  return seite === null ? "" : t(seite === "white" ? "farbe.w" : "farbe.b");
}

/** Eine Marke wie „Mehrbauer Weiß“ oder „2 Mehrbauern Schwarz“. */
function merkmaltext(m: Kartenmerkmal): string {
  return tZahl(`phasenkarte.merkmal.${m.merkmal}`, m.zahl, {
    seite: farbname(m.seite),
    zahl: m.zahl,
  });
}

/**
 * Karte zum Beginn von Mittel- oder Endspiel (Q15-1): Typ als Titel, „Typischer Plan: …“ als Text,
 * Merkmale als leiser Zusatz, kleines Brett mit der ersten Stellung der Phase.
 * Beispiel: Endspiel mit je einem Turm → „Turmendspiel“, „Typischer Plan: Turm aktiv …“.
 * Sonderfall: Unlesbare Stellung → Titel nur der Name der Phase, ohne Plan.
 */
function phasenbild(
  g: Darstellungsgrund,
  m: Moment,
  phase: "mittelspiel" | "endspiel",
): Momentbild {
  const karte = phasenkarte(stellungen(g.eintrag.partie)[m.index] ?? "", phase);
  const basis = { ...LEER, marke: phase, sprung: { stelle: m.index, marken: [] }, brett: true };
  if (!karte) return { ...basis, titel: t(`phase.name.${phase}`), text: "" };
  const gegner = karte.seite === null ? null : karte.seite === "white" ? "black" : "white";
  return {
    ...basis,
    titel: t(`phasenkarte.typ.${karte.typ}`, { seite: farbname(karte.seite) }),
    text: t(`phasenkarte.plan.${karte.typ}`, {
      seite: farbname(karte.seite),
      gegner: farbname(gegner),
    }),
    zusatz: karte.merkmale.map(merkmaltext).join(" · "),
    phasenkarte: karte,
  };
}

/**
 * Karte „Entschieden“ (8.12.2026): wer ab hier gewonnen stand, mit der Gewinnchance danach, und
 * dass die Züge danach nicht mehr in die Spielstärke zählen. Beispiel: „14... Dxb2??“, „Ab hier
 * stand Weiß auf Gewinn (96 %) …“.
 */
function entschiedenbild(g: Darstellungsgrund, m: Moment): Momentbild {
  const weiss = gewinnchanceVorNach(g.eintrag.werte, m.index, true).nachher;
  const weissVorn = weiss >= HALBE_CHANCE;
  return {
    ...LEER,
    marke: "entschieden",
    titel: titelVon(g, m.index),
    text: t("auswertungneu.entschieden.text", {
      seite: farbname(weissVorn ? "white" : "black"),
      chance: weissVorn ? weiss : PROZENT - weiss,
    }),
    zusatz: t("auswertungneu.entschieden.zusatz"),
    sprung: { stelle: m.index + 1, marken: [] },
    brett: true,
  };
}

/** Je Momentart die Karte. Neue Art: Eintrag hier und in MOMENTQUELLEN (momente.ts). */
export const MOMENTDARSTELLUNG: Readonly<Record<Momentart, Darstellung>> = {
  mittelspiel: (g, m) => phasenbild(g, m, "mittelspiel"),
  endspiel: (g, m) => phasenbild(g, m, "endspiel"),
  theorie: (g, m) => ({
    ...LEER,
    marke: "buch",
    titel: eroeffnungsname(g, m.index) ?? t("auswertungneu.theorie.titel"),
    text: tZahl("auswertungneu.theorie.text", m.zahl, {
      anzahl: m.zahl,
      zug: zugtext(g.eintrag.partie, m.index),
    }),
  }),
  abweichung: (g, m) => ({
    marke: m.klasse ?? "fehler",
    titel: titelVon(g, m.index),
    text: t("auswertungneu.abweichung", { ...chance(g, m.index) }),
    zusatz: "",
    besser: besserVon(g, m.index),
    sprung: sprungZu(g.eintrag, m.index),
    ziel: { stelle: m.index + 1, marken: [] },
    brett: true,
    buchbezug: buchbezugVon(g, m),
  }),
  fehler: (g, m) => ({
    marke: m.klasse ?? "fehler",
    titel: titelVon(g, m.index),
    text: t("auswertungneu.fehler", {
      klasse: t(`zugklasse.kurz.${m.klasse ?? "fehler"}`),
      ...chance(g, m.index),
    }),
    zusatz: "",
    besser: besserVon(g, m.index),
    sprung: sprungZu(g.eintrag, m.index),
    ziel: { stelle: m.index + 1, marken: [] },
    brett: true,
    buchbezug: buchbezugVon(g, m),
  }),
  engine: (g, m) => {
    const p = g.eintrag.partie;
    const fehler = p.zuege[m.index]?.fehler;
    return {
      marke: "engine",
      titel: zugtext(p, m.index),
      text: t("auswertungneu.engine.text", {
        name: p.einstellung.botName ?? t("spielstaerke.gegnerName"),
        fehler: fehler ? t(`fehlerart.${fehler}`) : "",
      }),
      zusatz: reaktion(g, m.index),
      besser: "",
      sprung: sprungNach(g.eintrag, m.index),
      brett: true,
      buchbezug: null,
    };
  },
  entschieden: entschiedenbild,
  ende: (g, m) => ({
    ...LEER,
    marke: "ende",
    titel: titelVon(g, m.index),
    text: kurzergebnis(g.eintrag.partie),
    sprung: { stelle: m.index + 1, marken: [] },
  }),
};

/** Das Bild eines Moments. */
export function momentbild(g: Darstellungsgrund, m: Moment): Momentbild {
  return MOMENTDARSTELLUNG[m.art](g, m);
}
