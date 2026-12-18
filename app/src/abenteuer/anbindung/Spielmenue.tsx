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
 * Abhängigkeiten: app/blattstapel.ts (Zurück-Taste schließt das Menü), i18n,
 * Menueeinstellungen.tsx, Sicherungsknopf.tsx, NeuesSpielPlus.tsx, Paketloeschknopf.tsx.
 */
import { useZurueckSchliesst } from "../../app/blattstapel";
import { t } from "../../i18n/sprache";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import type { Spielpluswahl } from "../regeln/durchlauf";
import { zumKartenanfang } from "../oberwelt/kartenanfang";
import { Menueeinstellungen } from "./Menueeinstellungen";
import { NeuesSpielPlus } from "./NeuesSpielPlus";
import { Paketloeschknopf } from "./Paketloeschknopf";
import { Sicherungsknopf } from "./Sicherungsknopf";
import type { Sicherungsergebnis } from "./useSpeicherplaetze";

/**
 * Name und Figur als Satz: „Du spielst als Kim (Heldin). …“. Ältere Stände ohne Wahl zeigen den
 * Held (heldfigurAus).
 */
function wahlsatz(stand: Abenteuerstand): string {
  const figur =
    stand.held.figur === "heldin-0" ? "abenteuer.figur.heldin-0" : "abenteuer.figur.held-0";
  return t("abenteuer.wahlAnzeige", { name: stand.held.name, figur: t(figur) });
}

/** Das Spielmenü: Rückweg in die App (oder Daten und Rechtliches), Name und Figur (nur Ansicht), Speichern, Laden, Hauptmenü, Warten, Steuerkreuz, Ton, Paket löschen. */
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
  useZurueckSchliesst(true, beiSchliessen);
  return (
    <section
      className="abenteuer-menue"
      role="dialog"
      aria-label={t("abenteuer.menue")}
      data-testid="abenteuer-menue"
    >
      <h2>{t("abenteuer.menue")}</h2>
      <p>{t("abenteuer.menueSpeichern")}</p>
      {/* „Weiterspielen“ oben als Hauptknopf, „Zurück zur App“ ganz unten (Wunsch des Autors,
          6.12.2026: die beiden Plätze getauscht). */}
      <button type="button" className="knopf-haupt" onClick={beiSchliessen}>
        {t("abenteuer.menueSchliessen")}
      </button>
      {stand !== null && (
        <>
          <p data-testid="abenteuer-wahlanzeige">{wahlsatz(stand)}</p>
          <Sicherungsknopf stand={stand} beiSpeichern={beiSpeichern} beiLaden={beiLaden} />
          <button
            type="button"
            className="knopf-zweit"
            data-testid="abenteuer-zum-hauptmenue"
            onClick={beiHauptmenue}
          >
            {t("abenteuer.hauptmenue")}
          </button>
          {beiNeuesSpielPlus && <NeuesSpielPlus stand={stand} beiStart={beiNeuesSpielPlus} />}
          <Kartenanfangsknopf beiSchliessen={beiSchliessen} />
        </>
      )}
      <Menueeinstellungen beiSchliessen={beiSchliessen} />
      {beiMelden && (
        <button
          type="button"
          className="knopf-zweit"
          data-testid="abenteuer-menue-melden"
          onClick={beiMelden}
        >
          {t("abenteuer.beta.melden")}
        </button>
      )}
      {beiRechtliches && (
        <button
          type="button"
          className="knopf-zweit"
          data-testid="abenteuer-menue-rechtliches"
          onClick={beiRechtliches}
        >
          {t("abenteuer.rechtliches.titel")}
        </button>
      )}
      <Paketloeschknopf beiLoeschen={beiLoeschen} />
      {beiZurueck && (
        <button type="button" className="knopf-zweit" onClick={beiZurueck}>
          {t("abenteuer.zurueckZurApp")}
        </button>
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
    <button
      type="button"
      className="knopf-zweit"
      data-testid="abenteuer-kartenanfang"
      onClick={() => {
        if (zumKartenanfang()) beiSchliessen();
      }}
    >
      {t("abenteuer.kartenanfang")}
    </button>
  );
}
