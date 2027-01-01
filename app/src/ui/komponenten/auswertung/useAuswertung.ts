/**
 * Wertet die Partie mit der Engine aus: während der Partie im Hintergrund, wenn der Leser am Zug
 * ist, sonst nach dem Ende; jede Stellung kurz bewerten.
 *
 * Rolle im Gesamtbild: Konzept 8.3 „Auswertung: Bewertung jeder Stellung im Hintergrund“. Die
 * Bewertung läuft schon während der Partie, solange der Leser nachdenkt (Wunsch des Autors):
 * Jede fertige Stellung kommt in einen Zwischenspeicher (je Partie, je Stellung mit ihrer FEN;
 * nach einer Rücknahme passen die alten Einträge nicht mehr zur FEN und werden neu gerechnet).
 * Seit 0.3.40 rechnet sie mit einer eigenen Engine (engineDienst.ts, auswertungsEngine) auf einem
 * anderen Kern; Hinweise, Werkzeuge und der Zug des Bots unterbrechen sie nicht mehr. Wird ein
 * Auftrag trotzdem abgebrochen (Wachhund, Neustart), kommt die Stellung später noch einmal dran. Am Ende der Partie fehlen meist nur die letzten Stellungen, das Ergebnis
 * (Wert, bester Zug, Abstand zum zweitbesten je Stellung) kommt in den Speicher
 * (speicher/partien.ts, mitWerten), damit die Auswertung nur einmal läuft. Während der Partie
 * zeigt die App nichts davon (es verriete zu viel). Endstellungen (Matt, Patt) brauchen keine
 * Engine.
 * Abhängigkeiten: engine/engineDienst.ts, engine/spielbewerter.ts (wertFuer), spiel/, speicher/.
 */
import { nachAuswertung } from "../../../speicher/partieprotokoll";
import { useEffect, useState } from "react";
import {
  AuftragAbgebrochen,
  auswertungsEngine as engine,
  type Staerke,
} from "../../../engine/engineDienst";
import { wertFuer } from "../../../engine/spielbewerter";
import { ausreisser } from "../../../spiel/ausreisser";
import { endwert } from "../../../spiel/auswertung";
import { besprechbarePartie } from "../../../spiel/besprechbar";
import { stellungen, type Partie } from "../../../spiel/partie";
import { mitWerten, type Partieeintrag } from "../../../speicher/partien";
import { aendere } from "../../../speicher/speicher";

/**
 * Feste Suchtiefe statt fester Zeit (seit 0.2.83, Plan der Eichung, Entscheidung 7): Die Eichung
 * an je 300 Partien von chess.com und Lichess hat mit Tiefe 18 gerechnet; mit derselben Tiefe
 * passen App und Eichung zusammen, und alte wie neue Handys kommen auf dieselben Zahlen. Die
 * Zeitgrenzen sind nur die Sicherung für langsame Geräte; während der Partie, solange der Leser
 * nachdenkt, darf es länger dauern (die Zeit ist ohnehin da, Wunsch des Autors vom 17.10.2026).
 * Seit 0.3.40 hat die Auswertung ihre eigene Engine; Engine-Symbol, Werkzeuge und der Zug des Bots
 * brechen ihre Aufträge nicht mehr ab.
 */
const AUSWERTUNG: Staerke = { art: "tiefe", tiefe: 18 };
const RECHENZEIT_MS = 4000;
const RECHENZEIT_IM_SPIEL_MS = 8000;
/**
 * Nachprüfung verdächtiger Stellungen (spiel/auswertung.ts, ausreisser) tiefer: Ein Wert, der um
 * 3 springt und sofort zurückspringt, ist meist ein Fehler der Engine.
 */
const NACHPRUEFUNG: Staerke = { art: "tiefe", tiefe: 22 };
const NACHPRUEFUNG_MS = 6000;
/** Zwei Varianten: die beste und die zweitbeste, für das „!“ des einzigen guten Zuges. */
const VARIANTEN = 2;
/** So viele Halbzüge der Hauptvariante bleiben gespeichert (Rückblickkarte „Danach etwa …“, R5). */
const VARIANTE_HALBZUEGE = 6;
/** So lange wartet die Hintergrund-Auswertung, wenn die Engine beschäftigt ist. */
const WARTEZEIT_MS = 300;
/** So lange nach einer Unterbrechung, bevor dieselbe Stellung noch einmal drankommt. */
const PAUSE_NACH_ABBRUCH_MS = 600;

export type Auswertungsstand =
  | { readonly art: "fertig" }
  | { readonly art: "laeuft"; readonly erledigt: number; readonly gesamt: number }
  | { readonly art: "fehler"; readonly meldung: string };

