/**
 * Zustand einer Partie gegen die Engine auf dem Bildschirm: Züge, Engine, Uhr, Speichern.
 *
 * Rolle im Gesamtbild: Verbindet die reine Partie (spiel/) mit dem Speicher und der Engine. Die
 * Partie liegt immer im Speicher (speicher/partien.ts); jeder Zug, jede Rücknahme und jeder
 * Uhrstand wird sofort geschrieben, damit die Partie ein Neuladen übersteht. Ist die Engine am
 * Zug, wählt sie ihren Zug nach der Stufe (spiel/enginezug.ts) mit den Buchzügen der Kapitel 2
 * und 3; den Zug samt Bedenkzeit und Notmodus spielt ui/komponenten/partie/botzug.ts. Die Uhr hält an, sobald die App in den Hintergrund geht oder der Bildschirm verlassen
 * wird, und läuft bei der Rückkehr weiter; zieht die Engine im Hintergrund, bleibt die Uhr
 * nach ihrem Zug stehen. Den angehaltenen Uhrstand sichert sie zusätzlich sofort im
 * Gerätespeicher, weil ein Neuladen das Schreiben in IndexedDB abbricht (uhrNotsicherung.ts, N180).
 * Seit Paket 9 verlässt ein eigener Bot seine feste Eröffnung mit seiner Abweichung, seit N1083
 * (6.12.2026) einmal je Partie ausgelost (spiel/boteroeffnung.ts).
 * Abhängigkeiten: spiel/, speicher/, engine/, daten/laden.ts, schach/eroeffnungsindex.ts.
 */
import { brauchtVariantenbot, hatEigenenAblauf, variantenBotzug } from "./variantenbotzug";
import { useEffect, useMemo, useState } from "react";
import { AuftragAbgebrochen } from "../../../engine/engineDienst";
import { ladeEroeffnungsliste, ladePraxisbuch } from "../../../daten/laden";
import { praxislinie, type Praxisbuch } from "../../../engine/praxisbuch";
import { familieDerBucheroeffnung, zuegeDerFamilie } from "../../../schach/eroeffnungsfamilie";
import type { Eroeffnungsnamen } from "../../../schach/eroeffnungsnamen";
import { eroeffnungsnamenFuer } from "../../../schach/eroeffnungsindexVorrat";
import { buchzuegeAb, buchzuegeZu, type Eroeffnungsindex } from "../../../schach/eroeffnungsindex";
import {
  nimmZurueckMitUhr,
  pausiere,
  pruefeZeit,
  setzeUhrFort,
  mitUhrverzug,
  zieheNachZeitpruefung,
} from "../../../spiel/ablauf";
import { BUCHTREUE, BUCHTREUE_VORGABE } from "../../../engine/zugwahl";
import {
  aktuelleFen,
  amZug,
  EROEFFNUNG_BUCH,
  EROEFFNUNG_PRAXIS,
  PRAXIS_VORSILBE,
  gibAuf,
  leserzug,
  varianteDer,
  type Partie,
} from "../../../spiel/partie";
import { variantenelo } from "../../../spiel/appvariante";
import { stufe } from "../../../engine/stufen";
import { findePartie } from "../../../speicher/partien";
import {
  abweichungDerPartie,
  abweichungsZug,
  mitAbweichung,
  zufallDerPartie,
  zugnummerDerStellung,
} from "../../../spiel/boteroeffnung";
import { useSpeicher } from "../../../speicher/speicher";
import { useDaten } from "../bausteine/useDaten";
import { ladeEroeffnungsindex } from "../bausteine/useEroeffnungsindex";
import {
  aendereNeueste,
  neueste,
  normalerBotzug,
  spieleVorzug,
  stufeFuer,
  type Buchvorgabe,
} from "./botzug";
import { vorzugFuer } from "./botNotmodus";
import { mitGesicherterUhr, sichereUhr, verwerfeUhrsicherung } from "./uhrNotsicherung";
import { animationsverzugMs } from "../../brett/useZuganimation";

/** So oft fragt die Anzeige die Uhr ab (Millisekunden). */
const TAKT_MS = 200;

export interface Partiesteuerung {
  /** Die Partie; null, solange der Speicher lädt oder wenn es sie nicht mehr gibt. */
  readonly partie: Partie | null;
  readonly geladen: boolean;
  readonly fen: string;
  readonly engineDenkt: boolean;
  /** Fehler der Engine, für den Leser sichtbar. */
  readonly fehler: string | null;
  /** Zeitpunkt für die Anzeige der Uhr. */
  readonly jetztMs: number;
  readonly spieleLeser: (san: string) => void;
  readonly nimmZurueck: () => void;
  readonly gibAuf: () => void;
  /**
   * Hält die Uhr an (true) oder lässt sie weiterlaufen (false), etwa solange ein Dialog des
   * Schach-Abenteuers über dem Brett liegt (geführter Moment, docs/spiel/23, T11).
   */
  readonly halteUhr: (an: boolean) => void;
}

