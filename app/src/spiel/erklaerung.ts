/**
 * Erklärung eines Fehlzuges im Rückblick: welche Drohung, welche hängende Figur, welche Taktik,
 * dazu die Markierungen am Brett.
 *
 * Rolle im Gesamtbild: Rückmeldung des Autors: „Bei der Auswertung
 * möchte ich wissen, welche Drohung, Taktik, hängende Figur es gab, mit Feldmarkierung.“ Die
 * Regeln sind dieselben, mit denen die Engine ihre absichtlichen Fehler einordnet
 * (engine/fehlerart.ts, Kapitel 1, 4 und 7); so urteilen Fehlersuche und Rückblick gleich. Die
 * Rechnung läuft erst, wenn der Leser die Stellung nachspielt (nur eine Stellung, ohne Engine). Der
 * Rückblick kennt auch den ausgelassenen Schlag (Rückmeldung des Autors zu 10. Tab1?? in einer
 * Partie gegen Mia): Der beste Zug nahm eine Figur, der gespielte nicht; hatte der Gegner gerade
 * auf diesem Feld geschlagen, heißt es „schlägt nicht zurück“. Abhängigkeiten: engine/fehlerart.ts,
 * analyse/texte.ts, schach/, i18n.
 */
import { makeSquare, parseSquare } from "chessops/util";
import { aufzaehlung, figurenname, figurImWenfall, schlagtext, zugtext } from "../analyse/texte";
import type { Markierung } from "../analyse/werkzeug";
import { fehlerbefundIn, lageVon, type Fehlerbefund, type Taktikbefund } from "../engine/fehlerart";
import { t, type Textschluessel } from "../i18n/sprache";
import { feldname } from "../schach/stellung";
import { regelstellung, uciZuSan } from "./zuege";

export interface Zugerklaerung {
  /** Ein Satz, etwa „lässt die Drohung Dxe5+ stehen (gewinnt den Bauern)“. */
  readonly text: string;
  readonly marken: readonly Markierung[];
}

/** UCI: zwei Zeichen Startfeld, zwei Zeichen Zielfeld. */
const FELDLAENGE = 2;
/** Die Sätze der Fehlerarten je Phase; Arten ohne Eintrag haben eigene Sätze oder keinen. */
const PHASENTEXT: Readonly<Partial<Record<Fehlerbefund["art"], Textschluessel>>> = {
  tempoverlust: "erklaerung.tempoverlust",
  bauernraub: "erklaerung.bauernraub",
  koenigsschild: "erklaerung.koenigsschild",
  falscherAbtausch: "erklaerung.falscherAbtausch",
  koenigPassiv: "erklaerung.koenigPassiv",
  bauernvorstoss: "erklaerung.bauernvorstoss",
  pattGesetzt: "erklaerung.pattGesetzt",
  bauerEingestellt: "erklaerung.bauerEingestellt",
  schlagVerpasst: "erklaerung.schlagVerpasst",
  bauernzugOhneNot: "erklaerung.bauernzugOhneNot",
  koenigszugOhneNot: "erklaerung.koenigszugOhneNot",
};
/** Fehlerarten je Phase, bei denen das Zielfeld des Zuges rot markiert wird. */
const MIT_ZIELFELD: ReadonlySet<Fehlerbefund["art"]> = new Set([
  "koenigsschild",
  "bauernraub",
  "bauernvorstoss",
]);

/** Roter Pfeil für einen Zug in UCI. */
function pfeil(uci: string): Markierung {
  return {
    typ: "pfeil",
    farbe: "rot",
    von: uci.slice(0, FELDLAENGE),
    nach: uci.slice(FELDLAENGE, 2 * FELDLAENGE),
  };
}

/** Ein Zug der Engine (UCI) in der Sprache des Buches, in der Stellung nach dem Fehlzug. */
function antworttext(danachFen: string, antwort: string): string {
  const san = antwort ? uciZuSan(danachFen, antwort) : null;
  return san ? zugtext(san) : "";
}

