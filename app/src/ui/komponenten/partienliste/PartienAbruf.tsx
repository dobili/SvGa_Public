/**
 * Abschnitt „Von Lichess oder Chess.com holen“ an der Partienliste (Funktion E, freigegeben vom
 * Autor am 5.12.2026: nur auf Knopfdruck, Datenschutzsatz in „Deine Daten“).
 *
 * Rolle im Gesamtbild: Ein Aufklapper neben „Partie einlesen (PGN)“ (PgnImport.tsx). Der Leser
 * wählt die Plattform, gibt seinen Benutzernamen ein und tippt „Partien holen“; erst dann geht eine
 * Anfrage hinaus (app/partienabruf.ts). Die letzten Partien erscheinen als Liste zum Auswählen
 * (Abrufliste.tsx). Ohne Netz, bei unbekanntem Namen, zu vielen Anfragen oder ohne Partien steht
 * eine verständliche Meldung da. Der Name wird nach einem erfolgreichen Holen auf dem Gerät gemerkt
 * und lässt sich mit „Namen vergessen“ löschen. Unter dem Knopf sagt ein Satz, was gesendet wird.
 * Abhängigkeiten: app/partienabruf.ts, Abrufliste, Aufklapper, Segmentwahl, i18n.
 */
import { useState } from "react";
import {
  gemerkterZugang,
  holePartien,
  merkeZugang,
  vergissZugang,
  type Abruffehler,
} from "../../../app/partienabruf";
import { t } from "../../../i18n/sprache";
import type { Abrufliste as Liste, Plattform } from "../../../spiel/abrufpartien";
import { Aufklapper } from "../bausteine/Aufklapper";
import { Segmentwahl } from "../bausteine/Segmentwahl";
import { Abrufliste, Uebersprungen } from "./Abrufliste";

const PLATTFORMEN: readonly Plattform[] = ["lichess", "chesscom"];
/** Abschnitt der Datenschutzerklärung zum Holen der Partien (in jeder Sprachfassung gleich). */
const ABSCHNITT = "#partien-holen";

/** Was der Abschnitt gerade zeigt. */
type Stand =
  | { readonly art: "ruhe" }
  | { readonly art: "laedt" }
  | { readonly art: "fehler"; readonly fehler: Abruffehler; readonly liste?: Liste }
  | { readonly art: "liste"; readonly liste: Liste };

/** Der Name der Plattform, wie er in den Sätzen steht. */
function plattformname(plattform: Plattform): string {
  return t(`spielen.abruf.${plattform}`);
}

/** Die Meldung zu einem Fehler, mit Plattform und Namen. */
function Fehlermeldung(props: { fehler: Abruffehler; plattform: Plattform; name: string }) {
  const text = t(`spielen.abruf.fehler.${props.fehler}`, {
    plattform: plattformname(props.plattform),
    name: props.name.trim(),
  });
  return (
    <p className="fehlertext" role="alert" data-testid="abruf-fehler">
      {text}
    </p>
  );
}

/** Feld für den Namen mit „Namen vergessen“, solange einer gemerkt ist. */
function Namensfeld(props: {
  name: string;
  setzeName: (name: string) => void;
  gemerkt: boolean;
  vergessen: () => void;
}) {
  return (
    <>
      <label className="einstellung-name">
        {t("spielen.abruf.name")}
        <input
          className="textfeld"
          type="text"
          value={props.name}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          onChange={(e) => props.setzeName(e.target.value)}
        />
      </label>
      {props.gemerkt && (
        <button type="button" className="knopf-link" onClick={props.vergessen}>
          {t("spielen.abruf.vergessen")}
        </button>
      )}
    </>
  );
}

/** Das Formular im Aufklapper: Plattform, Name, Knopf, Meldung oder Liste. */
function Formular() {
  const [anfang] = useState(gemerkterZugang);
  const [plattform, setzePlattform] = useState<Plattform>(anfang?.plattform ?? "lichess");
  const [name, setzeName] = useState(anfang?.name ?? "");
  const [gemerkt, setzeGemerkt] = useState(anfang !== null);
  const [hinweis, setzeHinweis] = useState<string | null>(null);
  const [stand, setzeStand] = useState<Stand>({ art: "ruhe" });
  const holen = () => {
    if (stand.art === "laedt") return;
    setzeStand({ art: "laedt" });
    setzeHinweis(null);
    holePartien(plattform, name, new Date())
      .then((antwort) => {
        if (antwort.ok || antwort.fehler === "keinePartien") {
          merkeZugang(plattform, name);
          setzeGemerkt(true);
        }
        setzeStand(
          antwort.ok ? { art: "liste", liste: antwort.liste } : { art: "fehler", ...antwort },
        );
      })
      .catch((grund: unknown) => {
        console.error("Partien holen fehlgeschlagen:", grund);
        setzeStand({ art: "fehler", fehler: "antwort" });
      });
  };
  const vergessen = () => {
    vergissZugang();
    setzeGemerkt(false);
    setzeName("");
    setzeHinweis(t("spielen.abruf.vergessenFertig"));
  };
  return (
    <form
      className="fehlerformular"
      data-testid="partienabruf"
      onSubmit={(e) => {
        e.preventDefault();
        holen();
      }}
    >
      <Segmentwahl
        name={t("spielen.abruf.plattform")}
        werte={PLATTFORMEN}
        gewaehlt={plattform}
        text={plattformname}
        beiWahl={(p) => {
          setzePlattform(p);
          setzeStand({ art: "ruhe" });
        }}
      />
      <Namensfeld name={name} setzeName={setzeName} gemerkt={gemerkt} vergessen={vergessen} />
      <button type="submit" className="knopf-haupt" disabled={stand.art === "laedt"}>
        {t("spielen.abruf.knopf")}
      </button>
      <p className="hinweis klein">
        {t("spielen.abruf.datenschutz", { plattform: plattformname(plattform) })}{" "}
        <a href={t("installation.datenschutzPfad") + ABSCHNITT}>{t("melden.datenschutzLink")}</a>
      </p>
      {hinweis && (
        <p className="hinweis" role="status">
          {hinweis}
        </p>
      )}
      {stand.art === "laedt" && (
        <p className="hinweis" role="status">
          {t("spielen.abruf.laedt")}
        </p>
      )}
      {stand.art === "fehler" && (
        <Fehlermeldung fehler={stand.fehler} plattform={plattform} name={name} />
      )}
      {stand.art === "fehler" && stand.liste && <Uebersprungen liste={stand.liste} />}
      {stand.art === "liste" && (
        <Abrufliste liste={stand.liste} plattform={plattformname(plattform)} />
      )}
    </form>
  );
}

/** Der Aufklapper „Von Lichess oder Chess.com holen“ mit Erklärung hinter dem Fragezeichen. */
export function PartienAbruf() {
  return (
    <Aufklapper
      text={t("spielen.abruf.titel")}
      erklaerung={t("spielen.abruf.erklaerung")}
      thema={t("spielen.abruf.titel")}
    >
      <Formular />
    </Aufklapper>
  );
}
