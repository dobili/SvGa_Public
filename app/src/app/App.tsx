/**
 * Hülle der App: zeigt die oberste Ansicht des Stapels, die Leiste, den Update-Hinweis, den
 * Hinweis auf die Datensicherung und den Hinweis bei Speicherfehlern. Ist der Ton an, weckt jede
 * Berührung den Tonerzeuger (Vorgabe von Safari, app/ton.ts).
 *
 * Rolle im Gesamtbild: Oberste Komponente (Konzept 6.6). Kennt alle Bildschirme, aber keine
 * Schachlogik. Die App liegt unter /app/ und startet immer direkt; Installation und Buch stellt
 * die statische Startseite unter / vor (Entscheidung 15.10.2026). Die Adresse /app/#lizenzen
 * (Fußzeile der Startseite) öffnet gleich die Lizenzen, /app/#abb-6.20 (Trainingsseiten der
 * Website) gleich die Abbildung, /app/#trainer-koordinaten einen Trainer, /app/#aufgaben die
 * Aufgabenseite des Autors. Ohne solches Sprungziel macht die App dort weiter, wo der Leser war
 * (V2, app/stapelMerker.ts). Die Android-Apps starten als Buch-App ohne Spiel oder als Spiel
 * allein (pwa/fassung.ts, app/fassungsstapel.ts, seit 3.12.2026).
 * Hier liegen auch die Tour-Ebene und der Hinweis beim ersten Start (tour/, P8, R52), unter der
 * Startanimation, damit die Frage nach dem Rundgang erst nach ihr zu sehen ist.
 * Jeder Bildschirm steht in einer eigenen Fehlergrenze (app/Bildschirmgrenze.tsx, V7,
 * Nutzungsprüfung 25.10.2026): Stürzt er ab, bleiben Leiste und Navigation.
 * Abhängigkeiten: Navigation, Bildschirme, Komponenten, Tour.
 */
import { useOhneBrowserzoom } from "./ohneBrowserzoom";
import { useEffect, useState, type MouseEvent } from "react";
import { useAnzeigesatz } from "../ui/komponenten/einstellungen/maiastand";
import { Freischaltwaechter } from "../ui/komponenten/lernpfad/Freischaltwaechter";
import { Ringfeier } from "../ui/komponenten/fortschritt/Ringfeier";
import { Abbildung } from "../ui/bildschirme/Abbildung";
import { Buch } from "../ui/bildschirme/Buch";
import { Ich } from "../ui/bildschirme/Ich";
import { Einstellungen } from "../ui/bildschirme/Einstellungen";
import { Kapitel } from "../ui/bildschirme/Kapitel";
import { Lernsammlung } from "../ui/bildschirme/Lernsammlung";
import { Checkliste } from "../ui/bildschirme/Checkliste";
import { Steckbriefe } from "../ui/bildschirme/Steckbriefe";
import { Werkzeuguebersicht } from "../ui/bildschirme/Werkzeuguebersicht";
import { Denkroutine } from "../ui/bildschirme/Denkroutine";
import { TRAINER } from "../training/trainer";
import { Begriff, Glossar } from "../ui/bildschirme/Glossar";
import { Nachschlagen } from "../ui/bildschirme/Nachschlagen";
import { Training } from "../ui/bildschirme/Training";
import { Trainer } from "../ui/bildschirme/Trainer";
import { Uebung } from "../ui/bildschirme/Uebung";
import { PartieOderVariante } from "../ui/bildschirme/Variantenpartie";
import { Spielen } from "../ui/bildschirme/Spielen";
import { Lizenzen } from "../ui/bildschirme/Lizenzen";
import { AutorAufgaben } from "../ui/bildschirme/AutorAufgaben";
import { AufgabenRueckweg } from "../ui/komponenten/rahmen/AufgabenRueckweg";
import { Leiste } from "../ui/komponenten/rahmen/Leiste";
import { Speicherhinweis } from "../ui/komponenten/hinweise/Speicherhinweis";
import { SafariHinweis } from "../ui/komponenten/hinweise/SafariHinweis";
import { Startanimation } from "../ui/komponenten/rahmen/Startanimation";
import { SicherungsHinweis } from "../ui/komponenten/hinweise/SicherungsHinweis";
import { UpdateHinweis } from "../ui/komponenten/hinweise/UpdateHinweis";
import { Bildschirmgrenze } from "./Bildschirmgrenze";
import { useEinstellungen } from "./einstellungen";
import { NavigationsRahmen } from "./navigation";
import { useNavigation } from "./navigationsKontext";
import { neuerStapel, type Ansicht, type Bereich, type Stapel } from "./stapel";
import { gesicherterStapel } from "./stapelMerker";
import { entsperreTon } from "./ton";
import { useSprache } from "./sprachwahl";
import { Neuigkeitenfenster } from "../ui/komponenten/neuigkeiten/Neuigkeitenfenster";
import { TourAngebot } from "../tour/TourAngebot";
import { Sprachangebot } from "./Sprachangebot";
import { TourEbene } from "../tour/TourEbene";
import { zusatzsprung } from "./spruenge";
import { useTageswechsel } from "./tageswechsel";
import { useUebungszeit } from "./uebungszeit";
import { useBuchkuerzelNachtrag } from "../ui/komponenten/auswertung/useBuchkuerzelNachtrag";
import { useAbweichungsNachtrag } from "../ui/komponenten/auswertung/useAbweichungsNachtrag";
import { useTurnierAbgleich } from "../ui/komponenten/turnier/useTurnierAbgleich";
import { zusatzansicht } from "./zusatzansichten";
import { fassung, nurSpiel } from "../pwa/fassung";
import { anfangsstapelDerFassung, useFassungHalten } from "./fassungsstapel";
import { findePartie } from "../speicher/partien";
import { varianteDerEinstellung } from "../spiel/appvariante";
import { useSpeicher } from "../speicher/speicher";

