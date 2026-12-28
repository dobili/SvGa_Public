/**
 * Lebendschach in der Oberwelt (Befund 14 des Autors, 14.12.2026): Steht im Spielstand eine
 * laufende Aufführung (Ink `beginneLebendschach`, regeln/lebendschach.ts) und ist der Held auf
 * ihrer Karte, baut der Hook den Ablauf auf (lebendschachlauf.ts) und treibt ihn in einem ruhigen
 * Takt, solange die Welt frei ist. Über dem Spiel steht die Ansage des Feldherrn als Untertitel.
 *
 * Rolle im Gesamtbild: aufgerufen über useRuheereignisse.ts aus oberwelt/Oberwelt.tsx; die Anzeige
 * kommt als `element` zurück (wie useWarten.tsx). Kartenwechsel oder neue Szene räumen ab; der
 * Stand bleibt, beim Wiederkommen geht es am selben Zug weiter.
 * Abhängigkeiten: kern.ts, lebendschachlauf.ts, paket/paketlader.ts, regeln/lebendschach.ts,
 * texte/texte.ts, weltdaten.ts.
 * Beispiel: Ezra „Ich kommandiere.“ → `beginneLebendschach("lichtung")` → nach dem Dialog stehen
 * die Kinder auf dem Rasenbrett, Ansage „Ezra: „Springer g5““.
 */
import { useEffect, useRef, useState, type ReactElement } from "react";
import "./lebendschach.css";
import { liesPaketJson } from "../paket/paketlader";
import {
  ablaufVon,
  laufendesLebendschach,
  liesAuffuehrungen,
  mitLebendschach,
  type Auffuehrung,
} from "../regeln/lebendschach";
import { tSpiel } from "../texte/texte";
import { szeneAus, type Oberweltkern } from "./kern";
import { ladeLebendbilder, type Lebendbilder } from "./lebendschachbilder";
import { Lebendschachlauf, type Lebendansage } from "./lebendschachlauf";
import { figurZu } from "./weltdaten";

/** So oft sieht der Hook nach (ms): ruhig, aber schnell genug für das Betreten eines Felds. */
const TAKT_MS = 120;
/** Statisten, deren Bögen die Figuren tragen (Namensanfang je Farbe). */
const KINDER = { w: "weissesKind", b: "schwarzesKind" } as const;

/** Die Aufführungen, einmal je Sitzung geladen; ohne Datei (älteres Paket) keine. */
let geladen: Promise<readonly Auffuehrung[]> | null = null;
function ladeAuffuehrungen(): Promise<readonly Auffuehrung[]> {
  geladen ??= liesPaketJson<unknown>("daten/lebendschach.json").then(
    liesAuffuehrungen,
    (fehler: unknown) => {
      console.warn("Lebendschach nicht geladen:", fehler);
      return [];
    },
  );
  return geladen;
}

/** Was der Hook zurückgibt. */
export interface Lebendschach {
  /** Läuft eine Aufführung auf dieser Karte? (Blickpunkte und Zeitbrücken warten.) */
  readonly laeuft: boolean;
  readonly element: ReactElement | null;
}

/** Name des Feldherrn: die Figur der Karte, sonst „Feldherr der Weißen/Schwarzen“. */
function sprechername(k: Oberweltkern, a: Auffuehrung, farbe: "w" | "b"): string {
  const ort = k.weltRef.current?.ort;
  const figur = ort ? figurZu(ort, a.sprecher[farbe]) : undefined;
  return figur ? tSpiel(figur.name) : tSpiel(`lebendschach.feldherr.${farbe}`);
}

/** Baut den Ablauf auf, sobald Szene und Statisten da sind; sonst null (nächster Takt). */
function baueLauf(
  k: Oberweltkern,
  a: Auffuehrung,
  halbzug: number,
  aus: { zeige: (x: Lebendansage | null) => void; oeffneDialog: (v: string) => void },
  eigene: Lebendbilder,
): Lebendschachlauf | null {
  const szene = szeneAus(k.spiel);
  const zugang = szene?.fuehrungszugang();
  const belebung = szene?.belebungsschicht;
  if (!zugang || !belebung) return null;
  const kinder = { w: belebung.kinder(KINDER.w), b: belebung.kinder(KINDER.b) };
  belebung.ruhe([...kinder.w, ...kinder.b].map((x) => x.name));
  const schreibe = (kennung: string, h: number) => {
    const s = k.standRef.current;
    if (s) k.schreibe({ ...s, dialogvariablen: mitLebendschach(s.dialogvariablen, kennung, h) });
  };
  return new Lebendschachlauf(
    {
      ...{ a, zugang, zeige: aus.zeige, oeffneDialog: aus.oeffneDialog, eigene },
      gangart: szene.gangart,
      bilder: { w: kinder.w.map((x) => x.bogen), b: kinder.b.map((x) => x.bogen) },
      schreibeHalbzug: (h) => schreibe(a.kennung, h),
      beende: () => {
        belebung.ruhe([]);
        schreibe("", 0);
      },
    },
    halbzug,
  );
}

