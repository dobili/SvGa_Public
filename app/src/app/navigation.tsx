/**
 * Navigation der App: Stapel von Ansichten und Verbindung zur Zurück-Taste.
 *
 * Rolle im Gesamtbild: Alle Bildschirme rufen `navigiere` und `zurueck` aus diesem Kontext auf
 * (Konzept 6.6). Die Adresse im Browser bleibt dabei gleich.
 * Warum der „Wächter“-Eintrag im Browserverlauf: Die Zurück-Taste von Android und die
 * Wischgeste am iPhone gehen im Verlauf zurück. Damit sie die vorige Ansicht der App zeigen und
 * die App nicht verlassen, liegt immer genau ein zusätzlicher Verlaufseintrag bereit, solange
 * es in der App noch etwas zum Zurückgehen gibt.
 * Der Rahmen sichert jeden Stand als Merker (app/stapelMerker.ts, V2, Nutzungsprüfung
 * 25.10.2026), und der Anfangsstapel kann ein wiederhergestellter sein. Steht die Seite nach
 * einem Neuladen schon auf dem Wächter-Eintrag, übernimmt der Rahmen ihn, statt einen weiteren
 * anzulegen; so führt die Zurück-Taste auch nach dem Neuladen eine Ansicht zurück.
 * Offene Blätter und Fenster (app/blattstapel.ts) brauchen den Wächter ebenfalls: Die
 * Zurück-Taste schließt zuerst das oberste von ihnen und lässt die Ansicht stehen (Fehlertest f3,
 * 01.11.2026). Schließt ein Blatt auf anderem Weg und braucht sonst nichts den Wächter, geht der
 * Rahmen selbst einen Schritt im Verlauf zurück; dieses eigene Zurück übergeht er danach.
 * Ein Schritt im Verlauf ist erst mit dem „popstate“ getan. Bis dahin beginnt der Rahmen keinen
 * weiteren (`unterwegs`): Ein Doppeltipp auf „Zurück“ oder zwei Glückwunschfenster kurz
 * nacheinander gingen sonst zwei Schritte zurück und verließen die App (App-Prüfung, 22.12.2026).
 * Einen Wächter, der ein Neuladen überlebt hat, räumt der Rahmen nicht selbst ab (22.12.2026): Beim
 * Neuladen im Augenblick eines Gratulationsfensters führte „Weiter“ sonst aus der App. Dafür
 * verschluckt er auf der Startebene höchstens einmal die Zurück-Taste.
 * Abhängigkeiten: stapel.ts, stapelMerker.ts, navigationsKontext.ts, blattstapel.ts, verlassenswaechter.ts,
 * sichtbareAnsicht.ts, seitenhoehe.ts (wo eine Seite beim Öffnen steht), React.
 */
import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { abonniereBlaetter, anzahlOffenerBlaetter, schliesseOberstesBlatt } from "./blattstapel";
import { bewacheWechsel } from "./verlassenswaechter";
import { NavigationsKontext, type Navigation } from "./navigationsKontext";
import { merkeSichtbareAnsicht } from "./sichtbareAnsicht";
import { oben, schritt, type Stapel } from "./stapel";
import { useSeitenhoehe } from "./seitenhoehe";
import { sichereStapel } from "./stapelMerker";

/** Markierung des Wächter-Eintrags im Browserverlauf. */
const WAECHTER = { app: "schach-von-grund-auf", waechter: true };

/** So lange (ms) gilt ein begonnener Schritt im Verlauf höchstens als unterwegs. */
const SCHRITT_HOECHSTENS = 1000;

/** Zwei Tipps auf „Zurück“ in dieser Zeit (ms) gelten als einer. */
const DOPPELTIPP = 300;

/** Ob ein Eintrag im Browserverlauf der Wächter ist (etwa nach einem Neuladen). */
function istWaechter(zustand: unknown): boolean {
  return (
    typeof zustand === "object" &&
    zustand !== null &&
    "waechter" in zustand &&
    "app" in zustand &&
    zustand.waechter === true &&
    zustand.app === WAECHTER.app
  );
}

/**
 * Stellt die Navigation für alle Bildschirme bereit.
 * Eingaben: `anfang` liefert den ersten Stapel (einmal beim Aufbau, App.tsx), die Kinder.
 */
