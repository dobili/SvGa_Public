/**
 * Zugerraten in der Partie (Halbfinale, Story-Bibel 34.3; regeln/zugerraten.ts): Nach dem
 * geführten Moment sucht der Held den Zug selbst. Solange er sucht, steht seine Uhr. Ein Zug, der
 * deutlich schlechter ist als der gesuchte, wird nicht gespielt, und eine Zeile sagt es. Die Hilfen
 * danach (Hinweis, Figur, jeder Zug gilt) stehen in regeln/zugerraten.ts.
 *
 * Rolle im Gesamtbild: anbindung/PartieHuelle.tsx legt diese Steuerung um die des Schutzengels
 * und gibt sie dem Brett (useLeserzug). Gesucht ist der beste Zug der Engine in der Stellung;
 * er wird einmal je Stellung gerechnet, sobald das Zugerraten beginnt. Ein anderer Zug wird mit ihm
 * in derselben Suche verglichen (gleiche Tiefe für beide). Fällt die Engine aus,
 * gilt jeder Zug (das Zugerraten hilft, es blockiert nie).
 * Abhängigkeiten: engine/engineDienst.ts, regeln/zugerraten.ts, anbindung/useBegegnung.ts.
 */
import { useEffect, useMemo, useState } from "react";
import { engine } from "../../engine/engineDienst";
import type { Bewertung } from "../../engine/engineDienst";
import { leserAmZug, stellungen, type Partie } from "../../spiel/partie";
import { sanZuUci } from "../../spiel/zuege";
import type { Partiesteuerung } from "../../ui/komponenten/partie/usePartie";
import {
  fastSoGut,
  jederZugGilt,
  ratezeile,
  versuchTrifft,
  zugerratenLaeuft,
} from "../regeln/zugerraten";
import { tSpiel } from "../texte/texte";
import { useBegegnung } from "./useBegegnung";

/** Rechenzeit für den gesuchten Zug (ms): gründlich, die Uhr steht ja. */
const RECHENZEIT_MS = 2000;
/** Rechenzeit für den Vergleich eines Versuchs mit dem gesuchten Zug (ms): Der Spieler wartet. */
const VERGLEICH_MS = 800;
/** Gesuchter Zug je Stellung (UCI oder null, wenn die Engine nichts sagt). */
const gesucht = new Map<string, Promise<string | null>>();

/** Der gesuchte Zug (UCI) einer Stellung, einmal gerechnet; null ohne Antwort der Engine. */
export function gesuchterZug(fen: string): Promise<string | null> {
  let zug = gesucht.get(fen);
  if (!zug) {
    zug = engine
      .bewerte(fen, RECHENZEIT_MS, 1)
      .then((b) => b.besterZug ?? null)
      .catch((fehler: unknown) => {
        console.warn("Zugerraten: Engine ohne Antwort, jeder Zug gilt", fehler);
        return null;
      });
    gesucht.set(fen, zug);
  }
  return zug;
}

/** Was der Vergleich von der Engine braucht (im Test ersetzt). */
interface Vergleicher {
  bewerte(
    fen: string,
    rechenzeitMs?: number,
    varianten?: number,
    staerke?: undefined,
    nurZuege?: readonly string[],
  ): Promise<Pick<Bewertung, "varianten">>;
}

/**
 * Zählt der Versuch? Eingaben: Stellung, Versuch (SAN), gesuchter Zug (UCI) oder null, bisherige
 * Fehlversuche. Ausgabe: true, wenn er gespielt wird. Beispiel: gesucht „f1f7“, Versuch „h3“ mit
 * 0,2 Bauern weniger → true; mit einem Bauern weniger → false, beim elften Versuch → true.
 * Sonderfall: Ohne Antwort der Engine zählt der Zug (das Zugerraten blockiert nie).
 */
