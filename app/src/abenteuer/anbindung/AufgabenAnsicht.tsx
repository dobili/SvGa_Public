/**
 * Aufgabenrunde des Schach-Abenteuers in der App (Regelwerk R30 bis R32, Entscheidung A7):
 * Buchübungen und Motivaufgaben aus den Trainern der App, gespielt im Rundenrahmen des
 * Taktiktrainers, am Ende das Ergebnis je Aufgabe in den Spielstand und zurück in die Stadt.
 *
 * Rolle im Gesamtbild: Zusatzansicht „abenteuer-aufgaben“ (Vollbild) mit dem Auftrag aus dem
 * Spielstand (`laufendeAufgaben`). Buchübungen sind die Aufgaben des Taktiktrainers mit
 * `herkunft.uebung`; Motivaufgaben kommen aus den Lichess-Zusatzaufgaben (Themen wie „haengend“,
 * „matt1“) oder dem Taktiktrainer (Motive, „mattbilder“) in der Zielschwierigkeit. Die Runde
 * zählt für die App wie eine Taktikrunde (R32: Wiederholung, Tagesprotokoll). Die Regeln des
 * Spiels (Bestehen, zweite Runde) kennt diese Datei nicht; sie liefert nur die Antworten.
 * Abhängigkeiten: ui/trainer (Rundenrahmen, useRunde, Taktikaufgabe), training/taktiktrainer.ts,
 * training/zusatzaufgaben.ts, anbindung/dienste.ts (Spielstand), schnittstelle/aufgaben.ts.
 * Erinnerungen (Auftrag mit `erinnerung`) spielen statt der Runde das Zugerraten einer
 * Klassikerpartie (ErinnerungsRunde.tsx, docs/spiel/08, F1).
 * Seit der Spielhülle (docs/spiel/18_Spielhuelle.md) steht die Runde im Rahmen des Spiels: Kopf mit
 * der Figur, die die Aufgaben stellt, und der Rundenrahmen mit `imSpiel` (ohne Lernsammlung,
 * „Als Variante öffnen“, „Aufgabe wiederholen“, Kombo). Wer die Aufgaben stellt, spricht oben in
 * der Sprechblase, Ambrose unten (Tischgespräch, docs/spiel/29, anbindung/useRaetselgespraech.ts).
 * Seit docs/spiel/30 ohne weiße Trainerkarte: Aufgabe auf Pergament, Rückmeldung als Sprechblase,
 * Fortschritt als Figurenreihe (anbindung/Raetselanzeige.tsx, raetsel.css); quer steht das Brett
 * links in voller Höhe (huellenlage.css).
 * Buchrätsel (Auftrag F, `buchraetsel` im Auftrag): statt Buchübungen und Themen die fälligen
 * Wiederholungskarten des Lesers (anbindung/buchraetsel.ts); die Karte wertet nur „richtig auf
 * Anhieb“ (KartenwertungKontext), ein Fehlversuch wertet nichts.
 * Wertung (R31, Prüfrunde 24.12.2026): Eine gelöste Aufgabe zählt „mit Hilfe“ (halber Punkt),
 * wenn der Leser einen Hinweis geholt oder einen Fehlversuch gemacht hat, in jeder Runde; „Ich
 * komme nicht drauf“ zählt falsch. Buchrätsel werten weiter nur „richtig auf Anhieb“.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ladeZusatzaufgaben } from "../../daten/laden";
import { ladeEndspiele, ladeFallen, ladeStrukturen, ladeTaktik } from "../../daten/trainerdaten";
import { t } from "../../i18n/sprache";
import { aendere } from "../../speicher/speicher";
import type { Antwortergebnis } from "../../training/wiederholung";
import { useDaten } from "../../ui/komponenten/bausteine/useDaten";
import {
  FehlversuchKontext,
  HinweisKontext,
  KartenwertungKontext,
  LoesungGezeigtKontext,
  OhneMentorKontext,
  SpielanzeigeKontext,
} from "../../ui/trainer/imSpiel";
import { Rundenrahmen } from "../../ui/trainer/Rundenrahmen";
import { Endspielaufgabe } from "../../ui/trainer/Endspielaufgabe";
import { Fallenaufgabe } from "../../ui/trainer/Fallenaufgabe";
import { Strukturaufgabe } from "../../ui/trainer/Strukturaufgabe";
import { Taktikaufgabe } from "../../ui/trainer/Taktikaufgabe";
import { useRunde, type Runde } from "../../ui/trainer/useRunde";
import type { Aufgabenergebnis } from "../schnittstelle/aufgaben";
import type { Massstab } from "../../training/endspieltrainer";
import { rundenBrettquelle, useAbenteuerBrettstil } from "../brett/useAbenteuerBrettstil";
import { useAbenteuerton } from "../ton/useAbenteuerton";
import { useZurWelt } from "./zurWelt";
import { ambroseNichtDa } from "../regeln/abwesenheit";
import { tSpiel } from "../texte/texte";
import { antwortergebnis } from "../regeln/aufgaben";
import { mitGesehen } from "../regeln/aufgabengedaechtnis";
import { useAbenteuerstand } from "./dienste";
import { buchraetselaufgaben, useBuchraetsel, werteBuchraetsel } from "./buchraetsel";
import { ErinnerungsRunde } from "./ErinnerungsRunde";
import { Huelle } from "./Huelle";
import { Kulisse } from "./Kulisse";
import { Tischblase, TischblasenRahmen } from "./Tischblase";
import { useRaetselgespraech } from "./useRaetselgespraech";
import { useRaetselanzeige } from "./useRaetselanzeige";
import { sprecherAusSchluessel } from "./huellentexte";
import {
  buchfrage,
  rundenaufgaben,
  rundenstartAus,
  zufallDerRunde,
  kennungDerAufgabe,
  type Rundenaufgabe,
} from "./rundenaufgaben";
import { testantworten } from "./testende";
import { Raetseltest } from "./Testleiste";

const MS_JE_SEKUNDE = 1000;

/** Die Runde selbst; eigene Komponente, damit `useRunde` die fertige Aufgabenliste bekommt. */
function Runde({
  aufgaben,
  massstab,
  beiEnde,
  steller,
  kennung,
  bisher,
  beiAntwort,
}: {
  aufgaben: readonly Rundenaufgabe[];
  /** Antworten einer unterbrochenen Runde (R5); null: von vorn. */
  bisher: Aufgabenergebnis | null;
  /** Nach jeder Antwort: alle Antworten bis jetzt und die verbrauchten Sekunden (R5). */
  beiAntwort: (ergebnisse: readonly Antwortergebnis[], sekunden: number) => void;
  /** Wer die Aufgaben stellt (Textschlüssel) und Kennung des Auftrags, fürs Tischgespräch. */
  steller: string;
  kennung: string;
  /** Maßstab des Endspieltrainers (nur für Endspielaufgaben nötig). */
  massstab: Massstab | null;
  beiEnde: (ergebnisse: readonly Antwortergebnis[], sekunden: number) => void;
}) {
  // Weiter bei der ersten offenen Aufgabe (Spieltest „einstieg“, R5); dieselben Aufgaben kommen
  // aus der festen Saat der Kennung.
  const [start] = useState(() => rundenstartAus(bisher));
  const runde = useRunde("taktik", aufgaben.length, start);
  const ergebnisse = useRef<Antwortergebnis[]>([...(bisher?.ergebnisse ?? [])]);
  const [beginn] = useState(() => Date.now() - (start?.sekunden ?? 0) * MS_JE_SEKUNDE);
  // Dieselben Antworten als Zustand, damit die Figurenreihe sie beim Zeichnen lesen darf.
  const [antworten, setzeAntworten] = useState<readonly Antwortergebnis[]>(
    () => bisher?.ergebnisse ?? [],
  );
  // Tischgespräch (docs/spiel/29): wer die Aufgaben stellt, kommentiert ab und zu.
  const gespraech = useRaetselgespraech(steller, kennung);
  // Ohne weiße Trainerkarte (docs/spiel/30): Figurenreihe und Ambrose in der Sprechblase.
  const anzeige = useRaetselanzeige(steller, antworten);
  const { index, anzahl } = runde;
  useEffect(() => {
    if (anzahl > 1 && index === anzahl - 1) gespraech.vorLetzter(index);
    // Einmal, wenn die letzte Aufgabe beginnt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, anzahl]);
  // Jede Aufgabe beginnt oben: Quer rollt man zum Hinweis, und das nächste Brett stand sonst
  // eine Reihe zu hoch (englischer Durchlauf, 25.12.2026).
  useLayoutEffect(() => {
    if (window.scrollY > 0) window.scrollTo(0, 0);
  }, [index]);
  // „Ich komme nicht drauf“ (R4): Die nächste falsche Antwort ist die gezeigte Lösung.
  const loesungGezeigt = useRef(false);
  // Aufgaben mit geholtem Hinweis oder Fehlversuch: gelöst zählen sie „mit Hilfe“ (R31).
  const hilfeBei = useRef(new Set<number>());
  const gemeldet = useRef(false);
  // Testhilfe des Autors: die ganze Runde sofort bestehen (true) oder verfehlen (false).
  const [test, setzeTest] = useState<boolean | null>(null);
  useEffect(() => {
    if ((!runde.fertig && test === null) || gemeldet.current) return;
    gemeldet.current = true;
    const antworten = test === null ? ergebnisse.current : testantworten(aufgaben.length, test);
    beiEnde(antworten, runde.sekunden ?? 0);
  }, [runde.fertig, runde.sekunden, beiEnde, test, aufgaben.length]);
  if (runde.fertig || test !== null) {
    const richtig = test === null ? runde.richtig : test ? aufgaben.length : 0;
    return (
      <section className="karte" data-testid="abenteuer-aufgaben-ende">
        <h2 className="karte-titel">{tSpiel("huelle.rundeVorbei")}</h2>
        <p>{tSpiel("huelle.rundeRichtig", { richtig, anzahl: runde.anzahl })}</p>
        <ZurueckKnopf />
      </section>
    );
  }
  const aktuelle = aufgaben[runde.index];
  if (!aktuelle) return <p className="hinweis">{t("trainer.keineAufgaben")}</p>;
  // Die Antwort der Aufgabe geht zuerst ins Protokoll der Runde, dann in die Zählung der App.
  const mitProtokoll: Runde = {
    ...runde,
    beantworte: (richtig) => {
      if (runde.ergebnis === null) {
        const mitHilfe = hilfeBei.current.has(runde.index);
        ergebnisse.current[runde.index] = antwortergebnis(richtig, mitHilfe);
        setzeAntworten([...ergebnisse.current]);
        beiAntwort([...ergebnisse.current], Math.round((Date.now() - beginn) / MS_JE_SEKUNDE));
        if (loesungGezeigt.current) gespraech.beiLoesungGezeigt(runde.index);
        else gespraech.beiAntwort(runde.index, richtig);
        loesungGezeigt.current = false;
      }
      runde.beantworte(richtig);
    },
  };
  return (
    <>
      <HinweisKontext
        value={() => {
          hilfeBei.current.add(runde.index);
          gespraech.beiHinweis(runde.index);
        }}
      >
        {/* Fehlversuch (R31): zählt wie ein Hinweis, aber ohne Tischgespräch. */}
        <FehlversuchKontext value={() => void hilfeBei.current.add(runde.index)}>
          <SpielanzeigeKontext value={anzeige}>
            <LoesungGezeigtKontext
              value={() => {
                loesungGezeigt.current = true;
              }}
            >
              <Rundenrahmen
                kennung="taktik"
                runde={mitProtokoll}
                nochmal={() => {}}
                zurAuswahl={null}
                imSpiel
              >
                <div key={runde.index} className="trainer-aufgabe">
                  {aktuelle.art === "endspiel" ? (
                    massstab ? (
                      <Endspielaufgabe
                        aufgabe={aktuelle.aufgabe}
                        massstab={massstab}
                        runde={mitProtokoll}
                      />
                    ) : (
                      <p className="lade">{t("abenteuer.aufgaben.laedt")}</p>
                    )
                  ) : aktuelle.art === "falle" ? (
                    <Fallenaufgabe aufgabe={aktuelle.aufgabe} runde={mitProtokoll} />
                  ) : aktuelle.art === "struktur" ? (
                    <Strukturaufgabe aufgabe={aktuelle.aufgabe} runde={mitProtokoll} />
                  ) : aktuelle.art === "zusatz" ? (
                    <Taktikaufgabe
                      aufgabe={aktuelle.aufgabe.aufgabe}
                      runde={mitProtokoll}
                      motivAbfragen={false}
                      zusatz={{
                        themenname: t(`zusatzaufgaben.thema.${aktuelle.aufgabe.thema}`),
                        vorher: aktuelle.aufgabe.vorher,
                      }}
                    />
                  ) : (
                    <Taktikaufgabe
                      aufgabe={aktuelle.aufgabe}
                      runde={mitProtokoll}
                      motivAbfragen={aktuelle.motivAbfragen}
                      frage={buchfrage(aktuelle.aufgabe)}
                    />
                  )}
                </div>
              </Rundenrahmen>
            </LoesungGezeigtKontext>
          </SpielanzeigeKontext>
        </FehlversuchKontext>
      </HinweisKontext>
      <Raetseltest beiWahl={setzeTest} />
    </>
  );
}

function ZurueckKnopf() {
  const zurWelt = useZurWelt();
  return (
    <button
      type="button"
      className="knopf-haupt"
      data-testid="abenteuer-aufgaben-zurueck"
      onClick={zurWelt}
    >
      {tSpiel("huelle.weiter")}
    </button>
  );
}

/** Die Zusatzansicht; `wert` ist die Kennung des Auftrags im Spielstand. */
export function AufgabenAnsicht({ wert }: { readonly wert: string | null }) {
  useAbenteuerton(); // die Musik der Karte klingt weiter (23.12.2026)
  const stand = useAbenteuerstand();
  const [auftrag] = useState(() =>
    stand?.laufendeAufgaben?.kennung === wert ? stand.laufendeAufgaben : null,
  );
  // Buchrätsel beginnen immer neu: Gelöste Karten sind nicht mehr fällig, die Liste ändert sich.
  const [bisher] = useState(() =>
    stand?.aufgabenzwischenstand?.kennung === wert && !auftrag?.buchraetsel
      ? stand.aufgabenzwischenstand
      : null,
  );
  // Was schon dran war (regeln/aufgabengedaechtnis.ts), fest vom Öffnen der Runde an.
  const [gesehen] = useState(() => stand?.aufgabenGesehen ?? {});
  const taktik = useDaten(ladeTaktik, "trainer-taktik");
  const zusaetze = useDaten(ladeZusatzaufgaben, "zusatzaufgaben");
  const fallen = useDaten(ladeFallen, "trainer-falle");
  const strukturen = useDaten(ladeStrukturen, "trainer-struktur");
  const endspiele = useDaten(ladeEndspiele, "trainer-endspiel");
  // Fällige Wiederholungskarten des Buches (Auftrag F, anbindung/buchraetsel.ts).
  const buchraetsel = useBuchraetsel(auftrag);
  // Brett des Ortes der Runde, Erinnerungen in Sepia (docs/spiel/30, Abschnitt 5).
  useAbenteuerBrettstil(rundenBrettquelle(auftrag));
  const aufgaben = useMemo(() => {
    if (!auftrag || taktik.art !== "fertig" || zusaetze.art !== "fertig") return null;
    if (auftrag.buchraetsel)
      return buchraetsel ? buchraetselaufgaben(buchraetsel, taktik.wert.aufgaben) : null;
    if (fallen.art === "laedt" || strukturen.art === "laedt" || endspiele.art === "laedt")
      return null;
    // Fehlen die Daten eines Trainers, fallen nur seine Themen weg (wie unbekannte Themen).
    const weitere = {
      fallen: fallen.art === "fertig" ? fallen.wert.aufgaben : [],
      strukturen: strukturen.art === "fertig" ? strukturen.wert.aufgaben : [],
      ...(endspiele.art === "fertig"
        ? { endspiele: endspiele.wert.aufgaben, massstab: endspiele.wert.massstab }
        : {}),
    };
    const zufall = zufallDerRunde(auftrag.kennung);
    // Gedächtnis vom Beginn der Runde (gesehen): Erst am Ende kommt die Runde hinzu (R5).
    return rundenaufgaben(auftrag, taktik.wert.aufgaben, zusaetze.wert, zufall, weitere, gesehen);
  }, [auftrag, taktik, zusaetze, fallen, strukturen, endspiele, buchraetsel, gesehen]);
  const beiEnde = (ergebnisse: readonly Antwortergebnis[], sekunden: number) => {
    if (!auftrag) return;
    void aendere((d) => ({
      ...d,
      abenteuer: d.abenteuer
        ? {
            ...d.abenteuer,
            aufgabenzwischenstand: null,
            aufgabenGesehen: mitGesehen(
              d.abenteuer.aufgabenGesehen,
              (aufgaben ?? []).map(kennungDerAufgabe),
              Date.now(),
            ),
            aufgabenergebnis: {
              kennung: auftrag.kennung,
              ergebnisse: Array.from(
                { length: auftrag.erinnerung ? 1 : (aufgaben?.length ?? 0) },
                (_, i) => ergebnisse[i] ?? "falsch",
              ),
              sekunden,
            },
          }
        : d.abenteuer,
    }));
  };
  // Nach jeder Antwort in den Spielstand (R5), damit „Weitermachen“ bei der offenen Aufgabe beginnt.
  const sichereZwischenstand = (ergebnisse: readonly Antwortergebnis[], sekunden: number) => {
    if (!auftrag) return;
    void aendere((d) => ({
      ...d,
      abenteuer: d.abenteuer
        ? {
            ...d.abenteuer,
            aufgabenzwischenstand: { kennung: auftrag.kennung, ergebnisse, sekunden },
          }
        : d.abenteuer,
    }));
  };
  return (
    <TischblasenRahmen>
      {/* Ohne Ambrose (regeln/abwesenheit.ts) heißt der Hinweisknopf „Hinweis“ statt „Ambrose fragen“. */}
      <OhneMentorKontext value={ambroseNichtDa(stand?.dialogvariablen ?? {})}>
        <Huelle
          figur={auftrag ? tSpiel(auftrag.steller) : ""}
          sprecher={auftrag ? sprecherAusSchluessel(auftrag.steller) : null}
          testid="abenteuer-aufgaben"
          klasse="abenteuer-huelle-aufgaben"
        >
          {/* Lebendschach (Weg 9): das Bild der Lichtung hinter dem Brett, wie in der Partie. */}
          <Kulisse karte={auftrag?.kulisse ?? null} />
          {/* Sprechblasen (docs/spiel/29): oben wer die Aufgaben stellt, unten Ambrose. */}
          <Tischblase lage="oben" />
          <Tischblase lage="unten" />
          {!auftrag && (
            <section className="karte">
              <p className="fehlertext">{t("abenteuer.aufgaben.keinAuftrag")}</p>
              <ZurueckKnopf />
            </section>
          )}
          {auftrag?.erinnerung && (
            <ErinnerungsRunde
              erinnerung={auftrag.erinnerung}
              steller={auftrag.steller}
              kennung={auftrag.kennung}
              beiEnde={beiEnde}
              zurueck={<ZurueckKnopf />}
            />
          )}
          {auftrag &&
            !auftrag.erinnerung &&
            (taktik.art === "laedt" || zusaetze.art === "laedt") && (
              <p className="lade">{t("abenteuer.aufgaben.laedt")}</p>
            )}
          {auftrag && !auftrag.erinnerung && aufgaben && aufgaben.length === 0 && (
            <section className="karte">
              <p className="hinweis">
                {auftrag.buchraetsel
                  ? tSpiel("aufgaben.buchraetselKeine")
                  : t("trainer.keineAufgaben")}
              </p>
              <ZurueckKnopf />
            </section>
          )}
          {auftrag && !auftrag.erinnerung && aufgaben && aufgaben.length > 0 && (
            <KartenwertungKontext value={auftrag.buchraetsel ? werteBuchraetsel : null}>
              <Runde
                aufgaben={aufgaben}
                massstab={endspiele.art === "fertig" ? endspiele.wert.massstab : null}
                beiEnde={beiEnde}
                steller={auftrag.steller}
                kennung={auftrag.kennung}
                bisher={bisher}
                beiAntwort={sichereZwischenstand}
              />
            </KartenwertungKontext>
          )}
        </Huelle>
      </OhneMentorKontext>
    </TischblasenRahmen>
  );
}