/** Die übersehene Taktik als Satz mit Markierungen. */
function taktik(befund: Taktikbefund, danachFen: string, antwort: string): Zugerklaerung {
  if (befund.art === "gabel") {
    const { gabel } = befund;
    return {
      text: gabelsatz(gabel, danachFen),
      marken: [
        { typ: "pfeil", farbe: "rot", von: feldname(gabel.figur.feld), nach: feldname(gabel.feld) },
        ...gabel.ziele.map((z): Markierung => ({ typ: "feld", farbe: "rot", feld: feldname(z) })),
      ],
    };
  }
  if (befund.art === "linie") {
    const { linie } = befund;
    return {
      text: t("erklaerung.linie", {
        art: t(`erklaerung.linie.${linie.art}`),
        von: figurenname(linie.von),
        hinten: figurenname(linie.hinten),
      }),
      marken: [
        {
          typ: "pfeil",
          farbe: "rot",
          von: feldname(linie.von.feld),
          nach: feldname(linie.hinten.feld),
        },
      ],
    };
  }
  const zug = antworttext(danachFen, antwort);
  const motiv = t(`motiv.name.${befund.motiv}`);
  const geschlagen = geschlageneFigur(danachFen, antwort);
  return {
    text: geschlagen
      ? t("erklaerung.motivSchlag", { motiv, zug, figur: geschlagen })
      : t("erklaerung.motiv", { motiv, zug }),
    marken: antwort ? [pfeil(antwort)] : [],
  };
}

/**
 * Die Figur, die die Antwort (UCI) in der Stellung nach dem Fehlzug schlägt, als „Turm a8“, oder
 * null, wenn sie nichts schlägt. Seit 0.2.91: Der Satz zum Motiv nennt so, was verloren geht.
 */
function geschlageneFigur(danachFen: string, antwort: string): string | null {
  const ziel = parseSquare(antwort.slice(FELDLAENGE, 2 * FELDLAENGE));
  if (!antwort || ziel === undefined) return null;
  return regelstellung(danachFen)?.board.get(ziel) ? figurAuf(danachFen, ziel) : null;
}

/**
 * Der Satz zur Gabel mit den Namen der getroffenen Figuren. Steht der König unter
 * den Zielen, muss er ziehen, und die andere Figur geht verloren (Kapitel 7, Motiv 1).
 * Beispiel: Sf7 trifft Dame d6 und König h8 → „…trifft König h8 und Dame d6: Der König muss
 * ziehen, Dame d6 geht verloren.“
 */
function gabelsatz(gabel: Extract<Taktikbefund, { art: "gabel" }>["gabel"], danachFen: string) {
  const brett = regelstellung(danachFen)?.board;
  const istKoenig = (z: number) => brett?.get(z)?.role === "king";
  const koenig = gabel.ziele.filter(istKoenig);
  const andere = gabel.ziele.filter((z) => !istKoenig(z)).map((z) => figurAuf(danachFen, z));
  const werte = { figur: figurenname(gabel.figur), feld: feldname(gabel.feld) };
  if (koenig.length > 0 && andere.length > 0) {
    const ziele = aufzaehlung([...koenig.map((z) => figurAuf(danachFen, z)), ...andere]);
    return t("erklaerung.gabelSchach", { ...werte, ziele, verlust: aufzaehlung(andere) });
  }
  return t("erklaerung.gabel", { ...werte, ziele: aufzaehlung(andere) });
}

/** Die Figur auf einem Feld der Stellung nach dem Zug, als „Springer f6“. */
function figurAuf(danachFen: string, feld: number): string {
  const figur = regelstellung(danachFen)?.board.get(feld);
  return figur ? figurenname({ feld, figur }) : feldname(feld);
}

