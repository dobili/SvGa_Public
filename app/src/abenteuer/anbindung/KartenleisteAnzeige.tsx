/**
 * Die Kartenleiste in der Partie: das Deck des Abenteuers als Knöpfe, jede Karte einmal je Partie
 * (Regelwerk R23, R24; Baustein F3). Der Eintrag für die Partie-Erweiterungen steht in
 * Kartenleiste.tsx.
 *
 * Rolle im Gesamtbild: App-Seite der Modulgrenze (nutzt Engine, Werkzeuge und Speicher der App);
 * die Regeln (spielbar, verbuchen) kommen aus regeln/karten.ts, die Sorten aus dem Zusatzpaket.
 * Wirkungen: Fingerzeig markiert das Startfeld des besten Zuges, Gefahrenradar die bedrohten
 * eigenen Figuren (was der Gegner mit Gewinn schlagen kann, gefahrenradar.ts), Zweite Chance nimmt den letzten eigenen Zug samt
 * Antwort zurück, Flüstern zeigt drei Kandidaten als Pfeile, Mentor-Zug spielt den besten Zug.
 * Sprüche (Schritt 13): Kühler Kopf und Grübelfalle verschieben Bedenkzeit, Großes Maul setzt
 * gefühlte Zeitnot (anbindung/spruchkarte.ts); nur gegen Straßengegner, Zeitkarten nur mit Uhr.
 * Jede Karte spricht in den Sprechblasen am Brett (anbindung/kartenstimme.ts, docs/spiel/29);
 * die Leiste zeigt nur, was die Karte herausfand. Die Karten liegen als Fächer unter dem Brett;
 * Antippen hebt eine Karte heraus, „Ausspielen“ spielt sie (anbindung/Partiefaecher.tsx).
 * Werkzeugkarten, Was droht?, Waage und Remisangebot (docs/spiel/11) in anbindung/kartenwirkungen.ts.
 * Kartenlehre (Wunsch des Autors, 6.12.2026): Beim allerersten Spielen einer Sorte erklärt Ambrose
 * sie erst ausführlich (anbindung/Kartenlehre.tsx, regeln/kartenlehre.ts), danach wirkt sie; auf
 * Langdruck oder „Erklären“ jederzeit erneut. Solange die Lehre offen ist, steht die Uhr.
 * Abhängigkeiten: engine/engineDienst.ts, analyse/k4-warnsignale.ts, schach/stellung.ts,
 * spiel/zuege.ts, speicher (Spielstand), daten/laden.ts (Kartensorten), regeln/karten.ts, i18n.
 */
import { useEffect, useState } from "react";
// Die Stile des Spiels (Pixelrahmen, Blindschach am Rahmen der App): Seit die Leiste nachgeladen
// wird (4.12.2026), liegen sie nicht mehr im Startbündel; die Partieansicht der App braucht sie
// für Partien des Abenteuers auch ohne die Spielhülle.
import "../abenteuer.css";
import "../abenteuer-atmosphaere.css";
import type { Markierung } from "../../analyse/werkzeug";
import { AuftragAbgebrochen, engine } from "../../engine/engineDienst";
import { t } from "../../i18n/sprache";
import { mitLaufender } from "../../speicher/partien";
import { aendere } from "../../speicher/speicher";
import { leserAmZug, type Partie } from "../../spiel/partie";
import { uciZuSan } from "../../spiel/zuege";
import { ladeSpieldaten, type Gegnerdaten, type Kartendaten } from "../daten/laden";
import { mitGespielterKarte, nurAnwesenheit } from "../regeln/karten";
import { lehreVorWirkung, mitErklaerterKarte, mitLanghinweis } from "../regeln/kartenlehre";
import { remisMoeglich, spruecheErlaubt } from "../regeln/zeitkarten";
import { ambroseNichtDa } from "../regeln/abwesenheit";
import { gegnerName, sprecherAusPfad } from "./huellentexte";
import { meldungstext, stimmenDerKarte } from "./kartenstimme";
import { spieleZeitkarte, type Spruchzeilen } from "./spruchkarte";
import { useTischblasen } from "./tischkontext";
import {
  drohung,
  remisangebot,
  stellungNochGleich,
  waage,
  werkzeugkarte,
  type Kartenanzeige,
} from "./kartenwirkungen";
import { neueste } from "../../ui/komponenten/partie/botzug";
import type { Kartensorte } from "../schnittstelle/karten";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import type { Leisteneigenschaften } from "../schnittstelle/modul";
import { tSpiel } from "../texte/texte";
import { useAbenteuerstand } from "./dienste";
import { Funkansage } from "./Funkansage";
import { gefahrenradar } from "./gefahrenradar";
import { Kartenlehre } from "./Kartenlehre";
import { Kulisse } from "./Kulisse";
import { Partiefaecher } from "./Partiefaecher";
import { usePixelrahmen } from "./pixelrahmen";

