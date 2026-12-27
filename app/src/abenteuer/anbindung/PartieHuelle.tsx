/**
 * Partie des Schach-Abenteuers in der Spielhülle: Brett, Uhren, Kartenleiste und ein Weg zurück,
 * im Aussehen des Spiels statt im Partie-Bildschirm der App (docs/spiel/18_Spielhuelle.md).
 *
 * Rolle im Gesamtbild: Zusatzansicht „abenteuer-partie“ (Vollbild); der Wert ist die Id der Partie
 * in der App. Die Logik bleibt die der App: `usePartie` spielt die Züge des Gegners, führt die
 * Uhr und speichert jeden Zug; die beendete Partie steht wie jede andere in der Partienliste. Die
 * Auswertung rechnet im Spiel und im Nachlauf (useHintergrundauswertung.ts). Hier fehlen mit
 * Absicht Kopfzeile, Zugliste, Werkzeuge, „Neue Partie“ und „Teilen“ (10.11.2026). Nach dem
 * Ende führt „Weiter“ in die Oberwelt; dort liest das Spiel das Ergebnis (Ergebniskarte).
 * Abhängigkeiten: ui/komponenten/partie/usePartie.ts (Logik), Brettbereich, useLeserzug,
 * Ergebnisblende, partieerweiterungen.ts (Kartenleiste), spiel/uhr.ts, anbindung/Huelle.tsx.
 * Beendete Partien lassen sich nachspielen (◀ ▶), auch aus „Meine Partien“ (docs/spiel/18, 8).
 * Sonderfälle: ohne Uhr keine Uhren; Blindschach ohne Figuren; unbekannte Id: Hinweis und Weg
 * zurück. Momente (Momentzeile.tsx), Schutzengel, Karten und Tischgespräch sprechen in den Kopf
 * der Partie, neben dem Porträt des Sprechers (Sprechkopf.tsx, Wunsch des Autors 28.11.2026).
 * Bedienung mit dem Daumen (docs/spiel/30): Brett und rechte Spalte sind eigene Blöcke; hoch
 * stehen sie untereinander (kein Knopf über dem Brett), quer nebeneinander, das Brett links in
 * voller Höhe (huellenlage.css). Drehen baut nur die Ansicht neu, der Zustand bleibt.
 */
import { useMemo, useState } from "react";
import type { Markierung } from "../../analyse/werkzeug";
import { zugFelder } from "../../schach/weiterspielen";
import { leserAmZug, stellungen, type Partie } from "../../spiel/partie";
import { Brettbereich } from "../../ui/komponenten/brettbedienung/Brettbereich";
import { Ergebnisblende } from "../../ui/komponenten/partie/Ergebnisblende";
import { passendeErweiterungen } from "../../ui/komponenten/partie/partieerweiterungen";
import { useLeserzug } from "../../ui/komponenten/partie/useLeserzug";
import { usePartie, type Partiesteuerung } from "../../ui/komponenten/partie/usePartie";
import { findePartie } from "../../speicher/partien";
import { useSpeicher } from "../../speicher/speicher";
import { partieBrettquelle, useAbenteuerBrettstil } from "../brett/useAbenteuerBrettstil";
import { useZurWelt } from "./zurWelt";
import { nameNachGegen, tSpiel } from "../texte/texte";
import { EigeneVariantenpartie } from "./EigeneVariantenpartie";
import { eigenerAblauf, gezeigteFen } from "./eigenepartie";
import { Blaettern } from "./Blaettern";
import { Coachblick } from "./Coachblick";
import { Duellbild } from "./Duellbild";
import { Gegnerbild } from "./Gegnerbild";
import { Huellenuhr as Uhr } from "./Huellenuhr";
import { useVorauszug } from "./useVorauszug";
import { Huelle } from "./Huelle";
import { Erzaehlvorhang, Kurzformzeile, Nachwort } from "./Kurzformzeile";
import { endgrund, gegnerName, sprecherAusPfad, statustext } from "./huellentexte";
import { Momentzeile } from "./Momentzeile";
import { useVorspiel } from "./useVorspiel";
import { Schutzengelzeile } from "./Schutzengelzeile";
import { BrettfreieZeile, TischblasenRahmen } from "./Tischblase";
import { Brettstille } from "./Brettstille";
import { Tischgespraech } from "./Tischgespraech";
import { Zeithinweis } from "./Zeithinweis";
import { useBegegnung } from "./useBegegnung";
import { usePartiemusik } from "../ton/usePartiemusik";
import { useSchutzengel } from "./useSchutzengel";
import { useStaerkewechsel } from "./useStaerkewechsel";
import { useHintergrundauswertung } from "./useHintergrundauswertung";
import { useKurzform } from "./useKurzform";
import { useZugerraten } from "./useZugerraten";
import { Standzeile } from "./Standzeile";
import { Taschenzeile } from "./Taschenzeile";
import {
  freierLetzterZug,
  tascheAus,
  variantenmarken,
  variantenstellung,
  variantenzaehler,
} from "../../spiel/varianten/variantenbrett";
import { Aufgabeangebot } from "./Aufgabeangebot";
import { Aufgabefrage } from "./Aufgabefrage";
import { useKurzsperre } from "./useKurzsperre";
import { zeigtDuellbild } from "../regeln/duellbild";
import { bietetAufgabeAn } from "../regeln/aufgabeangebot";
import { useVariantenbereit } from "../../ui/komponenten/partie/useVariantenbereit";
import { Testleiste } from "./Testleiste";
import { useBlindhuelle } from "./blinddarstellung";
import type { Farbe } from "../../schach/stellung";
// Meldet die eigenen Partien der Sonderformen Nebel, Ente und Tandem an (variantenpartien.ts).
import "../varianten/Variantenpartien";

