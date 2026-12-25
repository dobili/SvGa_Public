/**
 * Wirkungen der Werkzeug- und Engine-Karten in der Partie (docs/spiel/11, K1 bis K6): ein Werkzeug
 * des Buches auf die aktuelle Stellung, „Was droht?“, „Waage“ und „Remisangebot“.
 *
 * Rolle im Gesamtbild: Hilfe der Kartenleiste (anbindung/KartenleisteAnzeige.tsx), App-Seite der
 * Modulgrenze (nutzt Analyse und Engine der App). Jede Karte nutzt ein vorhandenes Werkzeug, damit
 * sie lehrt, was ein guter Spieler sich selbst fragt (Grundsatz G2 in docs/spiel/11).
 * Abhängigkeiten: analyse/register.ts, analyse/einschaetzung.ts, engine/engineDienst.ts,
 * schach/stellung.ts, spiel/zuege.ts, spiel/ablauf.ts, texte/texte.ts.
 */
import { makeSquare } from "chessops/util";
import type { Color } from "chessops/types";
import { AUSGEGLICHEN_BIS, einschaetzungDerEngine } from "../../analyse/einschaetzung";
import { wende } from "../../analyse/register";
import type { Markierung } from "../../analyse/werkzeug";
import { AuftragAbgebrochen, engine } from "../../engine/engineDienst";
import { wertFuer } from "../../engine/fallenurteil";
import { rechneKandidatenruhe, type Kandidatenruhe } from "../../engine/kandidatenruhe";
import type { Bewerter } from "../../engine/ruhe";
import { sanInSprache } from "../../schach/notation";
import { stellungAusFen, type Stellung } from "../../schach/stellung";
import { pausiere } from "../../spiel/ablauf";
import type { Partie } from "../../spiel/partie";
import { uciZuSan } from "../../spiel/zuege";
import { spielsprache, tSpiel } from "../texte/texte";
import { kartensatz, werkzeugbefund } from "./kartenfazit";

/** Rechenzeit für Drohung, Waage und Remis (wie der Fingerzeig, R23). */
const RECHENZEIT_MS = 1500;
/** Das Zählwerkzeug braucht ein Feld; die übrigen Werkzeugkarten nur die Stellung. */
const ZAEHLWERKZEUG = "k1-zaehlen";

/** Was eine Karte zeigt: Markierungen am Brett und ein Satz für die Sprechblase. */
export interface Kartenanzeige {
  readonly markierungen: readonly Markierung[];
  readonly text: string;
  /**
   * false: Das Werkzeug gilt hier nicht. Die Karte sagt nur, warum, und bleibt ungespielt in der
   * Hand: kein Einsatz, kein Verbrauch, keine Wirkung auf die Nadel (25.12.2026).
   */
  readonly gilt?: false;
}

const NICHTS: Kartenanzeige = { markierungen: [], text: "" };

/**
 * Ein Werkzeug des Buches auf die Stellung, aus Sicht des Lesers.
 * Beispiel: Bauernkompass (k5-bauern) → Markierungen der schwachen Bauern und das Fazit des Werkzeugs.
 * Gilt das Werkzeug hier nicht („Hier nicht: Es ist Endspiel.“), dann `gilt: false`.
 * Sonderfall: Abzählen zählt auf `feld` (die angetippte Figur, seit 7.12.2026); ohne Feld wählt es
 * das heißeste Feld selbst (waehleZaehlfeld).
 */
export function werkzeugkarte(
  fen: string,
  werkzeug: string,
  eigene: Color,
  zaehlfeld?: string,
): Kartenanzeige {
  const gelesen = stellungAusFen(fen);
  if (!gelesen.ok) return NICHTS;
  const stellung = gelesen.wert;
  const feld =
    werkzeug === ZAEHLWERKZEUG ? (zaehlfeld ?? waehleZaehlfeld(stellung, eigene)) : undefined;
  const ergebnis = wende(werkzeug, { stellung, perspektive: eigene, ...(feld ? { feld } : {}) });
  // Ohne Ergebnis (Abzählen ohne angegriffene Figur) sagt die Karte ehrlich, dass nichts ist.
  if (!ergebnis) return { markierungen: [], text: tSpiel("karte.werkzeug.nichts") };
  const befund = werkzeugbefund(ergebnis, stellung);
  const text = kartensatz(befund.ergebnis) || tSpiel("karte.werkzeug.nichts");
  const { markierungen } = befund.ergebnis;
  return befund.gilt ? { markierungen, text } : { markierungen, text, gilt: false };
}

/**
 * Das Feld für „Abzählen“: die eigene Figur mit dem größten Überhang an Angreifern; greift der
 * Gegner nichts an, das Zielfeld seines letzten Zuges nicht bekannt, dann null.
 * Regel: Kapitel 1, Zählen von Angreifern und Verteidigern.
 */
