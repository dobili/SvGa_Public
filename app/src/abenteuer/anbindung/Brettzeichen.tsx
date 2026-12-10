/**
 * Zeichenerklärung in der Partie: was die gespielten Karten gerade auf dem Brett markieren, mit
 * Stichwort je Zeichen und Bedeutung je Kennung.
 *
 * Rolle im Gesamtbild: Wunsch des Autors (10.12.2026): Wer das Buch nicht hat, soll jede Markierung
 * einer Karte verstehen; bis dahin erklärte nur die Kartenlehre die Zeichen ihres Beispielbretts,
 * am Brett der Partie stand nichts. Die Kartenleiste (anbindung/KartenleisteAnzeige.tsx) gibt je
 * Karte ihre Markierungen herein; erklärt wird nur, was wirklich am Brett steht
 * (anbindung/zeichenerklaerung.ts), aus der Quelle der Karte (anbindung/kartenzeichen.ts). Mehrere
 * Karten zugleich (Röntgenblick und Warnsignale) bekommen je eine Zeile mit dem Kartennamen.
 * Abhängigkeiten: anbindung/kartenzeichen.ts, anbindung/zeichenerklaerung.ts,
 * anbindung/Zeichenliste.tsx, analyse/texte.ts (Farbnamen), texte/texte.ts.
 */
import type { Color } from "chessops/types";
import { farbname } from "../../analyse/texte";
import { gegner } from "../../schach/stellung";
import { tSpiel } from "../texte/texte";
import { spielquelle } from "./kartenzeichen";
import type { Kartenmarken } from "./useKartendauer";
import { zeichenerklaerung, type Zeichenerklaerung } from "./zeichenerklaerung";
import { Zeichenliste } from "./Zeichenliste";

/** Eine Zeile der Anzeige: Kartenname und Erklärung. */
interface Brettzeile {
  readonly kennung: string;
  readonly name: string;
  readonly erklaerung: Zeichenerklaerung;
}

/**
 * Die Zeilen zu den Karten am Brett, ohne Karten, deren Zeichen leer sind.
 * Beispiel: Gefahrenradar mit zwei roten Feldern → eine Zeile „[rote Kennung] deine Figur hängt,
 * ! hängt“.
 */
function brettzeilen(karten: readonly Kartenmarken[], eigene: Color): Brettzeile[] {
  const farben = { eigen: farbname(eigene), gegner: farbname(gegner(eigene)) };
  return karten.flatMap((k) => {
    const quelle = spielquelle(k.sorte.wirkung, farben, k.werkzeug);
    if (!quelle || k.markierungen.length === 0) return [];
    const erklaerung = zeichenerklaerung(k.markierungen, quelle);
    if (erklaerung.zeichen.length === 0 && erklaerung.kennungen.length === 0) return [];
    return [{ kennung: k.sorte.kennung, name: tSpiel(k.sorte.name), erklaerung }];
  });
}

/**
 * Die Erklärung der Zeichen am Brett unter der Kartenleiste; nichts ohne Markierungen.
 * Eingaben: Markierungen je Karte, eigene Farbe (für „Signal Weiß“).
 */
export function Brettzeichen({
  karten,
  eigene,
}: {
  readonly karten: readonly Kartenmarken[];
  readonly eigene: Color;
}) {
  const zeilen = brettzeilen(karten, eigene);
  if (zeilen.length === 0) return null;
  return (
    <div className="abenteuer-brettzeichen" data-testid="abenteuer-brettzeichen">
      {zeilen.map((z) => (
        <div key={z.kennung} className="abenteuer-brettzeichen-zeile" data-karte={z.kennung}>
          <strong>{zeilen.length > 1 ? z.name : tSpiel("kartenzeichen.amBrett")}</strong>
          <Zeichenliste erklaerung={z.erklaerung} />
        </div>
      ))}
    </div>
  );
}