/** Das Ergebnis für eine Stellung: Wert aus Sicht von Weiß, bester Zug, Abstand zum zweitbesten. */
export interface Stellungswert {
  readonly fen: string;
  readonly wert: number;
  readonly bester: string;
  readonly abstand: number;
  /** Hauptvariante der Engine (UCI, beginnt mit dem besten Zug), bis sechs Halbzüge. */
  readonly variante: readonly string[];
}

/**
 * Zwischenspeicher je Partie: je FEN das Ergebnis. Nach FEN statt nach Halbzug, damit ein
 * Ergebnis, das nach dem nächsten Zug noch eintrifft, nicht verloren geht (Meldung des Autors,
 * 6.11.2026: Nach einer 10-Minuten-Partie dauerte die Auswertung noch etwa 20 Sekunden. Grund:
 * Jeder Zug startete die Auswertung neu, die laufende Stellung wurde fertig gerechnet, aber
 * verworfen, und die neue Runde wartete darauf und rechnete sie noch einmal).
 */
const zwischenspeicher = new Map<string, Map<string, Stellungswert>>();
/** Stellungen, die gerade rechnen: Eine neue Runde hängt sich an, statt zu warten und neu zu rechnen. */
const laufend = new Map<string, Promise<Stellungswert | null>>();

function pause(ms: number): Promise<void> {
  return new Promise((erfuellen) => {
    setTimeout(erfuellen, ms);
  });
}

/**
 * Wert (aus Sicht von Weiß), bester Zug und Abstand zum zweitbesten Zug einer Stellung; null,
 * wenn die Auswertung inzwischen nicht mehr laufen soll. Auch die Analyse der Varianten rechnet
 * hiermit (varianten/variantenanalyse.ts), mit derselben Tiefe wie die Partieauswertung.
 */
export async function bewerteStellung(
  fen: string,
  laeuft: () => boolean,
  rechenzeitMs = RECHENZEIT_MS,
  staerke: Staerke = AUSWERTUNG,
): Promise<Stellungswert | null> {
  const ende = endwert(fen);
  if (ende !== null) return { fen, wert: ende, bester: "", abstand: 0, variante: [] };
  while (laeuft()) {
    if (engine.beschaeftigt()) {
      await pause(WARTEZEIT_MS);
      continue;
    }
    try {
      const bewertung = await engine.bewerte(fen, rechenzeitMs, VARIANTEN, staerke);
      const [erste, zweite] = bewertung.varianten;
      const weissAmZug = fen.split(" ")[1] !== "b";
      const abstand =
        erste && zweite ? wertFuer(erste.wert, weissAmZug) - wertFuer(zweite.wert, weissAmZug) : 0;
      return {
        fen,
        wert: erste ? wertFuer(erste.wert, true) : 0,
        bester: bewertung.besterZug ?? "",
        abstand: Math.max(0, abstand),
        variante: erste ? erste.zuege.slice(0, VARIANTE_HALBZUEGE) : [],
      };
    } catch (grund: unknown) {
      if (!(grund instanceof AuftragAbgebrochen)) throw grund;
      await pause(PAUSE_NACH_ABBRUCH_MS);
    }
  }
  return null;
}

/**
 * Prüft verdächtige Werte (Sprung und sofortiger Rücksprung) mit mehr Rechenzeit nach und ersetzt
 * sie; bricht ab, wenn die Auswertung nicht mehr laufen soll.
 */
async function nachpruefen(
  werte: (Stellungswert | undefined)[],
  laeuft: () => boolean,
): Promise<boolean> {
  const verdaechtig = ausreisser(werte.map((w) => w?.wert ?? 0));
  for (const i of verdaechtig) {
    const fen = werte[i]?.fen;
    if (!fen) continue;
    const ergebnis = await bewerteStellung(fen, laeuft, NACHPRUEFUNG_MS, NACHPRUEFUNG);
    if (!ergebnis) return false;
    werte[i] = ergebnis;
  }
  return true;
}

/** Der Zwischenspeicher einer Partie (FEN → Ergebnis), angelegt beim ersten Zugriff. */
function speicherDer(id: string): Map<string, Stellungswert> {
  const bisher = zwischenspeicher.get(id);
  if (bisher) return bisher;
  const neu = new Map<string, Stellungswert>();
  zwischenspeicher.set(id, neu);
  return neu;
}

/**
 * Der schon gerechnete Wert einer Stellung der laufenden Partie (Sicht von Weiß, Bauerneinheiten),
 * sonst null. Nur lesend: Es rechnet nichts und legt nichts an. Für Ambroses Gesicht im
 * Schach-Abenteuer (abenteuer/anbindung/Coachblick.tsx); die App selbst zeigt während der Partie
 * weiter nichts davon.
 */
