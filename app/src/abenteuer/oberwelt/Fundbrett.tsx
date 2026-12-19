/**
 * Stellung einer losen Seite (funde.json `brett`, Paket „Buchseiten“, Wunsch des Autors 19.12.2026)
 * als kleines Brett im Spielstil auf Papierton, wie mit Tinte auf das Blatt gezeichnet.
 *
 * Warum so schlicht: Man soll nicht merken, dass die Seite aus einem echten Buch stammt. Darum gibt
 * es weder Titel noch Kapitel noch Bildunterschrift, keine Koordinaten und keinen Knopf „Im Buch
 * nachlesen“, in beiden Fassungen (voll und spiel). Die Kennung der Abbildung in funde.json ist
 * reine Datenangabe und erscheint nirgends.
 * Rolle im Gesamtbild: Tagebuch › Sammlung (SammlungSeite.tsx), Fund-Fenster (Meldungsleiste.tsx)
 * und Fensterbank zeigen es statt des Fundbilds, wenn der Fund eine Stellung hat. Den Spielstil
 * (Sepia, spiel/brett/sepia) setzt die umgebende Ansicht einmal mit usePapierbrett
 * (fundbrettstil.ts), damit nicht jedes kleine Brett den gemeinsamen Stil umschaltet.
 * Abhängigkeiten: ui/brett/Brett.tsx, texte/texte.ts, fundbrett.css.
 */
import { Brett } from "../../ui/brett/Brett";
import { tSpiel } from "../texte/texte";
import "./fundbrett.css";

/**
 * Das Blatt mit der Stellung. Eingaben: FEN, klein (Zeile der Sammlung) oder groß (Fund-Fenster).
 * Beispiel: seite03 mit einer Stellung aus dem Mittelspiel → Brett 8 × 8 auf Papierton.
 */
export function Fundbrett({
  fen,
  klein = false,
}: {
  readonly fen: string;
  readonly klein?: boolean;
}) {
  return (
    <figure
      className={klein ? "abenteuer-fundbrett abenteuer-fundbrett-klein" : "abenteuer-fundbrett"}
      data-testid="abenteuer-fundbrett"
    >
      <Brett fen={fen} markierungen={[]} beschriftung={tSpiel("fund.brett")} koordinaten={false} />
    </figure>
  );
}