/** Die andere Farbe. */
function gegenfarbe(farbe: Farbe): Farbe {
  return farbe === "white" ? "black" : "white";
}

/**
 * Fuß während der Partie: Status und „Aufgeben“ mit einer Nachfrage. Während der Wertung einer
 * kurzen Partieform (`wertet`) schweigt der Status: „Du bist am Zug.“ stimmte dann nicht.
 */
function Spielfuss(werte: {
  s: Partiesteuerung;
  gegner: string;
  wertet: boolean;
  verdeckt: boolean;
}) {
  const { s, gegner, wertet, verdeckt } = werte;
  const [frage, setzeFrage] = useState(false);
  // Ambrose bietet in der ersten Partie einmal an aufzugeben; ein Zug auf dem Brett lehnt auch ab.
  const angebot = s.partie !== null && bietetAufgabeAn(s.partie);
  const [angeboten, setzeAngeboten] = useState<"offen" | "vorbei" | null>(null);
  if (angebot && angeboten === null) setzeAngeboten("offen");
  if (!angebot && angeboten === "offen") setzeAngeboten("vorbei");
  // Ein doppelter Tipp auf „Weiter“ davor traf sonst „Aufgeben“ (useKurzsperre.ts).
  const bereit = useKurzsperre();
  if (frage) {
    return <Aufgabefrage beiJa={s.gibAuf} beiNein={() => setzeFrage(false)} />;
  }
  if (s.partie && angebot && angeboten === "offen")
    return <Aufgabeangebot partie={s.partie} beiNein={() => setzeAngeboten("vorbei")} />;
  return (
    <section className="abenteuer-huelle-fuss">
      {s.partie && <Coachblick partie={s.partie} />}
      {s.partie && (
        <Brettstille partie={s.partie} verdeckt={verdeckt}>
          {!wertet && (
            <p role="status" data-testid="partiestatus">
              {statustext(s, gegner)}
            </p>
          )}
        </Brettstille>
      )}
      <button
        type="button"
        className="knopf-zweit knopf-aufgeben"
        data-testid="abenteuer-partie-aufgeben"
        disabled={!bereit}
        onClick={() => setzeFrage(true)}
      >
        {tSpiel("huelle.aufgeben")}
      </button>
    </section>
  );
}

/** Der eine Weg zurück: in die Oberwelt, die das Ergebnis liest und ihre Karte zeigt. */
function Weiterknopf() {
  const zurWelt = useZurWelt();
  return (
    <button
      type="button"
      className="knopf-haupt"
      data-testid="partie-zurueck-zur-stadt"
      onClick={zurWelt}
    >
      {tSpiel("huelle.weiter")}
    </button>
  );
}

