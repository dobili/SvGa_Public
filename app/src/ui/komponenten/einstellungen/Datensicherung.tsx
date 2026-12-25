/**
 * Datensicherung im Bereich Ich: alle eigenen Daten als Datei sichern und wieder einspielen.
 *
 * Rolle im Gesamtbild: Teil der Karte „Daten auf diesem Gerät“, neben „Alle Daten löschen“
 * (Auftrag des Autors zu AP 12). Pflichtenheft 4, Stufe 2: Export und Import als eine Datei;
 * Konzept 9.4: sanfter Hinweis alle vier Wochen; seit 6.12.2026 mit wählbarem Abstand (zwei, vier
 * Wochen, nie), der auch die Erinnerung oben steuert (hinweise/SicherungsHinweis.tsx). Sichern und
 * Teilen laufen über sicherungAnlegen.ts, wie „Jetzt sichern“ der Erinnerung. Vor dem Einspielen fragt die App nach und
 * nennt, was in der Sicherung steckt, denn das Einspielen ersetzt alle Daten auf dem Gerät.
 * Neben der Überschrift steht ein Fragezeichen (Erklärung anfangs eingeklappt).
 * Die Zurück-Taste bricht die Rückfrage vor dem Einspielen ab (app/blattstapel.ts). Nach dem
 * Einspielen vergisst sie die gemerkte Stufe, damit keine Gratulation zu einer alten Stufe kommt.
 * Abhängigkeiten: app/blattstapel.ts, app/einstellungen.ts, bausteine/useRueckfrage.ts,
 * sicherungAnlegen.ts, speicher/sicherung.ts, speicher/speicher.ts, InfoKnopf, Segmentwahl, i18n,
 * fortschritt/abzeichenstand.ts.
 */
import { BellRing } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type RefObject } from "react";
import { useZurueckSchliesst } from "../../../app/blattstapel";
import { aendereEinstellungen, useEinstellungen } from "../../../app/einstellungen";
import { datumText, t } from "../../../i18n/sprache";
import { SICHERUNGSERINNERUNGEN } from "../../../speicher/format";
import {
  importiere,
  inhaltsangabe,
  pruefeSicherung,
  sicherungFaellig,
  type Sicherungspruefung,
} from "../../../speicher/sicherung";
import { useSpeicher } from "../../../speicher/speicher";
import { kannDateiTeilen } from "../bausteine/dateiAnbieten";
import { MitInfo } from "../bausteine/InfoKnopf";
import { Segmentwahl } from "../bausteine/Segmentwahl";
import { Knopfsymbol } from "../bausteine/Knopfsymbol";
import { useRueckfrage } from "../bausteine/useRueckfrage";
import { vergissGefeierteStufe } from "../fortschritt/abzeichenstand";
import { safariImBrowser } from "../../../app/safarihinweis";
import { Einstellungszeile } from "./Einstellungszeile";
import { legeSicherungAn, type Sicherungsweg } from "./sicherungAnlegen";
import { tFassung } from "../../../i18n/fassungstext";

/** So lange bleibt die Datei zum Herunterladen im Speicher. */
type Gepruefte = Extract<Sicherungspruefung, { ok: true }>;
type Stand =
  | { readonly art: "ruhe" }
  | { readonly art: "frage"; readonly sicherung: Gepruefte }
  | { readonly art: "meldung"; readonly text: string; readonly fehler: boolean };

function datum(iso: string): string {
  const zeit = new Date(iso);
  return Number.isNaN(zeit.getTime()) ? "?" : datumText(zeit);
}

function alsMeldung(fehler: unknown): string {
  return fehler instanceof Error ? fehler.message : String(fehler);
}

/** Abstand der Erinnerung: zwei Wochen, vier Wochen (Vorgabe) oder nie (seit 6.12.2026). */
function Erinnerungswahl() {
  const { sicherungserinnerung } = useEinstellungen();
  const name = t("sicherung.erinnerung.wahl");
  return (
    <Einstellungszeile
      symbol={BellRing}
      name={name}
      erklaerung={t("sicherung.erinnerung.erklaerung")}
      unten={
        <Segmentwahl
          name={name}
          werte={SICHERUNGSERINNERUNGEN}
          gewaehlt={sicherungserinnerung}
          text={(wert) => t(`sicherung.erinnerung.${wert}`)}
          beiWahl={(wert) => aendereEinstellungen({ sicherungserinnerung: wert })}
        />
      }
    />
  );
}