/**
 * Der Eröffnungsindex für den Eröffnungsmodus und die Lichess-Liste (R24); bereit auch dann, wenn
 * das Laden scheitert (dann ohne Liste). Seit V6 beide aus dem Vorrat (einmal gebaut, das erste Mal
 * erst nach dem nächsten Bild), damit „Partie beginnen“ sofort die Partie zeigt.
 */
function useBuch() {
  const daten = useDaten(() => ladeEroeffnungsindex(), "eroeffnungen");
  const liste = useDaten(ladeEroeffnungsliste, "eroeffnungsliste");
  const praxisdaten = useDaten(ladePraxisbuch, "praxisbuch");
  const praxis = praxisdaten.art === "fertig" ? praxisdaten.wert : null;
  const index = daten.art === "fertig" ? daten.wert : null;
  const bekannte = useMemo<Eroeffnungsnamen>(
    () => (liste.art === "fertig" ? eroeffnungsnamenFuer(liste.wert) : new Map()),
    [liste],
  );
  const bereit = daten.art !== "laedt" && liste.art !== "laedt" && praxisdaten.art !== "laedt";
  // Stabil halten: Das Objekt steht in den Abhängigkeiten des Zug-Effekts (useEngineZug).
  return useMemo(() => ({ bereit, index, bekannte, praxis }), [bereit, index, bekannte, praxis]);
}

/**
 * Die Buchzüge für die Engine: ohne Vorgabe (null) keine, die Engine spielt selbst (0.2.40);
 * „buch“: alle Buchzüge mit der üblichen Buchtreue; eine bestimmte Eröffnung (0.2.39): nur die
 * Züge, die in ihr bleiben, mit Buchtreue 1. Ohne solchen Buchzug seit R24 (Wunsch des Autors)
 * Züge derselben Familie aus der Lichess-Liste, ebenfalls mit Buchtreue 1; erst danach wieder
 * alle Buchzüge.
 */
function buchzuegeFuer(
  buch: { index: Eroeffnungsindex | null; bekannte: Eroeffnungsnamen; praxis: Praxisbuch | null },
  fen: string,
  eroeffnung: string | null,
): Buchvorgabe {
  const { index, bekannte, praxis } = buch;
  const ohne = { zuege: [], treue: BUCHTREUE };
  if (eroeffnung === null) return ohne;
  // Seit 0.2.128: wie Menschen der Stärke des Bots, oder eine benannte Eröffnung aus der Praxis
  if (eroeffnung === EROEFFNUNG_PRAXIS)
    return { ...ohne, praxis: praxis && { buch: praxis, linie: [] } };
  if (eroeffnung.startsWith(PRAXIS_VORSILBE)) {
    const linie = praxis ? praxislinie(praxis, eroeffnung.slice(PRAXIS_VORSILBE.length)) : [];
    return { ...ohne, praxis: praxis && { buch: praxis, linie } };
  }
  if (!index) return ohne;
  if (eroeffnung !== EROEFFNUNG_BUCH) {
    const inDerEroeffnung = buchzuegeZu(index, fen, eroeffnung);
    if (inDerEroeffnung.length > 0) return { zuege: inDerEroeffnung, treue: BUCHTREUE_VORGABE };
    const familie = familieDerBucheroeffnung(index, bekannte, eroeffnung);
    const ausDerListe = familie ? zuegeDerFamilie(bekannte, fen, familie) : [];
    if (ausDerListe.length > 0) return { zuege: ausDerListe, treue: BUCHTREUE_VORGABE };
  }
  // Nach dem Ende der Buch-Eröffnung (seit 0.2.128): weiter wie Menschen, nicht wie die Engine
  return {
    zuege: buchzuegeAb(index, fen),
    treue: BUCHTREUE,
    praxis: praxis && { buch: praxis, linie: [] },
  };
}

/**
 * Die Abweichung der Partie in Prozent (Paket 9): die des eigenen Bots, wenn die Eröffnung der
 * Partie eine seiner festen ist, sonst 0. Gelesen beim Bot im Speicher; ist er gelöscht, folgt die
 * Partie der Eröffnung ohne Abweichung.
 */