export function bekannterWert(id: string, fen: string): number | null {
  return bekanntesErgebnis(id, fen)?.wert ?? null;
}

/**
 * Wie bekannterWert, mit bestem Zug und Abstand; ebenfalls nur lesend. Für Ambroses Kommentare im
 * Nachhinein (abenteuer/anbindung/ambrosewerte.ts). `bester` nur für Stellungen vor einem Zug des
 * Gegners verwenden: Den besten Zug des Lesers zeigen während der Partie nur Karten.
 */
export function bekanntesErgebnis(id: string, fen: string): Stellungswert | null {
  return zwischenspeicher.get(id)?.get(fen) ?? null;
}

/**
 * Das Ergebnis einer Stellung: aus dem Zwischenspeicher, aus einer schon laufenden Rechnung
 * (auch einer früheren Runde) oder neu gerechnet. Jedes Ergebnis kommt in den Zwischenspeicher,
 * auch wenn die Runde, die es angestoßen hat, inzwischen beendet ist.
 * Sonderfall: Liefert die fremde Rechnung nichts (sie wurde vor dem Start beendet), rechnet
 * diese Runde selbst, solange sie laufen soll.
 */
export async function ergebnisFuer(
  id: string,
  fen: string,
  laeuft: () => boolean,
  rechenzeitMs: number,
): Promise<Stellungswert | null> {
  const speicher = speicherDer(id);
  const bekannt = speicher.get(fen);
  if (bekannt) return bekannt;
  const fremd = laufend.get(fen);
  if (fremd) {
    const ergebnis = await fremd;
    if (ergebnis || !laeuft()) return ergebnis;
  }
  const eigene = bewerteStellung(fen, laeuft, rechenzeitMs).then((ergebnis) => {
    if (ergebnis) speicher.set(fen, ergebnis);
    return ergebnis;
  });
  laufend.set(fen, eigene);
  try {
    return await eigene;
  } finally {
    if (laufend.get(fen) === eigene) laufend.delete(fen);
  }
}

/**
 * Schreibt die fertige Auswertung in den Speicher und räumt den Zwischenspeicher.
 * Sonderfall: Hat der Eintrag schon Werte (eine zweite Rechnung derselben Partie war schneller, etwa
 * der Nachlauf des Abenteuers neben der offenen Besprechung, nachlauf.ts), bleibt alles, wie es ist;
 * so zählen die Wirkungen nach der Auswertung (Rekorde) nur einmal.
 */
function speichere(id: string, werte: readonly Stellungswert[]): void {
  void aendere((d) => {
    const eintrag = d.spiel.partien.find((e) => e.partie.id === id);
    if (eintrag && eintrag.werte.length > 0) return d;
    // Gamifizierung: Wirkungen nach der Auswertung (Rekorde aus Werten und Zugklassen).
    return nachAuswertung(
      {
        ...d,
        spiel: mitWerten(
          d.spiel,
          id,
          werte.map((w) => w.wert),
          werte.map((w) => w.bester),
          werte.map((w) => w.abstand),
          werte.map((w) => w.variante),
        ),
      },
      id,
      new Date(),
    );
  });
  zwischenspeicher.delete(id);
}

/** Enden, bei denen die letzte Stellung remis ist, ohne dass die Stellung allein es zeigt. */
const REMIS_DURCH_ZAEHLUNG: ReadonlySet<string> = new Set(["wiederholung", "fuenfzigZuege"]);

/**
 * Setzt den Wert der Endstellung auf 0, wenn die Partie durch dreifache Wiederholung oder die
 * 50-Züge-Regel endete (Regel: Kapitel 0, Remisregeln).
 *
 * Warum: Die Engine bekommt nur die FEN der Stellung, ohne die Züge davor (engineDienst.ts,
 * „position fen …“). Wiederholung und 50-Züge-Zähler sieht sie darin nicht und bewertete die
 * Endstellung einer Remispartie etwa mit +9 für die Seite mit der Mehrdame (Prüfung RV2,
 * Befund 1). Die bessere Lösung, der Engine „position fen START moves …“ zu geben, damit sie
 * Wiederholungen auch unterwegs erkennt (dann hieße auch der Zug, der das Remis zulässt, „??“),
 * berührte Engine-Dienst, Zwischenspeicher je FEN und Nachprüfung; sie ist bewusst zurückgestellt.
 * Beispiel: Weiß mit Mehrdame wiederholt dreimal → letzter Wert 0 statt +9, bester Zug leer.
 * Sonderfall: Andere Enden bleiben, wie die Engine oder endwert sie liefert.
 */