/**
 * Ob der Browser die Daten dauerhaft aufbewahrt (navigator.storage.persisted). Fragt neu, sobald
 * die Bitte beim Start (speicher.ts, V8) ein Ergebnis hat, damit die Anzeige nicht veraltet.
 */
function useDauerhaft(): boolean | null {
  const [dauerhaft, setzeDauerhaft] = useState<boolean | null>(null);
  const bitteErgebnis = useSpeicher((zustand) => zustand.dauerhaft);
  useEffect(() => {
    if (typeof navigator.storage?.persisted !== "function") return;
    navigator.storage.persisted().then(setzeDauerhaft, (fehler: unknown) => {
      console.warn("Dauerhafter Speicher nicht abfragbar:", fehler);
    });
  }, [bitteErgebnis]);
  return dauerhaft;
}

/** Hat der Stand ein Schach-Abenteuer (gespielt oder ruhend)? */
function mitAbenteuer(d: Pick<Gepruefte["daten"], "abenteuer" | "abenteuerplaetze">): boolean {
  return d.abenteuer !== null || d.abenteuerplaetze.length > 0;
}

/**
 * Rückfrage vor dem Einspielen mit der Inhaltsangabe der Sicherung. Fehlt der Sicherung das
 * Schach-Abenteuer, das auf diesem Gerät liegt, warnt ein eigener Satz (Bericht des
 * Schach-App-Chats, 4.12.2026: ältere Sicherungen löschten den Spielstand ohne Hinweis).
 */
function Rueckfrage({
  sicherung,
  ersetzen,
  abbrechen,
  abbrechenKnopf,
}: {
  sicherung: Gepruefte;
  ersetzen: () => void;
  abbrechen: () => void;
  abbrechenKnopf: RefObject<HTMLButtonElement | null>;
}) {
  useZurueckSchliesst(true, abbrechen);
  const angabe = inhaltsangabe(sicherung.daten);
  const abenteuerGehtVerloren =
    useSpeicher((z) => mitAbenteuer(z.daten)) && !mitAbenteuer(sicherung.daten);
  return (
    <div className="nachfrage" role="alertdialog" aria-label={t("sicherung.importieren")}>
      <p>
        {tFassung("sicherung.frage", {
          datum: datum(sicherung.exportiert),
          version: sicherung.appVersion,
          ...angabe,
        })}
      </p>
      {abenteuerGehtVerloren && (
        <p className="fehlertext" data-testid="sicherung-ohne-abenteuer">
          {t("sicherung.ohneAbenteuer")}
        </p>
      )}
      <div className="knopfreihe">
        <button type="button" className="knopf-gefahr" onClick={ersetzen}>
          {t("sicherung.ersetzen")}
        </button>
        <button ref={abbrechenKnopf} type="button" className="knopf-zweit" onClick={abbrechen}>
          {t("sicherung.abbrechen")}
        </button>
      </div>
    </div>
  );
}

/** Stand der letzten Sicherung, Hinweis alle vier Wochen, dauerhafter Speicher. */
function Sicherungsstand() {
  const daten = useSpeicher((zustand) => zustand.daten);
  const dauerhaft = useDauerhaft();
  const wert = dauerhaft === null ? "unbekannt" : dauerhaft ? "ja" : "nein";
  return (
    <>
      <p className="hinweis" data-testid="letzte-sicherung">
        {daten.letzteSicherung
          ? t("sicherung.letzte", { datum: datum(daten.letzteSicherung) })
          : t("sicherung.keine")}
      </p>
      {sicherungFaellig(daten, new Date(), safariImBrowser()) && (
        <p className="hinweis sicherung-faellig">{t("sicherung.faellig")}</p>
      )}
      <Erinnerungswahl />
      <dl className="einstellungen">
        <div className="einstellung">
          <dt>{t("sicherung.dauerhaft")}</dt>
          <dd>{t(`sicherung.dauerhaft.${wert}`)}</dd>
        </div>
      </dl>
      {safariImBrowser() && (
        <p className="hinweis" data-testid="sicherung-safari">
          {t("sicherung.safari")}
        </p>
      )}
    </>
  );
}

