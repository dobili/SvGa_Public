/**
 * Bühnenregie der Oberwelt (Atmosphäre T6 und T9): wendet die Bühnenanweisungen jeder
 * Dialogzeile auf die Karte an und stellt am Dialogende das Licht der Karte wieder her.
 *
 * Rolle im Gesamtbild: Oberwelt.tsx gibt `zeile` und `ende` an den Dialog weiter. Die Anweisungen
 * liest buehne.ts, das Blenden der Figuren macht figurblende.ts, das Licht die Tönungsschicht der
 * Szene (mit zwei Sekunden Umblenden). Geführte Wege (`#gehe`, `#stelle`, gefuehrterweg.ts) gehen
 * an die Szene; solange einer läuft, meldet `laeuft` dem Dialog, dass er warten soll. `#uhr:abend`
 * oder `#uhr:22` stellt die Spieluhr (Geschichte geht vor, regeln/spieluhr.ts); am Dialogende gilt
 * dann das Licht der neuen Zeit. Spricht der Geist und steht er nicht auf der Karte, erscheint er
 * als Begleiter neben dem Helden und blendet am Dialogende aus (begleiterschicht.ts).
 * `#schwenk:ZIEL` (26.11.2026, schwenk.ts) fährt die Kamera zu dem, was die Zeile beschreibt; der
 * Held bleibt stehen. Jede neue Zeile lässt einen laufenden Schwenk ans Ziel springen; `#gehe`,
 * `#stelle` und das Dialogende holen die Kamera zum Helden zurück, außer die Zeile hat selbst ein
 * `#schwenk` (Vorrang). Wartet die Zeile auf eine gehende Figur, begleitet die Kamera sie bis zur
 * Ankunft und kehrt dann zum Helden zurück (Vorschlag des Autors, 3.12.2026, begleitkamera.ts).
 * `#fahrzeug:ROUTE>ankunft|abfahrt` (12.12.2026, fahrzeugregie.ts) lässt ein Fahrzeug ankommen
 * oder abfahren, mit Figuren, die aus- oder einsteigen; der Dialog wartet auf Ankunft und
 * Einsteigen, die Abfahrt kommt mit der nächsten Zeile oder dem Dialogende (loeseAbfahrt).
 * `#moebel:NAME` zeigt ein vorbereitetes Ding mit der Zeile, die es nennt (sofortmoebel.ts).
 * Abhängigkeiten: kern.ts, buehne.ts, figurblende.ts, gefuehrterweg.ts, fuehrungsschicht.ts,
 * begleiterschicht.ts, schwenkschicht.ts, regeln/begleiter.ts.
 */
import { useEffect, useRef, useState } from "react";
import { durchblickDer } from "./durchblickschicht";
import { zeigeSofortmoebel } from "./sofortmoebel";
import { fuehre } from "./fuehrungsschicht";
import { wennSzeneBereit } from "./szenebereit";
import { stehAuf, stelle } from "./stellschicht";
import { wendeSprecherZu, wendeZurueck } from "./zuwendungsschicht";
import { stellauftrag, wegauftraege, WEGTRENNER, type Stellauftrag } from "./gefuehrterweg";
import { merkeBewegte } from "./figurlagenschicht";
import { buehnenanweisung } from "./buehne";
import { blendeFigur } from "./figurblende";
import { szeneAus, type Oberweltkern } from "./kern";
import { zeigeKartenteilchen, zeigeTeilchen } from "./teilchen";
import { spielminuteJetzt, uhrNachAngabe } from "../regeln/spieluhr";
import { lichtJetzt } from "./uhrtoenung";
import { lichtAus } from "./toenung";
import { verabschiedeBegleiter, zeigeBegleiter } from "./begleiterschicht";
import { begleiterErscheint, geistDerZeile } from "../regeln/begleiter";
import { geistsprecher } from "../regeln/geist";
import { geistUnsichtbar } from "../regeln/abwesenheit";
import { setzeFahrt } from "./schwenkfahrt";
import { setzeImGespraech } from "./gespraechsruhe";
import {
  begleiteFigur,
  figurlage,
  schwenkAmZiel,
  schwenkeKamera,
  schwenkeZurueck,
  schwenkeZuPunkt,
  schwenkpunkt,
} from "./schwenkschicht";
import { dialoglage, ruhig } from "./dialoglage";
import { begleitfigur } from "./begleitkamera";
import { fahrzeugauftrag } from "./fahrzeugauftrag";
import { fahrzeugkamera, type Fahrzeugkamera } from "./fahrzeugkamera";
import { Buehnensperre, WEG_HOECHSTENS_MS } from "./buehnensperre";
import { brichAnkunftAb, fahrzeugfahrt, loeseAbfahrt, zeigeHeldWieder } from "./fahrzeugregie";
import type { Fuehrungszugang } from "./fuehrungsschicht";