/** Der Satz und die Markierungen zu einem Befund. */
function erklaerungZu(
  befund: Fehlerbefund,
  danachFen: string,
  antwort: string,
  uci: string,
): Zugerklaerung | null {
  const { drohung } = befund;
  if (befund.art === "drohungIgnoriert" && drohung) {
    const zug = zugtext(drohung.zug.san);
    const text =
      drohung.art === "matt"
        ? t("erklaerung.mattdrohung", { zug })
        : t("erklaerung.drohung", { zug, gewinn: schlagtext(drohung.zug) });
    const nach = feldname(drohung.zug.nach);
    return {
      text,
      marken: [
        { typ: "pfeil", farbe: "rot", von: feldname(drohung.zug.von), nach },
        { typ: "feld", farbe: "rot", feld: nach },
      ],
    };
  }
  if (befund.art === "figurHaengen" && befund.haengt !== null) {
    return {
      text: t("erklaerung.haengt", { figur: figurAuf(danachFen, befund.haengt) }),
      marken: [{ typ: "feld", farbe: "rot", feld: makeSquare(befund.haengt), text: "W1" }],
    };
  }
  if (befund.art === "taktikUebersehen" && befund.taktik) {
    return taktik(befund.taktik, danachFen, antwort);
  }
  if (befund.art === "schlagreflex") {
    const zug = antworttext(danachFen, antwort);
    return {
      text: zug ? t("erklaerung.schlagreflex", { zug }) : t("erklaerung.schlagreflexOhne"),
      marken: antwort ? [pfeil(antwort)] : [],
    };
  }
  // Die Dame bleibt auf der Grundreihe (Dd1–e1): Sie kommt nicht heraus, der Satz passte nicht.
  if (befund.art === "verfruehteDame")
    return uci[1] === uci[3] ? null : { text: t("erklaerung.dame"), marken: [] };
  if (befund.art === "koenigMitte") return { text: t("erklaerung.koenig"), marken: [] };
  const schluessel = PHASENTEXT[befund.art];
  if (!schluessel) return null;
  // Die Fehlerarten je Phase: ein Satz, bei Zügen einer Figur ihr Zielfeld rot.
  const zielfeld = uci.slice(FELDLAENGE, 2 * FELDLAENGE);
  return {
    text: t(schluessel),
    marken: MIT_ZIELFELD.has(befund.art) ? [{ typ: "feld", farbe: "rot", feld: zielfeld }] : [],
  };
}

/**
 * So viele Halbzüge der Widerlegung prüft die Fehlererkennung; so viele speichert die Auswertung
 * je Stellung (speicher/partieeintrag.ts, `varianten`).
 */
export const WIDERLEGUNG_HALBZUEGE = 6;

/**
 * Die Widerlegung eines Zuges aus der gespeicherten Auswertung: die Hauptvariante der Engine in
 * der Stellung nach dem Zug, sonst (ältere Auswertungen ohne Varianten) nur ihr bester Zug.
 *
 * Eingaben: bester Zug und Hauptvariante der Stellung nach dem Zug (Index des Zuges + 1).
 * Beispiel: beste „g5f6“, Variante [„g5f6“, „e7f6“, „e2e3“] → diese drei Halbzüge.
 * Sonderfall: Beginnt die Variante nicht mit dem besten Zug, gilt nur der beste Zug; ohne beides leer.
 */
export function widerlegungAus(
  bester: string | undefined,
  variante: readonly string[] | undefined,
): readonly string[] {
  if (variante && variante.length > 0 && (!bester || variante[0] === bester)) {
    return variante.slice(0, WIDERLEGUNG_HALBZUEGE);
  }
  return bester ? [bester] : [];
}

/** Ab diesem Verlust (Zeichen „?“) lohnt der Satz zum ausgelassenen Schlag. */
const SCHLAG_AB_VERLUST = 1.2;

/**
 * Der ausgelassene Schlag: Der beste Zug schlug eine Figur, der gespielte schlägt
 * sie nicht. Hatte der Gegner zuletzt auf diesem Feld geschlagen, fehlt der Rückschlag.
 * Regel: Kapitel 1, Abtausch (wer schlägt, rechnet mit dem Rückschlag; ohne ihn fehlt Material).
 * Beispiel: 9... Sxf4 10. Tab1?? statt exf4 → „schlägt nicht zurück: exf4 nahm den Springer f4
 * …“, rotes Feld f4.
 */