function useAbweichung(partie: Partie | null): number {
  const eigene = useSpeicher((z) => z.daten.spiel.eigeneGegner);
  const bot = partie?.einstellung.bot ?? null;
  const eroeffnung = partie?.einstellung.eroeffnung ?? null;
  return abweichungDerPartie(
    eigene.find((g) => g.kennung === bot),
    eroeffnung,
  );
}

/** Puffer nach der Zuganimation, damit ihr letztes Bild sicher gezeichnet ist (ms). */
const RUHE_NACH_ANIMATION_MS = 40;

/**
 * Wartet, bis der eben gespielte Zug über das Brett geglitten ist, bevor der Bot rechnet.
 * Warum: Befund des Autors (31.10.2026, älteres Handy, Maia an, schnelles Spiel): Die Animation
 * des eigenen Zuges hing, weil die Zugwahl des Bots sofort losrechnete; Maia (engine/maia-web.ts)
 * und die Prüfung der Kandidaten laufen im selben Thread wie die Animation. Die Uhr des Bots
 * verliert dabei nichts, seine Bedenkzeit ist simuliert (spiel/botzeit.ts, zieheBotMitUhr).
 * Sonderfall: Animation aus → nur der kurze Puffer. Bewusst ein Zeitgeber und kein
 * requestAnimationFrame, damit der Bot auch im Hintergrund zieht.
 */
function nachDerAnimation(): Promise<void> {
  return new Promise((fertig) => {
    window.setTimeout(fertig, animationsverzugMs() + RUHE_NACH_ANIMATION_MS);
  });
}

/** Lässt die Engine ziehen, solange sie am Zug ist; im Notmodus mit Vorzügen. */
function useEngineZug(partie: Partie | null, fen: string, amZugEngine: boolean) {
  const buch = useBuch();
  const [fehler, setzeFehler] = useState<string | null>(null);
  const [versuch, setzeVersuch] = useState(0);
  const id = partie?.id ?? "";
  const eroeffnung = partie?.einstellung.eroeffnung ?? null;
  const abweichung = useAbweichung(partie);
  // Paket 9, seit N1083 je Partie: einmal auslosen, ob und ab welchem Zug der eigene Bot seine
  // feste Eröffnung verlässt (fest nach der Kennung der Partie, auch nach einem Neuladen).
  const abZug = useMemo(() => abweichungsZug(abweichung, zufallDerPartie(id)), [id, abweichung]);
  useEffect(() => {
    if (!amZugEngine || !buch.bereit) return;
    let aktiv = true;
    const laeuft = () => aktiv;
    const wirksam = mitAbweichung(eroeffnung, zugnummerDerStellung(fen), abZug);
    const buchzuege = buchzuegeFuer(buch, fen, wirksam);
    nachDerAnimation()
      .then(() => {
        const jetzige = neueste(id);
        if (!aktiv || !jetzige) return;
        // Die Stufe hängt an der Phase der Stellung (spiel/phasen.ts, eine ganze
        // Stellungsanalyse): erst nach der Animation, nur wenn die Engine am Zug ist.
        const stufennummer = stufeFuer(jetzige, fen);
        // Variantenpartie (Drei-Schach, Atom …): eigener Bot über Fairy-Stockfish.
        const variante = varianteDer(jetzige);
        // Eigener Ablauf (Tandem, Ente, Nebel): Brett und Bot gehören der Komponente.
        if (variante && hatEigenenAblauf(variante)) return;
        // Variantengegner der App (Elo auf der Skala der Variante) auch für Schach960.
        const elo = variantenelo(jetzige.einstellung);
        if (variante && (brauchtVariantenbot(variante) || elo !== null)) {
          return variantenBotzug(
            id,
            fen,
            variante,
            {
              elo: elo ?? stufe(stufennummer).wertung,
              stufe: stufennummer,
              lehrpartie: jetzige.einstellung.abenteuer?.lehrpartie === true,
            },
            laeuft,
          );
        }
        return vorzugFuer(id, jetzige).then((vorzug) =>
          vorzug === null
            ? normalerBotzug(id, fen, stufennummer, buchzuege, laeuft)
            : spieleVorzug(id, fen, vorzug, stufennummer, laeuft),
        );
      })
      .then(() => {
        if (aktiv) setzeFehler(null);
      })
      .catch((grund: unknown) => {
        if (grund instanceof AuftragAbgebrochen) {
          // Ein anderer Auftrag (etwa ein Hinweis) hat die Engine unterbrochen: neu versuchen.
          if (aktiv) setzeVersuch((v) => v + 1);
          return;
        }
        console.error("Engine-Zug fehlgeschlagen:", grund);
        if (aktiv) setzeFehler(grund instanceof Error ? grund.message : String(grund));
      });
    return () => {
      aktiv = false;
    };
  }, [id, fen, amZugEngine, buch, eroeffnung, abZug, versuch]);
  return fehler;
}

