/**
 * Die einmalige Anzeige einer Karte am Brett: Pfeile und Felder der zuletzt gespielten oder
 * eingesetzten Karte ohne Dauer, solange sie zur Stellung gehören, auch nach dem Neuladen.
 *
 * Rolle im Gesamtbild: Hook der Kartenleiste (anbindung/KartenleisteAnzeige.tsx); Karten mit Dauer
 * rechnet useKartendauer.ts. Warum das Neuladen: Pfeile und Satz standen nur im Speicher der Seite;
 * danach war der Einsatz verbraucht und nichts mehr zu sehen (Kartenprobe 25.12.2026). Der
 * Spielstand merkt sich Karte, Halbzug und Werkzeug schon (regeln/kartendauer.ts, offeneAnzeige),
 * das Speicherformat bleibt gleich.
 * Abhängigkeiten: regeln/kartendauer.ts, anbindung/kartenwirken.ts, engine/engineDienst.ts.
 */
import { useEffect, useRef, useState } from "react";
import type { Color } from "chessops/types";
import { AuftragAbgebrochen } from "../../engine/engineDienst";
import { offeneAnzeige } from "../regeln/kartendauer";
import type { Kartensorte } from "../schnittstelle/karten";
import type { Partiekarten } from "../schnittstelle/spielstand";
import type { Partie } from "../../spiel/partie";
import { mentoranzeige } from "./kartenablauf";
import { kartenbild } from "./kartenwirken";
import type { Kartenanzeige } from "./kartenwirkungen";
import type { Dauerpartie, Kartenmarken } from "./useKartendauer";

/** Was die Anzeige über die Partie wissen muss. */
interface Anzeigelage {
  readonly karten: Partiekarten | null;
  readonly sorten: readonly Kartensorte[];
  readonly fen: string;
  readonly eigene: Color;
  readonly lage: Dauerpartie;
  /** Die laufende Partie (Mentor-Zug nach dem Neuladen); null ohne. */
  readonly partie: Partie | null;
}

/** Eine Anzeige: für genau eine Stellung oder (fen null) bis zum nächsten eigenen Zug. */
interface Einmal {
  readonly fen: string | null;
  readonly eigeneZuege: number;
  readonly marken: Kartenmarken;
}

/** Eine neu gerechnete Anzeige nach dem Neuladen. */
interface Wiederbild {
  readonly sorte: Kartensorte;
  readonly bild: Kartenanzeige;
  readonly werkzeug?: string;
  /** Gilt bis zum nächsten eigenen Zug (Mentor-Zug), sonst nur für diese Stellung. */
  readonly nachZug?: number;
}

/** Die Anzeige, die zur Stellung gehört: erst der Mentor-Zug, dann die einmalige Karte; sonst null. */
async function wiederanzeige(a: Anzeigelage): Promise<Wiederbild | null> {
  if (!a.karten) return null;
  const mentor = a.partie && mentoranzeige(a.partie, a.karten);
  const mentorsorte = a.sorten.find((s) => s.wirkung.art === "mentorzug");
  if (mentor && mentorsorte)
    return { sorte: mentorsorte, bild: mentor, nachZug: a.lage.eigeneZuege };
  const offen = offeneAnzeige(a.karten, a.sorten, a.lage.halbzug);
  if (!offen) return null;
  const bild = await kartenbild(offen.sorte, a.fen, a.eigene, undefined, offen.werkzeug);
  return bild ? { ...offen, bild } : null;
}

/** Gehört die Anzeige zur gezeigten Stellung? */
function gilt(e: Einmal, fen: string, eigeneZuege: number): boolean {
  return e.fen === null ? e.eigeneZuege === eigeneZuege : e.fen === fen;
}

/**
 * Die einmalige Anzeige und der Weg, eine neue zu setzen.
 * `zeigeEinmal(marken)` gilt für die gezeigte Stellung; mit `nachZug` (eigene Züge nach der Wirkung)
 * gilt sie bis zum nächsten eigenen Zug: Der Pfeil des Mentor-Zugs bleibt auch nach der Antwort des
 * Gegners stehen. `beiWiederanzeige` meldet den Satz einer Karte, die nach dem Neuladen neu
 * gerechnet wurde (höchstens einmal je Aufbau der Leiste).
 * Beispiel: Flüstern gespielt, Seite neu geladen → die drei Pfeile stehen wieder da.
 */
export function useEinmalanzeige(
  { karten, sorten, fen, eigene, lage, partie }: Anzeigelage,
  beiWiederanzeige: (sorte: Kartensorte, bild: Kartenanzeige) => void,
): {
  readonly einmalig: Kartenmarken | null;
  readonly zeigeEinmal: (marken: Kartenmarken, nachZug?: number) => void;
} {
  const [einmal, setzeEinmal] = useState<Einmal | null>(null);
  const zeigeEinmal = (marken: Kartenmarken, nachZug?: number) =>
    setzeEinmal({
      fen: nachZug === undefined ? fen : null,
      eigeneZuege: nachZug ?? lage.eigeneZuege,
      marken,
    });
  const erledigt = useRef(false);
  const bereit = karten !== null && sorten.length > 0 && lage.leserAmZug && !lage.engineDenkt;
  useEffect(() => {
    if (!bereit || lage.beendet || erledigt.current) return;
    erledigt.current = true;
    void wiederanzeige({ karten, sorten, fen, eigene, lage, partie })
      .then((w) => {
        if (!w) return;
        const marken = { sorte: w.sorte, markierungen: w.bild.markierungen, werkzeug: w.werkzeug };
        zeigeEinmal(marken, w.nachZug);
        beiWiederanzeige(w.sorte, w.bild);
      })
      .catch((fehler: unknown) => {
        if (!(fehler instanceof AuftragAbgebrochen)) console.warn("Wiederanzeige:", fehler);
      });
    // Nur beim ersten Mal, wenn alles da ist; danach spielt der Leser die Karten selbst.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bereit]);
  const einmalig = einmal && gilt(einmal, fen, lage.eigeneZuege) ? einmal.marken : null;
  return { einmalig, zeigeEinmal };
}