/** So viele Bilder wartet ein Schwenk höchstens auf die Szene (gut eine Sekunde). */
const SCHWENK_WARTEBILDER = 90;

/**
 * Kamera zur Zeile: Ein laufender Schwenk springt ans Ziel; wer geht, wird wieder verfolgt; ein
 * Schwenk-Tag fährt zum Ziel, sobald das Fenster der Zeile steht (es verdeckt den unteren Rand); die
 * Zeile selbst erscheint erst am Ziel (schwenkschicht.ts, Speicher der Fahrt).
 * Die erste Zeile eines Eingangs kommt, bevor die neue Karte ihren Helden aufgestellt hat; dann
 * wartet der Schwenk Bild für Bild auf den Zugang der Szene (höchstens SCHWENK_WARTEBILDER).
 */
function schwenkeZurZeile(
  zugang: () => Fuehrungszugang | null,
  tags: Readonly<Record<string, string>>,
): void {
  const jetzt = zugang();
  if (jetzt) schwenkAmZiel(jetzt);
  // Ein `#schwenk` der Zeile hat Vorrang, auch wenn jemand geht (Vorschlag des Autors, 3.12.2026).
  if ((tags.gehe !== undefined || tags.stelle !== undefined) && tags.schwenk === undefined) {
    if (jetzt) schwenkeZurueck(jetzt, ruhig());
    return;
  }
  const ziel = tags.schwenk;
  if (ziel === undefined) return;
  // Die Zeile wartet von Anfang an (kein kurzes Aufblitzen vor der Fahrt), außer bei ruhiger Bewegung.
  if (!ruhig()) setzeFahrt(true);
  let bilder = 0;
  const versuche = () => {
    const z = zugang();
    const ergebnis = z ? schwenkeKamera(z, ziel, dialoglage(), ruhig()) : "wartet";
    if (ergebnis === "faehrt") return;
    if (ergebnis === "wartet" && ++bilder < SCHWENK_WARTEBILDER) {
      requestAnimationFrame(versuche);
      return;
    }
    setzeFahrt(false); // Ziel unbekannt oder Szene zu lange nicht bereit: die Zeile kommt gleich.
  };
  requestAnimationFrame(versuche);
}

/** Rückrufe für den Dialog. */
export interface Buehne {
  /** Eine neue Zeile mit ihren Tags. */
  readonly zeile: (tags: Readonly<Record<string, string>>) => void;
  /** Der Dialog ist zu Ende: Licht der Karte zurück. */
  readonly ende: () => void;
  /** Läuft gerade ein geführter Weg? Dann wartet der Dialog („Weiter“ und Wahlen gesperrt). */
  readonly laeuft: boolean;
  /** Beim Warten auf ein ankommendes Fahrzeug: lässt es weiterfahren (Knopf „Abbrechen“). */
  readonly abbrechen?: () => void;
}