/**
 * Hält die Uhr an und sichert sie zusätzlich sofort im Gerätespeicher (N180): Das Schreiben in
 * IndexedDB bricht beim Neuladen ab, der Merker nicht.
 */
function pausiereUndSichere(partie: Partie, jetztMs: number): Partie {
  const angehalten = pausiere(partie, jetztMs);
  sichereUhr(angehalten);
  return angehalten;
}

/** Uhr: Takt für die Anzeige, Zeitüberschreitung, Pause im Hintergrund. */
function useUhr(id: string, laeuft: boolean, geladen: boolean): number {
  const [jetztMs, setzeJetzt] = useState(() => Date.now());
  useEffect(() => {
    if (!laeuft) return;
    const takt = window.setInterval(() => {
      const zeit = Date.now();
      setzeJetzt(zeit);
      aendereNeueste(id, (p) => pruefeZeit(p, zeit));
    }, TAKT_MS);
    return () => window.clearInterval(takt);
  }, [id, laeuft]);
  useEffect(() => {
    if (!geladen) return;
    const fortsetzen = () => {
      aendereNeueste(id, (p) => setzeUhrFort(p, Date.now()));
      verwerfeUhrsicherung();
    };
    const anhalten = () => aendereNeueste(id, (p) => pausiereUndSichere(p, Date.now()));
    const beiSichtbarkeit = () => {
      if (document.visibilityState === "hidden") return anhalten();
      // Die Anzeige rechnet mit jetztMs; ohne Auffrischen zeigte sie nach der Rückkehr einen
      // Takt lang die Zeit im Hintergrund als Guthaben (Befund beim Prüfen von N179).
      setzeJetzt(Date.now());
      fortsetzen();
    };
    // Nach einem abgebrochenen Speichern (Neuladen, N180) gilt der sofort gesicherte Uhrstand.
    aendereNeueste(id, mitGesicherterUhr);
    fortsetzen();
    document.addEventListener("visibilitychange", beiSichtbarkeit);
    window.addEventListener("pagehide", anhalten);
    return () => {
      document.removeEventListener("visibilitychange", beiSichtbarkeit);
      window.removeEventListener("pagehide", anhalten);
      anhalten();
    };
  }, [id, geladen]);
  return jetztMs;
}

/**
 * Steuert die Partie mit dieser Kennung.
 *
 * Beispiel: usePartie("p-…") auf dem Partie-Bildschirm; spieleLeser("e4") zieht, danach
 * antwortet die Engine von selbst.
 * `gegnerWartet`: Der Gegner zieht noch nicht, etwa solange das Duellbild des Schach-Abenteuers über
 * dem Brett liegt (abenteuer/anbindung/Duellbild.tsx).
 */
export function usePartie(id: string, gegnerWartet = false): Partiesteuerung {
  const geladen = useSpeicher((z) => z.geladen);
  const partie = useSpeicher((z) => findePartie(z.daten.spiel, id));
  const fen = partie ? aktuelleFen(partie) : "";
  const amZugEngine =
    partie !== null &&
    partie.ende === null &&
    partie.einstellung.gegner === "engine" &&
    amZug(partie) !== partie.einstellung.eigeneFarbe;
  const fehler = useEngineZug(partie, fen, amZugEngine && !gegnerWartet);
  const jetztMs = useUhr(id, Boolean(partie?.uhr?.laeuft) && !partie?.ende, geladen);
  return {
    partie,
    geladen,
    fen,
    engineDenkt: amZugEngine && fehler === null,
    fehler,
    jetztMs,
    // R37: Die Uhr der Gegenseite läuft erst, wenn der Zug über das Brett geglitten ist.
    spieleLeser: (san) =>
      aendereNeueste(id, (p) =>
        mitUhrverzug(zieheNachZeitpruefung(p, leserzug(san), Date.now()), animationsverzugMs()),
      ),
    nimmZurueck: () => aendereNeueste(id, (p) => nimmZurueckMitUhr(p, Date.now())),
    gibAuf: () => aendereNeueste(id, (p) => gibAuf(pausiere(p, Date.now()))),
    halteUhr: (an) =>
      aendereNeueste(id, (p) => (an ? pausiere(p, Date.now()) : setzeUhrFort(p, Date.now()))),
  };
}
