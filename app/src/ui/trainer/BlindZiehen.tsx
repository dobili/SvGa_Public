/**
 * Blindschach, Übung „Blind ziehen“: kurze Taktikaufgabe einprägen, dann ohne Brett lösen.
 *
 * Rolle im Gesamtbild: Dritte Übung des Trainers „blindschach“ (training/blindzuege.ts). Erst
 * zeigt das Merkbrett die Stellung; danach schreibt der Leser seinen Zug in der Notation der
 * Sprache oder tippt ihn aus Bausteinen (Notationstastatur, Figur, dann Zielfeld). Die Antwort
 * der Gegenseite sagt die App als Satz an („Schwarz: Kxh8“, wie die Zugansage des Brettes). Wer
 * die Stellung noch einmal sehen muss oder die Lösung zeigt, löst nicht blind: Die Aufgabe zählt
 * dann nicht als richtig, wie bei den Hilfen im Taktiktrainer.
 * Abhängigkeiten: training/blindzuege.ts, training/taktiktrainer.ts, schach/zugansage.ts,
 * Merkbrett, Notationstastatur, Trainerbrett, i18n.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { sprache, t } from "../../i18n/sprache";
import { ohneZugzeichen, sanInSprache } from "../../schach/notation";
import { zugansageText } from "../../schach/zugansage";
import type { Blindaufgabe } from "../../training/blindzuege";
import { Merkbrett } from "./Merkbrett";
import { Notationstastatur } from "./Notationstastatur";
import { Antwortmeldung } from "./Rundenrahmen";
import { useSammelstellung } from "./sammelstellung";
import { Trainerbrett } from "./Trainerbrett";
import { amZug, useBlindloesung, type Blindmeldung } from "./useBlindloesung";
import type { Runde } from "./useRunde";

/** Die Ansage eines Zuges der Gegenseite, etwa „Schwarz: Kxh8“ oder „Weiß: Dh7, Matt“. */
function ansage(farbe: "w" | "b", san: string): string {
  const ende = san.endsWith("#") ? "matt" : san.endsWith("+") ? "schach" : null;
  return zugansageText({ farbe, san: ohneZugzeichen(san), ende });
}

/** Die bisherigen Züge als Zugfolge in der Sprache, etwa „Td8+ Kxd8“. */
function zugfolge(zuege: readonly string[]): string {
  return zuege.map((z) => sanInSprache(z, sprache())).join(" ");
}

/** Der Satz unter der Eingabe. */
function Meldezeile({ meldung }: { meldung: Blindmeldung }) {
  if (meldung === null) return null;
  if (meldung === "falsch")
    return <Antwortmeldung richtig={false}>{t("blindschach.zugFalsch")}</Antwortmeldung>;
  if (typeof meldung === "string")
    return (
      <p className="meldung" role="status" data-testid="blind-hinweis">
        {t(meldung === "mehrdeutig" ? "blindschach.mehrdeutig" : "blindschach.unmoeglich")}
      </p>
    );
  return (
    <p className="meldung gut" role="status" data-testid="blind-antwort">
      {t("blindschach.antwortGegner", { zug: ansage(meldung.farbe, meldung.antwort) })}
    </p>
  );
}

/** Ob das Gerät mit dem Finger bedient wird (Handy, Tablet): Dann sind Bausteine der Standard. */
function mitFinger(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
}

/** Das Textfeld für den Zug; beim Erscheinen liegt der Fokus darauf (das Brett ist gerade weg). */
function Tippfeld({ eingabe, setze }: { eingabe: string; setze: (text: string) => void }) {
  const feld = useRef<HTMLInputElement>(null);
  useEffect(() => {
    feld.current?.focus();
  }, []);
  return (
    <input
      type="text"
      data-testid="blind-eingabe"
      aria-label={t("blindschach.eingabe")}
      placeholder={t("koordinatentrainer.beispiel")}
      value={eingabe}
      autoCapitalize="off"
      autoComplete="off"
      spellCheck={false}
      ref={feld}
      onChange={(e) => setze(e.target.value)}
    />
  );
}

/**
 * Eingabe des Zuges: Bausteine (Standard auf dem Handy, die Handytastatur verdeckt sonst die
 * halbe Seite) oder Textfeld (Standard mit Tastatur), umschaltbar.
 */
