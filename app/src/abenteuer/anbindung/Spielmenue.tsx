/**
 * Das Spielmenü des Abenteuers (ausgelagert aus AbenteuerAnsicht.tsx, 22.11.2026): der einzige
 * Rückweg in die App, dazu Speichern und Laden, der Weg ins Hauptmenü, Einstellungen und Paket
 * löschen (Schritt 8g). Name und Figur (Held oder Heldin) stehen hier nur zur Ansicht: Beides wählt
 * der Leser beim Start und behält es für das ganze Spiel (Wunsch des Autors, 24.11.2026, für den
 * Namen 28.11.2026); neu wählen geht über ein neues Spiel im Hauptmenü. Der Rivale (Victor oder
 * Victoria) wird beim Start ausgelost und hier nicht verraten (rivalzufall.ts, 28.11.2026).
 * „Speichern“ legt eine Sicherung an, „Laden“ öffnet die Ladeliste (Sicherungsknopf.tsx).
 * „Von vorn beginnen“ (löschte den einen Spielstand) ist seit den Speicherplätzen (27.11.2026) der
 * Punkt „Hauptmenü“: Dort beginnt ein neues Spiel auf einem neuen Platz, und Löschen geht in der
 * Ladeliste. Im Spiel allein steht statt „Zurück zur App“ unten „Daten und Rechtliches“
 * (DatenUndRechtliches.tsx, 3.12.2026). Nach dem Abspann steht hier auch „Neues Spiel+“ (zweiter
 * Durchlauf, NeuesSpielPlus.tsx, 5.12.2026), damit der Weg aus dem Nachspiel nicht erst übers
 * Hauptmenü gesucht werden muss.
 * Aufbau seit dem 28.12.2026 (Wunsch des Autors: weniger Text, mehr Symbole; Richtung B): eine Seite mit
 * Kacheln ohne Rollen, dazu die Unterseiten „Einstellungen“ und „Hilfe“ (Kartenanfang, Problem melden,
 * Rechtliches). Erklärsätze stehen hinter ⓘ, Sperrgründe nur, wenn etwas gesperrt ist.
 * Abhängigkeiten: app/blattstapel.ts (Zurück-Taste schließt das Menü), i18n,
 * Menuekachel.tsx, Menueeinstellungen.tsx, Sicherungsknopf.tsx, NeuesSpielPlus.tsx.
 */
import { useState } from "react";
import { useZurueckSchliesst } from "../../app/blattstapel";
import { t } from "../../i18n/sprache";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import type { Spielpluswahl } from "../regeln/durchlauf";
import { zumKartenanfang } from "../oberwelt/kartenanfang";
import { Symbol } from "../ui/Symbol";
import { Infoknopf, Menuekachel } from "./Menuekachel";
import { Menueeinstellungen } from "./Menueeinstellungen";
import { NeuesSpielPlus } from "./NeuesSpielPlus";
import { usePixelrahmen } from "./pixelrahmen";
import { Sicherungsknopf } from "./Sicherungsknopf";
import type { Sicherungsergebnis } from "./useSpeicherplaetze";
import "../spielmenue.css";

/** Startseite mit Kacheln oder eine Unterseite. */
type Menueseite = "start" | "einstellungen" | "hilfe";

const INFO_ID = "abenteuer-menue-info";

/**
 * Name und Figur als Satz: „Du spielst als Kim (Heldin). …“. Ältere Stände ohne Wahl zeigen den
 * Held (heldfigurAus).
 */
function wahlsatz(stand: Abenteuerstand): string {
  const figur =
    stand.held.figur === "heldin-0" ? "abenteuer.figur.heldin-0" : "abenteuer.figur.held-0";
  return t("abenteuer.wahlAnzeige", { name: stand.held.name, figur: t(figur) });
}

