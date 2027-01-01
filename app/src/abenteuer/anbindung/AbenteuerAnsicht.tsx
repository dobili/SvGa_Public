/**
 * Die Hülle des Abenteuers in der App: Zusatzansicht „abenteuer“ (app/zusatzansichten.ts), im
 * Vollbild ohne Kopfzeile und Leiste der App (Entscheidung D1 des Autors, 07.11.2026).
 *
 * Rolle im Gesamtbild: Dieser kleine Teil gehört zum Kern der App. Er zeigt beim Start das
 * Startbild (Startbild.tsx) und das Hauptmenü mit den Speicherplätzen (Hauptmenue.tsx, Wunsch des
 * Autors, 27.11.2026), sonst die Startkarte (Paket laden, neues Spiel anlegen), lädt das
 * eigentliche Spiel erst dann als eigenen Baustein
 * (dynamischer Import von modul/abenteuer.tsx → assets/abenteuer-*.js, nicht vorab geladen) und
 * übergibt ihm die Dienste der App (anbindung/dienste.ts). Das Spielmenü (Knopf oben rechts) ist
 * der Rückweg in die App: „Zurück zur App“, dazu Paket löschen, Speichern und Laden (Sicherungen,
 * 28.11.2026) und „Hauptmenü“ (Schritt 8g; Spielmenue.tsx). Bei einem neuen Spiel wählt der Leser
 * Namen und Figur (Startkarte.tsx; Dokument 02: Name wählbar, Dialoge geschlechtsneutral); der
 * Rivale wird ausgelost (rivalzufall.ts); alles bleibt lokal. Name, Figur und Rivale gelten danach
 * für das ganze Spiel (Wunsch des Autors, 24.11.2026 und 28.11.2026). Nach dem Abspann beginnt
 * „Neues Spiel+“ einen neuen Platz im nächsten Durchlauf (regeln/durchlauf.ts, 5.12.2026). Das
 * Hauptmenü öffnet das Fenster „Erfolge“ (Erfolgsfenster.tsx, 6.12.2026).
 * Einstieg (27.11.2026): Ein neuer Start der App zeigt Startbild und Hauptmenü; der Rückweg aus
 * Partie, Runde und Besprechung und ein Neuladen im selben Tab führen gleich in die Welt
 * (spielsitzung.ts). Den Reiter „Abenteuer“ der App öffnet diese Ansicht.
 * Abhängigkeiten: anbindung/dienste.ts, usePaketzustand.ts, regeln/spielstand.ts, schnittstelle/modul.ts, i18n,
 * paket/paketlader.ts (Löschen), app/blattstapel.ts (Zurück-Taste schließt das Menü),
 * useSpeicherplaetze.ts, spielsitzung.ts, Hauptmenue.tsx, Startbild.tsx, ton/useTitelmusik.ts
 * (Titelmusik unter Startbild und Hauptmenü, 28.11.2026).
 * Bedienung mit dem Daumen (docs/spiel/30): Die Ansicht trägt data-steuerkreuz (rechts oder links,
 * Wahl im Spielmenü); bedienung.css legt danach Steuerkreuz, Aktionsknopf, Leiste und Menüknopf.
 */