export async function versuchZaehlt(
  fen: string,
  san: string,
  ziel: string | null,
  fehlversuche: number,
  dienst: Vergleicher = engine,
): Promise<boolean> {
  if (ziel === null || jederZugGilt(fehlversuche) || versuchTrifft(fen, ziel, san)) return true;
  const uci = sanZuUci(fen, san);
  if (uci === null) return true;
  try {
    const { varianten } = await dienst.bewerte(fen, VERGLEICH_MS, 2, undefined, [ziel, uci]);
    const wert = (zug: string) => varianten.find((v) => v.zuege[0] === zug)?.wert;
    const bester = wert(ziel);
    const versuch = wert(uci);
    if (!bester || !versuch) return true;
    return fastSoGut(bester, versuch, fen.split(" ")[1] === "w");
  } catch (fehler: unknown) {
    console.warn("Zugerraten: Vergleich ohne Antwort, der Zug gilt", fehler);
    return true;
  }
}

/** Läuft das Zugerraten in dieser Partie gerade (Held am Zug, Moment gesprochen)? */
function useLaeuft(partie: Partie): boolean {
  const begegnung = useBegegnung(partie.einstellung.abenteuer?.kennung ?? "");
  const momente = begegnung?.momente;
  return useMemo(() => {
    if (!momente?.some((m) => m.zugerraten) || partie.ende || !leserAmZug(partie)) return false;
    const verlauf = {
      fens: stellungen(partie),
      vomHelden: partie.zuege.map((z) => z.von === "leser"),
      held: partie.einstellung.eigeneFarbe,
    };
    return zugerratenLaeuft(momente, verlauf);
  }, [momente, partie]);
}

/**
 * Steuerung mit Zugerraten. Eingaben: Steuerung (schon mit Schutzengel) und Partie. Ausgabe:
 * Steuerung für das Brett und die Zeile über dem Brett (oder null).
 */
export function useZugerraten(s: Partiesteuerung, partie: Partie) {
  const laeuft = useLaeuft(partie);
  const [fehlversuche, setzeFehlversuche] = useState(0);
  const [prueft, setzePrueft] = useState(false);
  const uhrLaeuft = partie.uhr?.laeuft ?? null;
  // Die Uhr steht, solange gesucht wird, auch nachdem der Momentdialog sie freigegeben hat.
  useEffect(() => {
    if (laeuft && uhrLaeuft) s.halteUhr(true);
  }, [laeuft, uhrLaeuft, s]);
  useEffect(() => {
    if (laeuft) void gesuchterZug(s.fen);
  }, [laeuft, s.fen]);
  const spieleLeser = (san: string) => {
    if (!laeuft) {
      s.spieleLeser(san);
      return;
    }
    if (prueft) return;
    setzePrueft(true);
    const fen = s.fen;
    void gesuchterZug(fen)
      .then((ziel) => versuchZaehlt(fen, san, ziel, fehlversuche))
      .then((zaehlt) => {
        if (zaehlt) s.spieleLeser(san);
        else setzeFehlversuche((n) => n + 1);
      })
      .finally(() => setzePrueft(false));
  };
  return { steuerung: { ...s, spieleLeser }, zeile: useZeile(laeuft, fehlversuche, s.fen) };
}

/** Der Text der Zeile zum Stand (regeln/zugerraten.ts, ratezeile); null, wenn nicht geraten wird. */
function useZeile(laeuft: boolean, fehlversuche: number, fen: string): string | null {
  const [gefunden, setzeGefunden] = useState<{ fen: string; ziel: string | null } | null>(null);
  useEffect(() => {
    if (!laeuft) return;
    let aktiv = true;
    void gesuchterZug(fen).then((ziel) => {
      if (aktiv) setzeGefunden({ fen, ziel });
    });
    return () => {
      aktiv = false;
    };
  }, [laeuft, fen]);
  if (!laeuft) return null;
  const zeile = ratezeile(fehlversuche, fen, gefunden?.fen === fen ? gefunden.ziel : null);
  return tSpiel(zeile.schluessel, zeile.werte);
}