/** Zeichnet die Ansicht oben auf dem Stapel. */
function Bildschirm({ ansicht }: { ansicht: Ansicht }) {
  switch (ansicht.bildschirm) {
    case "buch":
      return <Buch />;
    case "abbildung":
      return <Abbildung nummer={ansicht.nummer} />;
    case "kapitel":
      return <Kapitel nummer={ansicht.nummer} />;
    case "nachschlagen":
      return <Nachschlagen />;
    case "training":
      return <Training />;
    case "glossar":
      return <Glossar />;
    case "begriff":
      return <Begriff begriff={ansicht.begriff} />;
    case "denkroutine":
      return <Denkroutine />;
    case "checkliste":
      return <Checkliste kapitel={ansicht.kapitel} />;
    case "steckbriefe":
      return <Steckbriefe />;
    case "werkzeuge":
      return <Werkzeuguebersicht />;
    case "lernsammlung":
      return <Lernsammlung />;
    case "spielen":
      return (
        <Spielen
          key={ansicht.seite ?? ""}
          startFen={ansicht.startFen}
          abbildung={ansicht.abbildung}
          seite={ansicht.seite}
          probe={ansicht.probe}
        />
      );
    case "partie":
      return <PartieOderVariante key={ansicht.id} id={ansicht.id} />;
    case "ich":
      return <Ich />;
    case "einstellungen":
      return <Einstellungen />;
    case "lizenzen":
      return <Lizenzen />;
    case "autoraufgaben":
      return __VEROEFFENTLICHUNG__ ? <Ich /> : <AutorAufgaben />;
    case "uebung":
      return (
        <Uebung key={ansicht.id} kapitel={ansicht.kapitel} id={ansicht.id} reihe={ansicht.reihe} />
      );
    case "trainer":
      return (
        <Trainer
          key={`${ansicht.kennung}-${ansicht.thema ?? ""}`}
          kennung={ansicht.kennung}
          thema={ansicht.thema ?? null}
        />
      );
    case "zusatz":
      return <Zusatzbildschirm kennung={ansicht.kennung} wert={ansicht.wert ?? null} />;
  }
}

/** Unterdrückt das Kontextmenü außer in Eingabefeldern (Vollbild des Spiels, 19.11.2026). */
function verhindereMenue(e: MouseEvent<HTMLDivElement>): void {
  const ziel = e.target as HTMLElement;
  if (!ziel.closest("input, textarea, [contenteditable='true']")) e.preventDefault();
}

/**
 * Zeigt die oberste Ansicht Vollbild (ohne Leiste)? Ja für Zusatzansichten mit „vollbild“ und für
 * Partien des Schach-Abenteuers (Feld `abenteuer` der Partieeinstellung), damit das Spiel auch
 * während der Partie sein eigenes Gesicht behält.
 */
function useVollbild(): boolean {
  const { ansicht } = useNavigation();
  const partieId = ansicht.bildschirm === "partie" ? ansicht.id : null;
  const abenteuerpartie = useSpeicher(
    (z) =>
      partieId !== null &&
      findePartie(z.daten.spiel, partieId)?.einstellung.abenteuer !== undefined,
  );
  if (ansicht.bildschirm === "zusatz") return zusatzansicht(ansicht.kennung)?.vollbild === true;
  return abenteuerpartie;
}

