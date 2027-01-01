/**
 * Was die Hintergrundauswertung schon über die laufende Partie weiß, für Ambroses Auslöser mit
 * Bewertung (regeln/ambrosewertung.ts). Es rechnet nichts nach: Fehlt auf einem langsamen Gerät ein
 * Wert, schweigt er.
 *
 * Warum gemerkt: Ein Wert kann nach dem Zug noch eintreffen. Würde der Plan damit neu gerechnet,
 * verschöben sich Sätze, die schon gesagt sind. Deshalb gilt je Stellung das Ergebnis, das beim Zug
 * feststand. Nach dem Neuladen ist für ältere Züge nichts bekannt; sie werden nicht nachgeholt.
 * Abhängigkeiten: regeln/ambrosewertung.ts, spiel/zuggenauigkeit.ts,
 * ui/komponenten/auswertung/useAuswertung.ts.
 */
import { stellungen, type Partie } from "../../spiel/partie";
import { gewinnwahrscheinlichkeit } from "../../spiel/zuggenauigkeit";
import { bekanntesErgebnis } from "../../ui/komponenten/auswertung/useAuswertung";
import {
  wertungsausloeser,
  type Stellungsurteil,
  type Wertungsausloeser,
} from "../regeln/ambrosewertung";

const HUNDERT = 100;

/** Gemerkte Ergebnisse je Stellung (FEN) der offenen Partie; eine neue Partie beginnt leer. */
let gemerkt: { partie: string; je: Map<string, Wertungsausloeser | null> } = {
  partie: "",
  je: new Map(),
};

/**
 * Das Urteil zu einer Stellung aus Sicht des Helden; null, solange es nicht gerechnet ist. Den besten
 * Zug gibt es nur, wo der Gegner am Zug war: Der des Helden bliebe ein Tipp, den nur die Karten
 * geben (Absprache mit der App, 1.1.2027).
 */
function urteilZu(partie: Partie, fen: string): Stellungsurteil | null {
  const ergebnis = bekanntesErgebnis(partie.id, fen);
  if (!ergebnis) return null;
  const weiss = gewinnwahrscheinlichkeit(ergebnis.wert);
  const held = partie.einstellung.eigeneFarbe;
  const chance = held === "white" ? weiss : HUNDERT - weiss;
  const heldAmZug = (fen.split(" ")[1] === "w") === (held === "white");
  return heldAmZug
    ? { chance, bester: "", abstand: 0 }
    : { chance, bester: ergebnis.bester, abstand: ergebnis.abstand };
}

/**
 * Die Auslöser mit Bewertung je Halbzug der laufenden Partie.
 * Beispiel: Springer eingestellt (Halbzug 21), geschlagen (22), der Held zieht weiter (23) → 23:
 * „patzer“. Nimmt der Held Züge zurück, gelten nur die Stellungen, die noch in der Partie sind.
 */
export function wertungenZur(partie: Partie): ReadonlyMap<number, Wertungsausloeser> {
  if (gemerkt.partie !== partie.id) gemerkt = { partie: partie.id, je: new Map() };
  const fens = stellungen(partie);
  const halbzug = partie.zuege.length;
  const jetzt = fens[halbzug];
  if (halbzug > 0 && jetzt && !gemerkt.je.has(jetzt)) {
    const verlauf = {
      fens,
      vomHelden: partie.zuege.map((z) => z.von === "leser"),
      held: partie.einstellung.eigeneFarbe,
    };
    const urteile = fens.map((fen) => urteilZu(partie, fen));
    gemerkt.je.set(jetzt, wertungsausloeser(verlauf, halbzug, urteile));
  }
  const treffer = new Map<number, Wertungsausloeser>();
  fens.forEach((fen, h) => {
    const ausloeser = gemerkt.je.get(fen);
    if (ausloeser) treffer.set(h, ausloeser);
  });
  return treffer;
}
