/**
 * Bildschirm „Übung“: eine Übung des Buches auf dem Brett lösen (AP 13).
 *
 * Rolle im Gesamtbild: Konzept 9.2, Eingabeart „Zug ziehen“ für die Übungen. Oben steht der
 * Aufgabentext aus dem Buch (Ausnahme des Autors von „keine Buchtexte in der App“, 20.12.2026:
 * Man soll für eine Übung nicht im Buch blättern müssen); dazu Diagramm, Seite am Zug, Rückmeldung, Hinweise in drei Stufen (Motiv, Figur, Zug als Pfeil), „Lösung zeigen“ und
 * danach die freigegebene knappe Erklärung (inhalte/de/texte/). Denkaufgaben ohne Zug auf dem
 * Brett: erst selbst denken, dann Erklärung lesen und sich einschätzen.
 * Eine Reihe von Übungen (Kapitel oder fällige Wiederholungen) geht mit „Nächste Übung“ weiter.
 * Nach einem falschen Zug zeigt Falschzugmeldung, wie viel er laut Engine verliert (roter Pfeil;
 * Wunsch des Autors, 27.10.2026). Nach dem Lösen (oder „Lösung zeigen“) öffnet „Als Variante
 * öffnen“ die Übung mit ihrer Lösung im Variationsbrowser (Stufe 4; vorher nicht, damit die
 * Lösung verborgen bleibt).
 * Abhängigkeiten: useUebung.ts, training/uebungsaufgabe.ts, Brettbereich, Falschzugmeldung,
 * Navigation, i18n.
 */
import { useMemo } from "react";
import { useNavigation } from "../../app/navigationsKontext";
import type { Uebungsverweis } from "../../app/stapel";
import { ladeKapitel, type Kapitel, type Textteil } from "../../daten/laden";
import type { Uebung as UebungDaten } from "../../daten/generiert/uebung";
import { t } from "../../i18n/sprache";
import { ROLLENBUCHSTABE, stellungAusFen } from "../../schach/stellung";
import { aufgabeZu, zusaetzlichAkzeptiert } from "../../training/uebungsaufgabe";
import { Brettbereich } from "../komponenten/brettbedienung/Brettbereich";
import { EinzigerZug } from "../komponenten/kapitel/EinzigerZug";
import { Kopfzeile } from "../komponenten/rahmen/Kopfzeile";
import { useBrettbedienung } from "../komponenten/brettbedienung/useBrettbedienung";
import { useDaten } from "../komponenten/bausteine/useDaten";
import { HOECHSTE_STUFE, useUebung, type Uebungssteuerung } from "../komponenten/kapitel/useUebung";
import { Falschzugmeldung } from "../trainer/Falschzugmeldung";
import { Knopfsymbol } from "../komponenten/bausteine/Knopfsymbol";
import { GabelKnopf } from "../komponenten/varianten/VariantenHinweis";
import { alsWert } from "../komponenten/varianten/variantenwert";
import { Ladefehler } from "../komponenten/bausteine/Ladefehler";
import { Buchtext } from "../komponenten/abbildung/Unterschrift";

const OHNE_WAHL = () => undefined;

/** Hinweise in drei Stufen und „Lösung zeigen“, nach „Erst selbst denken“. */
function Hilfe({ s, uebung }: { s: Uebungssteuerung; uebung: UebungDaten }) {
  if (s.status !== "offen") return null;
  if (!s.hilfeFrei) {
    return (
      <div className="uebung-hilfe" data-tour="uebung-hilfe">
        <p className="hinweis">{t("uebung.erstDenken")}</p>
        <button type="button" className="knopf-zweit" onClick={s.nachgedacht}>
          {t("uebung.nachgedacht")}
        </button>
      </div>
    );
  }
  return (
    <div className="uebung-hilfe" data-tour="uebung-hilfe">
      {s.stufe >= 1 && uebung.erklaerung && (
        <p data-testid="hinweis-motiv">
          {t("uebung.hinweisMotiv", { motiv: uebung.erklaerung.motiv })}
        </p>
      )}
      {s.stufe >= 2 && s.naechsteFigur && (
        <p>{t("uebung.hinweisFigur", { figur: t(`figur.${ROLLENBUCHSTABE[s.naechsteFigur]}`) })}</p>
      )}
      {s.stufe >= HOECHSTE_STUFE && <p>{t("uebung.hinweisZug")}</p>}
      <div className="knopfzeile">
        {s.stufe < HOECHSTE_STUFE && (
          <button type="button" className="knopf-zweit" onClick={s.hinweis}>
            <Knopfsymbol art="hinweis" />
            {t("uebung.hinweis", { stufe: s.stufe + 1 })}
          </button>
        )}
        <button type="button" className="knopf-link" onClick={s.zeigeLoesung}>
          <Knopfsymbol art="loesung" />
          {t("uebung.loesungZeigen")}
        </button>
      </div>
    </div>
  );
}