export function NavigationsRahmen({
  anfang,
  children,
}: {
  anfang: () => Stapel;
  children: ReactNode;
}) {
  const [stapel, ausfuehren] = useReducer(schritt, undefined, anfang);
  const blaetter = useSyncExternalStore(abonniereBlaetter, anzahlOffenerBlaetter);
  const tiefe = useRef(stapel.ansichten.length);
  const waechterAktiv = useRef(istWaechter(window.history.state));
  // Ein Wächter aus der Zeit vor dem Neuladen. Lud die Seite neu, während er gerade entstand, liegt
  // darunter nicht sicher die App; über ihn geht der Rahmen deshalb nie von sich aus zurück.
  const waechterGeerbt = useRef(istWaechter(window.history.state));
  // Ob das nächste „popstate“ vom Rahmen selbst kommt (Wächter eines Blattes abgeräumt).
  const eigenesZurueck = useRef(false);
  const blaetterVorher = useRef(0);
  // Ob das nächste „popstate“ vom Knopf „Zurück“ der App kommt (dann ohne Blätter).
  const ansichtZurueck = useRef(false);
  // Letzter Schritt zurück ohne Verlauf; ein Doppeltipp soll auch hier nur einmal zählen.
  const direktZurueck = useRef(0);
  // Beginn des laufenden Schritts im Verlauf, null ohne; endet mit „popstate“.
  const schrittSeit = useRef<number | null>(null);
  const unterwegs = useCallback(
    () => schrittSeit.current !== null && Date.now() - schrittSeit.current < SCHRITT_HOECHSTENS,
    [],
  );
  const geheImVerlaufZurueck = useCallback(() => {
    schrittSeit.current = Date.now();
    window.history.back();
  }, []);
  // Zählt nach jedem eigenen Schritt hoch, damit der Wächter danach neu geprüft wird.
  const [angekommen, melde] = useReducer((n: number) => n + 1, 0);

  const merkeHoehe = useSeitenhoehe(stapel);

  // Jeden Stand sichern (V2).
  useEffect(() => {
    sichereStapel(stapel);
    merkeSichtbareAnsicht(oben(stapel));
    tiefe.current = stapel.ansichten.length;
  }, [stapel]);

  // Wächter setzen, sobald es etwas zum Zurückgehen oder ein offenes Blatt gibt.
  useEffect(() => {
    const bedarf = stapel.ansichten.length > 1 || blaetter > 0;
    // Erst nach dem laufenden Schritt entscheiden; „popstate“ prüft dann erneut.
    if (unterwegs()) return;
    const blattGeschlossen = blaetterVorher.current > 0 && blaetter === 0;
    blaetterVorher.current = blaetter;
    if (bedarf && !waechterAktiv.current) {
      window.history.pushState(WAECHTER, "");
      waechterAktiv.current = true;
    } else if (!bedarf && waechterAktiv.current && !waechterGeerbt.current && blattGeschlossen) {
      // Das Blatt schloss über einen Knopf: Sein Wächter würde sonst ein Drücken verschlucken.
      eigenesZurueck.current = true;
      waechterAktiv.current = false;
      geheImVerlaufZurueck();
    }
  }, [stapel, blaetter, angekommen, unterwegs, geheImVerlaufZurueck]);

  // Zurück-Taste: Der Browser hat den Wächter verlassen; die App schließt das oberste Blatt
  // oder geht eine Ansicht zurück.
  useEffect(() => {
    const beiZurueck = () => {
      waechterAktiv.current = false;
      waechterGeerbt.current = false;
      schrittSeit.current = null;
      melde();
      if (eigenesZurueck.current) {
        eigenesZurueck.current = false;
        return;
      }
      const knopf = ansichtZurueck.current;
      ansichtZurueck.current = false;
      if (!knopf && schliesseOberstesBlatt()) return;
      if (tiefe.current > 1) {
        ausfuehren({ art: "zurueck" });
      }
    };
    window.addEventListener("popstate", beiZurueck);
    return () => window.removeEventListener("popstate", beiZurueck);
  }, []);

  const zurueck = useCallback(() => {
    // Der Knopf in der App geht denselben Weg wie die Zurück-Taste, damit der Verlauf stimmt.
    // Er meint die Ansicht, nicht ein offenes Blatt (etwa „Löschen“ im Blatt einer Variante,
    // das danach zur Liste zurückgeht); deshalb überspringt das folgende popstate die Blätter.
    if (ansichtZurueck.current && unterwegs()) return;
    if (waechterAktiv.current && !waechterGeerbt.current && tiefe.current > 1) {
      ansichtZurueck.current = true;
      geheImVerlaufZurueck();
    } else if (Date.now() - direktZurueck.current > DOPPELTIPP) {
      direktZurueck.current = Date.now();
      ausfuehren({ art: "zurueck" });
    }
  }, [unterwegs, geheImVerlaufZurueck]);

  const wert = useMemo<Navigation>(
    () => ({
      stapel,
      ansicht: oben(stapel),
      navigiere: (ansicht) => {
        merkeHoehe();
        ausfuehren({ art: "navigiere", ansicht });
      },
      ersetze: (ansicht) => ausfuehren({ art: "ersetze", ansicht }),
      zurueck,
      wechsleBereich: (bereich) => bewacheWechsel(() => ausfuehren({ art: "bereich", bereich })),
    }),
    [stapel, zurueck, merkeHoehe],
  );
  return <NavigationsKontext.Provider value={wert}>{children}</NavigationsKontext.Provider>;
}
