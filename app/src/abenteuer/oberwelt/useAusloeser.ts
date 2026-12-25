/**
 * Auslöser und Aktionsknopf der Oberwelt: Was der Held gerade trifft (aus Phaser), was beim
 * Betreten geschieht (Übergang, Quest-Ereignis „ort“) und was der Aktionsknopf öffnet (Dialog der
 * Figur oder des Auslösers, Sprechblase eines Statisten).
 *
 * Rolle im Gesamtbild: ausgelagert aus Oberwelt.tsx (Größengrenze 400 Zeilen, Auftrag des
 * Hauptchats, 20.11.2026). Oberwelt.tsx zeichnet nur noch; dieser Hook hält den Zustand von Treffer
 * und Sprechblase.
 * Abhängigkeiten: kern.ts, useDialogende.ts (Dialoge öffnen), weltdaten.ts, regeln/abwesenheit.ts,
 * regeln/ortstreue.ts, regeln/herausforderer.ts.
 */
import { fahreNach } from "./fahrt";
import { useRef, useState } from "react";
import { ambroseSprichtJetzt } from "../regeln/abwesenheit";
import { ANGESPROCHEN } from "../regeln/ansprechen";
import { NIEMAND_DA } from "../regeln/brauchtfigur";
import { ausloeserfigur, figureigenschaften, ortsvariablen } from "../regeln/ortstreue";
import { WERTUNG_OHNE } from "../regeln/gegnerstaerke";
import { herausfordererVariablen } from "../regeln/herausforderer";
import { ansprechenAmTag, tagDesGeraets } from "../regeln/tagesgegner";
import { variablenAusBesitz } from "../regeln/dialogvariablen";
import { buchraetselVariablen } from "../regeln/buchraetsel";
import { beginntBeimHineingehen } from "../regeln/hineingehen";
import { meldetBeimBeruehren } from "../regeln/ortsereignis";
import { stundeJetzt } from "../regeln/spieluhr";
import { ankunftNachher } from "./eingang";
import { tSpiel } from "../texte/texte";
import { statistenzeiten } from "./statistenzeiten";
import { geladeneAblaeufe } from "./tagesaufstellung";
import { fehlende, fehlvariablen } from "./wiederda";
import { szeneAus, type Oberweltkern } from "./kern";
import type { SprechblasenInhalt } from "./Sprechblase";
import type { Ausloesertreffer } from "./szene";
import type { Dialoge } from "./useDialogende";
import { ausloeserFuer, figurZu, sprechblaseFuer } from "./weltdaten";
import { wendeZu } from "./zuwendungsschicht";
import { stelleVorsGesicht, trittVonBesetztemFeld } from "./heldplatz";

/** Was die Oberwelt vom Hook sieht. */
export interface Ausloeser {
  readonly treffer: Ausloesertreffer | null;
  readonly setzeTreffer: (t: Ausloesertreffer | null) => void;
  readonly sprechblase: SprechblasenInhalt | null;
  readonly schliesseSprechblase: () => void;
  /** Ein Auslöser der Karte (aus Phaser): Übergänge sofort, alles andere als Quest-Ereignis. */
  readonly beiTreffer: (t: Ausloesertreffer | null) => void;
  /** Der Aktionsknopf: Dialog des Auslösers oder der Figur öffnen, Statisten sprechen lassen. */
  readonly beiAktion: () => void;
  /** Dialog einer Figur öffnen; `vonDerFigur`: Sie hat den Helden angesprochen (useAnsprechen.ts). */
  readonly sprichFigurAn: (name: string, vonDerFigur: boolean) => void;
  /**
   * Dialog eines Auslösers öffnen, wie der Aktionsknopf; `vonSelbst`: im Vorbeigehen begonnen
   * (regeln/ortsvorbei.ts), Ink liest es als `angesprochen` (der Steg fragt dann erst nach).
   */
  readonly oeffneAusloeser: (name: string, vonSelbst: boolean) => void;
}

/**
 * Treffer, Sprechblase und Aktionsknopf über dem Kern der Oberwelt.
 * Beispiel: Held vor Coach Delgado, Aktionsknopf → oeffneDialog("maple-falls-clubraum.coach").
 * Sonderfälle: Ein Übergang wechselt erst, wenn der Held in den Durchgang geht (R060); ein
 * Übergang ohne Ziel meldet „Karte fehlt“; ein Statist sagt bei jedem Ansprechen den nächsten Satz
 * (gezählt nur in dieser Sitzung).
 */
