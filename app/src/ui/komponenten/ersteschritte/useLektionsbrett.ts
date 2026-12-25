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
  /** Der letzte Versuch ging auf ein Feld, das die Figur nicht erreicht; sie bleibt gewählt. */
  readonly verboten: boolean;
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
  const [verboten, setzeVerboten] = useState(false);
  const ruht = stand.geloest || stand.fehler !== null;
  const felder = useMemo(() => (ruht ? [] : beweglicheFelder(stand.fen)), [ruht, stand.fen]);
  const ziele = figur && !ruht ? lektionsziele(stand.fen, figur) : [];
  const spiele = (von: string, nach: string) => {
    const neu = lektionszug(aufgabe, stand, von, nach);
    setzeVerboten(!neu && von !== nach);
    if (!neu) return;
    setzeFigur(null);
    setzeStand(neu);
    setzeLetzterZug({ von, nach });
  };
  const waehle = (feld: string | null) => {
    setzeVerboten(false);
    setzeFigur(feld);
  };
  const beiFeld = (feld: string) => {
    if (feld === figur) waehle(null);
    else if (felder.includes(feld)) waehle(feld);
    else if (figur) spiele(figur, feld);
  };
  const vonVorn = () => {
    setzeStand(anfang(aufgabe));
    setzeLetzterZug(null);
    waehle(null);
  };
  const ziehen = { felder, beginne: waehle, lege: spiele };
  return { stand, letzterZug, figur, ziele, verboten, beiFeld, ziehen, vonVorn };
}