/**
 * Blindschach des Schach-Abenteuers (Variante „blind“ einer Partie): Der Rahmen bekommt eine
 * Klasse, die die Figuren auf dem Brett ausblendet (abenteuer-atmosphaere.css). Ohne Spiel immer false.
 */
function useBlindschach(): boolean {
  const { ansicht } = useNavigation();
  const partieId = ansicht.bildschirm === "partie" ? ansicht.id : null;
  return useSpeicher(
    (z) =>
      partieId !== null &&
      varianteDerEinstellung(findePartie(z.daten.spiel, partieId)?.einstellung ?? {}) === "blind",
  );
}

/** Ein Bildschirm aus der Liste der Pakete (app/zusatzansichten.ts); unbekannt → das Buch. */
function Zusatzbildschirm({ kennung, wert }: { kennung: string; wert: string | null }) {
  const eintrag = zusatzansicht(kennung);
  return eintrag ? <eintrag.Bildschirm key={`${kennung} ${wert ?? ""}`} wert={wert} /> : <Buch />;
}

/** Schlüssel der Fehlergrenze: Jeder andere Bildschirm (oder Neuversuch) beginnt ohne Fehler. */
function grenzschluessel(stapel: Stapel, versuch: number): string {
  return [stapel.bereich, stapel.ansichten.length, JSON.stringify(stapel.ansichten.at(-1)), versuch]
    .map(String)
    .join("|");
}

/**
 * Der sichtbare Bildschirm in seiner Fehlergrenze (V7).
 * „Zurück“ auf der Absturzseite geht eine Ansicht zurück; auf der ersten Ansicht des Bereichs
 * beginnt der Bereich neu (ein Neuversuch, der die Grenze über den Schlüssel zurücksetzt). Der
 * Schlüssel ist kein React-`key`: Der Bildschirm soll bei jedem Schritt erhalten bleiben.
 */
function GeschuetzterBildschirm() {
  const { stapel, ansicht, zurueck, wechsleBereich } = useNavigation();
  const [versuch, setzeVersuch] = useState(0);
  const beiZurueck = () => {
    if (stapel.ansichten.length > 1) {
      zurueck();
      return;
    }
    wechsleBereich(stapel.bereich);
    setzeVersuch((alt) => alt + 1);
  };
  return (
    <Bildschirmgrenze schluessel={grenzschluessel(stapel, versuch)} beiZurueck={beiZurueck}>
      <Bildschirm ansicht={ansicht} />
    </Bildschirmgrenze>
  );
}

/** Sprungziel in der Adresse, das gleich eine Ansicht öffnet (Fußzeile der Startseite). */
const SPRUNG_LIZENZEN = "#lizenzen";
/** Aufgabenseite des Autors am Rechner, wo es keinen langen Druck gibt (seit 0.2.75). */
const SPRUNG_AUFGABEN = "#aufgaben";
/** Sprung zu einer Abbildung von den Trainingsseiten der Website, etwa „#abb-6.20“ (16.10.2026). */
const SPRUNG_ABBILDUNG = /^#abb-(\d{1,2}\.\d{1,3})$/;
/**
 * Sprung zu einem Trainer von den Trainingsseiten, etwa „#trainer-koordinaten“ statt des
 * Koordinatentrainings auf Lichess (Paket Webverweise, 30.10.2026).
 */
const SPRUNG_TRAINER = /^#trainer-([A-Za-z]+)$/;

/**
 * Die Ansicht zu einem Sprungziel der Adresse, oder null. Beispiel: „#abb-6.20“ → Abb. 6.20.
 * Sonderfall: Ein unbekannter Trainer („#trainer-zauberei“) öffnet nichts, die App startet normal;
 * in der Spielfassung Chessfare führt nur „#lizenzen“ irgendwohin, nie ins Buch.
 */
function ansichtZumSprung(hash: string): Ansicht | null {
  if (hash === SPRUNG_LIZENZEN) return { bildschirm: "lizenzen" };
  if (nurSpiel()) return null; // Chessfare: keine Sprünge in Buch, Trainer, Aufgaben (14.12.2026)
  if (hash === SPRUNG_AUFGABEN && !__VEROEFFENTLICHUNG__) return { bildschirm: "autoraufgaben" };
  const trainer = TRAINER.find((t) => t.kennung === SPRUNG_TRAINER.exec(hash)?.[1]);
  if (trainer) return { bildschirm: "trainer", kennung: trainer.kennung };
  const abbildung = SPRUNG_ABBILDUNG.exec(hash)?.[1];
  if (abbildung) return { bildschirm: "abbildung", nummer: abbildung };
  // Sprünge der Pakete und späterer Werkzeuge (app/spruenge.ts).
  return zusatzsprung(hash)?.ansicht ?? null;
}