/** Die Bühnenregie für den Kern der Oberwelt. Eingabe: Kern. Ausgabe: Rückrufe für den Dialog. */
export function useBuehne(k: Oberweltkern): Buehne {
  // Hat der Dialog das Licht verändert? Nur dann wird es am Ende zurückgestellt.
  const lichtGeaendert = useRef(false);
  const teilchenGeaendert = useRef(false);
  const uhrGeaendert = useRef(false);
  /** `#uhr:abend` oder `#uhr:22`: Die Geschichte stellt die Spieluhr (regeln/spieluhr.ts). */
  const stelleUhr = (angabe: string | undefined) => {
    const aktuell = k.standRef.current;
    if (!angabe || !aktuell) return;
    const neu = uhrNachAngabe(spielminuteJetzt(aktuell), angabe);
    if (neu === null || neu === aktuell.spieluhr) return;
    k.schreibe({ ...aktuell, spieluhr: neu });
    uhrGeaendert.current = true;
  };
  const [laeuft, setzeLaeuft] = useState(false);
  // Wege, Fahrten, Warten auf die Szene: „Weiter“ erst, wenn alles fertig ist (buehnensperre.ts).
  const [sperre] = useState(() => new Buehnensperre(setzeLaeuft));
  // Warten auf ein ankommendes Fahrzeug (Befund 8 des Autors, 14.12.2026): „Abbrechen“ im Dialog.
  const [wartendeRoute, setzeWartendeRoute] = useState<string | null>(null);
  // Kamera der laufenden Story-Fahrt (fahrzeugkamera.ts); endet mit der Zeile.
  const fahrtkamera = useRef<Fahrzeugkamera | null>(null);
  // Wen dieses Gespräch versetzt hat (#stelle: Auftrag, #gehe: null); am Ende gemerkt (figurlagen.ts).
  const bewegt = useRef(new Map<string, Stellauftrag | null>());
  // `#erinnerung` bis `#erinnerung:aus` im Dialog: Dort lebt Ambrose, kein Begleiter. Ohne Tag gilt
  // die Karte; `#erinnerung:aus` beendet auch eine Erinnerungskarte (Siedlung, 9.12.2026).
  const erinnerung = useRef<boolean | null>(null);
  /**
   * Der Geist spricht und steht nicht auf der Karte: Er erscheint neben dem Helden. `#geist:NAME`
   * zeigt ihn auch in einer Erzählzeile, die ihn als anwesend beschreibt („Am Bug steht Ambrose“;
   * Spieltest Akt 3, Szene 165: Ambrose war auf der ganzen Fähre nicht zu sehen).
   */
  const begleite = (tags: Readonly<Record<string, string>>) => {
    if (tags.erinnerung !== undefined) erinnerung.current = tags.erinnerung !== "aus";
    const szene = szeneAus(k.spiel);
    const zugang = szene?.fuehrungszugang();
    const welt = k.weltRef.current;
    if (!szene || !zugang || !welt) return;
    const geister = geistsprecher(welt.daten.orte);
    const wer = geistDerZeile(tags, geister);
    if (!wer) return;
    const lage = {
      sprecher: wer,
      geister,
      erinnerung: erinnerung.current ?? welt.erinnerung,
      // `#geist` geht vor (Spieltest S5 Akt 3, 9.12.2026): Im Canyon spricht Ambrose vor der
      // Versöhnung 14 Zeilen und war trotz `#geist:ambrose` unsichtbar (Tiefpunkt).
      nichtDa:
        tags.geist === undefined && geistUnsichtbar(k.standRef.current?.dialogvariablen ?? {}),
      aufKarte: szene.children.getByName(wer) !== null,
    };
    if (begleiterErscheint(lage)) zeigeBegleiter(zugang, wer, szene.position().richtung);
  };
  /**
   * Versetzen sofort, dann alle Wege der Zeile zugleich; der Dialog wartet auf den letzten (nicht
   * auf Wege mit `>nebenbei`, gefuehrterweg.ts).
   */
  const gehe = (tags: Readonly<Record<string, string>>): void => {
    if (tags.stelle === undefined && tags.gehe === undefined) return;
    const zugang = szeneAus(k.spiel)?.fuehrungszugang();
    // Mehrere `#stelle` einer Zeile kommen mit „;“ verbunden (geschichte.ts, tagsAus; S2, 9.12.2026).
    for (const teil of (tags.stelle ?? "").split(WEGTRENNER)) {
      const versetzen = stellauftrag(teil);
      if (versetzen) bewegt.current.set(versetzen.wer, versetzen);
      if (zugang && versetzen) stelle(zugang, versetzen);
    }
    const wege = wegauftraege(tags.gehe);
    for (const w of wege) bewegt.current.set(w.wer, null);
    // Ohne Zugang (keine Szene) ging die Anweisung früher still verloren (Durchlauf eilig, 9.12.2026).
    if (!zugang) console.warn("Bühne ohne Szene, Anweisung entfällt:", tags.stelle ?? tags.gehe);
    if (!zugang || wege.length === 0) return;
    const angekommen = sperre.beginne(WEG_HOECHSTENS_MS);
    const fertig = Promise.all(
      wege.map((w) => (w.nebenbei ? void fuehre(zugang, w) : fuehre(zugang, w))),
    );
    // Wartet die Zeile auf eine gehende Figur, begleitet die Kamera sie (begleitkamera.ts).
    const held = { x: zugang.held.x, y: zugang.held.y };
    const lage = (n: string) => figurlage(zugang, n);
    // Kommt mit derselben Zeile ein Fahrzeug, gehört die Kamera ihm (fahrzeugkamera.ts).
    const andere = tags.schwenk !== undefined || fahrzeugauftrag(tags.fahrzeug)?.art === "ankunft";
    const name = begleitfigur(wege, andere, lage, held, tags.sprecher);
    // Nur Wege nebenbei: Die Kamera bleibt bei der Figur, bis die nächste Zeile oder das Ende kommt.
    const zurueck = name !== null && wege.some((w) => !w.nebenbei);
    if (name) begleiteFigur(zugang, name, dialoglage(), ruhig());
    // Gleich sichern: Die Szene nennt mitten im Weg schon das Ziel als Position. Wer jetzt neu
    // lädt, steht danach dort (ein Neuladen sichert die Sitzung nicht zuverlässig, useWeltladen.ts).
    const aktuell = k.standRef.current;
    if (aktuell) k.schreibe({ ...aktuell, position: k.position(aktuell) });
    void fertig.then(() => {
      angekommen();
      if (zurueck) schwenkeZurueck(zugang, ruhig());
    });
  };
  /** `#fahrzeug:ROUTE>ankunft|abfahrt` (fahrzeugregie.ts): Der Dialog wartet auf die Fahrt. */
  const fahre = (wert: string | undefined, schwenk: string | undefined): void => {
    if (wert === undefined) return;
    const szene = szeneAus(k.spiel);
    const zugang = szene?.fuehrungszugang();
    const auftrag = fahrzeugauftrag(wert);
    if (!szene || !zugang || !auftrag) return void console.warn("Story-Fahrt entfällt:", wert);
    const gefahren = sperre.beginne();
    // „Abbrechen“ nur bei selbst gewählten Fahrten (`>abbrechbar`), nie bei Story-Ankünften.
    if (auftrag.abbrechbar) setzeWartendeRoute(auftrag.route);
    // `>abfahrt`: Steht das Fahrzeug außer Bild und schwenkt die Zeile nicht selbst, fährt die
    // Kamera hin (Vorgabe S2, 22.12.2026); zurück wie nach jedem Schwenk am Dialogende.
    const zeige =
      schwenk === undefined
        ? (p: { x: number; y: number }) => schwenkeZuPunkt(zugang, p, dialoglage(), ruhig())
        : undefined;
    // Wartet die Zeile auf ein Fahrzeug, begleitet die Kamera es bis zum Halt (23.12.2026).
    const ziel = schwenk === undefined ? null : schwenkpunkt(zugang, schwenk);
    const kamera =
      schwenk === undefined || ziel
        ? fahrzeugkamera(zugang, dialoglage, ruhig(), { schwenk: ziel })
        : undefined;
    fahrtkamera.current = kamera ?? null;
    void fahrzeugfahrt(szene, zugang, auftrag, zeige, kamera).then(() => {
      gefahren();
      setzeWartendeRoute(null);
    });
  };
  const abbrechen = () => {
    const szene = szeneAus(k.spiel);
    if (szene && wartendeRoute) brichAnkunftAb(szene, wartendeRoute);
    setzeWartendeRoute(null);
  };
  // Probe (tests/durchlauf/verkehrsfoto.spec.ts, VERKEHR_TAGS): dieselbe Fahrt wie aus dem Dialog.
  useEffect(() => {
    const probe = globalThis as { __verkehrSofort?: boolean; __fahre?: typeof fahre };
    if (probe.__verkehrSofort) probe.__fahre = fahre;
  });
  /**
   * Eine Zeile erst, wenn die Szene der neuen Karte steht (Durchläufe Akt 4 und eilig, 9.12.2026:
   * nach einer Reise gingen `#gehe`, `#stelle` und `#schwenk` der ersten Zeile verloren, der Text
   * stand leer). So lange wartet die Zeile, „Weiter“ ist gesperrt (szenebereit.ts).
   */
  const zeile = (tags: Readonly<Record<string, string>>): void => {
    let bereit: (() => void) | null = null;
    const sofort = wennSzeneBereit(k.spiel.current, () => {
      spieleZeile(tags); // erst die Sperren der Zeile, dann die des Wartens: kein Aufblitzen
      bereit?.();
    });
    if (!sofort) bereit = sperre.beginne();
  };
  const spieleZeile = (tags: Readonly<Record<string, string>>): void => {
    // Wer in der Zeile davor eingestiegen ist, fährt jetzt ab (fahrzeugregie.ts, ohne Warten).
    loeseAbfahrt();
    fahrtkamera.current?.beende();
    const szene = szeneAus(k.spiel);
    if (!szene) return;
    setzeImGespraech(szene, true); // Begleiter steigen vom Rad (gespraechsruhe.ts)
    const anweisung = buehnenanweisung(tags);
    if (anweisung.licht !== undefined) {
      // Sofort: Die Zeile erzählt das Licht, sie soll es auch zeigen (toenungsschicht.ts).
      szene.setzeToenung(lichtAus(anweisung.licht), true);
      lichtGeaendert.current = true;
    }
    if (anweisung.teilchen !== undefined) {
      zeigeTeilchen(szene, anweisung.teilchen);
      teilchenGeaendert.current = true;
    }
    // Ausblenden trifft auch den Geist neben dem Helden (begleiterschicht.ts), der keine Figur
    // der Karte ist: Ambrose geht beim Abschied mitten im Gespräch (`#figur:ambrose:aus`).
    const figur = anweisung.figur;
    const geblendet = figur ? blendeFigur(szene, figur.name, figur.deckkraft) : true;
    if (figur && !geblendet && figur.deckkraft === 0) verabschiedeBegleiter(szene, figur.name);
    // `#erscheint` mit Sprecher, der nicht auf der Karte steht: Er erscheint im Bild (R8,
    // Spieltest einstieg: Ambrose blieb auf dem Dachboden unsichtbar, als der Text ihn zeigte).
    if (tags.erscheint && tags.sprecher) szene.erscheine(tags.sprecher);
    // Wer spricht und auf der Karte steht, schaut den Helden an (zuwendungsschicht.ts).
    const zugang = szene.fuehrungszugang();
    if (zugang && tags.sprecher) wendeSprecherZu(zugang, tags.sprecher, k.weltRef.current?.ort);
    // Wer spricht, verschwindet nicht unter einer Krone (durchblickschicht.ts, Spieltest P6).
    if (tags.sprecher) durchblickDer(szene)?.beteilige(tags.sprecher);
    schwenkeZurZeile(() => szeneAus(k.spiel)?.fuehrungszugang() ?? null, tags);
    // Erst der Geist neben dem Helden, dann die Wege: `#gehe:ambrose>…` braucht ihn schon.
    begleite(tags);
    gehe(tags);
    fahre(tags.fahrzeug, tags.schwenk);
    zeigeSofortmoebel(szene, tags.moebel);
    stelleUhr(tags.uhr);
    // Licht folgt der neuen Uhr gleich, nicht erst am Ende des Gesprächs (Spieltest Akt 2,
    // 8.12.2026 abends, Bündel I: nach dem Sprung auf 9 Uhr war die Haltestelle noch dunkel).
    const welt = k.weltRef.current;
    const stand = k.standRef.current;
    if (
      tags.uhr !== undefined &&
      anweisung.licht === undefined &&
      uhrGeaendert.current &&
      welt &&
      stand
    )
      k.zeigeToenung(lichtJetzt(welt, stand));
  };
  return {
    laeuft,
    abbrechen: wartendeRoute ? abbrechen : undefined,
    zeile,
    ende: () => {
      const szene = szeneAus(k.spiel);
      const zugang = szene?.fuehrungszugang();
      const karte = k.weltRef.current?.kennung;
      if (zugang && karte) merkeBewegte(zugang, karte, bewegt.current);
      bewegt.current = new Map();
      if (zugang) stehAuf(zugang);
      sperre.leere();
      fahrtkamera.current?.beende();
      loeseAbfahrt(); // eingestiegen in der letzten Zeile: das Fahrzeug fährt jetzt ab
      if (zugang) zeigeHeldWieder(zugang); // eingestiegen, aber keine Reise (fahrzeugregie.ts)
      if (zugang) wendeZurueck(zugang);
      if (zugang) schwenkeZurueck(zugang, ruhig());
      setzeFahrt(false);
      if (szene) verabschiedeBegleiter(szene);
      if (szene) setzeImGespraech(szene, false);
      if (szene) durchblickDer(szene)?.entlasse();
      erinnerung.current = null;
      if (teilchenGeaendert.current && szene) zeigeKartenteilchen(szene);
      teilchenGeaendert.current = false;
      // Hat die Geschichte die Uhr gestellt, gilt danach das Licht der neuen Zeit (uhrtoenung.ts).
      const welt = k.weltRef.current;
      const stand = k.standRef.current;
      if (uhrGeaendert.current && welt && stand) {
        uhrGeaendert.current = lichtGeaendert.current = false;
        k.zeigeToenung(lichtJetzt(welt, stand));
        return;
      }
      if (!lichtGeaendert.current) return;
      lichtGeaendert.current = false;
      szene?.setzeToenung(k.licht);
    },
  };
}
