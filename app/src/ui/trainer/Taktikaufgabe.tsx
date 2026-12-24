/**
 * Eine Aufgabe des Taktiktrainers: Züge ziehen, gestufte Hilfen, danach das Motiv benennen.
 *
 * Rolle im Gesamtbild: Trainer „taktik“ (Pflichtenheft 7: „Gestufte Hilfen: Warnsignal, Motiv,
 * Schlüsselfigur, Lösung. Nach der Lösung benennst du das Motiv.“). Das Warnsignal rechnet das
 * Werkzeug Warnsignale aus Kapitel 7 aus der Stellung (seit P14 der Runde „Weniger Text“ als Chip
 * mit drei Merkzeichen, Warnhinweis.tsx). Richtig zählt eine Aufgabe, die ohne
 * falschen Zug und ohne Hilfe gelöst ist; das Benennen des Motivs zeigt nur, ob es stimmte. Nach
 * einem falschen Zug zeigen useFalschzug und Falschzugmeldung den roten Pfeil und den Verlust laut Engine.
 * Zusatzaufgaben (Lichess, nicht aus dem Buch, seit Paket 8) bringen ihren Gegnerzug mit: Das
 * Brett zeigt erst die Stellung davor und spielt ihn nach kurzer Pause vor (useVorzug.ts).
 * Abhängigkeiten: training/taktiktrainer.ts, training/taktikmotivwahl.ts, analyse/k7-warnsignale.ts,
 * Brettbereich.
 */
import { useId, useMemo, useState } from "react";
import type { Markierung } from "../../analyse/werkzeug";
import type { Taktikaufgabe as Aufgabe } from "../../daten/trainerdaten";
import { sprache, t } from "../../i18n/sprache";
import { sanInSprache } from "../../schach/notation";
import { stellungAusFen, type Rolle } from "../../schach/stellung";
import { spieleZug, zugFelder } from "../../schach/weiterspielen";
import {
  alsZugaufgabe,
  MOTIVE,
  pruefeTaktikzug,
  type Taktikmotiv,
} from "../../training/taktiktrainer";
import { pruefeMotivwahl, zutreffendeMotive } from "../../training/taktikmotivwahl";
import { aufzaehlung } from "../../analyse/texte";
import { loesungszug, stellungNach } from "../../training/uebungsaufgabe";
import { Brettbereich } from "../komponenten/brettbedienung/Brettbereich";
import { useBrettbedienung } from "../komponenten/brettbedienung/useBrettbedienung";
import { Antwortmeldung } from "./Rundenrahmen";
import type { Runde } from "./useRunde";
import { themaTaktik } from "../../speicher/themenprotokoll";
import { notiereTaktikwertung } from "../../training/taktikwertung";
import { antworteMitKarte, mitRundenwertung, wertungAmBrett } from "./kartenantwort";
import { Taktikwertungsaenderung } from "./Taktikwertungsaenderung";
import { useSammelstellung } from "./sammelstellung";
import { Knopfsymbol } from "../komponenten/bausteine/Knopfsymbol";
import { TaktikHerausforderungsknopf } from "../komponenten/teilen/TaktikHerausforderung";
import { Falschzugmeldung } from "./Falschzugmeldung";
import { falschzugpfeile, useFalschzug } from "./useFalschzug";
import { useVorzug } from "./useVorzug";
import { Warnhinweis } from "./Warnhinweis";
import {
  useFehlversuchmeldung,
  useHinweismeldung,
  useHinweistext,
  useImSpiel,
  useKartenwertung,
  useLoesungGezeigtmeldung,
} from "./imSpiel";
import { loesungspfeile } from "./loesungspfeile";
import { Loesungshinweis, Teilzuglob } from "./taktikImSpiel";

const HILFEN = 3;
const KEINE_WAHL = () => undefined;

/** Was eine Zusatzaufgabe mitbringt: Name ihres Themas und den Gegnerzug, der vorgespielt wird. */
export interface Zusatzanzeige {
  readonly themenname: string;
  readonly vorher: { readonly fen: string; readonly zug: string };
}

/** Woher die Aufgabe stammt: Abbildung des Buches oder Lichess-Datenbank. */
function Herkunft({ aufgabe, zusatz }: { aufgabe: Aufgabe; zusatz: boolean }) {
  const h = aufgabe.herkunft;
  return (
    <p className="hinweis" data-testid={zusatz ? "zusatz-herkunft" : undefined}>
      {h.quelle === "buch"
        ? t("taktiktrainer.ausBuch", { nummer: h.abbildung })
        : t(zusatz ? "zusatzaufgaben.herkunft" : "taktiktrainer.ausLichess", {
            wertung: h.wertung,
          })}
      {" · "}
      {t("taktiktrainer.stufe", { stufe: aufgabe.schwierigkeit })}
    </p>
  );
}