import { useEffect, useRef, useState, type ComponentType } from "react";
import { useNavigation } from "../../app/navigationsKontext";
import { t } from "../../i18n/sprache";
import { speicherzustand } from "../../speicher/speicher";
import { ANFANGSPARTIEN } from "../../spiel/wertung";
import "../abenteuer.css";
import "../abenteuer-atmosphaere.css";
import "../spielfarben.css";
import "../bedienung.css";
import "../querformat.css";
import "../spielfenster.css";
import { useEinstellungen } from "../../app/einstellungen";
import { usePixelrahmen } from "./pixelrahmen";
import { loeschePaket } from "../paket/paketlader";
import { leererAbenteuerstand } from "../regeln/spielstand";
import { naechsterDurchlauf, type Spielpluswahl } from "../regeln/durchlauf";
import type { Appdienste } from "../schnittstelle/modul";
import { useAbenteuerton } from "../ton/useAbenteuerton";
import { useTitelmusik } from "../ton/useTitelmusik";
import { useAktton } from "../paket/aktton";
import { useSpieltexte } from "../texte/useSpieltexte";
import { nurSpiel } from "../../pwa/fassung";
import { Neuigkeitenfenster } from "../../ui/komponenten/neuigkeiten/Neuigkeitenfenster";
import { useAbenteuerstand, useAppdienste } from "./dienste";
import { Symbol } from "../ui/Symbol";
import { Spielmenue } from "./Spielmenue";
import { DatenUndRechtliches } from "./DatenUndRechtliches";
import { Erfolgsfenster } from "./Erfolgsfenster";
import { mitRechtlichem, rechtlichesBeiRueckkehr } from "./rechtlichesweg";
import { Betahinweis, Meldefenster } from "./Betahinweis";
import { NAME_HOECHSTENS, Startkarte } from "./Startkarte";
import type { Abenteuerstand, Heldfigur } from "../schnittstelle/spielstand";
import { ERSATZFIGUR } from "../regeln/heldfigur";
import { mitRivalwahl } from "../regeln/rivalform";
import { zufallsrivalin } from "./rivalzufall";
import { Ladestand } from "./Ladestand";
import { Hauptmenue } from "./Hauptmenue";
import { Startbild } from "./Startbild";
import { platzkennung } from "./speicherplaetze";
import {
  beendeSitzung,
  merkeSitzung,
  ohneHauptmenue,
  sitzungsplatz,
  startbildErlaubt,
} from "./spielsitzung";
import { useSpeicherplaetze, type Speicherplaetze } from "./useSpeicherplaetze";
import { ladeModul } from "./modulvorrat";
import { usePaketzustand, type Paketlage } from "./usePaketzustand";

/** Die Oberwelt aus dem geladenen Baustein. */
type Oberweltbaustein = ComponentType<{ readonly wert: string | null }>;

/**
 * Was die Ansicht zeigt: „einstieg“ (Paket und Speicher werden geprüft, Startkarte), „menue“
 * (Hauptmenü), „neu“ (Startkarte mit Wahl für ein neues Spiel), „welt“ (die Oberwelt).
 */
type Ansicht = "einstieg" | "menue" | "neu" | "welt";

/** Lief das Startbild in dieser Seite schon? Dann nicht noch einmal (Hauptmenü → App → zurück). */
let startbildGelaufen = false;

/** Soll beim Öffnen der Ansicht das Startbild laufen? Nur beim Start, nicht beim Rückweg ins Spiel. */
function startbildFaellig(): boolean {
  return !startbildGelaufen && sitzungsplatz() === null && !ohneHauptmenue() && startbildErlaubt();
}

/**
 * Ein neuer Spielstand aus der Wahl auf der Startkarte; Eingangswertung wie beim ersten Start,
 * der Rivale ausgelost (rivalzufall.ts).
 */
function neuerStand(dienste: Appdienste, name: string, figur: Heldfigur): Abenteuerstand {
  // Die Eingangswertung ist fest, wenn die App genug gewertete Partien hat (Architektur,
  // Abschnitt 4), sonst läuft sie noch mit.
  const spiel = speicherzustand().daten.spiel;
  const fest = spiel.wertung.length >= ANFANGSPARTIEN;
  const neu = leererAbenteuerstand(new Date(), name, dienste.wertung(), fest, figur);
  return mitRivalwahl(neu, zufallsrivalin());
}

/** Was die Ansicht nach einem Wechsel zeigt: Hauptmenü, ohne Spielstände die Wahl für ein neues. */
function ohneWelt(plaetze: number): Ansicht {
  return plaetze > 0 ? "menue" : "neu";
}

/**
 * Ansicht und Weg in die Welt: Einstieg nach der Prüfung von Paket und Speicher, Öffnen der Welt
 * mit einem Platz, Rückkehr ins Hauptmenü, wenn ein anderer Tab den Stand wechselt.
 */
