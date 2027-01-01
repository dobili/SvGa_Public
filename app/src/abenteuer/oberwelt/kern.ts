/**
 * Der gemeinsame Kern der Oberwelt: Spielstand, geladene Welt, Phaser-Spiel, Meldung, Quest-
 * Ereignisse, Kartenwechsel und Tönung. Die Hooks der Oberwelt (usePartiestart, useAufgabenrunde,
 * useDialogende, useWeltladen) bekommen ihn als Kontext.
 *
 * Rolle im Gesamtbild: Ausgelagert aus oberwelt/Oberwelt.tsx (Aufteilen, Schritt 3), damit der
 * Bildschirm unter die Größengrenze kommt. Rückrufe aus Phaser und Dialogen kommen außerhalb des
 * Zeichnens; sie lesen Stand und Welt deshalb über Refs (`standRef`, `weltRef`), die `schreibe` und
 * das Laden der Welt sofort fortschreiben.
 * Meldungen warten, solange ein Dialog offen ist (meldungsstau.ts, `dialogOffen`).
 * Ein Gespräch gilt ganz oder gar nicht (offenesgespraech.ts): Solange es offen ist, bleibt der Stand
 * hier und geht erst am Ende in den Speicher.
 * Abhängigkeiten: regeln/quests.ts, regeln/wertung.ts, regeln/karten.ts, oberwelt/weltdaten.ts,
 * oberwelt/meldungsstau.ts.
 */
import { useEffect, useRef, useState, type RefObject } from "react";
import type Phaser from "phaser";
import { findeKarte, type Ortdaten } from "../daten/laden";
import { mitWache } from "./fensterwache";
import { merkeFahrzeugankunft } from "./fahrzeugregie";
import { appdienste } from "../modul/abenteuer";
import { liesPaketJson } from "../paket/paketlader";
import { geschenkeImDurchlauf } from "../regeln/durchlauf";
import { wendeWirkungenAn, werteEreignisAus, type Questereignis } from "../regeln/quests";
import { mitAnfangsurteil } from "../regeln/anfangsurteil";
import { mitAppWertung } from "../regeln/wertung";
import type { Appdienste } from "../schnittstelle/modul";
import type { Abenteuerstand, Weltposition } from "../schnittstelle/spielstand";
import { variablenAusBesitz } from "../regeln/dialogvariablen";
import { ortsfehler } from "../texte/ortsfehler";
import { tSpiel } from "../texte/texte";
import { halteKarteVor } from "./ortsvorrat";
import { LEERER_STAU, mitMeldung, nachDialog, ohneGezeigte } from "./meldungsstau";
import { szeneVon } from "./oberweltspiel";
import { lichtAus, type Licht, type Toenung } from "./toenung";
import { ankunftsort } from "./ankunft";
import { neuNachReise } from "./eingang";
import { standFuerNeuaufbau } from "./neuaufbau";
import { mitGespeicherterZeit } from "./offenesgespraech";
import type { Sperrangabe, Tiledkarte } from "./begehbar";
import { objektposition, type Weltdaten } from "./weltdaten";
import { halteAbstand } from "./abstandsschicht";
import { setzeRadImGespraech } from "./radfahrt";