/** Die Hilfen in drei Stufen, darunter „Lösung zeigen“. */
function Hilfen({
  aufgabe,
  themenname,
  stufe,
  weiter,
  zeigeLoesung,
}: {
  aufgabe: Aufgabe;
  themenname: string | null;
  stufe: number;
  weiter: () => void;
  zeigeLoesung: () => void;
}) {
  // Im Schach-Abenteuer hilft Ambrose: „Ambrose fragen“ statt „Hinweis 1“ (imSpiel.ts).
  const imSpiel = useImSpiel();
  // Im Spiel meldet „Ambrose fragen“ sich beim Tischgespräch (docs/spiel/29, Ereignis hinweis).
  const meldeHinweis = useHinweismeldung();
  const imSpieltext = useHinweistext();
  const motiv = themenname
    ? themenname
    : aufgabe.motiv
      ? t(`taktiktrainer.motiv.${aufgabe.motiv}`)
      : aufgabe.mattbild
        ? t(`mattbild.${aufgabe.mattbild}`)
        : t("taktiktrainer.ohneMotiv");
  return (
    <div className="uebung-hilfe">
      {/* Runde „Weniger Text“ (P14): Warnsignal als Chip, drei Merkzeichen, Satz hinter ⓘ. */}
      {stufe >= 1 && <Warnhinweis fen={aufgabe.fen} amZug={aufgabe.amZug} />}
      {stufe >= 2 && <p data-testid="taktik-motiv">{t("taktiktrainer.hilfeMotiv", { motiv })}</p>}
      {stufe >= HILFEN && <p>{t("taktiktrainer.hilfeFigur")}</p>}
      <div className="knopfzeile">
        {stufe < HILFEN && (
          <button
            type="button"
            className="knopf-zweit"
            onClick={() => {
              weiter();
              meldeHinweis?.();
            }}
          >
            <Knopfsymbol art="hinweis" />
            {imSpiel ? imSpieltext : t("uebung.hinweis", { stufe: stufe + 1 })}
          </button>
        )}
        <button type="button" className="knopf-link" onClick={zeigeLoesung}>
          <Knopfsymbol art="loesung" />
          {t(imSpiel ? "imSpiel.loesung" : "uebung.loesungZeigen")}
        </button>
      </div>
    </div>
  );
}

/** Der Satz unter der Wahl: bei richtiger Wahl die übrigen zutreffenden Motive, sonst alle. */
function motivsatz(zutreffend: readonly Taktikmotiv[], gewaehlt: Taktikmotiv): string {
  const urteil = pruefeMotivwahl(zutreffend, gewaehlt);
  const namen = (liste: readonly Taktikmotiv[]) =>
    aufzaehlung(liste.map((m) => t(`taktiktrainer.motiv.${m}`)));
  if (urteil.richtig)
    return urteil.weitere.length > 0
      ? t("taktiktrainer.motivAuch", { motive: namen(urteil.weitere) })
      : t("taktiktrainer.motivWar", { motiv: namen(zutreffend) });
  return zutreffend.length > 1
    ? t("taktiktrainer.motiveWaren", { motive: namen(zutreffend) })
    : t("taktiktrainer.motivWar", { motiv: namen(zutreffend) });
}

/**
 * Nach dem Lösen: das Motiv benennen (nur bei Aufgaben mit Grundmotiv).
 * Seit 0.3.2 als Auswahlliste statt zwölf Chips untereinander (Wunsch des Autors, 26.10.2026):
 * ruhiger, auf dem Handy öffnet sie die gewohnte Auswahl des Systems. Die erste Wahl zählt.
 * Seit der Frage des Autors vom 6.11.2026 („Können mehrere Motive gleichzeitig zutreffen?“) gilt
 * jedes zutreffende Motiv als richtig: das Motiv der Daten und jedes, das der Motiverkenner an der
 * Lösung findet (training/taktikmotivwahl.ts); der Satz darunter nennt die übrigen.
 */