function useEinstieg(
  dienste: Appdienste,
  stand: Abenteuerstand | null,
  paket: Paketlage,
  plaetze: Speicherplaetze,
) {
  const [wahl, setzeAnsicht] = useState<Ansicht>("einstieg");
  const [Oberwelt, setzeOberwelt] = useState<Oberweltbaustein | null>(null);
  // Der Platz, mit dem diese Ansicht in die Welt ging.
  const [eingetreten, setzeEingetreten] = useState<string | null>(null);
  // Läuft das Öffnen der Welt schon (der Einstieg ruft es nur einmal)?
  const oeffnet = useRef(false);
  const anzahl = plaetze.plaetze.length;

  // Ein Fehler beim Laden des Spielbausteins oder beim Löschen des Pakets (etwa ein fehlender
  // Baustein nach einem Update) zeigt die Fehlerkarte statt still nichts zu tun (Affentest).
  const meldeLadefehler = (fehler: unknown) => {
    console.warn("Schach-Abenteuer: Laden fehlgeschlagen", fehler);
    oeffnet.current = false;
    setzeAnsicht("einstieg");
    paket.setzeZustand({ art: "fehler", grund: "unbekannt" });
  };

  /** Geht mit dem gespielten Platz in die Welt: Baustein laden, Sitzung merken. */
  const oeffneWelt = (kennung: string) => {
    oeffnet.current = true;
    merkeSitzung(kennung);
    void ladeModul()
      .then((modul) => {
        modul.verbinde(dienste);
        oeffnet.current = false;
        setzeOberwelt(() => modul.Oberwelt);
        setzeEingetreten(kennung);
        setzeAnsicht("welt");
      })
      .catch(meldeLadefehler);
  };

  // Einstieg, sobald Paket und Speicher bereit sind: zurück in die Welt (Rückweg aus Partie und
  // Runde, Neuladen im selben Tab, Testschalter), sonst Hauptmenü oder, ohne Spielstand, die Wahl
  // für das erste Spiel (abgeleitet, unten).
  const bereit = wahl === "einstieg" && paket.geprueft && paket.da && plaetze.bereit;
  const zurueckInDieWelt =
    stand !== null && (ohneHauptmenue() || sitzungsplatz() === platzkennung(stand));
  useEffect(() => {
    if (bereit && zurueckInDieWelt && stand && !oeffnet.current) oeffneWelt(platzkennung(stand));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bereit, zurueckInDieWelt, stand]);

  // Hat ein anderer Tab einen anderen Stand geladen oder diesen gelöscht, zurück ins Hauptmenü:
  // sonst spielte dieser Tab plötzlich mit fremdem Stand weiter.
  const fremd = wahl === "welt" && (stand === null || platzkennung(stand) !== eingetreten);
  useEffect(() => {
    if (fremd) beendeSitzung();
  }, [fremd]);
  const ansicht: Ansicht = (bereit && !zurueckInDieWelt) || fremd ? ohneWelt(anzahl) : wahl;

  /** Zurück ins Hauptmenü (Spielmenü); der Stand ist schon gespeichert. */
  const zumHauptmenue = () => {
    beendeSitzung();
    setzeEingetreten(null);
    setzeAnsicht(ohneWelt(anzahl));
  };
  return { ansicht, setzeAnsicht, Oberwelt, oeffneWelt, meldeLadefehler, zumHauptmenue };
}