/**
 * Sichert alle eigenen Daten als Datei und spielt eine Sicherung wieder ein; vorher fragt sie nach,
 * weil das Einspielen alles auf dem Gerät ersetzt.
 */
export function Datensicherung() {
  const [stand, setzeStand] = useState<Stand>({ art: "ruhe" });
  const auswahl = useRef<HTMLInputElement>(null);
  const melde = (text: string, fehler: boolean) => setzeStand({ art: "meldung", text, fehler });
  const { abbrechen, ausloeser } = useRueckfrage(stand.art === "frage" ? "einspielen" : null);

  // Herunterladen, oder für das iPhone (seit 0.2.91) dieselbe Datei über das Teilen-Menü.
  const sichere = async (weg: Sicherungsweg) => {
    const ergebnis = await legeSicherungAn(weg);
    if (ergebnis.art === "fehler")
      melde(t("sicherung.exportFehler", { fehler: ergebnis.meldung }), true);
    else if (ergebnis.art === "gesichert")
      melde(
        t(weg === "teilen" ? "sicherung.geteilt" : "sicherung.exportiert", {
          datei: ergebnis.datei,
        }),
        false,
      );
  };

  const gewaehlt = async (ereignis: ChangeEvent<HTMLInputElement>) => {
    const datei = ereignis.target.files?.[0];
    ereignis.target.value = "";
    if (!datei) return;
    try {
      const pruefung = pruefeSicherung(await datei.text(), new Date());
      if (pruefung.ok) setzeStand({ art: "frage", sicherung: pruefung });
      else melde(t(`sicherung.fehler.${pruefung.grund}`), true);
    } catch (fehler) {
      console.error("Sicherungsdatei nicht lesbar:", fehler);
      melde(t("sicherung.fehler.lesen", { fehler: alsMeldung(fehler) }), true);
    }
  };

  const ersetze = async (sicherung: Gepruefte) => {
    const ok = await importiere(sicherung.daten, sicherung.kurs);
    // Keine Gratulation zu alten Stufen der eingespielten Daten (N2495).
    if (ok) vergissGefeierteStufe();
    melde(t(ok ? "sicherung.eingespielt" : "sicherung.nichtGespeichert"), !ok);
  };

  return (
    <div className="datensicherung">
      <MitInfo
        zeile={<h3 className="einstellung-name">{t("sicherung.titel")}</h3>}
        erklaerung={t("sicherung.erklaerung")}
        thema={t("sicherung.titel")}
      />
      <Sicherungsstand />
      <div className="knopfreihe">
        <button type="button" className="knopf-zweit" onClick={() => void sichere("herunterladen")}>
          <Knopfsymbol art="herunterladen" />
          {t("sicherung.exportieren")}
        </button>
        {kannDateiTeilen() && (
          <button type="button" className="knopf-zweit" onClick={() => void sichere("teilen")}>
            <Knopfsymbol art="teilen" />
            {t("sicherung.teilen")}
          </button>
        )}
        <button
          ref={ausloeser("einspielen")}
          type="button"
          className="knopf-zweit"
          onClick={() => auswahl.current?.click()}
        >
          <Knopfsymbol art="einspielen" />
          {t("sicherung.importieren")}
        </button>
      </div>
      <input
        ref={auswahl}
        type="file"
        accept="application/json,.json"
        hidden
        data-testid="sicherung-datei"
        onChange={(ereignis) => void gewaehlt(ereignis)}
      />
      {stand.art === "frage" && (
        <Rueckfrage
          sicherung={stand.sicherung}
          ersetzen={() => void ersetze(stand.sicherung)}
          abbrechen={() => setzeStand({ art: "ruhe" })}
          abbrechenKnopf={abbrechen}
        />
      )}
      {stand.art === "meldung" && (
        <p className={stand.fehler ? "fehlertext" : "hinweis"} role="status">
          {stand.text}
        </p>
      )}
    </div>
  );
}
