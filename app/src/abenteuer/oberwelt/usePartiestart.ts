/**
 * Partien aus der Oberwelt, hin und zurück: Deckwahl, Start mit Karten (partiestart.ts),
 * Übungspartie mit dem Reisebrett, Rückweg mit Ergebniskarte, Nadel und Kipppunkt, Wiedereinstieg
 * (Regelwerk R14, R15, R20, R24).
 *
 * Rolle im Gesamtbild: Ausgelagert aus oberwelt/Oberwelt.tsx (Aufteilen, Schritt 3). Arbeitet auf
 * dem gemeinsamen Kern (kern.ts); die Oberwelt zeichnet Deckwahl und Ergebniskarte aus dem, was
 * dieser Hook zurückgibt.
 * Abhängigkeiten: regeln/rueckweg.ts, regeln/abwesenheit.ts, oberwelt/auftraege.ts,
 * oberwelt/partiestart.ts.
 */
import { useEffect, useRef, useState } from "react";
import { useDuellvorlauf } from "../anbindung/duellportraets";
import { ladeSpieldaten } from "../daten/laden";
import { uebungspartie } from "../regeln/abwesenheit";
import { istLehrpartie } from "../regeln/lehrpartie";
import { standNachPartie } from "../regeln/rueckweg";
import { wertungshinweise } from "../regeln/wertungshinweis";
import { gegnerDerRevanche } from "../regeln/revanche";
import { tonregie } from "../ton/tonregie";
import type { Kartenspiel, Kartensorte } from "../schnittstelle/karten";
import type { Kipppunkt, Nadelstufe, Partieauftrag, Partieergebnis } from "../schnittstelle/partie";
import type { Partiekarten } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import {
  amZugIn,
  auftragFuer,
  kartenFuerWiedereinstieg,
  wiedereinstiegMoeglich,
} from "./auftraege";
import type { Partieergebniskarte } from "./Ergebniskarten";
import type { Oberweltkern } from "./kern";
import { partiestart } from "./partiestart";
import { gespielteSanduhr, ohneSanduhr, sanduhrMoeglich } from "./sanduhr";
import { kartenErlaubtIm } from "../regeln/kartenregel";
import type { Weltdaten } from "./weltdaten";

/** Gegenstand „Lupe des Uhrmachers“ (docs/spiel/11, I1): Steckbrief vor jeder Partie. */
export const LUPE = "lupe";

/** Begegnung zu einer Partiekennung („mapleFalls.jo#3“ → „mapleFalls.jo“). */
export function begegnungVon(e: Partieergebnis): string {
  return e.kennung.split("#")[0] ?? "";
}

/** Was die Oberwelt von den Partien sieht und auslöst. */
export interface Partien {
  /** Eine Begegnung, für die der Leser gerade sein Deck wählt (R24). */
  readonly deckwahl: Partieauftrag | null;
  readonly brichDeckwahlAb: () => void;
  readonly ergebnis: Partieergebnis | null;
  readonly neueNadel: Nadelstufe | null;
  /** Kipppunkt der verlorenen Partie: „suche“, solange Ambrose nachsieht (R14). */
  readonly kipppunkt: Kipppunkt | "suche" | null;
  /** Eine Partie, die in der App noch läuft (ohne Ergebnis zurückgekommen). */
  readonly offenePartie: string | null;
  readonly startePartie: (
    auftrag: Partieauftrag,
    deck: readonly string[],
    schonGespielt?: readonly Kartenspiel[],
    /** Vom Refresh erneuerte Karten, die im Wiedereinstieg weiter gelten (R24a). */
    erneuert?: readonly string[],
  ) => void;
  /** Nach einem Dialog: erst die Deckwahl, wenn es etwas zu wählen gibt, sonst sofort. */
  readonly waehleOderStarte: (auftrag: Partieauftrag) => void;
  readonly starteUebungspartie: () => void;
  /** Die Knöpfe der Ergebniskarte zum Kipppunkt (R14, R25): ohne Karte und mit Sanduhr. */
  readonly wiedereinstieg: (
    e: Partieergebnis,
  ) => Pick<Parameters<typeof Partieergebniskarte>[0], "beiWiedereinstieg" | "beiSanduhr">;
  readonly schliesseErgebnis: () => void;
  readonly gibOffenePartieAuf: () => void;
  /** Ein gelesenes Partieergebnis als Quest-Ereignis, sobald die Welt da ist. */
  readonly meldeErgebnis: (w: Weltdaten) => void;
  /** Der Rückweg liest und wertet das Ergebnis noch aus; solange wartet die Welt (useWeltladen.ts). */
  readonly rueckwegOffen: boolean;
  readonly gegnername: (e: Partieergebnis) => string;
}

