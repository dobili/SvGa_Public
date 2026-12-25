/**
 * Die Anzeige der Karten mit Dauer in jeder neuen Stellung (Wünsche des Autors, 7.12.2026):
 * Fingerzeig 3 eigene Züge, Gefahrenradar, Röntgenblick und Sieben Warnsignale 5 eigene Züge,
 * Abzählen die ganze Partie auf der angetippten Figur.
 *
 * Rolle im Gesamtbild: Hook der Kartenleiste (anbindung/KartenleisteAnzeige.tsx). Ob eine Karte
 * noch wirkt und ob ihre Anzeige aus ist, sagt regeln/kartendauer.ts; was sie zeigt, rechnet
 * anbindung/kartenwirken.ts (kartenbild). Gerechnet wird nur, wenn der Spieler am Zug ist und die
 * Engine nicht denkt; jedes Bild gilt für genau eine Stellung (und beim Abzählen ein Feld).
 * Warum ein Zwischenspeicher: Der Fingerzeig fragt die Engine (anderthalb Sekunden); dieselbe
 * Stellung soll nicht zweimal rechnen, auch nicht direkt nach dem Ausspielen (`merke`).
 * Abhängigkeiten: regeln/kartendauer.ts, anbindung/kartenwirken.ts, engine/engineDienst.ts.
 */
import { useCallback, useEffect, useState } from "react";
import type { Color } from "chessops/types";
import type { Markierung } from "../../analyse/werkzeug";
import { AuftragAbgebrochen } from "../../engine/engineDienst";
import { letztesSpiel, wirktNoch, type Dauerlage } from "../regeln/kartendauer";
import type { Kartensorte } from "../schnittstelle/karten";
import type { Partiekarten } from "../schnittstelle/spielstand";
import { kartenbild } from "./kartenwirken";
import type { Kartenanzeige } from "./kartenwirkungen";

/** Was die Dauerwirkungen in dieser Stellung zeigen. */
export interface Dauerbild {
  /** Markierungen aller aktiven, eingeblendeten Karten mit Dauer. */
  readonly markierungen: readonly Markierung[];
  /** Dieselben Markierungen je Karte, für die Zeichenerklärung am Brett (Brettzeichen.tsx). */
  readonly karten: readonly Kartenmarken[];
  /** Der Satz jeder aktiven Karte zur gezeigten Stellung (Abzählen: zur angetippten Figur). */
  readonly zeilen: readonly Kartenzeile[];
  /** Merkt sich das Bild beim Ausspielen, damit es nicht noch einmal rechnet. */
  readonly merke: (sorte: Kartensorte, anzeige: Kartenanzeige) => void;
}

/** Was eine aktive Karte zu dieser Stellung sagt, etwa „Rot mit „!“: …“ vom Gefahrenradar. */
export interface Kartenzeile {
  readonly sorte: Kartensorte;
  readonly text: string;
}

/** Die Markierungen einer Karte; bei Karten mit Auswahl mit dem gewählten Werkzeug. */
export interface Kartenmarken {
  readonly sorte: Kartensorte;
  readonly markierungen: readonly Markierung[];
  readonly werkzeug?: string;
}

/** Lage der Partie für die Dauerwirkungen. */
export interface Dauerpartie extends Dauerlage {
  readonly leserAmZug: boolean;
  readonly engineDenkt: boolean;
}

/** Legt ein Bild ab und behält nur die Bilder derselben Stellung (der Speicher wächst nicht). */
function mitBild(
  alt: ReadonlyMap<string, Kartenanzeige>,
  k: string,
  bild: Kartenanzeige,
): ReadonlyMap<string, Kartenanzeige> {
  const stellung = k.split("|")[1];
  const neu = new Map([...alt].filter(([alter]) => alter.split("|")[1] === stellung));
  return neu.set(k, bild);
}

/** Schlüssel eines Bildes: Karte, Stellung und, beim Abzählen, das angetippte Feld. */
function schluessel(sorte: Kartensorte, fen: string, angetippt: string | null | undefined): string {
  const feld = sorte.dauer?.art === "partie" ? (angetippt ?? "") : "";
  return `${sorte.kennung}|${fen}|${feld}`;
}

/** Die Karten, deren Anzeige jetzt am Brett steht: Dauer in Zügen oder Partie, aktiv, nicht aus. */
export function sichtbareDauerkarten(
  karten: Partiekarten,
  sorten: readonly Kartensorte[],
  lage: Dauerlage,
): Kartensorte[] {
  return sorten.filter((sorte) => {
    const art = sorte.dauer?.art;
    if (art !== "zuege" && art !== "partie") return false;
    const spiel = letztesSpiel(karten, sorte.kennung);
    return wirktNoch(sorte, spiel, lage) && spiel?.aus !== true;
  });
}

/**
 * Die Bilder der aktiven Karten mit Dauer für die gezeigte Stellung.
 * Eingaben: Partiekarten, Sorten des Decks, FEN, eigene Farbe, Lage der Partie und das zuletzt
 * angetippte Feld (undefined: der Gastgeber meldet keine Tipps).
 * Beispiel: Gefahrenradar vor einem eigenen Zug gespielt, Spieler wieder am Zug → die roten
 * Felder der neuen Stellung und der Satz dazu; Röntgenblick ausgeblendet → nichts von ihm.
 */
export function useKartendauer(
  karten: Partiekarten | null,
  sorten: readonly Kartensorte[],
  fen: string,
  eigene: Color,
  lage: Dauerpartie,
  angetippt?: string | null,
): Dauerbild {
  const [speicher, setzeSpeicher] = useState<ReadonlyMap<string, Kartenanzeige>>(new Map());
  const sichtbar = karten ? sichtbareDauerkarten(karten, sorten, lage) : [];
  const bereit = lage.leserAmZug && !lage.engineDenkt && !lage.beendet;
  const offen = bereit ? sichtbar.filter((s) => !speicher.has(schluessel(s, fen, angetippt))) : [];
  const offenSchluessel = offen.map((s) => schluessel(s, fen, angetippt)).join(",");

  useEffect(() => {
    if (offen.length === 0) return undefined;
    let aktiv = true;
    for (const sorte of offen) {
      const k = schluessel(sorte, fen, angetippt);
      kartenbild(sorte, fen, eigene, angetippt)
        .then((bild) => {
          if (aktiv && bild) setzeSpeicher((alt) => mitBild(alt, k, bild));
        })
        .catch((fehler: unknown) => {
          if (!(fehler instanceof AuftragAbgebrochen)) console.warn("Kartendauer:", fehler);
        });
    }
    return () => {
      aktiv = false;
    };
    // `offen` ändert sich genau dann, wenn sich `offenSchluessel` ändert.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offenSchluessel]);

  const merke = useCallback(
    (sorte: Kartensorte, anzeige: Kartenanzeige) => {
      setzeSpeicher((alt) => mitBild(alt, schluessel(sorte, fen, angetippt), anzeige));
    },
    [fen, angetippt],
  );

  if (!bereit) return { markierungen: [], karten: [], zeilen: [], merke };
  const bilder = sichtbar.flatMap((s) => {
    const bild = speicher.get(schluessel(s, fen, angetippt));
    return bild ? [{ sorte: s, bild }] : [];
  });
  return {
    markierungen: bilder.flatMap((b) => b.bild.markierungen),
    karten: bilder.map((b) => ({ sorte: b.sorte, markierungen: b.bild.markierungen })),
    zeilen: bilder.flatMap((b) => (b.bild.text ? [{ sorte: b.sorte, text: b.bild.text }] : [])),
    merke,
  };
}
