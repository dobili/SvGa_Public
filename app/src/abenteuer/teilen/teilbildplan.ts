/**
 * Plan des Bildes zum Teilen nach einem gewonnenen Clubkampf: aus dem Partieergebnis und den
 * Spieldaten werden Titel, Ort, Satz, Zugzahl, Schlussstellung, Blickrichtung und Adresse.
 *
 * Rolle im Gesamtbild: Die Ergebniskarte (oberwelt/Ergebniskarten.tsx) zeigt den Knopf „Teilen“
 * nur, wenn es hier einen Plan gibt; teilbild.ts zeichnet ihn auf eine Leinwand, teile.ts gibt
 * das Bild an das Teilen-Menü des Geräts. Hier wird nur gerechnet (ohne Browser, voll getestet).
 * Woran ein Clubkampf erkannt wird: wie beim Vergeben der Clubnadel (regeln/rueckweg.ts) daran,
 * dass der Gegner der Begegnung der Chef eines Clubs ist (orte.json, `club.chef`); dazu muss es
 * eine ganze Partie ohne Variante sein (kein Simultanbrett, kein Schachabend, kein Tandem).
 * Abhängigkeiten: chessops (PGN, SAN, FEN), spiel/pgnimport.ts, brett/stilwahl.ts, texte/texte.ts.
 */
import { makeFen } from "chessops/fen";
import { parsePgn, startingPosition } from "chessops/pgn";
import { parseSan } from "chessops/san";
import type { Color } from "chessops/types";
import { inEnglischerNotation } from "../../spiel/pgnimport";
import { VORGABESTIL, type Brettstilkennung } from "../brett/brettstile";
import { waehleBrettstil, type Stildaten } from "../brett/stilwahl";
import type { Begegnungsdaten, Gegnerdaten, Ortdaten } from "../daten/laden";
import type { Partieergebnis } from "../schnittstelle/partie";
import { nameNachGegen, spielsprache, tSpiel } from "../texte/texte";

/** Alles, was das Bild zeigt, fertig übersetzt. */
export interface Teilbildplan {
  /** Name des Spiels („Chessfare“). */
  readonly titel: string;
  /** Zeile unter dem Namen: Gattung und Ort („Schach-Abenteuer · Maple Falls“). */
  readonly unterzeile: string;
  /** Name des Ortes („Maple Falls“). */
  readonly ort: string;
  /** „Kim hat Coach Delgado besiegt.“ */
  readonly satz: string;
  /** „in 31 Zügen“ */
  readonly zuege: string;
  /** Schlussstellung der Partie. */
  readonly fen: string;
  /** Farbe des Spielers: Sie steht unten. */
  readonly sicht: Color;
  /** Brettstil des Ortes (Feldfarben, Rahmen, Material der Figuren). */
  readonly stil: Brettstilkennung;
  /** „schach-von-grund-auf.com“ */
  readonly adresse: string;
  /** Text neben dem Bild im Teilen-Menü (Satz und Adresse). */
  readonly teiltext: string;
  /** Name der PNG-Datei, ohne Sonderzeichen („chessfare-maple-falls.png“). */
  readonly dateiname: string;
}

/** Die Spieldaten, die der Plan braucht. */
export interface Plandaten extends Stildaten {
  readonly orte: readonly Ortdaten[];
  readonly begegnungen: readonly Begegnungsdaten[];
  readonly gegner: readonly Gegnerdaten[];
}

/** Eine Figur auf dem gezeichneten Brett: Spalte und Zeile von links oben, FEN-Zeichen. */
export interface Brettfigur {
  readonly spalte: number;
  readonly zeile: number;
  readonly zeichen: string;
}

/** Zahl der Felder je Brettseite. */
export const BRETTSEITE = 8;

/**
 * Spielt die PGN bis zum Ende und gibt die Schlussstellung als FEN zurück; null, wenn die PGN
 * fehlt oder ein Zug nicht passt.
 * Beispiel: „1. f3 e5 2. g4 Dh4#“ (deutsche Notation) → FEN des Narrenmatts, Weiß am Zug.
 */
export function schlussFen(pgn: string): string | null {
  const spiel = parsePgn(inEnglischerNotation(pgn).text)[0];
  const start = spiel ? startingPosition(spiel.headers) : null;
  if (!spiel || !start || start.isErr) return null;
  const pos = start.value;
  for (const knoten of spiel.moves.mainline()) {
    const zug = parseSan(pos, knoten.san);
    if (!zug) return null;
    pos.play(zug);
  }
  return makeFen(pos.toSetup());
}

/**
 * Die Figuren einer FEN in der Lage auf dem Bild: Die Farbe `sicht` steht unten.
 * Beispiel: Grundstellung aus Sicht von Schwarz → weißer König (e1) in Spalte 3, Zeile 0.
 * Sonderfall: Unbekannte Zeichen und überzählige Felder einer kaputten FEN werden ausgelassen.
 */
