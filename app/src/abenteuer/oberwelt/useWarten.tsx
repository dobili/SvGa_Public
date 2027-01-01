/**
 * Warten und Ausruhen (Spieluhr, Wunsch des Autors, 22.11.2026): Tippen auf den
 * Sonnenstand oben öffnet das Zeitfenster (seit 28.12.2026, vorher im Spielmenü): „Warten …“ eine oder zwei Stunden (Wunsch des Autors, 25.12.2026) oder bis Morgen, Mittag, Abend oder Nacht; in der Welt an einer Bank „Ausruhen“ (dieselbe Wahl) und am
 * eigenen Bett „Schlafen bis morgen“. Geht nur in freier Oberwelt.
 *
 * Ablauf: Die Uhr springt auf die nächste solche Zeit (nie zurück, regeln/spieluhr.ts), dazu
 * läuft der Zeitraffer (oberwelt/Zeitraffer.tsx, seit 25.11.2026 statt der stehenden Abblende
 * mit Uhrsymbol): Sonne oder Mond über dem Horizont, Uhrzeiger zur Zielzeit, Tippen überspringt.
 * Mitten darin wird die Karte neu aufgestellt (kern.stelleNeuAuf): Statisten und Tönung nach der
 * neuen Zeit, der Held bleibt, wo er steht.
 * Rolle im Gesamtbild: Teil von oberwelt/Oberwelt.tsx; ob die Welt frei ist, meldet es über wartewunsch.ts.
 * Abhängigkeiten: kern.ts, ruheplatz.ts, wartewunsch.ts, regeln/spieluhr.ts, texte/texte.ts.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { bettszene } from "../regeln/bettszene";
import { nachWarten, spielminuteJetzt } from "../regeln/spieluhr";
import { tSpiel } from "../texte/texte";
import { naechsterAufbauOhneAuftritt } from "./auftrittsgedaechtnis";
import { szeneAus, type Oberweltkern } from "./kern";
import { ruheplatz, type Ruhe } from "./ruheplatz";
import { KACHEL } from "./szene";
import { geladeneAblaeufe } from "./tagesaufstellung";
import { Warteauswahl } from "./Warteauswahl";
import { Zeitraffer } from "./Zeitraffer";
import { meldeWartelage, type Warteziel } from "./wartewunsch";
import { zielruhe } from "./zielruhe";

/** So oft fragt der Ruheplatz nach der Lage des Helden. */
const RUHE_TAKT_MS = 400;

/** Was die Oberwelt vom Warten braucht. */
export interface Warten {
  /** Aktion an einem Ruheplatz (Text und Tun), sonst null. */
  readonly ruhe: { readonly text: string; readonly tu: () => void } | null;
  /** Abblende und Auswahl, über der Welt zu zeichnen. */
  readonly element: ReactNode;
  /** Läuft gerade eine Abblende oder steht die Auswahl? Dann ist die Welt nicht frei. */
  readonly offen: boolean;
  /** Öffnet das Zeitfenster (Sonnenstand in der Kopfleiste). */
  readonly oeffne: () => void;
}

/**
 * Hängt das Warten an die Oberwelt. Eingaben: Kern, ob die Welt frei ist, und wie ein Dialog
 * aufgeht (für Szenen, die im Bett beginnen, regeln/bettszene.ts).
 * Beispiel: Zeitfenster „bis Nacht“ um 14 Uhr → Abblende, Uhr 22 Uhr, Karte mit Nachtstatisten.
 */
export function useWarten(
  k: Oberweltkern,
  frei: boolean,
  oeffneDialog: (knoten: string) => void,
): Warten {
  // Laufender Zeitraffer: Spielminuten vorher und nachher, Schlafen oder Warten.
  const [raffer, setzeRaffer] = useState<{
    von: number;
    nach: number;
    schlafen: boolean;
  } | null>(null);
  const abblende = raffer !== null;
  const [auswahl, setzeAuswahl] = useState(false);
  const [ruheart, setzeRuheart] = useState<Ruhe | null>(null);
  const kRef = useRef(k);
  useEffect(() => {
    kRef.current = k;
  });
  // Gespeichert wird sofort; der Zeitraffer stellt die Karte erst neu auf, wenn das Schreiben fertig ist.
  const geschrieben = useRef<Promise<void>>(Promise.resolve());
  const warteBis = (ziel: Warteziel, schlafen = false) => {
    const kern = kRef.current;
    const stand = kern.standRef.current;
    if (!stand) return;
    setzeAuswahl(false);
    const von = spielminuteJetzt(stand);
    const nach = nachWarten(von, ziel);
    const neu = { ...stand, position: kern.position(stand), spieluhr: nach };
    kern.merke(neu);
    geschrieben.current = kern.dienste.schreibeStand(neu);
    setzeRaffer({ von, nach, schlafen });
  };
  const stelleNeuAuf = () => {
    // Nach Stunden sind neue Figuren einfach da, ohne Auftritt (auftrittsgedaechtnis.ts).
    void geschrieben.current.then(() => {
      naechsterAufbauOhneAuftritt();
      kRef.current.stelleNeuAuf();
    });
  };
  // Steht eine Szene im Bett aus (erste Nacht), beginnt sie statt des Schlafs bis morgen.
  const schlafen = () => {
    const szene = bettszene(kRef.current.standRef.current?.dialogvariablen ?? {});
    if (szene) oeffneDialog(szene);
    else warteBis("morgen", true);
  };
  const stand = k.stand;
  const moeglich = frei && !abblende && !auswahl;
  const daten = k.welt?.daten;
  const ruht = stand && daten ? zielruhe(stand, daten, geladeneAblaeufe()) : null;
  useEffect(() => {
    meldeWartelage(stand ? { moeglich } : null);
  }, [moeglich, stand]);
  useEffect(() => {
    // Außerhalb der Oberwelt gibt es nichts zu sichern.
    return () => meldeWartelage(null);
  }, []);
  useEffect(() => {
    const takt = window.setInterval(() => {
      const kern = kRef.current;
      const szene = szeneAus(kern.spiel);
      const welt = kern.weltRef.current;
      setzeRuheart(
        szene && welt ? ruheplatz(welt.moebel, welt.kennung, szene.position(), KACHEL) : null,
      );
    }, RUHE_TAKT_MS);
    return () => window.clearInterval(takt);
  }, []);
  const ruhe =
    ruheart && moeglich
      ? {
          text: tSpiel(`oberwelt.aktion.${ruheart}`),
          tu: () => (ruheart === "schlafen" ? schlafen() : setzeAuswahl(true)),
        }
      : null;
  const element = (
    <>
      {auswahl && stand && (
        <Warteauswahl
          spielminute={spielminuteJetzt(stand)}
          moeglich={frei && !abblende}
          ruht={ruht}
          beiZiel={warteBis}
          beiAbbruch={() => setzeAuswahl(false)}
        />
      )}
      {raffer && (
        <Zeitraffer
          von={raffer.von}
          nach={raffer.nach}
          schlafen={raffer.schlafen}
          beiNeuaufbau={stelleNeuAuf}
          beiEnde={() => setzeRaffer(null)}
        />
      )}
    </>
  );
  return { ruhe, element, offen: abblende || auswahl, oeffne: () => setzeAuswahl(true) };
}