/** Rechenzeiten der Karten in Millisekunden (R23: Fingerzeig Tiefe 12, Mentor-Zug Tiefe 14). */
const FINGERZEIG_MS = 1500;
const FLUESTERN_MS = 2500;
const MENTOR_MS = 3000;
const KANDIDATEN = 3;

/** Werkzeugkarte, Drohung oder Waage: was die Karte am Brett und in der Sprechblase zeigt. */
function zeigeKarte(
  wirkung: Kartensorte["wirkung"],
  fen: string,
  eigene: Partie["einstellung"]["eigeneFarbe"],
): Promise<Kartenanzeige> {
  if (wirkung.art === "werkzeug")
    return Promise.resolve(werkzeugkarte(fen, wirkung.werkzeug, eigene));
  return wirkung.art === "drohung" ? drohung(fen) : waage(fen);
}

/** Dialogvariable: Ambrose hat beim ersten Spruch erklärt, wo Sprüche hingehören. */
const SPRUCH_ERKLAERT = "spruchErklaert";

/** Merkt sich im Spielstand, dass Ambrose die Sprüche erklärt hat. */
function mitErklaerung(stand: Abenteuerstand, erklaert: boolean): Abenteuerstand {
  if (!erklaert) return stand;
  return { ...stand, dialogvariablen: { ...stand.dialogvariablen, [SPRUCH_ERKLAERT]: true } };
}

/** Die eigenen Züge der Partie (für „Zweite Chance erst nach dem ersten eigenen Zug“). */
function eigeneZuege(partie: Partie): number {
  return partie.zuege.filter((z) => z.von === "leser").length;
}

/** Nimmt den letzten eigenen Zug samt Antwort zurück, unabhängig von `ruecknahmeErlaubt`. */
function zurueckOhneErlaubnis(partie: Partie): Partie {
  const zuege = [...partie.zuege];
  while (zuege.length > 0 && zuege[zuege.length - 1]?.von !== "leser") zuege.pop();
  zuege.pop();
  return { ...partie, zuege, ende: null, ruecknahmen: partie.ruecknahmen + 1 };
}

/** Der Fingerzeig: nur das Startfeld des besten Zuges. */
async function fingerzeig(fen: string): Promise<Markierung[]> {
  const bewertung = await engine.bewerte(fen, FINGERZEIG_MS, 1);
  const uci = bewertung.besterZug;
  return uci ? [{ typ: "feld", farbe: "gold", feld: uci.slice(0, 2) }] : [];
}

/** Flüstern: die drei besten Kandidaten als Pfeile, ohne Reihenfolge. */
async function fluestern(fen: string): Promise<Markierung[]> {
  const bewertung = await engine.bewerte(fen, FLUESTERN_MS, KANDIDATEN);
  return bewertung.varianten.flatMap((v) => {
    const uci = v.zuege[0];
    return uci
      ? [
          {
            typ: "pfeil" as const,
            farbe: "gold" as const,
            von: uci.slice(0, 2),
            nach: uci.slice(2, 4),
          },
        ]
      : [];
  });
}