/** Eigene Variantenpartie (EigeneVariantenpartie.tsx) mit Aufgeben; ohne Komponente ein Hinweis. */
function EigenesSpielfeld(werte: {
  s: Partiesteuerung;
  partie: Partie;
  gegner: string;
  da: "komponente" | "fehlt";
}) {
  return (
    <>
      {werte.da === "komponente" ? (
        <EigeneVariantenpartie partie={werte.partie} />
      ) : (
        <p className="fehlertext">{tSpiel("huelle.varianteFehlt")}</p>
      )}
      <div className="abenteuer-partie-seite">
        <Spielfuss s={werte.s} gegner={werte.gegner} wertet verdeckt={false} />
        <Testleiste id={werte.partie.id} />
      </div>
    </>
  );
}

/** Brett, Uhren, Kartenleiste und Fuß einer geladenen Partie. */
function Spielfeld({ s, partie, duell }: { s: Partiesteuerung; partie: Partie; duell: boolean }) {
  // Markierungen der Karten (Fingerzeig, Gefahrenradar) gelten nur für die Stellung, in der sie kamen.
  const [hinweis, setzeHinweis] = useState<{ fen: string; marken: readonly Markierung[] }>({
    fen: "",
    marken: [],
  });
  const eigene = partie.einstellung.eigeneFarbe;
  const gegner = gegnerName(partie);
  const begegnung = useBegegnung(partie.einstellung.abenteuer?.kennung ?? "");
  usePartiemusik(partie, begegnung); // Kampfmusik (ton/usePartiemusik.ts, 10.12.2026)
  const vorspiel = useVorspiel(s, partie); // Linie nachspielen, bis die Momente vorbei sind (B7)
  // Schutzengel (K4): Solange er wacht, prüft die Engine jeden Zug, bevor er gespielt wird.
  const engel = useSchutzengel(vorspiel, partie);
  // Spielstärke durch Dialog (staerkeNach in begegnungen.json), etwa „Atme“ gegen Mira.
  useStaerkewechsel(partie);
  // Zugerraten im Halbfinale (regeln/zugerraten.ts): prüft den Zug vor dem Schutzengel.
  const raten = useZugerraten(engel.steuerung, partie);
  // Kurze Partieformen (R13 bis R13b): nach den vereinbarten Zügen entscheidet die Bewertung.
  const kurz = useKurzform(partie);
  // Auswertung schon während des Spiels, Rest im Nachlauf (Besprechung sofort bereit, 26.11.2026).
  useHintergrundauswertung(partie);
  const zugbedienung = useLeserzug(raten.steuerung, s.fen, false);
  // Das zuletzt angetippte Feld: Die Karte „Abzählen“ zählt dort (seit 7.12.2026).
  const [angetippt, setzeAngetippt] = useState<string | null>(null);
  const bedienung = {
    ...zugbedienung,
    beiFeld: (feld: string) => {
      setzeAngetippt(feld);
      zugbedienung.beiFeld(feld);
    },
  };
  // Vorauszug (Premove) in Blitz und Bullet unter 5 Minuten (useVorauszug.ts, Bullies 10.12.2026).
  const vorauszug = useVorauszug(
    {
      grundzeitMs: partie.einstellung.uhr?.grundzeitMs ?? null,
      variante: partie.einstellung.abenteuer?.variante,
      eigene,
      fen: s.fen,
      amZug: leserAmZug(partie) && !partie.ende && !(kurz?.gesperrt ?? false),
      ende: partie.ende !== null,
      partieId: partie.id,
      halbzuege: partie.zuege.length,
      spiele: raten.steuerung.spieleLeser,
    },
    bedienung,
  );
  // Nachspielen der beendeten Partie: Zahl der gezeigten Halbzüge; null = Schlussstellung.
  const [stelle, setzeStelle] = useState<number | null>(null);
  const anzahl = partie.zuege.length;
  const gezeigt = partie.ende ? (stelle ?? anzahl) : anzahl;
  const fen = gezeigteFen(partie, s.fen, gezeigt);
  // Varianten (spiel/varianten/): Hügel, Ziellinie, Explosion im Atomschach, Schachzähler.
  const variante = partie.einstellung.abenteuer?.variante;
  const stellung = useMemo(() => variantenstellung(fen, variante), [fen, variante]);
  const letzter = useMemo(() => {
    if (gezeigt === 0) return null;
    const vorher = stellungen(partie)[gezeigt - 1] ?? "";
    const san = partie.zuege[gezeigt - 1]?.san ?? "";
    return zugFelder(vorher, san) ?? freierLetzterZug(variante, vorher, san);
  }, [partie, gezeigt, variante]);
  const vorher = gezeigt > 0 ? (stellungen(partie)[gezeigt - 1] ?? null) : null;
  const variantenMarken = variantenmarken(variante, fen, vorher, letzter?.von ?? null);
  const zaehler = variantenzaehler(variante, fen);
  const tasche = tascheAus(fen);
  if (!stellung.ok) return <p className="fehlertext">{stellung.fehler}</p>;
  // Tandem, Ente, Nebel: Die Komponente der Variante spielt; nach dem Ende das Brett mit Ergebnis.
  const eigen = partie.ende ? null : eigenerAblauf(partie);
  if (eigen && duell) return null; // ihr Bot zieht sonst schon unter dem Duellbild
  if (eigen) return <EigenesSpielfeld s={s} partie={partie} gegner={gegner} da={eigen} />;
  // Steht die Wertung einer kurzen Form an, ist das Brett zu: kein Zug über die Abmachung hinaus.
  const wertet = kurz?.gesperrt ?? false;
  return (
    <>
      {/* Momente (T5) und Tischgespräch sprechen in den Kopf der Partie (Sprechkopf.tsx, 28.11.2026). */}
      <Momentzeile s={vorspiel} partie={partie} />
      <Tischgespraech
        partie={partie}
        jetztMs={s.jetztMs}
        gegnerkennung={begegnung?.gegner ?? null}
      />
      {/* Ambroses Zeit-Hinweise in Partien mit Uhr (19.11.2026). */}
      <Zeithinweis partie={partie} />
      {engel.halt && !partie.ende && (
        <Schutzengelzeile
          grund={engel.halt}
          partiekennung={partie.id}
          halbzug={anzahl}
          beiEnde={engel.schliesse}
        />
      )}
      {raten.zeile && (
        <BrettfreieZeile testid="abenteuer-zugerraten">{raten.zeile}</BrettfreieZeile>
      )}
      {/* Brett mit der Uhr des Gegners darüber, feste Lage (huellenlage.css): hoch oben, quer links,
          so schiebt nichts, was unten erscheint, das Brett (Befund des Autors, 25.11.2026). */}
      <div className="abenteuer-partie-brett abenteuer-partie-brett-uhr">
        {partie.uhr && (
          <Uhr
            uhr={partie.uhr}
            farbe={gegenfarbe(eigene)}
            name={gegner}
            jetztMs={s.jetztMs}
            gegnerseite
          />
        )}
        <Brettbereich
          stellung={stellung.wert}
          markierungen={[
            ...variantenMarken,
            ...(hinweis.fen === s.fen ? hinweis.marken : []),
            ...vorauszug.markierungen,
          ]}
          letzterZug={letzter}
          bedienung={vorauszug.bedienung}
          beschriftung={tSpiel("huelle.brett", { gegner: nameNachGegen(gegner) })}
          anfangsGedreht={eigene === "black"}
          ueberlagerung={
            gezeigt === anzahl ? (
              <Ergebnisblende
                partie={partie}
                grund={endgrund(partie, gegner)}
                bild={<Gegnerbild partie={partie} />}
              />
            ) : undefined
          }
        />
      </div>
      {/* Rechte Spalte im Querformat, im Hochformat unter dem Brett (huellenlage.css). */}
      <div className="abenteuer-partie-seite">
        {/* Bleiben die ganze Partie stehen, deshalb hier und nicht über dem Kopf (Standzeile.tsx). */}
        {tasche && <Taschenzeile tasche={tasche} eigene={eigene} gegner={gegner} />}
        {zaehler && (
          <Standzeile testid="abenteuer-variantenzaehler">
            {tSpiel(zaehler.text, zaehler.werte)}
          </Standzeile>
        )}
        {/* Erzählter Einstieg der kurzen Partieformen; blockiert nichts, verschwindet beim ersten Zug. */}
        <Erzaehlvorhang begegnung={begegnung} partie={partie} />
        {partie.uhr && (
          <Uhr uhr={partie.uhr} farbe={eigene} name={tSpiel("huelle.du")} jetztMs={s.jetztMs} />
        )}
        {/* Kartenleiste des Spiels (Erweiterungspunkt A4), solange die Partie läuft. */}
        {!partie.ende &&
          passendeErweiterungen(partie.einstellung).map((e) => (
            <e.Leiste
              key={e.kennung}
              partiekennung={partie.einstellung.abenteuer?.kennung ?? ""}
              steuerung={s}
              beiMarkierungen={(marken) => setzeHinweis({ fen: s.fen, marken })}
              angetippt={angetippt}
            />
          ))}
        {kurz && !partie.ende && <Kurzformzeile stand={kurz} />}
        <Nachwort begegnung={begegnung} partie={partie} />
        {partie.ende && anzahl > 0 && (
          <Blaettern stelle={gezeigt} anzahl={anzahl} setze={setzeStelle} />
        )}
        {partie.ende ? (
          <Weiterknopf />
        ) : (
          <Spielfuss s={s} gegner={gegner} wertet={wertet} verdeckt={duell} />
        )}
        {!partie.ende && <Testleiste id={partie.id} />}
      </div>
    </>
  );
}