/** Kipppunkt der verlorenen Partie suchen (R14); „suche“, solange Ambrose nachsieht. */
function sucheKipppunkt(
  k: Oberweltkern,
  kennung: string,
  setze: (p: Kipppunkt | "suche" | null) => void,
): void {
  setze("suche");
  void k.dienste
    .sucheKipppunkt(kennung)
    .then((p) => setze(p))
    .catch(() => setze(null));
}

/**
 * Nach dem Neuladen: Eine gemerkte Ergebniskarte der Partie (R6) wieder zeigen, ohne das Ergebnis
 * noch einmal auszuwerten oder als Quest-Ereignis zu melden. Der Kipppunkt wird neu gesucht.
 */
function zeigeGemerkteKarte(
  k: Oberweltkern,
  setzen: {
    readonly zeige: (e: Partieergebnis) => void;
    readonly nadel: (n: Nadelstufe | null) => void;
    readonly kipppunkt: (k: Kipppunkt | "suche" | null) => void;
    readonly vorherigeKarten: (karten: Partiekarten | null) => void;
  },
): void {
  const karte = k.stand?.ergebniskarte;
  if (karte?.art !== "partie") return;
  setzen.zeige(karte.ergebnis);
  setzen.nadel(karte.nadel);
  setzen.vorherigeKarten(karte.karten);
  if (karte.wiedereinstieg) sucheKipppunkt(k, karte.ergebnis.kennung, setzen.kipppunkt);
}

/** Was der Rückweg der Partie setzt (Zustände von usePartiestart). */
export interface Rueckwegsetzer {
  readonly ergebnis: (e: Partieergebnis) => void;
  /** Nur zeigen (gemerkte Karte nach dem Neuladen), nicht melden. */
  readonly zeige: (e: Partieergebnis) => void;
  readonly offen: (kennung: string) => void;
  readonly nadel: (n: Nadelstufe | null) => void;
  readonly kipppunkt: (k: Kipppunkt | "suche" | null) => void;
  readonly vorherigeKarten: (karten: Partiekarten | null) => void;
  /** Ausgewertet (oder ohne Ergebnis, oder gescheitert): Die Welt darf laden. */
  readonly fertig: () => void;
}

/**
 * Rückweg: Eine offene Partie ist beendet → Ergebnis in den Stand, Kipppunkt suchen; danach
 * `fertig` (die Welt lädt erst mit dem neuen Stand, useWeltladen.ts). Ausgabe: die Auswertung,
 * oder null ohne laufende Partie (dann zeigt sie nur eine gemerkte Ergebniskarte).
 * Beispiel: Clubkampf gewonnen → Stand mit nadelMapleFalls 1 geschrieben, dann `fertig`.
 */
export function werteRueckwegAus(k: Oberweltkern, setzen: Rueckwegsetzer): Promise<void> | null {
  const kennung = k.stand?.laufendePartie;
  if (!kennung) {
    zeigeGemerkteKarte(k, setzen);
    return null;
  }
  const auswertung = k.dienste.liesErgebnis(kennung).then((e) => {
    const aktuell = k.standRef.current;
    if (!aktuell) return;
    if (!e) {
      setzen.offen(kennung);
      return;
    }
    setzen.ergebnis(e);
    // Steigerung des Kampfthemas je Sieg (Klangplan A0.1, ton/mischregie.ts).
    tonregie.ergebnis(e.ausgang === "sieg");
    return ladeSpieldaten().then((daten) => {
      const vorher = k.standRef.current ?? aktuell;
      const r = standNachPartie(vorher, e, daten);
      const hinweise = wertungshinweise(vorher, r.stand, e);
      setzen.nadel(r.nadel);
      setzen.vorherigeKarten(aktuell.partiekarten);
      const wiedereinstieg = wiedereinstiegMoeglich(e, r.begegnung, daten, aktuell);
      if (wiedereinstieg) sucheKipppunkt(k, kennung, setzen.kipppunkt);
      // Die Karte bleibt im Stand, bis „Weiter“ sie schließt (R6: übersteht das Neuladen).
      const karten = aktuell.partiekarten;
      const karte = {
        art: "partie",
        ergebnis: e,
        nadel: r.nadel,
        karten,
        wiedereinstieg,
        ...(hinweise.length > 0 ? { hinweise } : {}),
      } as const;
      k.schreibe({ ...r.stand, ergebniskarte: karte });
    });
  });
  // Erst mit dem neuen Stand baut die Welt auf (Nadel, Figuren, Fassung der Karte); auch ohne
  // Ergebnis oder nach einem Fehler, sonst bliebe sie leer.
  return auswertung.finally(setzen.fertig);
}

