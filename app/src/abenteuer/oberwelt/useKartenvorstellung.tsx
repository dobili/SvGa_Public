/**
 * Neue Karte einblenden (Wunsch des Autors, 7.12.2026): Bekommt der Held eine Kartensorte zum
 * ersten Mal (im Dialog, im Laden, als Belohnung), erscheint sie einmal groß mit „Neue Karte“,
 * Spruch und Ambroses kurzer Erklärung. „Erklären“ öffnet seine ausführliche Kartenlehre
 * (anbindung/Kartenlehre.tsx); danach gilt sie als gelesen und kommt beim ersten Ausspielen nicht
 * noch einmal.
 *
 * Rolle im Gesamtbild: Teil von oberwelt/Oberwelt.tsx. Die Einblendung wartet, bis die Welt frei
 * ist (kein Gespräch, keine Ergebniskarte, kein Laden): Karten aus einem Dialog erscheinen also
 * gleich nach dessen Ende. Folgt auf das Gespräch die Kartenwahl einer Partie, kommt die Vorstellung davor
 * (S2, 25.12.2026: Den Fingerzeig konnte man wählen, bevor er erklärt war). Solange sie offen ist, zählt sie als Fenster (der Held steht).
 * Abhängigkeiten: regeln/kartenvorstellung.ts, regeln/kartenlehre.ts, regeln/abwesenheit.ts,
 * anbindung/Kartenblick.tsx, anbindung/Kartenlehre.tsx.
 */
import { useEffect, useState, type ReactNode } from "react";
import { Kartenblick } from "../anbindung/Kartenblick";
import { Kartenlehre } from "../anbindung/Kartenlehre";
import { ambroseNichtDa } from "../regeln/abwesenheit";
import { mitErklaerterKarte, mitLanghinweis } from "../regeln/kartenlehre";
import { mitAltbestand, mitVorgestellterKarte, neueKarten } from "../regeln/kartenvorstellung";
import type { Kartensorte } from "../schnittstelle/karten";
import { tSpiel } from "../texte/texte";
import type { Oberweltkern } from "./kern";

/**
 * So lange muss die Welt ununterbrochen frei sein, bevor die Karte erscheint. Warum: Nach einer
 * Ergebniskarte öffnet das Gespräch danach erst im nächsten Durchgang; ohne Wartezeit drängte
 * sich die Karte davor (Oberflächentest „vom Dachboden in die erste Partie“, 7.12.2026).
 */
const RUHE_MS = 600;

/** Was die Oberwelt von der Vorstellung braucht. */
export interface Kartenvorstellung {
  /** Ist gerade eine neue Karte (oder ihre Lehre) offen? */
  readonly offen: boolean;
  /** Das Fenster, oder null. */
  readonly fenster: ReactNode;
}

/** Die Sorte zu einer Kennung aus den Spieldaten der Welt. */
function sorteVon(k: Oberweltkern, kennung: string | null): Kartensorte | null {
  if (!kennung) return null;
  const sorten = (k.welt?.daten.karten ?? []) as unknown as readonly Kartensorte[];
  return sorten.find((s) => s.kennung === kennung) ?? null;
}

/**
 * Die Vorstellung neuer Karten. Eingaben: Kern der Oberwelt, ob die Welt frei ist, ob gerade die
 * Kartenwahl einer Partie ansteht (dann sofort).
 * Beispiel: Jo gibt im Gespräch den „Fingerzeig“ (Ink `gibKarte`) → nach dem Gespräch steht die
 * Karte groß da; „Erklären“ zeigt Ambroses Seiten, „Weiter“ schließt.
 * Sonderfälle: unbekannte Sorte (Paket ohne Daten) → still als vorgestellt gemerkt.
 */
export function useKartenvorstellung(
  k: Oberweltkern,
  frei: boolean,
  vorPartie = false,
): Kartenvorstellung {
  const [lehre, setzeLehre] = useState(false);
  const [ruhig, setzeRuhig] = useState(false);
  useEffect(() => {
    if (!frei) return;
    const uhr = setTimeout(() => setzeRuhig(true), RUHE_MS);
    return () => {
      clearTimeout(uhr);
      setzeRuhig(false);
    };
  }, [frei]);
  const stand = k.stand;
  // Abgeleitet statt gemerkt: Die erste neue Sorte steht da, solange die Welt sonst frei ist.
  const naechste = stand && k.welt ? (neueKarten(stand)[0] ?? null) : null;
  const sorte = sorteVon(k, naechste);
  useEffect(() => {
    // Auf dem neuesten Stand aufbauen (standRef): Andere Effekte desselben Durchgangs schreiben
    // auch (Erklärungen); mit dem alten `stand` gingen ihre Änderungen verloren.
    const jetzt = k.standRef.current ?? stand;
    if (jetzt && !jetzt.vorgestellteKarten) k.schreibe(mitAltbestand(jetzt));
    else if (jetzt && naechste && k.welt && !sorteVon(k, naechste)) {
      k.schreibe(mitVorgestellterKarte(jetzt, naechste));
    }
  }, [k, stand, naechste]);
  const jetztZeigen = vorPartie || (frei && (ruhig || lehre));
  if (!stand || !sorte || !jetztZeigen) return { offen: false, fenster: null };
  const aktuell = () => k.standRef.current ?? stand;
  const schliesse = () => {
    k.schreibe(mitVorgestellterKarte(aktuell(), sorte.kennung));
    setzeLehre(false);
  };
  const ambroseDa = !ambroseNichtDa(stand.dialogvariablen);
  const fenster = lehre ? (
    <Kartenlehre
      sorte={sorte}
      ambroseDa={ambroseDa}
      mitHinweis={mitLanghinweis(stand)}
      abschluss="fertig"
      beiEnde={(gelesen) => {
        if (gelesen) k.schreibe(mitErklaerterKarte(aktuell(), sorte.kennung));
        setzeLehre(false);
      }}
    />
  ) : (
    <Kartenblick
      sorte={sorte}
      ansicht="glanz"
      grund={null}
      spielbar
      ambroseDa={ambroseDa}
      kopf={tSpiel("karte.neu")}
      beiAusspielen={schliesse}
      beiZurueck={schliesse}
      beiErklaeren={() => setzeLehre(true)}
      aktionen={[
        {
          text: tSpiel("ergebnis.weiter"),
          an: true,
          bei: schliesse,
          testid: "abenteuer-neuekarte-weiter",
        },
      ]}
    />
  );
  return { offen: true, fenster };
}
