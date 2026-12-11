/**
 * Spieler-Durchlauf ohne Pfeil (DURCHLAUF_OHNE_PFEIL=1; Grundsatz des Autors 11.12.2026: Die
 * Hauptstory muss ohne Pfeil im Tagebuch zu finden sein, aus Dialogen und Gegenständen).
 *
 * Der Planer steuert ein Ziel der Hauptquest (Zielhinweis, „Was jetzt?“, Beginn der nächsten
 * Hauptquest) nur an, wenn es in den zuletzt gelesenen Zeilen genannt wurde: die Figur mit ihrem
 * Namen, die Karte oder der Ort mit ihrem Namen oder das Ding mit einem Wort seiner Kennung
 * („bahnhof“, „antiquariatTuer“ → „Antiquariat“). Tagebuchmeldungen zählen nicht, nur gesagte
 * Zeilen und angesehene Gegenstände. Sonst sieht er sich um wie ohne Ziel.
 * Beginnt der Lauf mit einem Aktstand, folgt er dem Pfeil, bis die Hauptquest einmal weiterkommt:
 * Ein Spieler kennt dann das Ende des vorigen Akts, der Stand der Simulation hat keine gelesenen
 * Zeilen (Akt-2-Lauf 11.12.2026: ohne das sah er sich 30 Minuten nur um).
 * Kommt die Hauptquest so lange nicht weiter (VERLOREN_AB Schritte), meldet er „verloren“ mit
 * Questschritt und den letzten Zeilen und gibt für diesen Schritt den Pfeil frei, damit der Lauf
 * weitergeht.
 * Abhängigkeiten: planer.ts, welt.ts.
 * Beispiel: Mira sagt „Komm morgen in die Garage, am Motel.“ → Ziel desertSprings.garage.mira ist
 * genannt (Name „Mira“, Karte „Garage“).
 */
import type { Abenteuerstand } from "../../src/abenteuer/schnittstelle/spielstand";
import { hauptsignatur, Planer, type Ziel } from "./planer";
import { findeKarte, type Spieldaten } from "./welt";

/** So viele Planerschritte ohne Fortschritt der Hauptquest gelten als „verloren“. */
export const VERLOREN_AB = 60;
/** Kürzere Wörter einer Kennung zählen nicht (zu viele Zufallstreffer: „tor“, „weg“). */
const WORT_MINDESTENS = 4;
/** So viele Zeilen stehen in der Meldung „verloren“. */
const ZEILEN_IN_MELDUNG = 6;
/** Kommt das Ziel vom Pfeil der Hauptstory (Zielhinweis, „Was jetzt?“, Beginn der Hauptquest)? */
export function vomPfeil(grund: string): boolean {
  return grund === "Zielhinweis" || grund === "Was jetzt?" || grund.startsWith("Beginn von ");
}

/** Wörter einer Kennung: „antiquariatTuer“ → [„antiquariat“, „tuer“]. */
export function kennungsworte(kennung: string): string[] {
  return kennung
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-zäöüß]+/)
    .filter((w) => w.length >= WORT_MINDESTENS);
}

/** Kommt ein Wort (ohne Groß- und Kleinschreibung, als Wortanfang) in den Zeilen vor? */
export function genanntIn(zeilen: readonly string[], worte: readonly string[]): boolean {
  const text = zeilen.join("\n").toLowerCase();
  return worte.some((w) => new RegExp(`(^|[^a-zäöüß])${w.toLowerCase()}`).test(text));
}

/** Rohe Namensangaben aus orte.json (welt.ts liest sie nicht mit). */
interface Benannt {
  readonly name?: string;
}

/**
 * Die Worte, unter denen ein Spieler das Ziel aus dem Text kennt: Figurenname, Teile des
 * Kartennamens („Desert Springs, Garage“ → beide), Ortsname, Worte der Ding-Kennung.
 */
export function zielworte(daten: Spieldaten, ziel: Pick<Ziel, "karte" | "name">): string[] {
  const fund = findeKarte(daten, ziel.karte);
  if (!fund) return [];
  const text = (schluessel?: string) => (schluessel ? (daten.texte[schluessel] ?? "") : "");
  const worte = [
    text((fund.ort as Benannt).name),
    ...text((fund.karte as Benannt).name).split(","),
  ];
  if (ziel.name) {
    const figur = fund.ort.figuren.find((f) => f.kennung.endsWith(`.${ziel.name}`));
    worte.push(figur ? text(figur.name) : "", ...kennungsworte(ziel.name));
  }
  return worte.map((w) => w.trim()).filter((w) => w.length >= WORT_MINDESTENS - 1);
}

/** Planer ohne Pfeil: Hauptziele nur, wenn genannt; „verloren“ nach VERLOREN_AB Schritten. */
export class Pfeillosplaner extends Planer {
  private stand = "";
  private ohneFortschritt = 0;
  private readonly freigegeben = new Set<string>();

  constructor(
    private readonly spieldaten: Spieldaten,
    nurHauptquest: boolean,
    private readonly zeilen: () => readonly string[],
    private readonly verloren: (text: string) => void,
    /** Lauf beginnt mit einem Aktstand: Pfeil bis zum ersten Fortschritt der Hauptquest. */
    private startfrei = false,
  ) {
    super(spieldaten, nurHauptquest);
  }

  /** Zählt Schritte ohne Fortschritt der Hauptquest, dann wie Planer.naechstes. */
  override naechstes(stand: Abenteuerstand): Ziel | null {
    const sig = hauptsignatur(this.spieldaten, stand);
    if (sig !== this.stand) {
      if (this.stand) this.startfrei = false; // erster Fortschritt nach dem Aktstand
      [this.stand, this.ohneFortschritt] = [sig, 0];
    } else this.ohneFortschritt += 1;
    if (this.ohneFortschritt === VERLOREN_AB && !this.freigegeben.has(sig)) {
      this.verloren(this.verlorenText(stand));
      this.freigegeben.add(sig);
    }
    return super.naechstes(stand);
  }

  /** Hinweise wie der Planer, Pfeilziele der Hauptquest nur genannt oder freigegeben. */
  protected override hinweise(stand: Abenteuerstand, art: "haupt" | "rest" | "stur"): Ziel[] {
    const alle = super.hinweise(stand, art);
    if (this.startfrei || this.freigegeben.has(hauptsignatur(this.spieldaten, stand))) return alle;
    const gesagt = this.zeilen().filter((z) => !z.startsWith("["));
    return alle.filter(
      (z) => !vomPfeil(z.grund) || genanntIn(gesagt, zielworte(this.spieldaten, z)),
    );
  }

  /** Meldung „verloren“: Questschritt der Hauptquest und die letzten gesagten Zeilen. */
  private verlorenText(stand: Abenteuerstand): string {
    const haupt = stand.quests.filter(
      (q) => !q.erledigt && this.spieldaten.quests.some((d) => d.kennung === q.kennung && d.haupt),
    );
    const schritte = haupt.map((q) => {
      const d = this.spieldaten.quests.find((x) => x.kennung === q.kennung);
      const schluessel = d?.schritte[q.schritt]?.text ?? "?";
      return `${q.kennung} Schritt ${q.schritt}: ${this.spieldaten.texte[schluessel] ?? schluessel}`;
    });
    const zeilen = this.zeilen()
      .filter((z) => !z.startsWith("["))
      .slice(-ZEILEN_IN_MELDUNG);
    const wo = stand.position.karte;
    return `auf ${wo}, ${schritte.join("; ") || "keine laufende Hauptquest"}; zuletzt: ${zeilen.join(" | ")}`;
  }
}