/** Die Zusatzansicht: Startbild, Hauptmenü, Startkarte oder, mit Paket und Spielstand, die Oberwelt. */
export function AbenteuerAnsicht({ wert }: { readonly wert: string | null }) {
  const dienste = useAppdienste();
  const { zurueck } = useNavigation();
  const stand = useAbenteuerstand();
  const plaetze = useSpeicherplaetze();
  const paket = usePaketzustand(dienste, stand);
  const einstieg = useEinstieg(dienste, stand, paket, plaetze);
  const { ansicht, setzeAnsicht, Oberwelt } = einstieg;
  const [menue, setzeMenue] = useState(false);
  // „Daten und Rechtliches“ (Spiel allein); nach dem Rückweg aus seinen Bildschirmen wieder offen.
  const [rechtliches, setzeRechtliches] = useState(rechtlichesBeiRueckkehr);
  const [melden, setzeMelden] = useState(false); // „Problem melden“ (Betahinweis.tsx, B26)
  const [startbild, setzeStartbild] = useState(startbildFaellig);
  // Fenster „Erfolge“ aus dem Hauptmenü (Erfolgsfenster.tsx, 6.12.2026).
  const [erfolge, setzeErfolge] = useState(false);
  const pixelrahmen = usePixelrahmen();
  // Steuerkreuz rechts oder links (docs/spiel/30): bedienung.css legt danach die Knöpfe.
  const { abenteuersteuerkreuz, abenteuersteuerkreuzquer } = useEinstellungen();
  // Wahl für ein neues Spiel; ein leerer Name heißt „Du“.
  const [neuerName, setzeNeuenNamen] = useState("");
  const [neueFigur, setzeNeueFigur] = useState<Heldfigur>(ERSATZFIGUR);
  // Öffnet das Hauptmenü gleich mit der Ladeliste („Laden“ im Spielmenü)?
  const [listeZuerst, setzeListeZuerst] = useState(false);
  // Musik und Geräusche des Abenteuers (ton/): Einstellungen anwenden, beim Verlassen ausblenden.
  useAbenteuerton();
  const texteDa = useSpieltexte(paket.da);
  useAktton(stand?.handlung.akt ?? 1, stand?.held.figur ?? null); // Ton des Akts im Hintergrund (paket/aktton.ts)
  useEffect(() => {
    if (startbild) startbildGelaufen = true;
  }, [startbild]);

  /** Ein eingegebener Name, bereinigt; leer → „Du“. */
  const bereinigt = (name: string) =>
    name.trim().slice(0, NAME_HOECHSTENS) || t("abenteuer.heldname");

  /** Neues Spiel aus der Startkarte: neuer Platz, der bisherige ruht. */
  const starteNeu = () => {
    const neu = neuerStand(dienste, bereinigt(neuerName), neueFigur);
    void plaetze.beginne(neu).then(einstieg.oeffneWelt, einstieg.meldeLadefehler);
  };

  /** Fortsetzen oder Laden eines Platzes aus dem Hauptmenü. */
  const setzeFort = (kennung: string) => {
    setzeListeZuerst(false);
    void plaetze.lade(kennung).then(() => einstieg.oeffneWelt(kennung), einstieg.meldeLadefehler);
  };

  /** Lädt eine Sicherung aus der Ladeliste und geht mit ihrem Platz in die Welt. */
  const ladeSicherung = (platz: string, gesichert: string) => {
    setzeListeZuerst(false);
    void plaetze
      .ladeSicherung(platz, gesichert)
      .then(() => einstieg.oeffneWelt(platz), einstieg.meldeLadefehler);
  };

  /** Aus der Welt ins Hauptmenü, mit oder ohne offene Ladeliste (Spielmenü). */
  const verlasseWelt = (mitListe: boolean) => {
    setzeMenue(false);
    setzeListeZuerst(mitListe);
    einstieg.zumHauptmenue();
  };

  /**
   * „Neues Spiel+“ (Hauptmenü oder Spielmenü, nach dem Abspann): neuer Platz im nächsten Durchlauf
   * (regeln/durchlauf.ts) mit Figur, Rivale und Kartenregel aus der Wahl; der fertige Stand ruht
   * in der Ladeliste. Aus der Welt erst ins Hauptmenü, damit die Ansicht den Platzwechsel nicht
   * für einen fremden Tab hält.
   */
  const starteDurchlauf = (alt: Abenteuerstand, wahl: Spielpluswahl) => {
    if (ansicht === "welt") verlasseWelt(false);
    const neu = naechsterDurchlauf(alt, new Date(), wahl);
    void plaetze.beginne(neu).then(einstieg.oeffneWelt, einstieg.meldeLadefehler);
  };

  // Im Spiel allein (Android-App „Chessfare“) gibt es keine App dahinter: kein Knopf dorthin.
  const zurApp = nurSpiel()
    ? undefined
    : () => {
        beendeSitzung();
        zurueck();
      };

  // Nur im Spiel allein: Sicherung, Fehler melden und Rechtliches stehen sonst in der Buch-App.
  const zumRechtlichen = mitRechtlichem()
    ? () => {
        setzeMenue(false);
        setzeRechtliches(true);
      }
    : undefined;

  const loesche = () => {
    void loeschePaket()
      .then(() => {
        setzeMenue(false);
        setzeAnsicht("einstieg");
        paket.setzeZustand({ art: "fehlt" });
      })
      .catch(einstieg.meldeLadefehler);
  };

  const inWelt = texteDa && ansicht === "welt" && Oberwelt !== null && stand !== null;
  const imMenue = texteDa && ansicht === "menue" && paket.da;
  // Startkarte mit Wahl: neues Spiel oder erster Start ohne Spielstand. Vor dem Einstieg mit
  // Spielstand (Paket fehlt noch) führt „Spielen“ in ihn.
  const neu = ansicht === "neu" || (ansicht === "einstieg" && !stand);
  // Titelmusik unter Startbild, Hauptmenü und Wahl für ein neues Spiel (ton/useTitelmusik.ts).
  useTitelmusik(startbild || imMenue || ansicht === "neu", paket.da);
  return (
    <div
      className={`bildschirm bildschirm-abenteuer ${pixelrahmen?.klasse ?? ""}`}
      style={pixelrahmen?.stil}
      data-steuerkreuz={abenteuersteuerkreuz}
      data-steuerkreuz-quer={abenteuersteuerkreuzquer}
      data-testid="abenteuer"
    >
      {/* Im Hauptmenü stehen Einstellungen und der Weg zur App als eigene Knöpfe. */}
      {!imMenue && (
        <button
          type="button"
          className="abenteuer-menueknopf"
          aria-label={t("abenteuer.menue")}
          data-testid="abenteuer-menueknopf"
          onClick={() => setzeMenue(true)}
        >
          <Symbol name="menue" />
        </button>
      )}
      {inWelt ? (
        <Oberwelt key={platzkennung(stand)} wert={wert} />
      ) : imMenue ? (
        <Hauptmenue
          plaetze={plaetze.plaetze}
          sicherungen={plaetze.sicherungen}
          mitListe={listeZuerst}
          bilder={paket.da}
          wege={{
            beiFortsetzen: setzeFort,
            beiSicherung: ladeSicherung,
            beiSicherungLoeschen: (platz, gesichert) =>
              void plaetze.loescheSicherung(platz, gesichert),
            beiNeu: () => {
              setzeListeZuerst(false);
              setzeAnsicht("neu");
            },
            beiLoeschen: (kennung) => void plaetze.loesche(kennung),
            beiNeuesSpielPlus: starteDurchlauf,
            beiEinstellungen: () => setzeMenue(true),
            beiErfolge: () => setzeErfolge(true),
            beiZurApp: zurApp,
            beiRechtliches: zumRechtlichen,
            beiMelden: () => setzeMelden(true),
          }}
        />
      ) : (
        <Startkarte
          zustand={paket.zustand}
          geprueft={paket.geprueft}
          name={neu ? neuerName : null}
          beiName={setzeNeuenNamen}
          figur={neueFigur}
          beiFigur={setzeNeueFigur}
          beiLaden={paket.lade}
          beiBisheriger={paket.spieleBisherige}
          beiStart={neu || !stand ? starteNeu : () => einstieg.oeffneWelt(platzkennung(stand))}
          beiZurueck={
            ansicht === "neu" && plaetze.plaetze.length > 0
              ? () => setzeAnsicht("menue")
              : undefined
          }
        />
      )}
      <Ladestand />
      {menue && (
        <Spielmenue
          stand={inWelt ? stand : null}
          beiSchliessen={() => setzeMenue(false)}
          beiZurueck={zurApp}
          beiRechtliches={zumRechtlichen}
          beiMelden={() => setzeMelden(true)}
          beiSpeichern={plaetze.sichere}
          beiLaden={() => verlasseWelt(true)}
          beiHauptmenue={() => verlasseWelt(false)}
          beiNeuesSpielPlus={starteDurchlauf}
          beiLoeschen={loesche}
        />
      )}
      {erfolge && imMenue && <Erfolgsfenster beiSchliessen={() => setzeErfolge(false)} />}
      {rechtliches && <DatenUndRechtliches beiSchliessen={() => setzeRechtliches(false)} />}
      <Betahinweis bereit={!startbild} beiMelden={() => setzeMelden(true)} />
      <Neuigkeitenfenster imSpiel erlaubt={!inWelt && !neu && !startbild && !menue} />
      {melden && (
        <Meldefenster stand={inWelt ? stand : null} beiSchliessen={() => setzeMelden(false)} />
      )}
      {startbild && (
        <Startbild
          figur={plaetze.plaetze[0]?.stand.held.figur ?? ERSATZFIGUR}
          bilder={paket.da}
          beiEnde={() => setzeStartbild(false)}
        />
      )}
    </div>
  );
}