function ausgelassenerSchlag(
  vorherFen: string,
  uci: string,
  bester: string | null,
  vorigerSan: string | null,
): Zugerklaerung | null {
  const ziel = bester?.slice(FELDLAENGE, 2 * FELDLAENGE) ?? "";
  const feld = parseSquare(ziel);
  if (!bester || feld === undefined || uci === bester) return null;
  const stellung = regelstellung(vorherFen);
  const figur = stellung?.board.get(feld);
  if (!stellung || !figur || figur.color === stellung.turn || figur.role === "king") return null;
  if (uci.slice(FELDLAENGE, 2 * FELDLAENGE) === ziel) return null;
  const schlag = uciZuSan(vorherFen, bester);
  if (!schlag) return null;
  const rueckschlag = vorigerSan?.includes("x") && vorigerSan.replace(/[+#]/g, "").endsWith(ziel);
  const werte = { zug: zugtext(schlag), figur: `${figurImWenfall(figur.role)} ${ziel}` };
  return {
    text: t(rueckschlag ? "erklaerung.keinRueckschlag" : "erklaerung.schlagAusgelassen", werte),
    marken: [{ typ: "feld", farbe: "rot", feld: ziel }],
  };
}

/**
 * Erklärt einen Zug mit Zeichen: Fehlerart nach den Regeln des Buches, in Worten und am Brett.
 *
 * Eingaben: Stellung vor dem Zug (FEN), Stellung danach (FEN), der Zug (UCI), die Widerlegung
 * der Engine in der Stellung danach (UCI, beginnt mit ihrer besten Antwort, darf leer sein; es
 * zählen höchstens sechs Halbzüge), der Verlust in Bauerneinheiten, der
 * beste Zug der Engine vor dem Zug (UCI, für „passiver König“ und den ausgelassenen Schlag), der
 * Zug des Gegners davor in SAN (für „schlägt nicht zurück“).
 * Ausgabe: Satz und Markierungen, oder null, wenn keine Regel passt („ungenau“).
 * Beispiel: Abb. 1.13 nach 2. Dh5: 2... Sf6?? → „lässt die Drohung Dxe5+ stehen (gewinnt den
 * Bauern)“, roter Pfeil h5–e5, rotes Feld e5.
 * Sonderfall: Eine unlesbare Stellung oder ein unmöglicher Zug ergibt null.
 * Warum die ganze Widerlegung (Konzept „Fehler mit Buchbezug“, Anhang B, 7.11.2026): Mit nur
 * ihrem ersten Zug sah die Fehlererkennung kein Zurückschlagen; ein gewöhnlicher Abtausch (Lxf6
 * exf6) erschien so als „Figur hängt“ oder „Bauer eingestellt“.
 */
export function erklaereZug(
  vorherFen: string,
  danachFen: string,
  uci: string,
  widerlegung: readonly string[],
  verlust: number,
  bester: string | null = null,
  vorigerSan: string | null = null,
): Zugerklaerung | null {
  const lage = lageVon(vorherFen);
  if (!lage) return null;
  const schlag =
    verlust >= SCHLAG_AB_VERLUST ? ausgelassenerSchlag(vorherFen, uci, bester, vorigerSan) : null;
  // Der fehlende Rückschlag ist der Kern des Fehlers; ein anderer Schlag nur, wenn sonst nichts passt.
  if (schlag && vorigerSan?.includes("x")) return schlag;
  const folge = widerlegung[0] ? widerlegung.slice(0, WIDERLEGUNG_HALBZUEGE) : [];
  const befund = fehlerbefundIn(lage, uci, folge, verlust, bester);
  return erklaerungZu(befund, danachFen, folge[0] ?? "", uci) ?? schlag;
}

/** Die Fehlerart in Worten, wie das Buch sie nennt („eine Drohung ignoriert“), für Tests und PGN. */
export function fehlerartText(vorherFen: string, uci: string, antwort: string): string | null {
  const lage = lageVon(vorherFen);
  if (!lage) return null;
  const befund = fehlerbefundIn(lage, uci, antwort ? [antwort] : [], null);
  return befund.art === "ungenau" ? null : t(`fehlerart.${befund.art}`);
}

/** Wenfall-Name einer Figur, falls der Rückblick die geschlagene Figur nennen will. */
export { figurImWenfall };