/** Das Spielmenü: Weiterspielen, Speichern, Laden, Einstellungen, Hilfe, Hauptmenü, Rückweg in die App. */
export function Spielmenue({
  stand,
  beiSchliessen,
  beiZurueck,
  beiRechtliches,
  beiMelden,
  beiSpeichern,
  beiLaden,
  beiHauptmenue,
  beiNeuesSpielPlus,
  beiLoeschen,
}: {
  /** Der gespielte Stand in der Welt; null außerhalb (dann ohne Name, Speichern und Hauptmenü). */
  stand: Abenteuerstand | null;
  beiSchliessen: () => void;
  /** Rückweg in die App; fehlt im Spiel allein (Android-App „Chessfare“, pwa/fassung.ts). */
  beiZurueck?: () => void;
  /** „Daten und Rechtliches“; nur im Spiel allein (DatenUndRechtliches.tsx). */
  beiRechtliches?: () => void;
  /** „Problem melden“ (Betahinweis.tsx, B26): öffnet das Meldefenster. */
  beiMelden?: () => void;
  /** Sichert den Stand von jetzt (Sicherung des Lesers). */
  beiSpeichern: (stand: Abenteuerstand) => Promise<Sicherungsergebnis>;
  /** Öffnet die Ladeliste (verlässt die Welt; der Stand ist schon gespeichert). */
  beiLaden: () => void;
  /** Zurück ins Hauptmenü (nur in der Welt); der Stand ist schon gespeichert. */
  beiHauptmenue: () => void;
  /** „Neues Spiel+“ nach dem Abspann (nur in der Welt, NeuesSpielPlus.tsx). */
  beiNeuesSpielPlus?: (stand: Abenteuerstand, wahl: Spielpluswahl) => void;
  beiLoeschen: () => void;
}) {
  const [seite, setzeSeite] = useState<Menueseite>("start");
  const [info, setzeInfo] = useState(false);
  // Kommt der Pixelrahmen erst nach dem Öffnen, wird das Fenster schmaler. WebKit ließ die Kacheln
  // dann so niedrig wie vorher, und „Back to the app“ (zwei Zeilen) lag auf ihrem Rand: neu aufbauen.
  const kachelstand = usePixelrahmen() ? "mit-rahmen" : "ohne-rahmen";
  const zurStartseite = () => setzeSeite("start");
  // Die Zurück-Taste schließt das Menü, auf einer Unterseite nur diese.
  useZurueckSchliesst(true, beiSchliessen);
  useZurueckSchliesst(seite !== "start", zurStartseite);
  if (seite !== "start")
    return (
      <section
        key={seite}
        className="abenteuer-menue abenteuer-pause"
        role="dialog"
        aria-label={t(`abenteuer.menue.${seite}`)}
        data-testid="abenteuer-menue"
        data-seite={seite}
      >
        <header className="abenteuer-pause-kopf">
          <button
            type="button"
            className="abenteuer-infoknopf"
            aria-label={t("abenteuer.menue.zurueck")}
            data-testid="abenteuer-menue-zurueck"
            onClick={zurStartseite}
          >
            <Symbol name="zurueck" />
          </button>
          <h2>{t(`abenteuer.menue.${seite}`)}</h2>
        </header>
        {seite === "einstellungen" ? (
          <Menueeinstellungen beiLoeschen={beiLoeschen} />
        ) : (
          <div className="abenteuer-kacheln">
            {stand !== null && <Kartenanfangsknopf beiSchliessen={beiSchliessen} />}
            {beiMelden && (
              <Menuekachel
                symbol="melden"
                text={t("abenteuer.beta.melden")}
                testid="abenteuer-menue-melden"
                beiKlick={beiMelden}
              />
            )}
            {beiRechtliches && (
              <Menuekachel
                symbol="recht"
                text={t("abenteuer.rechtliches.titel")}
                testid="abenteuer-menue-rechtliches"
                beiKlick={beiRechtliches}
              />
            )}
          </div>
        )}
      </section>
    );
  return (
    <section
      className="abenteuer-menue abenteuer-pause"
      role="dialog"
      aria-label={t("abenteuer.menue")}
      data-testid="abenteuer-menue"
      data-seite="start"
    >
      <header className="abenteuer-pause-kopf">
        <h2>{stand?.held.name ?? t("abenteuer.menue")}</h2>
        <Infoknopf
          name={t("abenteuer.menue")}
          offen={info}
          steuert={INFO_ID}
          beiKlick={() => setzeInfo(!info)}
        />
      </header>
      <div id={INFO_ID} className="abenteuer-menuezeile-info" hidden={!info}>
        <p>{t("abenteuer.menueSpeichern")}</p>
        {stand !== null && (
          <>
            <p>{t("abenteuer.sichern.erklaerung")}</p>
            <p data-testid="abenteuer-wahlanzeige">{wahlsatz(stand)}</p>
          </>
        )}
      </div>
      {/* „Weiterspielen“ oben als Hauptknopf, „Zurück zur App“ ganz unten (Wunsch des Autors,
          6.12.2026: die beiden Plätze getauscht). */}
      <button type="button" className="knopf-haupt abenteuer-weiterspielen" onClick={beiSchliessen}>
        <span className="abenteuer-weiterspielen-inhalt">
          <Symbol name="weiter" />
          {t("abenteuer.menueSchliessen")}
        </span>
      </button>
      <div key={kachelstand} className="abenteuer-kacheln">
        {stand !== null && (
          <Sicherungsknopf stand={stand} beiSpeichern={beiSpeichern} beiLaden={beiLaden} />
        )}
        <Menuekachel
          symbol="einstellungen"
          text={t("abenteuer.menue.einstellungen")}
          testid="abenteuer-menue-einstellungen"
          beiKlick={() => setzeSeite("einstellungen")}
        />
        <Menuekachel
          symbol="hilfe"
          text={t("abenteuer.menue.hilfe")}
          testid="abenteuer-menue-hilfe"
          beiKlick={() => setzeSeite("hilfe")}
        />
        {stand !== null && (
          <Menuekachel
            symbol="haus"
            text={t("abenteuer.hauptmenue")}
            testid="abenteuer-zum-hauptmenue"
            beiKlick={beiHauptmenue}
          />
        )}
        {beiZurueck && (
          <Menuekachel symbol="tuer" text={t("abenteuer.zurueckZurApp")} beiKlick={beiZurueck} />
        )}
      </div>
      {stand !== null && beiNeuesSpielPlus && (
        <NeuesSpielPlus stand={stand} beiStart={beiNeuesSpielPlus} />
      )}
    </section>
  );
}

/**
 * „Zum Kartenanfang“ (Wunsch des Autors, 4.12.2026): rettet aus einer Klemme, etwa nach einem
 * Lauf durch eine Kollision. Erst nur in der Testfassung; seit 0.3.111 auch für Leser (Entscheidung
 * des Autors, 4.12.2026 abends), damit niemand seinen Spielstand verliert, weil er feststeckt.
 */
function Kartenanfangsknopf({ beiSchliessen }: { readonly beiSchliessen: () => void }) {
  return (
    <Menuekachel
      symbol="wegweiser"
      text={t("abenteuer.kartenanfang")}
      testid="abenteuer-kartenanfang"
      beiKlick={() => {
        if (zumKartenanfang()) beiSchliessen();
      }}
    />
  );
}
