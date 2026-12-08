/**
 * Auswahl der Druckansicht: Inhalt, Kapitel oder Motiv, Anzahl, Diagramme je Seite, Lösungsseite.
 *
 * Rolle im Gesamtbild: Funktion C „Druckansicht“. Schlichte Auswahllisten des Systems, weil sie
 * auf dem Handy wie am Rechner gut zu bedienen sind und der Bildschirm ohnehin vor allem die
 * Vorschau zeigt. Jede Änderung baut das Blatt darunter sofort neu.
 * Abhängigkeiten: druck/druckwahl.ts, training/taktiktrainer.ts, daten/laden.ts (Typen), i18n.
 */
import type { Datenverzeichnis, Kapitel } from "../../../daten/laden";
import {
  DRUCKQUELLEN,
  grundwahl,
  JE_SEITE,
  TAKTIK_ANZAHLEN,
  type Druckquelle,
  type Druckwahl,
} from "../../../druck/druckwahl";
import { t } from "../../../i18n/sprache";
import type { Taktikthema } from "../../../training/taktiktrainer";
import { themenname } from "./drucktexte";

/** Eine Wahlmöglichkeit einer Liste. */
interface Option {
  readonly wert: string;
  readonly text: string;
}

/** Eine beschriftete Auswahlliste. */
function Wahl({
  titel,
  wert,
  optionen,
  setze,
  testkennung,
}: {
  titel: string;
  wert: string;
  optionen: readonly Option[];
  setze: (wert: string) => void;
  testkennung: string;
}) {
  return (
    <label className="druckwahl-zeile" data-testid={testkennung}>
      <span className="druckwahl-titel">{titel}</span>
      <select value={wert} onChange={(e) => setze(e.target.value)}>
        {optionen.map((o) => (
          <option key={o.wert} value={o.wert}>
            {o.text}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Was die Auswahl an Listen braucht: Kapitel, Abschnitte und Themen mit Aufgaben. */
export interface Auswahllisten {
  readonly verzeichnis: Datenverzeichnis | null;
  readonly kapitel: Kapitel | null;
  readonly themen: readonly Taktikthema[];
}

/** Die Zeilen für Kapitel und Abschnitt (Abbildungen und Übungen). */
function Kapitelzeilen({
  wahl,
  setze,
  listen,
}: {
  wahl: Druckwahl;
  setze: (wahl: Druckwahl) => void;
  listen: Auswahllisten;
}) {
  const kapitelliste = (listen.verzeichnis?.kapitel ?? []).map((k) => ({
    wert: String(k.kapitel),
    text: t("druck.kapitelEintrag", { nummer: k.kapitel, titel: k.titel }),
  }));
  const abschnitte = [
    { wert: "", text: t("druck.abschnittAlle") },
    ...(listen.kapitel?.abschnitte ?? []).map((a) => ({
      wert: a.nummer,
      text: `${a.nummer} ${a.titel}`,
    })),
  ];
  return (
    <>
      <Wahl
        titel={t("druck.zeile.kapitel")}
        wert={String(wahl.kapitel)}
        optionen={kapitelliste}
        setze={(w) => setze({ ...wahl, kapitel: Number(w), abschnitt: null })}
        testkennung="druck-kapitel"
      />
      {wahl.quelle === "abbildungen" && (
        <Wahl
          titel={t("druck.zeile.abschnitt")}
          wert={wahl.abschnitt ?? ""}
          optionen={abschnitte}
          setze={(w) => setze({ ...wahl, abschnitt: w === "" ? null : w })}
          testkennung="druck-abschnitt"
        />
      )}
    </>
  );
}

/** Die Zeilen für Motiv und Anzahl (Taktikaufgaben). */
function Taktikzeilen({
  wahl,
  setze,
  listen,
}: {
  wahl: Druckwahl;
  setze: (wahl: Druckwahl) => void;
  listen: Auswahllisten;
}) {
  const themen = listen.themen.length > 0 ? listen.themen : [wahl.thema];
  return (
    <>
      <Wahl
        titel={t("druck.zeile.thema")}
        wert={wahl.thema}
        optionen={themen.map((th) => ({ wert: th, text: themenname(th) }))}
        setze={(w) => setze({ ...wahl, thema: themen.find((th) => th === w) ?? "gemischt" })}
        testkennung="druck-thema"
      />
      <Wahl
        titel={t("druck.zeile.anzahl")}
        wert={String(wahl.anzahl)}
        optionen={TAKTIK_ANZAHLEN.map((a) => ({ wert: String(a), text: String(a) }))}
        setze={(w) => setze({ ...wahl, anzahl: Number(w) })}
        testkennung="druck-anzahl"
      />
    </>
  );
}

/**
 * Die ganze Auswahl.
 *
 * Eingaben: Auswahl, Setzen, Listen aus den geladenen Daten.
 * Beispiel: „Inhalt: Übungen eines Kapitels · Kapitel 7 · Diagramme je Seite: 4 · Lösungsseite“.
 * Sonderfall: Ein Wechsel des Inhalts setzt die übrigen Werte auf die Vorwahl dieses Inhalts,
 * behält aber Kapitel und Lösungsseite.
 */
export function Druckauswahl({
  wahl,
  setze,
  listen,
}: {
  wahl: Druckwahl;
  setze: (wahl: Druckwahl) => void;
  listen: Auswahllisten;
}) {
  const wechsle = (w: string) => {
    const quelle = DRUCKQUELLEN.find((q) => q === w) ?? "abbildungen";
    const kapitel = wahl.quelle === "taktik" ? undefined : wahl.kapitel;
    setze({ ...grundwahl(quelle, kapitel), loesungen: wahl.loesungen });
  };
  return (
    <section className="karte druckwahl" data-testid="druckwahl" data-tour="druck-auswahl">
      <Wahl
        titel={t("druck.zeile.quelle")}
        wert={wahl.quelle}
        optionen={DRUCKQUELLEN.map((q: Druckquelle) => ({ wert: q, text: t(`druck.quelle.${q}`) }))}
        setze={wechsle}
        testkennung="druck-quelle"
      />
      {wahl.quelle === "taktik" ? (
        <Taktikzeilen wahl={wahl} setze={setze} listen={listen} />
      ) : (
        <Kapitelzeilen wahl={wahl} setze={setze} listen={listen} />
      )}
      <Wahl
        titel={t("druck.zeile.jeSeite")}
        wert={String(wahl.jeSeite)}
        optionen={JE_SEITE.map((j) => ({ wert: String(j), text: String(j) }))}
        setze={(w) =>
          setze({ ...wahl, jeSeite: JE_SEITE.find((j) => String(j) === w) ?? wahl.jeSeite })
        }
        testkennung="druck-jeseite"
      />
      <label className="druckwahl-haken" data-testid="druck-loesungen">
        <input
          type="checkbox"
          checked={wahl.loesungen}
          onChange={(e) => setze({ ...wahl, loesungen: e.target.checked })}
        />
        {t("druck.zeile.loesungen")}
      </label>
      {wahl.quelle === "abbildungen" && wahl.loesungen && (
        <p className="hinweis">{t("druck.hinweisUnterschriften")}</p>
      )}
    </section>
  );
}