export function useAusloeser(
  k: Oberweltkern,
  dialoge: Pick<Dialoge, "oeffneDialog" | "oeffneUebergang">,
): Ausloeser {
  const [treffer, setzeTreffer] = useState<Ausloesertreffer | null>(null);
  const [sprechblase, setzeSprechblase] = useState<SprechblasenInhalt | null>(null);
  const angesprochen = useRef(new Map<string, number>());

  /** Schreibt Dialogvariablen in den Stand, nur wenn sich eine ändert. */
  const setzeVariablen = (werte: { readonly [name: string]: boolean | string | number }) => {
    const stand = k.standRef.current;
    if (!stand) return;
    const alt = stand.dialogvariablen;
    if (Object.entries(werte).every(([n, w]) => alt[n] === w)) return;
    k.schreibe({ ...stand, dialogvariablen: { ...alt, ...werte } });
  };

  const beiTreffer = (t: Ausloesertreffer | null) => {
    setzeTreffer(t);
    if (!t) setzeSprechblase(null);
    const w = k.weltRef.current;
    const aktuell = k.standRef.current;
    if (!t || !w || !aktuell) return;
    const a = ausloeserFuer(w.ort, w.kennung, t.name);
    const uebergang = t.typ === "ausloeser" && a?.art === "uebergang";
    if (uebergang && !t.durch) return;
    // Ankunft zu Fuß (`nachher`, eingang.ts): erst wechseln, der Dialog läuft auf der Zielkarte.
    const bedingungen = { ...aktuell.dialogvariablen, ...variablenAusBesitz(aktuell) };
    if (uebergang && a.ziel && ankunftNachher(a, bedingungen)) {
      k.wechsleKarte(a.ziel.karte, a.ziel.ausloeser);
      return;
    }
    if (uebergang && a.dialog && a.ziel) {
      // Kein Gespräch mit einer Figur: Ortsvariablen wie in der Szene (regeln/ortstreue.ts).
      setzeVariablen({ ...ortsvariablen(undefined, w.stunde) });
      dialoge.oeffneUebergang(a.dialog, a.ziel, a.wenn ?? null, Boolean(a.fahrzeug));
      return;
    }
    if (uebergang) {
      // Ein Übergang ohne Ziel (etwa die Landstraße nach Cedar Creek) ist noch nicht gebaut.
      if (a.ziel && a.fahrzeug) fahreNach(k, a.ziel.karte, a.ziel.ausloeser);
      else if (a.ziel) k.wechsleKarte(a.ziel.karte, a.ziel.ausloeser);
      else k.setzeMeldung(tSpiel("oberwelt.karteFehlt", { karte: a.name }));
      return;
    }
    // Auf den Eingang zugegangen (Hotel Silicon Bay, 25.12.2026): wie der Aktionsknopf.
    if (t.typ === "ausloeser" && t.durch && beginntBeimHineingehen(a, bedingungen)) {
      oeffneAusloeser(t.name, false);
      return;
    }
    // Mit Dialog meldet erst das Öffnen (oeffneAusloeser), damit der Tagebucheintrag nach dem
    // Gesagten entsteht (regeln/ortsereignis.ts, Lockport 9.12.2026).
    if (!meldetBeimBeruehren(a)) return;
    k.melde({ art: "ort", karte: aktuell.position.karte, ausloeser: t.name }, w);
  };

  /**
   * Öffnet den Dialog einer Figur der Karte, wie der Aktionsknopf es tut; auch für das Ansprechen
   * durch die Figur (useAnsprechen.ts), damit es keinen zweiten Weg in den Dialog gibt. Die
   * Dialogvariable `angesprochen` sagt Ink, wer angefangen hat (regeln/ansprechen.ts); `amplatz`,
   * `ablauf` und `tageszeit` sagen, wo die Uhr die Figur hingestellt hat (regeln/ortstreue.ts).
   */
  const sprichFigurAn = (name: string, vonDerFigur: boolean) => {
    const welt = k.weltRef.current;
    const figur = welt ? figurZu(welt.ort, name) : undefined;
    if (!welt || !figur) return;
    // Gegner des Tages nach dem Abspann (regeln/tagesgegner.ts): Kalendertag des Geräts.
    const tag = ansprechenAmTag(
      figur.gegner,
      k.standRef.current?.dialogvariablen ?? {},
      tagDesGeraets(new Date()),
    );
    setzeVariablen({
      [ANGESPROCHEN]: vonDerFigur,
      ...ortsvariablen(figureigenschaften(welt.karte, name), welt.stunde),
      // Bots der App: Ambroses Einschätzung aus Wertung und Zahl des Bots (regeln/herausforderer.ts).
      ...herausfordererVariablen(name, k.standRef.current?.wertung ?? WERTUNG_OHNE),
      ...tag.variablen,
      // Fällige Buchrätsel (Auftrag F, regeln/buchraetsel.ts): −1 ohne Buch, Hector bietet dann nichts an.
      ...buchraetselVariablen(k.dienste.faelligeBuchraetsel),
    });
    dialoge.oeffneDialog(tag.dialog ?? figur.dialog);
  };

  /** Öffnet den Dialog eines Auslösers der Karte (Ding, kein Mensch): Ortsvariablen wie in der Szene. */
  const oeffneAusloeser = (name: string, vonSelbst: boolean) => {
    const welt = k.weltRef.current;
    const a = welt ? ausloeserFuer(welt.ort, welt.kennung, name) : undefined;
    if (!welt || !a?.dialog) return;
    // Ein Auslöser ist keine Figur am falschen Platz: Ortsvariablen wie in der Szene. Die Tageszeit
    // nach der Uhr jetzt, nicht nach dem Aufbau der Karte (Nachspiel S5, 8.12.2026: Bus „golden vom
    // Abendlicht“ um 22 Uhr, weil die Karte um 19 Uhr aufgebaut war).
    // Öffnet er den Dialog einer Figur dieser Karte, gelten ihre Ortsvariablen (amplatz, ablauf).
    const stunde = k.standRef.current ? stundeJetzt(k.standRef.current) : welt.stunde;
    const figur = ausloeserfigur(welt.ort.figuren, welt.ort.kennung, welt.karte, a.dialog);
    const eigenschaften = figur ? figureigenschaften(welt.karte, figur) : undefined;
    setzeVariablen({ [ANGESPROCHEN]: vonSelbst, ...ortsvariablen(eigenschaften, stunde) });
    const stand = k.standRef.current;
    const ablaeufe = geladeneAblaeufe();
    if (a.dialog === NIEMAND_DA && a.braucht && stand && ablaeufe) {
      const variablen = { ...stand.dialogvariablen, ...variablenAusBesitz(stand) };
      const wann = statistenzeiten(welt.karte).get(a.braucht);
      const lage = { stand, daten: welt.daten, ablaeufe, variablen };
      setzeVariablen(
        fehlvariablen(fehlende(lage, welt.ort, welt.kennung, a.braucht, stunde, wann)),
      );
    }
    k.melde({ art: "ort", karte: welt.kennung, ausloeser: name }, welt);
    dialoge.oeffneDialog(a.dialog);
  };

  const beiAktion = () => {
    const welt = k.welt;
    const stand = k.stand;
    if (!welt || !treffer) return;
    if (treffer.typ === "statist") {
      const schluessel = `${welt.kennung}.${treffer.name}`;
      const besuch = angesprochen.current.get(schluessel) ?? 0;
      angesprochen.current.set(schluessel, besuch + 1);
      const spricht = stand ? ambroseSprichtJetzt(stand.dialogvariablen) : false;
      setzeSprechblase(
        sprechblaseFuer(welt, treffer.name, besuch, stand?.held.name ?? "", spricht),
      );
      return;
    }
    if (treffer.typ === "figur") {
      // Die Angesprochene dreht sich zum Helden (Wunsch des Autors, 22.11.2026).
      const zugang = szeneAus(k.spiel)?.fuehrungszugang();
      // Vor ihr Gesicht, wenn es nah ist (heldplatz.ts, Herr Wolff 9.12.2026); sonst nie auf ihrem
      // Feld (Spieltest Akt 2: Held auf Tamsin und Big Joe). Dann dreht sie sich zum Helden.
      const name = treffer.name;
      if (zugang) {
        void stelleVorsGesicht(zugang, name).then((gegangen) => {
          if (!gegangen) trittVonBesetztemFeld(zugang);
          wendeZu(zugang, name);
        });
      }
      sprichFigurAn(name, false);
      return;
    }
    oeffneAusloeser(treffer.name, false);
  };

  return {
    treffer,
    setzeTreffer,
    sprechblase,
    schliesseSprechblase: () => setzeSprechblase(null),
    beiTreffer,
    beiAktion,
    sprichFigurAn,
    oeffneAusloeser,
  };
}