function MotivBenennen({ aufgabe }: { aufgabe: Aufgabe }) {
  const [gewaehlt, setzeGewaehlt] = useState<Taktikmotiv | null>(null);
  const kennung = useId();
  const zutreffend = useMemo(() => zutreffendeMotive(aufgabe), [aufgabe]);
  if (zutreffend.length === 0) return null;
  const waehle = (wert: string) => setzeGewaehlt(MOTIVE.find((m) => m === wert) ?? null);
  return (
    <div className="auswahlliste" data-testid="motiv-benennen">
      <label className="einstellung-name" htmlFor={kennung}>
        {t("taktiktrainer.benennen")}
      </label>
      <select
        id={kennung}
        className="auswahlfeld"
        value={gewaehlt ?? ""}
        disabled={gewaehlt !== null}
        onChange={(e) => waehle(e.target.value)}
      >
        <option value="">{t("taktiktrainer.benennenWaehlen")}</option>
        {MOTIVE.map((m) => (
          <option key={m} value={m}>
            {t(`taktiktrainer.motiv.${m}`)}
          </option>
        ))}
      </select>
      {gewaehlt && (
        <Antwortmeldung richtig={zutreffend.includes(gewaehlt)}>
          {motivsatz(zutreffend, gewaehlt)}
        </Antwortmeldung>
      )}
    </div>
  );
}

/**
 * Eine Taktikaufgabe in der Runde.
 *
 * `motivAbfragen`: false, wenn der Leser nur ein Motiv übt; die Frage „Welches Motiv war es?“
 * hätte dann immer dieselbe Antwort (Wunsch des Autors R30, 23.10.2026).
 * `zusatz`: nur bei Zusatzaufgaben; der Gegnerzug wird vorgespielt, bevor der Leser zieht.
 * `frage`: eigene Frage vor dem Ziel, etwa bei Buchübungen im Schach-Abenteuer (N2614: dort stand
 * sonst nur „Weiß am Zug gewinnt.“); null: nur das Ziel.
 */