/**
 * Der Bereich, in dem ein Sprungziel liegt, oder null ohne Sprung. Ein Trainer gehört zum Bereich
 * Training, damit „Zurück“ zur Übersicht der Trainer führt; Pakete nennen ihren Bereich selbst
 * (app/spruenge.ts); alles andere liegt beim Buch.
 */
function bereichZumSprung(hash: string): Bereich | null {
  const sprung = ansichtZumSprung(hash);
  if (!sprung) return null;
  if (sprung.bildschirm === "trainer") return "training";
  return zusatzsprung(hash)?.bereich ?? "buch";
}

/**
 * Der Stapel beim Start: Ein Sprungziel in der Adresse beginnt beim Buch, ein Trainer beim
 * Training (der Sprung folgt in Hauptrahmen); sonst der gesicherte Stapel, wenn er sich
 * wiederherstellen lässt (V2), und im Zweifel das Buch wie bisher. Auch ein Sprachwechsel baut den Rahmen neu auf und bleibt so auf
 * dem Bildschirm, auf dem der Leser die Sprache gewählt hat.
 */
function anfangsstapel(): Stapel {
  const bereich = bereichZumSprung(window.location.hash);
  const ohneFassung = bereich ? neuerStapel(bereich) : gesicherterStapel();
  // Buch-App ohne Spiel, Spiel allein (Android, app/fassungsstapel.ts).
  return anfangsstapelDerFassung(fassung(), ohneFassung) ?? neuerStapel("buch");
}

/**
 * Ereignisse, bei denen eine Berührung den Tonerzeuger weckt. Safari am iPhone gibt Web Audio nur
 * bei einer echten Nutzergeste frei, und dazu zählt das Ende der Berührung (touchend, click), nicht
 * immer ihr Beginn (pointerdown). Das Steuerkreuz des Spiels unterdrückt mit preventDefault den
 * Klick; war es die erste Berührung, blieb der Ton sonst stumm (iOS-Durchsicht, 20.11.2026).
 */
const ENTSPERR_EREIGNISSE = ["pointerdown", "pointerup", "touchend", "click", "keydown"] as const;

/** Bei eingeschaltetem Ton weckt jede Berührung den Tonerzeuger (iPhone spielt sonst nichts). */
function useTonEntsperren() {
  const an = useEinstellungen().ton === "an";
  useEffect(() => {
    if (!an) return;
    const optionen = { capture: true, passive: true } as const;
    for (const art of ENTSPERR_EREIGNISSE) document.addEventListener(art, entsperreTon, optionen);
    return () => {
      for (const art of ENTSPERR_EREIGNISSE) {
        document.removeEventListener(art, entsperreTon, optionen);
      }
    };
  }, [an]);
}

/**
 * Öffnet das Sprungziel der Adresse und entfernt es aus ihr: beim Start und wieder, wenn sich bei
 * offener App nur der Teil hinter „#“ ändert (etwa ein zweiter geteilter Link im selben Tab, der
 * Browser lädt dann nicht neu). Wie beim Start beginnt der Bereich des Ziels neu, damit „Zurück“
 * dorthin führt, wo es die Beschriftung sagt (bei einer Herausforderung: „Training“). Unbekannte
 * Sprungziele bleiben in der Adresse und ändern nichts.
 */