/** Was alle Teile der Oberwelt teilen. */
export interface Oberweltkern {
  readonly dienste: Appdienste;
  /** Der Spielstand zum Zeichnen; null ohne Spielstand (dann zeigt die Oberwelt nur einen Satz). */
  readonly stand: Abenteuerstand | null;
  /** Der Spielstand für Rückrufe, immer der zuletzt geschriebene. */
  readonly standRef: RefObject<Abenteuerstand | null>;
  /** Die Welt, solange sie zur Karte des Spielstands gehört (ein Kartenwechsel lädt neu). */
  readonly welt: Weltdaten | null;
  readonly weltRef: RefObject<Weltdaten | null>;
  readonly setzeWelt: (w: Weltdaten) => void;
  readonly spiel: RefObject<Phaser.Game | null>;
  readonly meldung: string | null;
  /** Bild zur Meldung im Zusatzpaket (Fundbild), sonst null. */
  readonly meldungsbild: string | null;
  /**
   * Zeigt eine Meldung, optional mit Bild; null schließt sie samt Bild. Solange ein Dialog offen
   * ist, wartet sie und erscheint danach (meldungsstau.ts).
   */
  readonly setzeMeldung: (text: string | null, bild?: string) => void;
  /**
   * Sagt dem Kern, ob ein Dialog offen ist; nach dem Dialog erscheinen die wartenden Meldungen.
   * `verwerfen` (Dialog endet mit dem Abspann): Sie entfallen, der Abspann ist der Abschluss
   * (Durchlauf 1.12.2026: „Erledigt: Die Landesmeisterschaft“ kam erst nach dem Abspann im Epilog).
   */
  readonly dialogOffen: (offen: boolean, verwerfen?: boolean) => void;
  /** Schreibt den Spielstand in die App und merkt ihn hier; im offenen Gespräch nur hier. */
  readonly schreibe: (neu: Abenteuerstand) => void;
  /** Schreibt auch im offenen Gespräch (Beginn und Zwischenpunkt, offenesgespraech.ts). */
  readonly schreibeFest: (neu: Abenteuerstand) => void;
  /** Ist ein Gespräch offen, dessen Stand noch nicht im Speicher steht? */
  readonly haeltAn: () => boolean;
  /** Merkt einen Stand hier, ohne ihn zu schreiben (der Aufrufer schreibt und wartet darauf). */
  readonly merke: (neu: Abenteuerstand) => void;
  /** Ein Ereignis der Welt: Quests fortschreiben, Wirkungen anwenden, Meldung zeigen. */
  readonly melde: (ereignis: Questereignis, w?: Weltdaten | null) => void;
  /** Wechselt auf eine andere Karte: Der Held erscheint auf dem Zielauslöser. */
  readonly wechsleKarte: (karte: string, ausloeser: string) => void;
  /** Tönung der Karte, die gerade gilt (toenung.ts); Sepia wirkt als CSS-Filter wie Erinnerungen. */
  readonly toenung: Toenung | null;
  /** Das ganze Licht (Tönung und Schleier, tageslicht.ts), etwa nach einem Dialoglicht zurück. */
  readonly licht: Licht;
  /** Neues Licht zeigen: Zustand der Hülle und, wenn sie läuft, die Szene. */
  readonly zeigeToenung: (l: Licht) => void;
  /** Die Position des Helden gerade jetzt (aus der Szene, sonst aus dem Spielstand). */
  readonly position: (aktuell: Abenteuerstand) => Weltposition;
  /** Zähler der Neuaufbauten derselben Karte (nach dem Warten, useWarten.ts). */
  readonly aufbau: number;
  /**
   * Baut die Karte neu auf (Statisten nach der Spieluhr, Figuren nach einem Gespräch); der Held
   * bleibt, wo er steht: Das Feld aus der Szene kommt vorher in den Stand (neuaufbau.ts).
   */
  readonly stelleNeuAuf: () => void;
}

/** Die Szene des laufenden Spiels oder null. */
export function szeneAus(spiel: RefObject<Phaser.Game | null>) {
  return spiel.current ? szeneVon(spiel.current) : null;
}

/** A mit der Änderung der App-Wertung (R2) und fertigen Auswertungen des Anfangs (R2c). */
function mitWertung(stand: Abenteuerstand, dienste: Appdienste): Abenteuerstand {
  const { zugkennzahlen } = dienste;
  const a = mitAppWertung(stand, dienste.wertung());
  return zugkennzahlen ? mitAnfangsurteil(a, zugkennzahlen) : a;
}

/**
 * Wertung A folgt der App (R2). Lernkarten gibt es seit RO11 (15.11.2026) nur noch im Spiel selbst,
 * als Lohn der passenden Lektion (Dialoge, docs/spiel/11, Abschnitt 5), nicht mehr für Buchkapitel.
 */