/** Die freigegebene Erklärung nach dem Lösen oder nach „Lösung zeigen“. */
function Erklaerung({ uebung }: { uebung: UebungDaten }) {
  const e = uebung.erklaerung;
  if (!e) return <p className="hinweis">{t("uebung.ohneErklaerung")}</p>;
  return (
    <section className="karte uebung-erklaerung" data-testid="uebung-erklaerung">
      {e.loesung && <p className="uebung-loesung">{e.loesung}</p>}
      <p>
        <strong>{e.motiv}.</strong> {e.text}
      </p>
      <EinzigerZug uebung={uebung.id} />
    </section>
  );
}

function Rueckmeldung({ s }: { s: Uebungssteuerung }) {
  if (s.status === "geloest")
    return (
      <p className="meldung gut" role="status">
        {t(s.meldung === "anders" ? "uebung.geloestAnders" : "uebung.geloest")}
      </p>
    );
  if (s.status === "gezeigt")
    return (
      <p className="meldung" role="status">
        {t("uebung.gezeigt")}
      </p>
    );
  if (s.meldung === "falsch")
    return (
      <p className="meldung schlecht" role="status">
        {t("uebung.falsch")}
      </p>
    );
  if (s.meldung === "weiter")
    return (
      <p className="meldung gut" role="status">
        {t("uebung.weiter")}
      </p>
    );
  return null;
}

/** Selbsteinschätzung bei Denkaufgaben. */
function Einschaetzung({ s }: { s: Uebungssteuerung }) {
  if (s.eingeschaetzt) return <p className="hinweis">{t("uebung.eingeschaetzt")}</p>;
  return (
    <div
      className="knopfzeile"
      role="group"
      aria-label={t("uebung.einschaetzen")}
      data-tour="uebung-einschaetzen"
    >
      <button type="button" className="knopf-zweit" onClick={() => s.schaetzeEin("richtig")}>
        {t("uebung.selbstRichtig")}
      </button>
      <button type="button" className="knopf-zweit" onClick={() => s.schaetzeEin("mitHilfe")}>
        {t("uebung.selbstTeils")}
      </button>
      <button type="button" className="knopf-zweit" onClick={() => s.schaetzeEin("falsch")}>
        {t("uebung.selbstFalsch")}
      </button>
    </div>
  );
}

function Weiter({ reihe, hier }: { reihe: readonly Uebungsverweis[]; hier: string }) {
  const { ersetze, zurueck } = useNavigation();
  const index = reihe.findIndex((v) => v.id === hier);
  const naechste = index >= 0 ? reihe[index + 1] : undefined;
  return (
    <div className="knopfzeile" data-tour="uebung-weiter">
      {naechste ? (
        <button
          type="button"
          className="knopf-haupt"
          onClick={() => ersetze({ bildschirm: "uebung", ...naechste, reihe })}
        >
          {t("uebung.naechste")}
        </button>
      ) : (
        <button type="button" className="knopf-zweit" onClick={zurueck}>
          {t("uebung.fertig")}
        </button>
      )}
    </div>
  );
}

/**
 * Der Auftrag aus dem Buch: erst die Unterschrift des Diagramms, dann der Text der Übung.
 *
 * Warum beides: Im Buch steht der Auftrag oft nur unter dem Diagramm. Die Übungen 35 bis 49
 * („Weiß am Zug setzt in zwei Zügen matt.“) haben gar keinen eigenen Text, und Unterschriften wie
 * „Nach 1. e4 e5 2. Sf3 d5, Weiß am Zug.“ sagen, wie die Stellung entstand (App-Prüfung,
 * 22.12.2026). Sonderfall: Eine Übung ohne Diagramm zeigt nur ihren Text.
 */
function Aufgabentext(props: Readonly<Record<"auftrag" | "aufgabe", readonly Textteil[]>>) {
  const { navigiere } = useNavigation();
  const beiVerweis = (nummer: string) => navigiere({ bildschirm: "abbildung", nummer });
  return (
    <div className="uebung-aufgabe" data-testid="uebung-aufgabe">
      {props.auftrag.length > 0 && (
        <p className="uebung-lage" data-testid="uebung-lage">
          <Buchtext teile={props.auftrag} aktionen={{ beiVerweis }} />
        </p>
      )}
      {props.aufgabe.length > 0 && (
        <p>
          <Buchtext teile={props.aufgabe} aktionen={{ beiVerweis }} />
        </p>
      )}
    </div>
  );
}

