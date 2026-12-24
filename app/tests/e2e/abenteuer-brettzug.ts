/**
 * Ein regelgerechter Zug auf dem Brett der App, gelesen aus dem, was der Spieler sieht (Namen der
 * Feldknöpfe), ohne Engine und ohne den Speicher der App.
 *
 * Warum: Die Antworten des Bots sind offen. Tests mit festen Zuglisten blieben selten stecken, wenn
 * er Schach gab und keiner der Züge ging (Kartendauer 23.12.2026, Brettruhe 24.12.2026: 3… Dxe4+).
 * Abhängigkeiten: chessops, Playwright. Genutzt von abenteuer-kartendauer.spec.ts,
 * abenteuer-brettruhe.spec.ts und abenteuer-ausdauer-ablauf.ts. Bewertete Züge: abenteuer-zugwahl.ts.
 */
import type { Page } from "@playwright/test";
import { Chess } from "chessops/chess";
import { defaultSetup } from "chessops/setup";
import { SquareSet } from "chessops/squareSet";
import type { Color, Role } from "chessops/types";
import { makeSquare, parseSquare, squareRank } from "chessops/util";

/** Ein Zug als Start- und Zielfeld, etwa ["e2", "e4"]. */
export type Feldzug = readonly [von: string, nach: string];

/** Die Figurennamen der Feldknöpfe (i18n, „figur.p“ bis „figur.k“). */
const ROLLEN: Readonly<Record<string, Role>> = {
  Bauer: "pawn",
  Springer: "knight",
  Läufer: "bishop",
  Turm: "rook",
  Dame: "queen",
  König: "king",
};
/** Reihe der Umwandlung je Farbe (0 ist die erste Reihe). */
const UMWANDLUNGSREIHE: Readonly<Record<Color, number>> = { white: 7, black: 0 };

/** Die Namen der Feldknöpfe des Bretts, etwa „e2, Bauer (Weiß)“ oder „e4“. */
export function brettbild(seite: Page): Promise<string[]> {
  return seite
    .locator(".brett [data-feld]")
    .evaluateAll((k) => k.map((e) => e.getAttribute("aria-label") ?? ""));
}

/** Die Farbe des Spielers: Seine erste Reihe liegt unten. */
export async function heldfarbe(seite: Page): Promise<Color> {
  const hoehe = async (feld: string) =>
    (await seite.locator(`.brett [data-feld="${feld}"]`).first().boundingBox())?.y ?? 0;
  return (await hoehe("a1")) > (await hoehe("a8")) ? "white" : "black";
}

/** Baut aus den Namen der Feldknöpfe die Stellung (ohne Rochade und en passant). */
function stellungAus(bild: readonly string[], amZug: Color): Chess {
  const aufbau = defaultSetup();
  aufbau.board.clear();
  aufbau.castlingRights = SquareSet.empty();
  aufbau.turn = amZug;
  for (const name of bild) {
    const [, feld, figur, farbe] = /^([a-h][1-8]), (.+) \((Weiß|Schwarz)\)$/.exec(name) ?? [];
    const ort = parseSquare(feld ?? "");
    const rolle = ROLLEN[figur ?? ""];
    if (ort === undefined || !rolle) continue;
    aufbau.board.set(ort, { role: rolle, color: farbe === "Weiß" ? "white" : "black" });
  }
  return Chess.fromSetup(aufbau).unwrap();
}

/** Kann der Gegner nach diesem Zug sofort mattsetzen? */
function erlaubtMatt(stellung: Chess, [von, nach]: Feldzug): boolean {
  const danach = stellung.clone();
  danach.play({ from: parseSquare(von) ?? 0, to: parseSquare(nach) ?? 0 });
  for (const [from, ziele] of danach.allDests())
    for (const to of ziele) {
      const antwort = danach.clone();
      antwort.play({ from, to });
      if (antwort.isCheckmate()) return true;
    }
  return false;
}

/**
 * Ein regelgerechter Zug der gezeigten Stellung: der erste aus `vorlieben`, der geht, sonst
 * irgendeiner ohne Umwandlung; Züge, nach denen der Spieler matt wäre, nur im Notfall.
 * Beispiel: Nach 1.e4 e5 2.Sf3 Dh4 3.d4 Dxe4+ geht aus e2–e4, d2–d4, g1–f3, f1–c4 keiner → Le2 o. ä.
 */
export function waehleZug(
  bild: readonly string[],
  farbe: Color,
  vorlieben: readonly Feldzug[],
): Feldzug {
  const stellung = stellungAus(bild, farbe);
  const erlaubt: Feldzug[] = [];
  for (const [von, ziele] of stellung.allDests())
    for (const nach of ziele) {
      const bauer = stellung.board.getRole(von) === "pawn";
      if (!bauer || squareRank(nach) !== UMWANDLUNGSREIHE[farbe])
        erlaubt.push([makeSquare(von), makeSquare(nach)]);
    }
  const sicher = erlaubt.filter((zug) => !erlaubtMatt(stellung, zug));
  const auswahl = sicher.length > 0 ? sicher : erlaubt;
  const geht = (zug: Feldzug) => auswahl.some(([von, nach]) => von === zug[0] && nach === zug[1]);
  const zug = vorlieben.find(geht) ?? auswahl[0];
  if (!zug) throw new Error(`Kein regelgerechter Zug: ${bild.join("|")}`);
  return zug;
}

/** Tippt einen Zug auf dem Brett: Startfeld, Zielfeld. */
export async function tippeFelder(seite: Page, [von, nach]: Feldzug): Promise<void> {
  await seite.locator(`.brett [data-feld="${von}"]`).click();
  await seite.locator(`.brett [data-feld="${nach}"]`).click();
}