/**
 * Das Spielfeld, sobald die Regeln geladen sind: erst hier rechnet usePartie die Stellung. Solange das
 * Duellbild offen ist, zieht der Gegner nicht: Sonst liefe mit Schwarz schon die Uhr des Lesers (R37).
 */
function BereitesSpielfeld({ gespeichert }: { readonly gespeichert: Partie }) {
  const [duell, setzeDuell] = useState(() => zeigtDuellbild(gespeichert));
  const offen = duell && gespeichert.zuege.length === 0;
  const s = usePartie(gespeichert.id, offen);
  if (!s.partie) return null;
  return (
    <>
      <Spielfeld s={s} partie={s.partie} duell={offen} />
      {offen && <Duellbild partie={s.partie} beiEnde={() => setzeDuell(false)} />}
    </>
  );
}
/** Die Zusatzansicht; `wert` ist die Id der Partie in der App. */
export function PartieHuelle({ wert }: { readonly wert: string | null }) {
  // Erst nur der Speichereintrag: usePartie rechnet die Stellung, bei Märchenfiguren mit den Regeln
  // (Neuladen mitten im Drachenfest: Absturz, 11.12.2026). Das Brett erst nach dem Laden.
  const geladen = useSpeicher((z) => z.geladen);
  const partie = useSpeicher((z) => findePartie(z.daten.spiel, wert ?? ""));
  const blind = useBlindhuelle(partie); // ganz blind oder mit Damesteinen (blinddarstellung.tsx)
  const bereit = useVariantenbereit(partie?.einstellung.abenteuer?.variante);
  // Brett und Pixelfiguren je Ort und Gegner (docs/spiel/30, Abschnitt 5); Blindschach ohne Stil.
  useAbenteuerBrettstil(partieBrettquelle(partie));
  return (
    <TischblasenRahmen>
      <Huelle
        figur={gegnerName(partie)}
        sprecher={sprecherAusPfad(partie?.einstellung.abenteuer?.portraet)}
        testid="partie"
        sprechend={{ zugzahl: partie?.zuege.filter((z) => z.von === "leser").length ?? 0 }}
        klasse={`abenteuer-huelle-partie ${blind.klasse}`}
      >
        {!geladen && <p className="lade">{tSpiel("huelle.laedt")}</p>}
        {geladen && !partie && (
          <>
            <p className="fehlertext">{tSpiel("huelle.partieFehlt")}</p>
            <Weiterknopf />
          </>
        )}
        {partie && bereit === "laedt" && <p className="lade">{tSpiel("huelle.laedt")}</p>}
        {partie && bereit === "fehler" && (
          <>
            <p className="fehlertext">{tSpiel("huelle.varianteFehlt")}</p>
            <Weiterknopf />
          </>
        )}
        {partie &&
          bereit === "bereit" &&
          (blind.wahl ?? <BereitesSpielfeld key={partie.id} gespeichert={partie} />)}
      </Huelle>
    </TischblasenRahmen>
  );
}
