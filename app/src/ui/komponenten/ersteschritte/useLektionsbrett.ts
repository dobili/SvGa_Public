/**
 * Bedienung des Bretts in „Erste Schritte“: antippen oder ziehen, auch ohne Könige.
 *
 * Rolle im Gesamtbild: Die Brettbedienung der Partien (useBrettbedienung.ts) rechnet mit den
 * vollen Regeln und verlangt beide Könige; die ersten Lektionen kommen ohne aus. Dieser Hook hält
 * Stellung, offene Sterne, gewählte Figur und das Ergebnis des letzten Zugs.
 * Abhängigkeiten: training/ersteschritte/lektionszug.ts, ui/brett/useZiehen.ts (Typ).
 */
import { useMemo, useState } from "react";
import type { Lektionsaufgabe } from "../../../training/ersteschritte/lektionen";
import {
  beweglicheFelder,
  lektionsziele,
  lektionszug,
  sterneVon,
  type Lektionsergebnis,
} from "../../../training/ersteschritte/lektionszug";
import type { Ziehbedienung } from "../../brett/useZiehen";

/** Alles, was die Aufgabe zeichnen muss. */
export interface Lektionsbrett {
  readonly stand: Lektionsergebnis;
  readonly letzterZug: { readonly von: string; readonly nach: string } | null;
  readonly figur: string | null;
  readonly ziele: readonly string[];
  readonly beiFeld: (feld: string) => void;
  readonly ziehen: Ziehbedienung;
  readonly vonVorn: () => void;
}

function anfang(aufgabe: Lektionsaufgabe): Lektionsergebnis {
  return { fen: aufgabe.fen, offen: sterneVon(aufgabe), geloest: false, fehler: null };
}

/**
 * Stand und Bedienung einer Aufgabe. Nach der Lösung oder einem falschen Zug ruht das Brett, bis
 * `vonVorn` es zurücksetzt. Beispiel: Turm a2 antippen, a7 antippen → Stern a7 eingesammelt.
 */
export function useLektionsbrett(aufgabe: Lektionsaufgabe): Lektionsbrett {
  const [stand, setzeStand] = useState(() => anfang(aufgabe));
  const [letzterZug, setzeLetzterZug] = useState<Lektionsbrett["letzterZug"]>(null);
  const [figur, setzeFigur] = useState<string | null>(null);
  const ruht = stand.geloest || stand.fehler !== null;
  const felder = useMemo(() => (ruht ? [] : beweglicheFelder(stand.fen)), [ruht, stand.fen]);
  const ziele = figur && !ruht ? lektionsziele(stand.fen, figur) : [];
  const spiele = (von: string, nach: string) => {
    const neu = lektionszug(aufgabe, stand, von, nach);
    setzeFigur(null);
    if (!neu) return;
    setzeStand(neu);
    setzeLetzterZug({ von, nach });
  };
  const beiFeld = (feld: string) => {
    if (figur && ziele.includes(feld)) spiele(figur, feld);
    else setzeFigur(felder.includes(feld) && feld !== figur ? feld : null);
  };
  const vonVorn = () => {
    setzeStand(anfang(aufgabe));
    setzeLetzterZug(null);
    setzeFigur(null);
  };
  const ziehen = { felder, beginne: setzeFigur, lege: spiele };
  return { stand, letzterZug, figur, ziele, beiFeld, ziehen, vonVorn };
}