/** Inhalt, sobald Kapitel und Übung da sind. */
function Inhalt({
  kapitel,
  uebung,
  reihe,
}: {
  kapitel: Kapitel;
  uebung: UebungDaten;
  reihe: readonly Uebungsverweis[];
}) {
  const { navigiere } = useNavigation();
  const erste = uebung.abbildungen[0];
  const diagramm = kapitel.abbildungen.find((a) => a.id === erste);
  const startFen = diagramm?.fen ?? null;
  const aufgabe = useMemo(
    () =>
      aufgabeZu(startFen, uebung.erklaerung?.loesung ?? null, [
        ...(uebung.erklaerung?.akzeptiert ?? []),
        ...zusaetzlichAkzeptiert(uebung.id),
      ]),
    [startFen, uebung],
  );
  const s = useUebung(uebung, aufgabe, startFen ?? "");
  const bedienung = useBrettbedienung(s, aufgabe.art === "zug" ? "ziehen" : null, OHNE_WAHL);
  const stellung = useMemo(() => (startFen ? stellungAusFen(s.fen) : null), [startFen, s.fen]);
  const fertig = s.status !== "offen" || (aufgabe.art === "denken" && s.hilfeFrei);
  return (
    <div className="uebung" data-testid="uebung">
      <Aufgabentext auftrag={diagramm?.unterschrift ?? []} aufgabe={uebung.aufgabe} />
      <p className="hinweis" data-tour="uebung-auftrag">
        {aufgabe.art === "zug" ? t("uebung.auftragZug") : t("uebung.auftragDenken")}
        {erste && (
          <>
            {" "}
            <button
              type="button"
              className="verweis"
              onClick={() => navigiere({ bildschirm: "abbildung", nummer: erste })}
            >
              {t("abbildung.titel", { nummer: erste })}
            </button>
          </>
        )}
      </p>
      {stellung?.ok && (
        <Brettbereich
          stellung={stellung.wert}
          markierungen={s.markierungen}
          letzterZug={null}
          bedienung={bedienung}
          beschriftung={t("uebung.titel", { nummer: uebung.nummer })}
        />
      )}
      <Rueckmeldung s={s} />
      <Falschzugmeldung
        falschzug={s.falschzug}
        aufgedeckt={s.status !== "offen"}
        testid="uebung-falschzug"
      />
      {aufgabe.art === "zug" && <Hilfe s={s} uebung={uebung} />}
      {aufgabe.art === "denken" && !s.hilfeFrei && (
        <button type="button" className="knopf-zweit" onClick={s.nachgedacht}>
          {t("uebung.nachgedacht")}
        </button>
      )}
      {fertig && <Erklaerung uebung={uebung} />}
      {aufgabe.art === "denken" && s.hilfeFrei && <Einschaetzung s={s} />}
      {(s.status !== "offen" || s.eingeschaetzt) && (
        <GabelKnopf wert={alsWert({ art: "uebung", kapitel: kapitel.kapitel, id: uebung.id })} />
      )}
      {(s.status !== "offen" || s.eingeschaetzt) && <Weiter reihe={reihe} hier={uebung.id} />}
    </div>
  );
}

/**
 * Der Bildschirm einer Übung des Buches: den Zug auf dem Brett finden, mit Hinweisen in drei
 * Stufen, Lösung und Erklärung; „Nächste Übung“ führt durch eine Reihe.
 */
export function Uebung({
  kapitel,
  id,
  reihe = [],
}: Uebungsverweis & { reihe?: readonly Uebungsverweis[] }) {
  const daten = useDaten(() => ladeKapitel(kapitel), `kapitel-${kapitel}`);
  const uebung = daten.art === "fertig" ? daten.wert.uebungen.find((u) => u.id === id) : undefined;
  return (
    <div className="bildschirm bildschirm-uebung">
      <Kopfzeile
        titel={uebung ? t("uebung.titel", { nummer: uebung.nummer }) : t("uebung.titelOhne")}
        zurueckText={t("uebung.zurueck")}
      />
      {daten.art === "laedt" && <p className="lade">…</p>}
      {daten.art === "fehler" && <Ladefehler meldung={daten.meldung} />}
      {daten.art === "fertig" && uebung && (
        <Inhalt key={uebung.id} kapitel={daten.wert} uebung={uebung} reihe={reihe} />
      )}
    </div>
  );
}
