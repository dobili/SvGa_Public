/**
 * Startkarte des Abenteuers und Namensfeld (ausgelagert aus AbenteuerAnsicht.tsx, 22.11.2026).
 *
 * Die Startkarte lädt das Paket oder beginnt ein neues Spiel (aus dem Hauptmenü „Neues Spiel“,
 * Hauptmenue.tsx, oder beim allerersten Start ohne Spielstand); vor dem Start wählt der Leser
 * seinen Namen (Dokument 02: Name wählbar, Dialoge geschlechtsneutral) und die Figur (Held oder
 * Heldin; Wunsch des Autors, 22.11.2026; Heldwahl.tsx). Name und Figur gelten für das ganze Spiel
 * (Wunsch des Autors, 24.11.2026 für die Figur, 28.11.2026 für den Namen: nur einmal beim Start).
 * Den Rivalen (Victor oder Victoria) wählt der Leser nicht mehr; er wird beim Start ausgelost
 * (rivalzufall.ts, Wunsch des Autors, 28.11.2026). Beides steht schon da, während das Paket lädt.
 * Abhängigkeiten: i18n, groesse.ts, Heldwahl.tsx, schnittstelle/paket.ts.
 */
import { useOfflineStand } from "../../app/offline";
import { t } from "../../i18n/sprache";
import type { Paketzustand } from "../schnittstelle/paket";
import type { Heldfigur } from "../schnittstelle/spielstand";
import { Appupdate } from "./Appupdate";
import { groessentext, mbText } from "./groesse";
import { Heldwahl } from "./Heldwahl";
import { Schriftzug } from "./Schriftzug";

/** Längster Name des Helden (passt in die Dialogzeile). */
export const NAME_HOECHSTENS = 16;

/** Eingabe des Heldennamens; leer heißt „Du“ (Textschlüssel abenteuer.heldname). */
export function Namensfeld({
  name,
  beiAenderung,
}: {
  name: string;
  beiAenderung: (name: string) => void;
}) {
  return (
    <label className="abenteuer-namensfeld">
      {t("abenteuer.nameFrage")}
      <input
        type="text"
        value={name}
        maxLength={NAME_HOECHSTENS}
        autoComplete="off"
        placeholder={t("abenteuer.heldname")}
        data-testid="abenteuer-name"
        onChange={(e) => beiAenderung(e.target.value)}
      />
    </label>
  );
}

/** Startkarte: Paket laden oder Spiel beginnen; vor dem ersten Start Name und Figur wählen. */
export function Startkarte({
  zustand,
  geprueft,
  name,
  beiName,
  figur,
  beiFigur,
  beiLaden,
  beiBisheriger,
  beiStart,
  beiZurueck,
}: {
  zustand: Paketzustand;
  /**
   * Ob der Paketzustand schon abgefragt ist. Vorher kein Knopf: Bis die Antwort kam, stand dort
   * „Spiel herunterladen“, auch wenn das Paket längst da war, und ein schneller Tipp lud es neu
   * (Affentest 14.11.2026).
   */
  geprueft: boolean;
  /** Null, wenn es schon einen Spielstand gibt (dann keine Namenswahl). */
  name: string | null;
  beiName: (name: string) => void;
  /** Gewählte Figur (Held oder Heldin), nur vor dem ersten Start. */
  figur: Heldfigur;
  beiFigur: (figur: Heldfigur) => void;
  beiLaden: () => void;
  /** Weiter mit dem älteren Paket, wenn das Laden der neuen Fassung scheiterte. */
  beiBisheriger: () => void;
  beiStart: () => void;
  /** Zurück ins Hauptmenü (Neues Spiel, wenn es schon Spielstände gibt); fehlt sonst. */
  beiZurueck?: () => void;
}) {
  const laedt = zustand.art === "laedt";
  const { updateVerfuegbar } = useOfflineStand();
  // Scheitert das Laden, während ein Update bereitliegt, passt meist nur die App nicht mehr zum
  // Server: Dann führt der Knopf zum Update statt zum nächsten vergeblichen Versuch (24.12.2026).
  const updateStattVersuch =
    zustand.art === "fehler" &&
    (zustand.grund === "unbekannt" || zustand.grund === "pruefsumme") &&
    updateVerfuegbar;
  return (
    <section className="karte abenteuer-start" data-testid="abenteuer-start">
      <h1 className="abenteuer-start-titel">
        <Schriftzug groesse="mittel" />
      </h1>
      <p>{t("abenteuer.einleitung")}</p>
      {/* Kurze Sätze und die Größe vor dem Laden (Spieltest „einstieg“, R9). */}
      {zustand.art === "fehlt" && (
        <p>
          {groessentext(zustand)} {!zustand.appZuAlt && t("abenteuer.speichertSelbst")}
        </p>
      )}
      {zustand.art === "fehler" && (
        <p className="fehlertext">
          {zustand.grund === "ohneNetz"
            ? t("abenteuer.ohneNetz")
            : t(updateStattVersuch ? "abenteuer.fehlerUpdate" : "abenteuer.fehler")}
        </p>
      )}
      {laedt && (
        <div className="abenteuer-fortschritt" aria-hidden="true">
          <div style={{ width: `${(100 * zustand.geladen) / Math.max(1, zustand.gesamt)}%` }} />
        </div>
      )}
      {/* Schon beim Laden (25.12.2026): Mit langsamem Netz gab es sonst minutenlang nichts zu tun. */}
      {(laedt || zustand.art === "vorhanden" || zustand.art === "veraltet") && name !== null && (
        <>
          <Namensfeld name={name} beiAenderung={beiName} />
          <Heldwahl figur={figur} beiWahl={beiFigur} />
          <p data-testid="abenteuer-wahlfest">{t("abenteuer.wahlFest")}</p>
        </>
      )}
      {!geprueft ? (
        <p className="lade">{t("abenteuer.pruefe")}</p>
      ) : (zustand.art === "fehlt" && zustand.appZuAlt) || updateStattVersuch ? (
        <Appupdate />
      ) : zustand.art === "vorhanden" || zustand.art === "veraltet" ? (
        <button
          type="button"
          className="knopf-haupt"
          data-testid="abenteuer-spielen"
          onClick={beiStart}
        >
          {t("abenteuer.spielen")}
        </button>
      ) : (
        <button
          type="button"
          className="knopf-haupt"
          data-testid="abenteuer-laden"
          onClick={beiLaden}
          disabled={laedt}
        >
          {laedt
            ? t("abenteuer.laedt", { mb: mbText(zustand.gesamt) })
            : t(zustand.art === "fehler" ? "abenteuer.erneut" : "abenteuer.laden")}
        </button>
      )}
      {zustand.art === "fehler" && zustand.bisher && (
        <button
          type="button"
          className="knopf-zweit"
          data-testid="abenteuer-bisherige"
          onClick={beiBisheriger}
        >
          {t("abenteuer.bisherige")}
        </button>
      )}
      {beiZurueck && (
        <button
          type="button"
          className="knopf-zweit"
          data-testid="abenteuer-neu-zurueck"
          onClick={beiZurueck}
        >
          {t("abenteuer.neu.zurueck")}
        </button>
      )}
    </section>
  );
}