/** Die Spielkarten des Decks als Knöpfe in der Partie, jede einmal je Partie (Regelwerk R23, R24; Wirkungen im Dateikopf). */
export function KartenleisteAnzeige({
  partiekennung,
  steuerung,
  beiMarkierungen,
}: Leisteneigenschaften) {
  const stand = useAbenteuerstand();
  const blasen = useTischblasen();
  const pixelrahmen = usePixelrahmen();
  const leistenklasse = `abenteuer-kartenleiste ${pixelrahmen?.klasse ?? ""}`;
  const [sorten, setzeSorten] = useState<readonly Kartendaten[]>([]);
  const [gegnerliste, setzeGegnerliste] = useState<readonly Gegnerdaten[]>([]);
  const [laeuft, setzeLaeuft] = useState<string | null>(null);
  const [meldung, setzeMeldung] = useState<string | null>(null);
  // Die offene Kartenlehre: vor der Wirkung (erstes Spielen) oder zum Nachlesen (Langdruck).
  const [lehre, setzeLehre] = useState<{ sorte: Kartensorte; vorWirkung: boolean } | null>(null);

  useEffect(() => {
    let aktiv = true;
    ladeSpieldaten()
      .then((d) => {
        if (!aktiv) return;
        setzeSorten(d.karten);
        setzeGegnerliste(d.gegner);
      })
      // Ohne Spieldaten bleibt die Leiste ohne Kartensorten und Gegnernamen; die Partie läuft.
      .catch((fehler: unknown) => console.warn("Kartenleiste: Spieldaten nicht geladen", fehler));
    return () => {
      aktiv = false;
    };
  }, []);

  const partie = steuerung.partie;
  const karten = stand?.partiekarten ?? null;
  // Sichtbarer Zustand des Gegners (R8, R9): „Coach Delgado ist überheblich geworden.“
  const zustand = stand?.laufendeWertung?.zustand ?? null;
  const zustandszeile = zustand && (
    <span className="abenteuer-zustand" data-testid="abenteuer-zustand">
      {t("abenteuer.zustand", { gegner: tSpiel(zustand.gegner), zustand: tSpiel(zustand.grund) })}
    </span>
  );
  if (!stand || !partie || !karten || karten.deck.length === 0) {
    // Ohne Karten bleibt nur, was die Geschichte zeigt (docs/spiel/18): der Zustand des Gegners,
    // falls es einen gibt; sonst keine leere Leiste.
    return (
      <>
        {zustandszeile && (
          <aside
            className={leistenklasse}
            style={pixelrahmen?.stil}
            data-testid="abenteuer-kartenleiste"
          >
            {zustandszeile}
          </aside>
        )}
        <Funkansage partiekennung={partiekennung} />
        <Kulisse karte={steuerung.partie?.einstellung.abenteuer?.kulisse ?? null} />
      </>
    );
  }

  const lage = {
    leserAmZug: leserAmZug(partie),
    engineDenkt: steuerung.engineDenkt,
    beendet: partie.ende !== null,
    halbzug: partie.zuege.length,
    eigeneZuege: eigeneZuege(partie),
  };
  const gegner = gegnerliste.find((g) => g.kennung === karten.gegner);
  // Wie viele Sprüche schon fielen: Die Antworten des Gegners wiederholen sich so nicht.
  const spruecheBisher = karten.gespielt.filter(
    (k) => sorten.find((s) => s.kennung === k.kennung)?.spruch_art === true,
  ).length;
  const partielage = {
    uhr: partie.uhr !== null,
    sprueche: spruecheErlaubt(gegner?.rolle ?? null),
    remis: remisMoeglich(gegner?.rolle ?? null),
  };

  /** Spielt eine Karte: Wirkung ausführen, im Spielstand verbuchen, die Karte sprechen lassen. */
  const spiele = async (sorte: Kartensorte) => {
    setzeLaeuft(sorte.kennung);
    setzeMeldung(null);
    try {
      const { ergebnis, spruch } = await wirke(sorte);
      // Beim ersten Spruch erklärt Ambrose, wo Sprüche hingehören (docs/spiel/10, S2).
      const ersterSpruch =
        sorte.spruch_art === true && stand.dialogvariablen[SPRUCH_ERKLAERT] !== true;
      await aendere((d) => ({
        ...d,
        abenteuer: d.abenteuer
          ? mitErklaerung(mitGespielterKarte(d.abenteuer, sorte, lage.halbzug), ersterSpruch)
          : d.abenteuer,
      }));
      const stimmen = stimmenDerKarte({
        sorte,
        partie: partie.id,
        spruch,
        gegner: {
          sprecher: sprecherAusPfad(partie.einstellung.abenteuer?.portraet),
          name: gegnerName(partie),
        },
        ambroseDa: !ambroseNichtDa(stand.dialogvariablen),
        ersterSpruch,
      });
      stimmen.forEach((z) => blasen?.zeige(z));
      setzeMeldung(meldungstext(stimmen, ergebnis, sorte, blasen !== null));
    } catch (fehler) {
      if (!(fehler instanceof AuftragAbgebrochen)) setzeMeldung(t("abenteuer.karteFehler"));
    } finally {
      setzeLaeuft(null);
    }
  };

  /** Die Wirkung der Karte am Brett; Ausgabe: was sie herausfand und, bei Sprüchen, die Zeilen. */
  const wirke = async (
    sorte: Kartensorte,
  ): Promise<{ ergebnis: readonly string[]; spruch: Spruchzeilen | null }> => {
    const fen = steuerung.fen;
    switch (sorte.wirkung.art) {
      case "fingerzeig":
        beiMarkierungen(await fingerzeig(fen));
        break;
      case "gefahrenradar": {
        // Nur was wirklich in Gefahr ist, mit einer Zeile dazu (gefahrenradar.ts, 25.11.2026).
        const radar = gefahrenradar(fen, partie.einstellung.eigeneFarbe);
        beiMarkierungen([...radar.markierungen]);
        return { ergebnis: radar.text ? [radar.text] : [], spruch: null };
      }
      case "fluestern":
        beiMarkierungen(await fluestern(fen));
        break;
      case "mentorzug": {
        // Frei in der Begegnung (Halbfinale, R29): kein Zug, nur Ambrose („Er ist da.“).
        if (nurAnwesenheit(karten, sorte.kennung)) {
          return { ergebnis: [tSpiel("karte.mentorzug.erIstDa")], spruch: null };
        }
        const bewertung = await engine.bewerte(fen, MENTOR_MS, 1);
        // Inzwischen gezogen: Die Karte bleibt unverbraucht in der Hand.
        if (!stellungNochGleich(partie, neueste(partie.id))) throw new AuftragAbgebrochen();
        const san = bewertung.besterZug ? uciZuSan(fen, bewertung.besterZug) : null;
        if (san) steuerung.spieleLeser(san);
        break;
      }
      case "zweiteChance":
        await aendere((d) => ({
          ...d,
          spiel: mitLaufender(d.spiel, zurueckOhneErlaubnis(partie)),
        }));
        break;
      case "zeit":
      case "zeitnot": {
        const folge = spieleZeitkarte(partie, sorte, gegner, spruecheBisher);
        await aendere((d) => ({ ...d, spiel: mitLaufender(d.spiel, folge.partie) }));
        const immun = tSpiel("spruch.immun", { gegner: tSpiel(gegner?.name ?? "") });
        return { ergebnis: folge.immun ? [immun] : [], spruch: sorte.spruch_art ? folge : null };
      }
      case "werkzeug":
      case "drohung":
      case "waage": {
        const anzeige = await zeigeKarte(sorte.wirkung, fen, partie.einstellung.eigeneFarbe);
        beiMarkierungen([...anzeige.markierungen]);
        return { ergebnis: anzeige.text ? [anzeige.text] : [], spruch: null };
      }
      case "remis": {
        const name = tSpiel(gegner?.name ?? "");
        const remis = await remisangebot(partie, fen);
        if (!stellungNochGleich(partie, neueste(partie.id))) throw new AuftragAbgebrochen();
        if (remis) await aendere((d) => ({ ...d, spiel: mitLaufender(d.spiel, remis) }));
        const antwort = remis ? "karte.remis.angenommen" : "karte.remis.abgelehnt";
        return { ergebnis: [tSpiel(antwort, { gegner: name })], spruch: null };
      }
      default:
        break;
    }
    return { ergebnis: [], spruch: null };
  };

  const ambroseDa = !ambroseNichtDa(stand.dialogvariablen);
  /** Öffnet die Lehre und hält die Uhr an (Lesen kostet keine Bedenkzeit). */
  const oeffneLehre = (sorte: Kartensorte, vorWirkung: boolean) => {
    steuerung.halteUhr(true);
    setzeLehre({ sorte, vorWirkung });
  };
  /** Erst die Lehre, wenn Ambrose die Sorte noch nie erklärt hat; sonst gleich die Wirkung. */
  const spieleMitLehre = (sorte: Kartensorte) => {
    if (lehreVorWirkung(stand, sorte, ambroseDa)) oeffneLehre(sorte, true);
    else void spiele(sorte);
  };
  /** Ende der Lehre: Uhr weiter, zu Ende gelesen merken, vor der Wirkung jetzt spielen. */
  const beendeLehre = async (gelesen: boolean) => {
    const offen = lehre;
    setzeLehre(null);
    steuerung.halteUhr(false);
    if (!offen || !gelesen) return;
    await aendere((d) => ({
      ...d,
      abenteuer: d.abenteuer ? mitErklaerterKarte(d.abenteuer, offen.sorte.kennung) : d.abenteuer,
    }));
    if (offen.vorWirkung) await spiele(offen.sorte);
  };

  return (
    <aside className={leistenklasse} style={pixelrahmen?.stil} data-testid="abenteuer-kartenleiste">
      {zustandszeile}
      <Funkansage partiekennung={partiekennung} />
      <Kulisse karte={steuerung.partie?.einstellung.abenteuer?.kulisse ?? null} />
      <Partiefaecher
        karten={karten}
        sorten={[...new Set(karten.deck)].flatMap((kennung) => {
          const sorte = sorten.find((s) => s.kennung === kennung) as Kartensorte | undefined;
          return sorte ? [sorte] : [];
        })}
        lage={lage}
        partielage={partielage}
        laeuft={laeuft}
        ambroseDa={ambroseDa}
        beiSpielen={spieleMitLehre}
        beiErklaeren={(sorte) => oeffneLehre(sorte, false)}
      />
      {lehre && (
        <Kartenlehre
          sorte={lehre.sorte}
          ambroseDa={ambroseDa}
          mitHinweis={mitLanghinweis(stand)}
          abschluss={lehre.vorWirkung ? "weiter" : "fertig"}
          beiEnde={(gelesen) => void beendeLehre(gelesen)}
        />
      )}
      {meldung && <span className="abenteuer-karte-meldung">{meldung}</span>}
    </aside>
  );
}