/**
 * Treibt eine laufende Aufführung. Eingaben: Kern, `frei` (kein Dialog, kein Fenster),
 * `oeffneDialog` aus useDialogende.ts. Ausgabe: ob sie läuft, und die Ansage als Element.
 */
export function useLebendschach(
  k: Oberweltkern,
  frei: boolean,
  oeffneDialog: (verweis: string) => void,
): Lebendschach {
  const karte = k.welt?.kennung ?? null;
  const [daten, setzeDaten] = useState<readonly Auffuehrung[]>([]);
  const [ansage, setzeAnsage] = useState<(Lebendansage & { readonly name: string }) | null>(null);
  const [laeuft, setzeLaeuft] = useState(false);
  const freiRef = useRef(frei);
  const oeffne = useRef(oeffneDialog);
  useEffect(() => {
    freiRef.current = frei;
    oeffne.current = oeffneDialog;
  });
  useEffect(() => {
    if (karte) void ladeAuffuehrungen().then(setzeDaten);
  }, [karte]);
  useEffect(() => {
    let lauf: { lauf: Lebendschachlauf; szene: unknown } | null = null;
    let laedt: unknown = null;
    let bilder: { szene: unknown; b: Lebendbilder } | null = null;
    const raeume = () => {
      lauf?.lauf.raeumeAb();
      lauf = null;
      setzeLaeuft(false);
    };
    const oeffneDialog = (v: string) => oeffne.current(v);
    const takt = window.setInterval(() => {
      const stand = k.standRef.current;
      const offen = stand ? laufendesLebendschach(stand.dialogvariablen) : null;
      const a = daten.find((x) => x.kennung === offen?.kennung && x.karte === karte);
      const szene = szeneAus(k.spiel);
      if (!a || !offen || (lauf && lauf.szene !== szene)) return raeume();
      if (!freiRef.current) return;
      if (!lauf) {
        // Erst die Bögen der Kinder und die Überlagerung laden (lebendschachbilder.ts).
        if (!szene || !stand) return;
        if (bilder?.szene !== szene) {
          if (laedt !== szene) {
            laedt = szene;
            const figuren = ablaufVon(a).aufstellung;
            void ladeLebendbilder(szene, figuren, stand.held.figur)
              .catch(() => ({ bogen: new Map<number, string>(), ueberlagerung: null }))
              .then((b) => (bilder = { szene, b }));
          }
          return;
        }
        const zeige = (x: Lebendansage | null) =>
          setzeAnsage(x ? { ...x, name: sprechername(k, a, x.farbe) } : null);
        const neu = baueLauf(k, a, offen.halbzug, { zeige, oeffneDialog }, bilder.b);
        if (!neu) return;
        lauf = { lauf: neu, szene };
        setzeLaeuft(true);
      }
      lauf.lauf.takt(performance.now());
    }, TAKT_MS);
    return () => {
      window.clearInterval(takt);
      raeume();
    };
    // Je Karte und Daten ein Takt; Stand, Szene und `frei` liest er über Refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [karte, daten]);
  const element =
    laeuft && ansage ? (
      <div
        className="abenteuer-lebendschach"
        role="status"
        data-testid="abenteuer-lebendschach"
        data-ruht={frei ? undefined : ""}
      >
        <p>
          {tSpiel("lebendschach.ansage", {
            name: ansage.name,
            zug: ansage.zug,
          })}
        </p>
        {ansage.falsch ? (
          <p className="abenteuer-lebendschach-hinweis">
            {tSpiel("lebendschach.falsch", ansage.falsch)}
          </p>
        ) : ansage.held ? (
          <p className="abenteuer-lebendschach-hinweis">{tSpiel("lebendschach.deinZug")}</p>
        ) : null}
      </div>
    ) : null;
  return { laeuft, element };
}