export function waehleZaehlfeld(stellung: Stellung, eigene: Color): string | null {
  let bestes: { feld: string; ueberhang: number } | null = null;
  for (const feld of stellung.brett[eigene]) {
    const name = makeSquare(feld);
    const ergebnis = wende(ZAEHLWERKZEUG, { stellung, perspektive: eigene, feld: name });
    if (!ergebnis) continue;
    const rot = ergebnis.markierungen.filter((m) => m.typ === "pfeil" && m.farbe === "rot").length;
    const gold = ergebnis.markierungen.filter(
      (m) => m.typ === "pfeil" && m.farbe === "gold",
    ).length;
    if (rot === 0) continue;
    const ueberhang = rot - gold;
    if (!bestes || ueberhang > bestes.ueberhang) bestes = { feld: name, ueberhang };
  }
  return bestes?.feld ?? null;
}

/**
 * Die Stellung mit dem Gegner am Zug (Nullzug), ohne en passant. Null, wenn die Seite am Zug im
 * Schach steht (dann gibt es keinen Nullzug). Dasselbe wie schach/drohungen.nullzug, aber als FEN
 * für die Engine; „Was droht?“ fragt absichtlich die Engine (Wunsch des Autors 9.12.2026).
 */
export function mitGegnerAmZug(fen: string): string | null {
  const gelesen = stellungAusFen(fen);
  if (!gelesen.ok || gelesen.wert.regeln?.isCheck()) return null;
  const teile = fen.split(" ");
  teile[1] = teile[1] === "w" ? "b" : "w";
  teile[3] = "-";
  return teile.join(" ");
}

/**
 * „Was droht?“: der beste Zug des Gegners, wenn er jetzt am Zug wäre, immer als Pfeil und eingeordnet
 * (Befund des Autors 9.12.2026, Partie gegen Marco: Die Karte sagte nur „keine Drohung“, sollte aber
 * den Zug zeigen, den der Gegner spielen würde). Ob er etwas gewinnt, rechnet die Engine bis zur
 * Ruhe (kandidatenruhe.ts); scheitert das, bleibt der Zug ein Plan statt einer falschen Drohung.
 * Regel: Kapitel 4 und 12, Frage „Was will der Gegner?“.
 */
export async function drohung(fen: string, bewerter: Bewerter = engine): Promise<Kartenanzeige> {
  const nullzug = mitGegnerAmZug(fen);
  // Im Schach wird nichts gerechnet: Die Karte bleibt in der Hand.
  if (!nullzug) return { markierungen: [], text: tSpiel("karte.drohung.schach"), gilt: false };
  const uci = (await bewerter.bewerte(nullzug, RECHENZEIT_MS, 1)).besterZug ?? null;
  const ruhe = uci ? await bisZurRuheGerechnet(bewerter, nullzug, uci) : null;
  const gegner = nullzug.split(" ")[1] === "w" ? "white" : "black";
  return drohungsanzeige(nullzug, uci, ruhe ? drohart(ruhe, gegner) : "offen");
}

/** Der Zug des Gegners bis zur Ruhe; null bei einem Fehler der Engine (abgebrochen wird weiter). */
async function bisZurRuheGerechnet(
  bewerter: Bewerter,
  nullzug: string,
  uci: string,
): Promise<Kandidatenruhe | null> {
  try {
    return await rechneKandidatenruhe(bewerter, nullzug, uci, RECHENZEIT_MS);
  } catch (fehler) {
    if (fehler instanceof AuftragAbgebrochen) throw fehler;
    console.warn("Was droht?: Zug nicht bis zur Ruhe gerechnet", fehler);
    return null;
  }
}

/**
 * Droht der Zug etwas? Regel: Kapitel 1, „Ein Zug droht etwas, wenn er im nächsten Zug Material
 * gewinnen oder mattsetzen würde.“ Ein bloßer Tausch oder ein Schach ohne Gewinn ist keine Drohung
 * (Kartenprobe 25.12.2026; bis dahin zählte jeder Schlag und jedes Schach).
 * Eingaben: der Zug bis zur Ruhe gerechnet, Farbe des Gegners, der ihn spielt.
 * Beispiel: Lxc3+ gewinnt den Springer → true; dxe4 dxe4 → false; h8=D → true.
 * Sonderfall: Gewinnt der Zug Material und wird der Gegner danach matt, ist es keine Drohung.
 */
export function istEchteDrohung(
  ruhe: Pick<Kandidatenruhe, "bilanz" | "matt" | "wert">,
  gegner: Color,
): boolean {
  if (ruhe.matt === "setzt") return true;
  if (ruhe.matt === "wird") return false;
  // Der Wert gilt aus Sicht von Weiß: Matt mit Vorzeichen für die Seite, die mattsetzt.
  if (ruhe.wert.art === "matt") return ruhe.wert.zuege > 0 === (gegner === "white");
  return ruhe.bilanz > 0;
}