export function brettfiguren(fen: string, sicht: Color): Brettfigur[] {
  const figuren: Brettfigur[] = [];
  const reihen = (fen.split(" ")[0] ?? "").split("/").slice(0, BRETTSEITE);
  reihen.forEach((reihe, zeile) => {
    let spalte = 0;
    for (const zeichen of reihe) {
      const leer = Number(zeichen);
      if (Number.isInteger(leer)) spalte += leer;
      else if (spalte < BRETTSEITE && /[KQRBNPkqrbnp]/.test(zeichen)) {
        const gedreht = sicht === "black";
        figuren.push({
          spalte: gedreht ? BRETTSEITE - 1 - spalte : spalte,
          zeile: gedreht ? BRETTSEITE - 1 - zeile : zeile,
          zeichen,
        });
        spalte += 1;
      } else spalte += 1;
    }
  });
  return figuren;
}

/** Begegnung zu einer Partiekennung („mapleFalls.clubkampf#m3k9“ → „mapleFalls.clubkampf“). */
function begegnungskennung(e: Partieergebnis): string {
  return e.kennung.split("#")[0] ?? "";
}

/**
 * Der Ort, dessen Clubchef in dieser Partie besiegt wurde; null, wenn es kein gewonnener
 * Clubkampf war (siehe Dateikopf).
 * Beispiel: Sieg in „mapleFalls.clubkampf“ gegen Coach Delgado → Ort Maple Falls; Sieg am
 * Simultanbrett gegen Slick (Stellungsduell) oder Remis im Clubkampf → null.
 */
export function ortDesClubsiegs(e: Partieergebnis, daten: Plandaten): Ortdaten | null {
  if (e.ausgang !== "sieg") return null;
  const begegnung = daten.begegnungen.find((b) => b.kennung === begegnungskennung(e));
  if (!begegnung || begegnung.format.art !== "partie" || begegnung.variante) return null;
  return daten.orte.find((o) => o.club?.chef === begegnung.gegner) ?? null;
}

/** Zahl der Züge des Siegers in Worten: „in 31 Zügen“, „in einem Zug“. */
function zugtext(halbzuege: number): string {
  const zahl = Math.max(1, Math.ceil(halbzuege / 2));
  return zahl === 1 ? tSpiel("teilen.zug") : tSpiel("teilen.zuege", { zahl });
}

/** Dateiname aus dem Ort: nur Kleinbuchstaben, Ziffern und Bindestriche. */
function dateiname(ort: string): string {
  const kurz = ort
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return kurz ? `chessfare-${kurz}.png` : "chessfare.png";
}

/** Rechnet den Plan; siehe teilbildplan. */
function rechnePlan(e: Partieergebnis, daten: Plandaten, heldname: string): Teilbildplan | null {
  const ortdaten = ortDesClubsiegs(e, daten);
  const fen = ortdaten && typeof e.pgn === "string" ? schlussFen(e.pgn) : null;
  if (!ortdaten || !fen || !e.ende || !("sieger" in e.ende)) return null;
  const chef = daten.gegner.find((g) => g.kennung === ortdaten.club?.chef);
  const gegner = nameNachGegen(chef ? tSpiel(chef.name) : "");
  const name = heldname.trim();
  const ort = tSpiel(ortdaten.name);
  const adresse = tSpiel("teilen.adresse");
  const satz = name
    ? tSpiel("teilen.satz", { name, gegner })
    : tSpiel("teilen.satzOhneName", { gegner });
  return {
    titel: tSpiel("teilen.titel"),
    unterzeile: tSpiel("teilen.unterzeile", { ort }),
    ort,
    satz,
    zuege: zugtext(e.halbzuege),
    fen,
    sicht: e.ende.sieger,
    stil: waehleBrettstil({ art: "partie", begegnung: begegnungskennung(e) }, daten) ?? VORGABESTIL,
    adresse,
    teiltext: tSpiel("teilen.text", { satz, adresse }),
    dateiname: dateiname(ort),
  };
}

/** Der zuletzt gerechnete Plan mit seinem Schlüssel (Partie, Name, Sprache). */
let gemerkt: { readonly schluessel: string; readonly plan: Teilbildplan | null } | null = null;

/**
 * Der Plan des Bildes zu einem Partieergebnis.
 *
 * Eingaben: Ergebnis der Partie, Spieldaten, Name des Helden aus dem Spielstand. Ausgabe: der
 * Plan, oder null, wenn es nichts zu teilen gibt: kein gewonnener Clubkampf, kein Sieger im Ende
 * oder eine PGN, die sich nicht nachspielen lässt.
 * Beispiel: Kim gewinnt mit Weiß in 31 Zügen „mapleFalls.clubkampf“ → Satz „Kim hat Coach
 * Delgado besiegt.“, „in 31 Zügen“, Ort „Maple Falls“, Sicht Weiß, Stil „turniervinyl“.
 * Sonderfälle: Ohne Namen des Helden steht „Sieg über Coach Delgado!“. Für dieselbe Partie,
 * denselben Namen und dieselbe Sprache kommt dasselbe Objekt zurück: Die Ergebniskarte fragt
 * bei jedem Zeichnen, und der Knopf zeichnet das Bild nur neu, wenn sich der Plan ändert.
 */
export function teilbildplan(
  e: Partieergebnis,
  daten: Plandaten,
  heldname: string,
): Teilbildplan | null {
  const schluessel = [e.kennung, heldname, spielsprache()].join("\n");
  if (gemerkt?.schluessel !== schluessel) {
    gemerkt = { schluessel, plan: rechnePlan(e, daten, heldname) };
  }
  return gemerkt.plan;
}