export function mitRemisende(partie: Partie, werte: readonly Stellungswert[]): Stellungswert[] {
  const letzter = werte.at(-1);
  if (!letzter || !partie.ende || !REMIS_DURCH_ZAEHLUNG.has(partie.ende.art)) return [...werte];
  const remis: Stellungswert = { ...letzter, wert: 0, bester: "", abstand: 0, variante: [] };
  return [...werte.slice(0, -1), remis];
}

/** Wie eine Rechnung über alle Stellungen einer Partie läuft (Hook und Nachlauf). */
export interface Rechenlauf {
  /** Nach dem Ende: kürzere Rechenzeit, Nachprüfung und Speichern am Schluss. */
  readonly nachher: boolean;
  /** Soll die Rechnung noch laufen? */
  readonly laeuft: () => boolean;
  /** Fortschritt nach dem Ende (erledigt von gesamt). */
  readonly beiFortschritt?: (erledigt: number, gesamt: number) => void;
}

/**
 * Bewertet alle Stellungen einer Partie der Reihe nach (aus dem Zwischenspeicher, wenn schon
 * gerechnet) und speichert nach dem Ende das Ergebnis. Ausgabe: true, wenn alle Stellungen fertig
 * und (nach dem Ende) gespeichert sind; false, wenn die Rechnung vorher aufhören sollte.
 * Beispiel: 20 Halbzüge, 18 schon im Zwischenspeicher → nach dem Ende drei neue Stellungen, dann
 * Nachprüfung und Speichern.
 */
export async function werteAus(partie: Partie, lauf: Rechenlauf): Promise<boolean> {
  const id = partie.id;
  const alle = stellungen(partie);
  const werte: (Stellungswert | undefined)[] = alle.map(() => undefined);
  const rechenzeit = lauf.nachher ? RECHENZEIT_MS : RECHENZEIT_IM_SPIEL_MS;
  for (let i = 0; i < alle.length; i += 1) {
    if (!lauf.laeuft()) return false;
    lauf.beiFortschritt?.(i, alle.length);
    const ergebnis = await ergebnisFuer(id, alle[i] ?? "", lauf.laeuft, rechenzeit);
    if (!ergebnis) return false;
    werte[i] = ergebnis;
  }
  if (!lauf.nachher) return true;
  if (!(await nachpruefen(werte, lauf.laeuft))) return false;
  const fertig = mitRemisende(
    partie,
    werte.flatMap((w) => (w ? [w] : [])),
  );
  if (!lauf.laeuft() || fertig.length !== alle.length) return false;
  speichere(id, fertig);
  return true;
}

/**
 * Startet die Auswertung: im Hintergrund, solange `imHintergrund` gilt (Partie läuft und der Leser
 * ist am Zug oder das Gerät hat genug Kerne, hintergrund.ts), und nach dem Ende, solange der Eintrag noch keine Werte hat. Ausgabe: Stand mit
 * Fortschritt für die Anzeige nach dem Ende.
 * Beispiel: eine Partie mit 20 Halbzügen, während der Partie 18 Stellungen vorgerechnet → nach
 * dem Ende „läuft 18 von 21“, kurz darauf „fertig“.
 */
export function useAuswertung(
  partie: Partie,
  eintrag: Partieeintrag | null,
  imHintergrund: boolean,
): Auswertungsstand {
  const nachher = partie.ende !== null && eintrag !== null && eintrag.werte.length === 0;
  // Partien mit eigenen Regeln (Atom, Räuber, Märchenfiguren …) wertet Stockfish nicht aus: Ihre
  // Stellungen (etwa ohne König) sind für die Engine ungültig (spiel/besprechbar.ts).
  const aktivieren = besprechbarePartie(partie.einstellung) && (imHintergrund || nachher);
  const id = partie.id;
  const halbzuege = partie.zuege.length;
  const [stand, setzeStand] = useState<Auswertungsstand>({ art: "fertig" });
  useEffect(() => {
    if (!aktivieren) return;
    let aktiv = true;
    werteAus(partie, {
      nachher,
      laeuft: () => aktiv,
      beiFortschritt: nachher
        ? (erledigt, gesamt) => setzeStand({ art: "laeuft", erledigt, gesamt })
        : undefined,
    }).catch((grund: unknown) => {
      if (!aktiv) return;
      console.error("Auswertung fehlgeschlagen:", grund);
      setzeStand({
        art: "fehler",
        meldung: grund instanceof Error ? grund.message : String(grund),
      });
    });
    return () => {
      aktiv = false;
    };
    // Maßgeblich sind Kennung und Zahl der Halbzüge; die Partie selbst ändert sich nur mit ihnen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, halbzuege, aktivieren, nachher]);
  if (!nachher) return { art: "fertig" };
  // Vor dem ersten Schritt der Auswertung: schon als „läuft“ zeigen.
  return stand.art === "fertig" ? { art: "laeuft", erledigt: 0, gesamt: 1 } : stand;
}