function Zugeingabe({ pruefe }: { pruefe: (text: string) => void }) {
  const [eingabe, setzeEingabe] = useState("");
  const [tasten, setzeTasten] = useState(mitFinger);
  const absenden = (ereignis: React.FormEvent) => {
    ereignis.preventDefault();
    if (eingabe.trim() === "") return;
    pruefe(eingabe);
    setzeEingabe("");
  };
  return (
    <>
      <form className={tasten ? "tastenformular" : "eingabezeile"} onSubmit={absenden}>
        {tasten ? (
          <Notationstastatur text={eingabe} setze={setzeEingabe} gesperrt={false} />
        ) : (
          <Tippfeld eingabe={eingabe} setze={setzeEingabe} />
        )}
        <button
          type="submit"
          className="knopf-haupt"
          data-testid="blind-pruefen"
          disabled={eingabe.trim() === ""}
        >
          {t("trainer.pruefen")}
        </button>
      </form>
      <button
        type="button"
        className="knopf-link"
        data-testid="blind-umschalten"
        onClick={() => setzeTasten(!tasten)}
      >
        {t(tasten ? "koordinatentrainer.lieberTippen" : "blindschach.lieberBausteine")}
      </button>
    </>
  );
}

/** Hilfen ohne Blindwertung: Stellung noch einmal zeigen, Lösung zeigen. */
function Hilfen({
  zeigeBrett,
  zeigeLoesung,
}: {
  zeigeBrett: () => void;
  zeigeLoesung: () => void;
}) {
  return (
    <div className="uebung-hilfe">
      <button type="button" className="knopf-link" onClick={zeigeBrett}>
        {t("blindschach.nochmalZeigen")}
      </button>
      <button type="button" className="knopf-link" onClick={zeigeLoesung}>
        {t("uebung.loesungZeigen")}
      </button>
    </div>
  );
}

/** Nach dem Lösen: Lösung, warum sie nicht zählt (falls), und das Brett der Endstellung. */
function Abschluss({
  stand,
  loesung,
  gedreht,
}: {
  stand: ReturnType<typeof useBlindloesung>;
  loesung: readonly string[];
  gedreht: boolean;
}) {
  const saetze = [
    t("taktiktrainer.loesung", { zuege: zugfolge(loesung) }),
    ...(!stand.gezeigt && stand.hilfe ? [t("blindschach.zaehltNichtHilfe")] : []),
    ...(!stand.gezeigt && !stand.hilfe && stand.fehler ? [t("blindschach.zaehltNichtFehler")] : []),
  ];
  return (
    <>
      <Antwortmeldung richtig={!stand.gezeigt}>{saetze.join(" ")}</Antwortmeldung>
      <Trainerbrett fen={stand.fen} gedreht={gedreht} beschriftung={t("blindschach.merkbrett")} />
    </>
  );
}

/** Eine Aufgabe „Blind ziehen“ in der Runde: erst einprägen, dann ohne Brett ziehen. */
export function BlindZugaufgabe({ aufgabe, runde }: { aufgabe: Blindaufgabe; runde: Runde }) {
  const { zugaufgabe } = aufgabe;
  const loesung = zugaufgabe.linien[0] ?? [];
  useSammelstellung(zugaufgabe.fen, { fen: zugaufgabe.fen, zuege: loesung });
  const stand = useBlindloesung(aufgabe, runde);
  const [verdeckt, setzeVerdeckt] = useState(false);
  const ausblenden = useCallback(() => setzeVerdeckt(true), []);
  const fertig = runde.ergebnis !== null;
  const gedreht = amZug(zugaufgabe.fen) === "b";
  const ziel = t(`taktiktrainer.ziel.${aufgabe.aufgabe.ziel}`, {
    farbe: t(`farbe.${amZug(zugaufgabe.fen)}`),
  });
  if (!verdeckt)
    return (
      <>
        <p className="trainer-auftrag">{ziel}</p>
        <p className="hinweis">{t("blindschach.ziehAuftrag")}</p>
        <Merkbrett fen={stand.fen} gedreht={gedreht} ausblenden={ausblenden} />
      </>
    );
  const zeigeBrett = () => {
    stand.nimmHilfe();
    setzeVerdeckt(false);
  };
  return (
    <>
      <p className="trainer-auftrag">{ziel}</p>
      {stand.zuege.length > 0 && (
        <p className="hinweis" data-testid="blind-bisher">
          {t("blindschach.bisher", { zuege: zugfolge(stand.zuege) })}
        </p>
      )}
      {!fertig && <p className="hinweis">{t("blindschach.ausgeblendetZug")}</p>}
      {!fertig && <Zugeingabe pruefe={stand.pruefe} />}
      <Meldezeile meldung={stand.meldung} />
      {!fertig && <Hilfen zeigeBrett={zeigeBrett} zeigeLoesung={stand.zeigeLoesung} />}
      {fertig && <Abschluss stand={stand} loesung={loesung} gedreht={gedreht} />}
    </>
  );
}