/**
 * Wie der Zug des Gegners eingeordnet wird: „droht“ (rot), „ruhig“ (blau, „gewinnt nicht sofort
 * etwas“) oder „offen“ (blau, ohne Aussage): Die Rechnung scheiterte, oder er gewinnt Material und
 * wird danach matt; „gewinnt nichts“ wäre dann behauptet (App-Chat, 25.12.2026).
 */
export type Drohart = "droht" | "ruhig" | "offen";

/** Die Art zu einem gerechneten Zug. Beispiel: Te8 gewinnt den Springer, wird aber matt → „offen“. */
export function drohart(ruhe: Kandidatenruhe, gegner: Color): Drohart {
  if (istEchteDrohung(ruhe, gegner)) return "droht";
  return ruhe.bilanz > 0 ? "offen" : "ruhig";
}

/** Der Satz je Einordnung. */
const DROHSATZ: Readonly<Record<Drohart, string>> = {
  droht: "karte.drohung.zug",
  ruhig: "karte.drohung.ruhig",
  offen: "karte.drohung.offen",
};

/**
 * Anzeige zum besten Zug des Gegners in der Stellung mit ihm am Zug (`nullzug`, mitGegnerAmZug):
 * eine echte Drohung (istEchteDrohung) als roter Pfeil mit „Der Gegner will … spielen“, sonst sein
 * Plan als blauer Pfeil mit ruhigem Satz. Der Zug steht in der Notation der Sprache des Spiels.
 * Beispiel: Schwarz gewinnt mit Lxb2 einen Bauern → rot „Der Gegner will Lxb2 spielen.“; Schwarz
 * würde nur f6 ziehen → blau mit „f6“.
 * Sonderfall: ohne Zug der Engine (kein Zug, Fehler) der Satz „keine Drohung“ ohne Pfeil.
 */
export function drohungsanzeige(nullzug: string, uci: string | null, art: Drohart): Kartenanzeige {
  const san = uci ? uciZuSan(nullzug, uci) : null;
  if (!uci || !san) return { markierungen: [], text: tSpiel("karte.drohung.keine") };
  const pfeil: Markierung = {
    typ: "pfeil",
    farbe: art === "droht" ? "rot" : "blau",
    von: uci.slice(0, 2),
    nach: uci.slice(2, 4),
  };
  const text = tSpiel(DROHSATZ[art], {
    zug: sanInSprache(san, spielsprache()),
  });
  return { markierungen: [pfeil], text };
}

/** „Waage“: wer besser steht, ohne Zahl (Kapitel 12, Stellungsbeurteilung). */
export async function waage(fen: string): Promise<Kartenanzeige> {
  const bewertung = await engine.bewerte(fen, RECHENZEIT_MS, 1);
  const wert = bewertung.varianten[0]?.wert;
  const urteil = wert ? einschaetzungDerEngine(wert) : "gleich";
  return { markierungen: [], text: tSpiel(`karte.waage.${urteil}`) };
}

/**
 * „Remisangebot“: Der Gegner nimmt an, wenn die Stellung höchstens ±AUSGEGLICHEN_BIS steht.
 * Ausgabe: die Partie mit vereinbartem Remis (Uhr angehalten) oder null bei Ablehnung.
 */
export async function remisangebot(partie: Partie, fen: string): Promise<Partie | null> {
  const bewertung = await engine.bewerte(fen, RECHENZEIT_MS, 1);
  const wert = bewertung.varianten[0]?.wert;
  if (!wert || Math.abs(wertFuer(wert, "white")) > AUSGEGLICHEN_BIS) return null;
  return { ...pausiere(partie, Date.now()), ende: { art: "vereinbart" } };
}

/**
 * Steht die Partie noch da, wo eine rechnende Karte begann? Remisangebot und Mentor-Zug fragen
 * die Engine und schreiben erst danach; wer in der Zwischenzeit zog, dessen Zug (und die Antwort
 * des Gegners) überschrieb das Remis, und der Mentor-Zug traf eine andere Stellung (Affentest
 * 14.11.2026, „Karte ausspielen, während gerechnet wird“).
 * Eingaben: Partie beim Ausspielen, neueste Partie aus dem Speicher (null, wenn sie fehlt).
 * Ausgabe: true, wenn gleich viele Züge und die Partie läuft noch.
 * Beispiel: Remis nach 1. e4 e5 ausgespielt, dann 2. Sf3 gezogen → false (die Karte bleibt in der Hand).
 */
export function stellungNochGleich(vorher: Partie, jetzt: Partie | null): boolean {
  return jetzt !== null && jetzt.ende === null && jetzt.zuege.length === vorher.zuege.length;
}