function useSprungAusDerAdresse() {
  const { navigiere, wechsleBereich } = useNavigation();
  useEffect(() => {
    const folge = (beimStart: boolean) => {
      const ziel = ansichtZumSprung(window.location.hash);
      const bereich = bereichZumSprung(window.location.hash);
      if (!ziel || !bereich) return;
      window.history.replaceState(window.history.state, "", window.location.pathname);
      // Beim Start steht der Bereich schon (anfangsstapel); später wie beim Start dorthin.
      if (!beimStart) wechsleBereich(bereich);
      navigiere(ziel);
    };
    folge(true);
    const beiAenderung = () => folge(false);
    window.addEventListener("hashchange", beiAenderung);
    return () => window.removeEventListener("hashchange", beiAenderung);
    // Beide rufen nur den festen Reducer auf; der Horcher bleibt für die ganze Sitzung.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

function Hauptrahmen() {
  useTonEntsperren();
  useSprungAusDerAdresse();
  useFassungHalten(fassung());
  // Neuer Tag bei offener App: neu zeichnen, damit „Heute“ und Co. nicht beim alten Tag bleiben.
  useTageswechsel();
  useUebungszeit();
  // Kürzel „Fehler mit Buchbezug“ je ausgewerteter Partie, im Leerlauf (Startseite, Muster).
  useBuchkuerzelNachtrag();
  // Eigene Eröffnungsabweichungen als Karten des Repertoire-Trainers (Funktion B, 5.12.2026).
  useAbweichungsNachtrag();
  // Monatsturnier: Abbruch als Niederlage, Ehrung und Monatswechsel (6.12.2026).
  useTurnierAbgleich();
  const vollbild = useVollbild();
  useOhneBrowserzoom(vollbild);
  const blind = useBlindschach();
  const { ansicht } = useNavigation();
  // Spiel allein: auch über den Bildschirmen der Buch-App, die „Daten und Rechtliches“ öffnet
  // (abenteuer/anbindung/DatenUndRechtliches.tsx), keine Leiste; ihr Zurück führt ins Spiel.
  const ohneLeiste = vollbild || nurSpiel();
  return (
    <div
      className={[
        "rahmen",
        vollbild && "rahmen-vollbild",
        ohneLeiste && "rahmen-ohne-leiste",
        blind && "rahmen-blindschach",
      ]
        .filter(Boolean)
        .join(" ")}
      // Im Spiel kein Kontextmenü des Browsers beim langen Druck (19.11.2026); Eingabefelder
      // behalten es (Einfügen beim Namen).
      onContextMenu={vollbild ? verhindereMenue : undefined}
    >
      <UpdateHinweis />
      <SicherungsHinweis />
      {/* Nicht über dem Spiel: Dort schob der Hinweis das Steuerkreuz unter den Bildschirmrand
          (19.11.2026); er erscheint, sobald man wieder in der App ist. */}
      {!vollbild && <SafariHinweis />}
      <Speicherhinweis />
      <main className="inhalt">
        <GeschuetzterBildschirm />
      </main>
      {/* Im Spiel nicht: Es hat den Rückweg im eigenen Menü, und der Knopf lag über dem
          Steuerkreuz (Befund des Autors, 19.11.2026). */}
      {!vollbild && <AufgabenRueckweg />}
      {/* Im Schach-Abenteuer (Zusatzansicht mit „vollbild“ und seine Partien) tritt die
          Oberfläche der App zurück (Entscheidung D1 des Autors, 07.11.2026). */}
      {!ohneLeiste && <Leiste />}
      {/* Gratulation bei einem vollen Ring des Fortschritts (seit 0.2.144). Nicht über dem
          Schach-Abenteuer (Spieltest „einstieg“, 15.11.2026, R6): Sie kommt zurück in der App. */}
      {!vollbild && !nurSpiel() && <Ringfeier />}
      {/* Freischaltungen auf dem Lernpfad (Wunsch des Autors, 18.12.2026): öffnet kurz die Karte,
          nicht im Schach-Abenteuer und nicht in einer laufenden Partie. */}
      {!vollbild && !nurSpiel() && <Freischaltwaechter />}
      {/* Einmal nach einem Update, nur auf der Startseite (Wunsch des Autors, 23.12.2026). */}
      <Neuigkeitenfenster erlaubt={!ohneLeiste && ansicht.bildschirm === "buch"} />
      <TourAngebot />
      {/* Über der Frage nach dem Rundgang: erst die Sprache (Wunsch des Autors, 31.10.2026). */}
      <Sprachangebot />
      <TourEbene />
      <Startanimation aus={vollbild || nurSpiel()} />
    </div>
  );
}

/**
 * Die App. Ein Sprachwechsel (seit 0.2.94) baut die ganze Oberfläche neu auf: Jeder Text und
 * jede geladene Datei gehört zur Sprache, und so bleibt nichts von der alten stehen.
 */
export function App() {
  const sprachcode = useSprache();
  // Zahlensatz der Bot-Stärke (ohne oder mit Maia) vor allen Bildschirmen einstellen (0.2.143).
  useAnzeigesatz();
  return (
    <NavigationsRahmen key={sprachcode} anfang={anfangsstapel}>
      <Hauptrahmen />
    </NavigationsRahmen>
  );
}
