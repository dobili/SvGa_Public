/**
 * Dinge, an denen der nächste Questschritt weitergeht, beginnen in ihrer Nähe von selbst (Befund des
 * Autors, 25.12.2026, Werkbank in Port Delacroix): Wer den richtigen Raum betritt, soll nicht das
 * eine Feld suchen müssen, auf dem „Ansehen“ erscheint. Das Gegenstück zu den Hauptfiguren, die
 * den Helden ansprechen (ansprechziel.ts).
 *
 * Regel: das Ziel des laufenden Hauptquestschritts, dazu das der verfolgten Quest (der Pfeil zeigt
 * dorthin), wenn es ein Ding mit Dialog auf dieser Karte ist; einmal je Schritt (derselbe Merker
 * `ansprachen`), höchstens DINGWEITE Felder entfernt und ohne Wand dazwischen. Danach gilt „Ansehen“.
 * Nicht dabei: Übergänge; Eingänge (`hinein`, man geht darauf zu) und Dinge mit `vorbei` (eigene
 * Regel); Schritte mit `ansprechen: false` (quests.json, mit Grund).
 * Rolle im Gesamtbild: gelesen von useAnsprechen.ts, mit dessen Sperren. Abhängigkeiten:
 * ansprechziel.ts, zielsuche.ts, regeln/ansprechen.ts, regeln/bedingung.ts.
 */
import type { Spieldaten } from "../daten/laden";
import { ansprechschluessel, schonAngesprochen, sichtFrei } from "../regeln/ansprechen";
import { erfuellt } from "../regeln/bedingung";
import { verfolgteLaufendeQuest } from "../regeln/verfolgung";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { hier, questziele, type Ansprechziel } from "./ansprechziel";
import type { Ausloeser } from "./ausloeserebene";
import type { Feld } from "./gefuehrterweg";
import { zielangabe } from "./zielsuche";

/** So nah (Felder, auch schräg) muss der Held dem Ding sein. */
export const DINGWEITE = 2;

/** Das Ziel der verfolgten Quest auf dieser Karte, mit dem Schlüssel ihres Schritts. */
function verfolgtes(
  stand: Abenteuerstand,
  daten: Spieldaten,
  karte: string,
  ort: string,
): Ansprechziel[] {
  const kennung = verfolgteLaufendeQuest(stand);
  const q = stand.quests.find((x) => x.kennung === kennung && !x.erledigt);
  const schritt = daten.quests.find((x) => x.kennung === kennung)?.schritte[q?.schritt ?? -1];
  if (!q || !schritt || schritt.ansprechen === false) return [];
  const angabe = zielangabe(schritt, daten, stand.dialogvariablen);
  if (!hier(angabe, karte, ort)) return [];
  const figur = angabe.objekt ?? "";
  return [{ figur, schluessel: ansprechschluessel(q.kennung, q.schritt, figur) }];
}

/**
 * Die Dinge dieser Karte, die jetzt von selbst beginnen dürfen (`figur` ist der Auslösername).
 * Beispiel: Schritt „Am Grab …“ der Fernpartie in Ghost Town → [{ figur: "grab", … }]; ist der
 * Schritt schon einmal so begonnen oder das Ziel eine Figur → [].
 */
export function dingziele(
  stand: Abenteuerstand,
  daten: Spieldaten,
  karte: string,
  ort: string,
): Ansprechziel[] {
  const dinge = daten.orte.find((o) => o.kennung === ort)?.ausloeser ?? [];
  const beginnt = (name: string): boolean =>
    dinge.some(
      (a) =>
        a.name === name &&
        (!a.karte || a.karte === karte) &&
        (a.art === "gegenstand" || a.art === "dialog") &&
        Boolean(a.dialog) &&
        !a.hinein &&
        !a.vorbei &&
        (!a.wenn || erfuellt(a.wenn, stand.dialogvariablen)),
    );
  const alle = [...questziele(stand, daten, karte, ort), ...verfolgtes(stand, daten, karte, ort)];
  return alle.filter((z) => beginnt(z.figur) && !schonAngesprochen(stand, z.schluessel));
}

/**
 * Welches dieser Dinge der Held gerade erreicht hat, oder null.
 * Eingaben: Ziele, Auslöser der Karte (ein Ding hat oft mehrere Felder), Feld des Helden, freie
 * Felder. Beispiel: Werkbank auf (9, 5), Held auf (10, 7) → Werkbank; Held auf (10, 8) → null.
 * Sonderfall: Eine Wand zwischen beiden → null (Nachbarraum).
 */
export function dingBeimHelden(
  ziele: readonly Ansprechziel[],
  ausloeser: readonly Ausloeser[],
  held: Feld,
  frei: (x: number, y: number) => boolean,
): Ansprechziel | null {
  const nah = (a: Ausloeser): boolean =>
    Math.max(Math.abs(a.x - held.x), Math.abs(a.y - held.y)) <= DINGWEITE &&
    sichtFrei(a, held, frei);
  return (
    ziele.find((z) =>
      ausloeser.some((a) => a.name === z.figur && a.typ === "ausloeser" && !a.durchgang && nah(a)),
    ) ?? null
  );
}