function useAufbaupruefungen(k: Oberweltkern): void {
  useEffect(() => {
    const aktuell = k.standRef.current;
    if (!aktuell) return;
    const neu = mitWertung(aktuell, k.dienste);
    if (neu !== aktuell) k.schreibe(neu);
    // Nur beim Aufbau; danach ändert nur die Oberwelt den Stand.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Quest-Ereignis auswerten (regeln/quests.ts) und die erste Meldung zeigen. */
function meldeEreignis(
  k: Pick<Oberweltkern, "standRef" | "schreibe" | "setzeMeldung">,
  ereignis: Questereignis,
  welt: Weltdaten,
): void {
  const aktuell = k.standRef.current;
  if (!aktuell) return;
  const jetzt = new Date();
  const q = werteEreignisAus(aktuell, welt.daten.quests, ereignis, jetzt);
  if (q.begonnen.length === 0 && q.erledigt.length === 0 && q.fortgeschritten.length === 0) {
    return;
  }
  // Zweiter Durchlauf: geschenkte dauerhafte Karten, die schon da sind, als Münzen (regeln/durchlauf.ts).
  const wirkungen = geschenkeImDurchlauf(q.stand, q.wirkungen, welt.daten.karten);
  k.schreibe(wendeWirkungenAn(q.stand, wirkungen, jetzt));
  const titel = (kennung: string) =>
    tSpiel(welt.daten.quests.find((x) => x.kennung === kennung)?.titel ?? kennung);
  if (q.erledigt.length > 0) {
    k.setzeMeldung(tSpiel("quest.erledigt", { titel: titel(q.erledigt[0] ?? "") }));
  } else if (q.begonnen.length > 0) {
    k.setzeMeldung(tSpiel("quest.begonnen", { titel: titel(q.begonnen[0] ?? "") }));
  }
}

/** Kantenlänge einer Kachel der Tiled-Karten in Pixeln (wie in szene.ts). */
const KACHEL = 16;

/** Die Story-Route, mit der man an diesem Auslöser ankommt (orte.json `fahrzeug` als Name), oder null. */
function fahrzeugrouteAm(ort: Ortdaten, karte: string, ausloeser: string): string | null {
  const a = ort.ausloeser.find((x) => x.name === ausloeser && (!x.karte || x.karte === karte));
  return typeof a?.fahrzeug === "string" ? a.fahrzeug : null;
}

/** Nach so langem Warten auf eine Karte steht da, dass sie lädt. */
const LADEHINWEIS_MS = 700;

/** Zeigt einen Hinweis, wenn etwas länger dauert; `weg` nimmt ihn zurück oder verhindert ihn. */
function zeigeNach(ms: number, k: Pick<Oberweltkern, "setzeMeldung">, text: string) {
  let da = false;
  const uhr = setTimeout(() => {
    da = true;
    k.setzeMeldung(text);
  }, ms);
  const weg = () => {
    clearTimeout(uhr);
    if (da) k.setzeMeldung(null);
    da = false;
  };
  return { weg };
}

/** Kartenwechsel: Zielkarte und ihre Bilder holen, Auslöser suchen, Position schreiben. */
function wechsle(k: Oberweltkern, karte: string, ausloeser: string): void {
  const aktuell = k.standRef.current;
  const welt = k.weltRef.current;
  if (!aktuell || !welt) return;
  const ziel = findeKarte(welt.daten, karte);
  if (!ziel) {
    k.setzeMeldung(tSpiel("oberwelt.karteFehlt", { karte }));
    return;
  }
  const szene = szeneAus(k.spiel);
  const richtung = szene?.position().richtung ?? aktuell.position.richtung;
  // Möbel bestimmen mit, wo neben dem Durchgang Platz ist; ohne Liste zählen nur die Wände.
  const moebel = liesPaketJson<{ moebel: Record<string, Sperrangabe> }>("daten/moebel.json")
    .then((d) => d.moebel)
    .catch(() => ({}));
  // Erst alles holen, was die Karte braucht, dann gehen (ortsvorrat.ts, N58). Der Held wartet so lange.
  const variablen = { ...aktuell.dialogvariablen, ...variablenAusBesitz(aktuell) };
  const hinweis = zeigeNach(LADEHINWEIS_MS, k, tSpiel("oberwelt.ort.laedt"));
  Promise.all([
    liesPaketJson<Tiledkarte>(ziel.karte.datei),
    moebel,
    halteKarteVor(ziel.ort, ziel.karte, variablen),
  ])
    .then(([json, liste]) => {
      hinweis.weg();
      // Während des Wartens kann der Stand weitergegangen sein (Fund, Quest, anderer Durchgang).
      const jetzt = k.standRef.current ?? aktuell;
      if (jetzt.position.karte !== aktuell.position.karte) return;
      // Ankunft vor dem Durchgang mit Blick von ihm weg (ankunft.ts), sonst der Start der Karte.
      const an = ankunftsort(json, liste, ausloeser, KACHEL);
      const start = an ? null : objektposition(json, "start");
      if (!an && !start) throw new Error(`Auslöser ${ausloeser} fehlt auf ${karte}`);
      const position: Weltposition = an
        ? { karte, x: an.x, y: an.y, richtung: an.richtung }
        : { karte, x: start?.x ?? 0, y: start?.y ?? 0, richtung };
      // Kommt der Held mit einem Fahrzeug an (Auslöser mit `fahrzeug: ROUTE`), fährt es vor (fahrzeugregie.ts).
      merkeFahrzeugankunft(karte, fahrzeugrouteAm(ziel.ort, karte, ausloeser));
      // Dieselbe Karte (Steg über die Schleuse): nur versetzen, die Szene bleibt geladen.
      const gleich = karte === aktuell.position.karte;
      if (gleich) szene?.versetze(position.x, position.y);
      k.schreibe({ ...jetzt, position });
      // Hat das Gespräch die Fassung umgeschaltet (Montag im Pavillon: `reise` auf dieselbe Karte,
      // Schlussrunde 8.12.2026), baut sie sich neu auf; dann läuft auch ihr Eingangsdialog. Ebenso,
      // wenn er nach dem Gespräch ansteht (Neujahr im Wohnzimmer, eingang.ts).
      if (gleich && neuNachReise(ziel, jetzt.dialogvariablen, welt.zustand)) k.stelleNeuAuf();
    })
    .catch((fehler: unknown) => {
      hinweis.weg();
      console.warn(`Karte ${karte} nicht geladen:`, fehler);
      k.setzeMeldung(ortsfehler(fehler, tSpiel("oberwelt.ort.unbekannt")));
    });
}

/**
 * Baut den Kern beim Aufbau der Oberwelt. Beispiel: `k.melde({ art: "ort", karte })` schreibt
 * eine begonnene Quest in den Stand und zeigt „Neue Aufgabe: …“.
 */
export function useOberweltkern(): Oberweltkern {
  const dienste = appdienste();
  const [stand, setzeStand] = useState<Abenteuerstand | null>(() => dienste.liesStand());
  const [geladeneWelt, setzeWelt] = useState<Weltdaten | null>(null);
  const [stau, setzeStau] = useState(LEERER_STAU);
  // Ob ein Dialog offen ist: als Ref, weil Meldungen aus Rückrufen von Ink kommen, bevor React
  // den offenen Dialog gezeichnet hat.
  const imDialog = useRef(false);
  const setzeMeldung = (text: string | null, bild?: string) => {
    const offen = imDialog.current;
    if (text === null) setzeStau((s) => ohneGezeigte(s, offen));
    else setzeStau((s) => mitMeldung(s, { text, ...(bild ? { bild } : {}) }, offen));
  };
  const dialogOffen = (offen: boolean, verwerfen = false) => {
    imDialog.current = offen;
    setzeRadImGespraech(offen); // im Gespräch zu Fuß (radfahrt.ts)
    // Wer in der Figur steht, die er anspricht, tritt zurück (abstandsschicht.ts).
    const zugang = offen ? szeneAus(spiel)?.fuehrungszugang() : null;
    if (zugang) halteAbstand(zugang);
    if (!offen) setzeStau(verwerfen ? LEERER_STAU : nachDialog);
  };
  const meldung = stau.gezeigt?.text ?? null;
  const meldungsbild = stau.gezeigt?.bild ?? null;
  const [licht, setzeLicht] = useState<Licht>(() => lichtAus(null));
  const [aufbau, setzeAufbau] = useState(0);
  const spiel = useRef<Phaser.Game | null>(null);
  // Nur `merke` setzt den Stand und führt die Referenz gleich mit. Ein Effekt, der sie auf den
  // Stand des Zeichnens zurücksetzte, lief nach den Effekten der Kinder und warf deren Schreiben
  // weg („Deine ersten Münzen“ kam zweimal, 7.12.2026).
  const standRef = useRef(stand);
  const welt = geladeneWelt && geladeneWelt.kennung === stand?.position.karte ? geladeneWelt : null;
  const weltRef = useRef<Weltdaten | null>(null);
  useEffect(() => {
    weltRef.current = welt;
  }, [welt]);
  const merke = (neu: Abenteuerstand) => {
    standRef.current = neu;
    setzeStand(neu);
  };
  // Ein Stand, den ein anderer Tab (oder die App selbst) geschrieben hat, gilt auch hier. Ohne
  // das überschrieb ein zweiter, älterer Tab beim nächsten Schreiben die Partie, die im ersten
  // begonnen hatte (Affentest 14.11.2026: Reise im alten Tab, `laufendePartie` weg). Eigene
  // Stände kommen als dasselbe Objekt zurück und ändern nichts. Die Hülle zeichnet die Oberwelt
  // bei jeder Änderung des Spielstands neu; deshalb genügt das Lesen beim Zeichnen.
  // Solange eigene Schreibvorgänge laufen, kann der Speicher noch einen älteren Stand zeigen; den
  // nicht übernehmen (Probe 8.12.2026: „Münzen erklärt“ ging beim Laden der Karte verloren).
  const aussen = dienste.liesStand();
  const offeneSchreibvorgaenge = useRef(0);
  useEffect(() => {
    if (offeneSchreibvorgaenge.current > 0 || imDialog.current) return;
    if (aussen && aussen !== standRef.current) merke(aussen);
  }, [aussen]);
  const schreibeFest = (stand: Abenteuerstand) => {
    // A folgt der App-Wertung auch mitten im Spiel: Eine Partie gegen einen Bot der App bucht die
    // App erst nach ihrer Auswertung im Hintergrund (A2 seit 8.12.2026, regeln/appwertung.ts).
    // Die Spielzeit zählt auch im Gespräch weiter im Speicher (Handy weggelegt).
    const mitZeit = mitGespeicherterZeit(stand, dienste.liesStand());
    const neu = mitWertung(mitZeit, dienste);
    merke(neu);
    offeneSchreibvorgaenge.current += 1;
    void dienste.schreibeStand(neu).finally(() => {
      offeneSchreibvorgaenge.current -= 1;
    });
  };
  // Im offenen Gespräch nur hier: Sein Ende schreibt alles zusammen (offenesgespraech.ts).
  const schreibe = (neu: Abenteuerstand) =>
    imDialog.current ? merke(mitWertung(neu, dienste)) : schreibeFest(neu);
  const k: Oberweltkern = {
    dienste,
    stand,
    standRef,
    welt,
    weltRef,
    setzeWelt: (w) => {
      weltRef.current = w;
      setzeWelt(w);
    },
    spiel,
    meldung,
    meldungsbild,
    setzeMeldung,
    dialogOffen,
    schreibe,
    schreibeFest,
    haeltAn: () => imDialog.current,
    merke,
    melde: (ereignis, w = weltRef.current) => {
      if (w) meldeEreignis({ standRef, schreibe, setzeMeldung }, ereignis, w);
    },
    wechsleKarte: (karte, ausloeser) => wechsle(k, karte, ausloeser),
    toenung: licht.toenung,
    licht,
    zeigeToenung: (l) => {
      const [w, aktuell] = [weltRef.current, standRef.current];
      const mit = w && aktuell ? mitWache(l, w, aktuell) : l; // leuchtende Fenster
      setzeLicht(mit);
      szeneAus(spiel)?.setzeToenung(mit);
    },
    position: (aktuell) => {
      const szene = szeneAus(spiel);
      return szene ? { ...szene.position(), karte: aktuell.position.karte } : aktuell.position;
    },
    aufbau,
    // Erst das Feld aus der Szene in den Stand (neuaufbau.ts): Sonst stellt der Neuaufbau den
    // Helden dorthin, wo er die Karte betreten hat (Juno an der Haltestelle, 28.11.2026).
    stelleNeuAuf: () => {
      const aktuell = standRef.current;
      const szene = szeneAus(spiel);
      const karte = weltRef.current?.kennung;
      if (aktuell && szene && karte) {
        const neu = standFuerNeuaufbau(aktuell, { ...szene.position(), karte });
        if (neu !== aktuell) schreibe(neu);
      }
      setzeAufbau((n) => n + 1);
    },
  };
  useAufbaupruefungen(k);
  return k;
}