/** Der Rückweg einmal beim Aufbau der Oberwelt (werteRueckwegAus). */
function useRueckwegDerPartie(k: Oberweltkern, setzen: Rueckwegsetzer): void {
  useEffect(() => {
    void werteRueckwegAus(k, setzen);
    // Nur beim Aufbau; der Spielstand ändert sich danach nur noch durch die Oberwelt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/**
 * Partien der Oberwelt. Beispiel: Nach dem Dialog mit Jo ruft die Oberwelt
 * `waehleOderStarte(auftrag)`; mit Karten im Besitz erscheint die Deckwahl, sonst startet die
 * Partie sofort.
 */
export function usePartiestart(k: Oberweltkern): Partien {
  const [deckwahl, setzeDeckwahl] = useState<Partieauftrag | null>(null);
  useDuellvorlauf(deckwahl?.profil.portraet ?? null);
  const [ergebnis, setzeErgebnis] = useState<Partieergebnis | null>(null);
  const [neueNadel, setzeNeueNadel] = useState<Nadelstufe | null>(null);
  const [kipppunkt, setzeKipppunkt] = useState<Kipppunkt | "suche" | null>(null);
  const [offenePartie, setzeOffenePartie] = useState<string | null>(null);
  // Deck und gespielte Karten der gerade beendeten Partie, für den Wiedereinstieg (R15).
  const vorherigeKarten = useRef<Partiekarten | null>(null);
  // Ein gelesenes Partieergebnis, das noch auf die Welt wartet (Quest-Ereignis „partie“).
  const offenesErgebnis = useRef<Partieergebnis | null>(null);
  const [rueckwegOffen, setzeRueckwegOffen] = useState(() => Boolean(k.stand?.laufendePartie));
  useRueckwegDerPartie(k, {
    fertig: () => setzeRueckwegOffen(false),
    ergebnis: (e) => {
      setzeErgebnis(e);
      offenesErgebnis.current = e;
    },
    zeige: setzeErgebnis,
    offen: setzeOffenePartie,
    nadel: setzeNeueNadel,
    kipppunkt: setzeKipppunkt,
    vorherigeKarten: (karten) => {
      vorherigeKarten.current = karten;
    },
  });
  const sorten = () => (k.welt?.daten.karten ?? []) as unknown as readonly Kartensorte[];
  const schliesseErgebnis = () => {
    setzeErgebnis(null);
    setzeNeueNadel(null);
    setzeKipppunkt(null);
    const aktuell = k.standRef.current;
    if (aktuell?.ergebniskarte?.art === "partie") k.schreibe({ ...aktuell, ergebniskarte: null });
  };
  const startePartie: Partien["startePartie"] = (begegnung, deck, schonGespielt = [], erneuert) => {
    const aktuell = k.standRef.current;
    if (!aktuell) return;
    const ort = k.position(aktuell);
    const p = partiestart(aktuell, begegnung, deck, schonGespielt, sorten(), ort, erneuert);
    k.merke(p.stand);
    setzeDeckwahl(null);
    // Die Kampfmusik spielt die Hülle der Partie selbst (ton/usePartiemusik.ts, 10.12.2026).
    void k.dienste.schreibeStand(p.stand).then(() => k.dienste.startePartie(p.auftrag));
  };
  /** Die Karten des Wiedereinstiegs ab dem Kipppunkt (R15). */
  const kartenAb = (e: Partieergebnis, p: Kipppunkt) =>
    kartenFuerWiedereinstieg(vorherigeKarten.current, e.gespielteKarten, p, sorten());
  /** Wiedereinstieg am Kipppunkt; mit Sanduhr wird die Karte gespielt und abgezogen (R25). */
  const starteWiedereinstieg = (e: Partieergebnis, p: Kipppunkt, mitSanduhr: boolean) => {
    const aktuell = k.standRef.current;
    const auftrag = k.welt && aktuell && auftragFuer(begegnungVon(e), k.welt.daten, aktuell);
    if (!auftrag) return;
    const karten = kartenAb(e, p);
    if (mitSanduhr) k.merke(ohneSanduhr(aktuell));
    schliesseErgebnis();
    startePartie(
      {
        ...auftrag,
        // Dieselbe Bedenkzeit wie in der verlorenen Partie (gewählt oder fest).
        uhr: vorherigeKarten.current?.uhr ?? auftrag.uhr,
        farbe: amZugIn(p.fen),
        format: { art: "wiedereinstieg", vorherigeKennung: e.kennung },
        startstellung: { art: "fen", fen: p.fen },
      },
      karten.deck,
      mitSanduhr ? [...karten.gespielt, ...gespielteSanduhr(sorten())] : karten.gespielt,
      karten.erneuert,
    );
  };
  return {
    rueckwegOffen,
    deckwahl,
    brichDeckwahlAb: () => setzeDeckwahl(null),
    ergebnis,
    neueNadel,
    kipppunkt,
    offenePartie,
    startePartie,
    waehleOderStarte: (auftrag) => {
      const aktuell = k.standRef.current;
      if (!aktuell) return;
      const waehlen =
        (kartenErlaubtIm(aktuell, auftrag.kartenErlaubt) && aktuell.karten.length > 0) ||
        auftrag.zeitwahl === true ||
        aktuell.gegenstaende.includes(LUPE) ||
        (auftrag.freieKarten?.length ?? 0) > 0;
      if (waehlen) setzeDeckwahl(auftrag);
      else startePartie(auftrag, []);
    },
    // Reisebrett (docs/spiel/11, I3): eine freie Übungspartie, mit Bedenkzeit und Karten.
    starteUebungspartie: () => {
      const aktuell = k.standRef.current;
      // Gegen Ambrose; ist er nicht da (Tiefpunkt, nach dem Abschied), gegen Juno (abwesenheit.ts).
      const begegnung = aktuell && uebungspartie(aktuell.dialogvariablen);
      const auftrag = k.welt && begegnung && auftragFuer(begegnung, k.welt.daten, aktuell);
      if (auftrag) setzeDeckwahl(auftrag);
    },
    wiedereinstieg: (e) => {
      const punkt = kipppunkt === "suche" ? null : kipppunkt;
      const aktuell = k.standRef.current;
      const gespielt = punkt ? kartenAb(e, punkt).gespielt : [];
      const mitSanduhr =
        punkt !== null &&
        aktuell !== null &&
        k.welt !== null &&
        sanduhrMoeglich(begegnungVon(e), gespielt, k.welt.daten, aktuell);
      return {
        beiWiedereinstieg: (p) => starteWiedereinstieg(e, p, false),
        ...(mitSanduhr ? { beiSanduhr: (p: Kipppunkt) => starteWiedereinstieg(e, p, true) } : {}),
      };
    },
    schliesseErgebnis,
    gibOffenePartieAuf: () => {
      setzeOffenePartie(null);
      const aktuell = k.standRef.current;
      if (aktuell) k.schreibe({ ...aktuell, laufendePartie: null });
    },
    meldeErgebnis: (w) => {
      const e = offenesErgebnis.current;
      if (!e) return;
      offenesErgebnis.current = null;
      // Eine Lehrpartie bringt keine Quest voran (regeln/lehrpartie.ts).
      if (istLehrpartie(e.kennung)) return;
      const ausgang = e.ausgang === "abgebrochen" ? "niederlage" : e.ausgang;
      k.melde({ art: "partie", begegnung: begegnungVon(e), ausgang: [ausgang] }, w);
    },
    gegnername: (e) => {
      const daten = k.welt?.daten;
      const begegnung = daten?.begegnungen.find((b) => b.kennung === begegnungVon(e));
      // Revanche aus der Gegnergalerie: keine Begegnung, der Gegner steht in der Kennung.
      const kennung = gegnerDerRevanche(begegnungVon(e)) ?? begegnung?.gegner;
      const gegner = kennung && daten?.gegner.find((g) => g.kennung === kennung);
      return gegner ? tSpiel(gegner.name) : "";
    },
  };
}