export function Taktikaufgabe({
  aufgabe,
  runde,
  motivAbfragen = true,
  zusatz = null,
  frage = null,
}: {
  aufgabe: Aufgabe;
  runde: Runde;
  motivAbfragen?: boolean;
  zusatz?: Zusatzanzeige | null;
  frage?: string | null;
}) {
  useSammelstellung(aufgabe.fen, { fen: aufgabe.fen, zuege: aufgabe.loesung });
  // Im Schach-Abenteuer ohne Herkunftszeile und ohne „Freunde herausfordern“ (imSpiel.ts).
  const imSpiel = useImSpiel();
  const zugaufgabe = useMemo(() => alsZugaufgabe(aufgabe), [aufgabe]);
  const [zuege, setzeZuege] = useState<readonly string[]>([]);
  const [stufe, setzeStufe] = useState(0);
  const [fehler, setzeFehler] = useState(false);
  const [gezeigt, setzeGezeigt] = useState(false);
  // Im Spiel (R4): Lob nach einem richtigen Teilzug, bis der nächste Zug kommt.
  const [lob, setzeLob] = useState(false);
  const meldeLoesungGezeigt = useLoesungGezeigtmeldung();
  // Im Spiel erfährt die Runde vom Fehlversuch (R31: danach gelöst zählt „mit Hilfe“).
  const meldeFehlversuch = useFehlversuchmeldung();
  const falschzug = useFalschzug();
  const vorgespielt = useVorzug(zusatz !== null);
  const fen = stellungNach(aufgabe.fen, zuege);
  const fertig = runde.ergebnis !== null;
  // Gamifizierung G1: Grundmotiv als Thema (Zusatzaufgaben ohne Grundmotiv zählen nicht).
  const thema = aufgabe.motiv ? themaTaktik(aufgabe.motiv) : null;
  // Buchrätsel im Spiel (Auftrag F): Die Runde wertet die Karte selbst (imSpiel.ts).
  const kartenwertung = useKartenwertung();
  // Im Spiel zählt die Runde jede gelöste Aufgabe (R31: nach Hinweis oder Fehlversuch „mit
  // Hilfe“); Karte, Taktikwertung und Buchrätsel werten weiter nur „ohne Fehler und Hilfe“.
  const melde = (geloest: boolean) => {
    const w = wertungAmBrett(imSpiel, geloest, !fehler && stufe === 0);
    if (!kartenwertung) {
      const zaehler = mitRundenwertung(runde, w.runde);
      antworteMitKarte(zaehler, "taktik", aufgabe.id, w.karte, thema, (daten, jetzt) =>
        // Die Taktikwertung gehört zum Trainer der App; Rätsel im Schach-Abenteuer zählen nicht.
        imSpiel ? daten : notiereTaktikwertung(daten, aufgabe, w.karte, jetzt),
      );
    } else if (runde.ergebnis === null) {
      runde.beantworte(w.karte);
      kartenwertung(aufgabe.id, w.karte);
    }
  };
  const spiele = (von: string, nach: string, umwandlung?: Rolle) => {
    if (!zugaufgabe || fertig || !vorgespielt) return "ungueltig" as const;
    const versuch = spieleZug(fen, von, nach, umwandlung);
    if (versuch.art !== "gespielt") return versuch.art;
    const pruefung = pruefeTaktikzug(zugaufgabe, zuege, versuch.san);
    setzeLob(imSpiel && pruefung.art === "weiter");
    if (pruefung.art === "falsch") {
      setzeFehler(true);
      meldeFehlversuch?.();
      falschzug.merke(fen, versuch.san, loesungszug(zugaufgabe, zuege));
      return "gespielt" as const;
    }
    const neu = [...zuege, versuch.san, ...(pruefung.antwort ? [pruefung.antwort] : [])];
    setzeZuege(neu);
    if (pruefung.art === "geloest") melde(true);
    return "gespielt" as const;
  };
  const zeigeLoesung = () => {
    setzeGezeigt(true);
    setzeLob(false);
    // Im Spiel bleibt die Stellung stehen, die Lösung kommt als Pfeile (loesungspfeile).
    if (!imSpiel) setzeZuege(zugaufgabe?.linien[0] ?? []);
    meldeLoesungGezeigt?.();
    melde(false);
  };
  const bedienung = useBrettbedienung(
    { fen, spiele },
    fertig || !vorgespielt ? null : "ziehen",
    KEINE_WAHL,
  );
  const brettFen = vorgespielt || !zusatz ? fen : zusatz.vorher.fen;
  const stellung = useMemo(() => stellungAusFen(brettFen), [brettFen]);
  const markierungen: Markierung[] = [
    ...(stufe >= HILFEN && !fertig
      ? [{ typ: "feld" as const, farbe: "gold" as const, feld: aufgabe.schluesselfeld }]
      : []),
    // Im Spiel zeigen die Lösungspfeile den Weg; der Vergleich der App bliebe doppelt.
    ...falschzugpfeile(falschzug, fen, fertig && !imSpiel),
    ...(imSpiel && gezeigt
      ? loesungspfeile(aufgabe.fen, zugaufgabe?.linien[0] ?? [], zuege.length)
      : []),
  ];
  const letzter =
    zuege.length > 0
      ? zugFelder(stellungNach(aufgabe.fen, zuege.slice(0, -1)), zuege[zuege.length - 1] ?? "")
      : zusatz && vorgespielt
        ? zugFelder(zusatz.vorher.fen, zusatz.vorher.zug)
        : null;
  return (
    <>
      <p className="trainer-auftrag">
        {frage && <>{frage} </>}
        {t(`taktiktrainer.ziel.${aufgabe.ziel}`, {
          farbe: t(aufgabe.amZug === "w" ? "farbe.w" : "farbe.b"),
        })}
      </p>
      {stellung.ok && (
        <Brettbereich
          stellung={stellung.wert}
          markierungen={markierungen}
          letzterZug={letzter}
          bedienung={bedienung}
          beschriftung={t("trainer.taktik.name")}
          anfangsGedreht={aufgabe.amZug === "b"}
        />
      )}
      {!imSpiel && <Herkunft aufgabe={aufgabe} zusatz={zusatz !== null} />}
      {!fertig && fehler && !lob && (
        <Antwortmeldung richtig={false}>{t("taktiktrainer.falsch")}</Antwortmeldung>
      )}
      {!fertig && lob && <Teilzuglob />}
      {/* Im Spiel ohne Verlust laut Engine und Bewertung in Bauerneinheiten (R4). */}
      {!imSpiel && (
        <Falschzugmeldung falschzug={falschzug} aufgedeckt={fertig} testid="taktik-falschzug" />
      )}
      {!fertig && (
        <Hilfen
          aufgabe={aufgabe}
          themenname={zusatz?.themenname ?? null}
          stufe={stufe}
          weiter={() => setzeStufe(stufe + 1)}
          zeigeLoesung={zeigeLoesung}
        />
      )}
      {fertig && imSpiel && (gezeigt ? <Loesungshinweis /> : <Antwortmeldung richtig />)}
      {fertig && !imSpiel && (
        <Antwortmeldung richtig={!gezeigt}>
          {t("taktiktrainer.loesung", {
            zuege: (zugaufgabe?.linien[0] ?? []).map((z) => sanInSprache(z, sprache())).join(" "),
          })}
        </Antwortmeldung>
      )}
      {!imSpiel && <Taktikwertungsaenderung fertig={fertig} />}
      {fertig && motivAbfragen && <MotivBenennen aufgabe={aufgabe} />}
      {/* P9: gelöste Aufgabe aus freier Quelle als Herausforderung teilen (nur Lichess, E7). */}
      {fertig && !imSpiel && <TaktikHerausforderungsknopf aufgabe={aufgabe} />}
    </>
  );
}
