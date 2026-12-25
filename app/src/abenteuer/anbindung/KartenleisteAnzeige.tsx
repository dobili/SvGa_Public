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
 * Karten mit Dauer (Wünsche des Autors, 7.12.2026, regeln/kartendauer.ts): Fingerzeig wirkt 3,
 * Gefahrenradar, Röntgenblick und Sieben Warnsignale wirken 5 eigene Züge (die beiden letzten per
 * Tipp aus- und einblendbar), Abzählen die ganze Partie auf der angetippten Figur; viele
 * Werkzeugkarten liegen nach dem Ausspielen aktiv und lassen sich noch zwei- oder dreimal einsetzen.
 * Die Anzeigen in jeder neuen Stellung rechnet anbindung/useKartendauer.ts; die Wirkung selbst
 * steht in anbindung/kartenablauf.ts. Was die Zeichen am Brett bedeuten, steht darunter
 * (anbindung/Brettzeichen.tsx, Wunsch des Autors 10.12.2026: verständlich auch ohne Buch).
 * Abhängigkeiten: engine/engineDienst.ts, speicher (Spielstand), daten/laden.ts (Kartensorten),
 * regeln/karten.ts, regeln/kartendauer.ts, anbindung/kartenablauf.ts, anbindung/useKartendauer.ts, i18n.
 */
import { useEffect, useRef, useState } from "react";
// Die Stile des Spiels (Pixelrahmen, Blindschach am Rahmen der App): Seit die Leiste nachgeladen
// wird (4.12.2026), liegen sie nicht mehr im Startbündel; die Partieansicht der App braucht sie
// für Partien des Abenteuers auch ohne die Spielhülle.
import "../abenteuer.css";
import "../abenteuer-atmosphaere.css";
import type { Markierung } from "../../analyse/werkzeug";
import { AuftragAbgebrochen } from "../../engine/engineDienst";
import { t } from "../../i18n/sprache";
import { aendere } from "../../speicher/speicher";
import { leserAmZug } from "../../spiel/partie";
import { ladeSpieldaten, type Gegnerdaten, type Kartendaten } from "../daten/laden";
import { mitGespielterKarte, nurAnwesenheit } from "../regeln/karten";
import { mitEinsatz, mitUmgeschalteterAnzeige } from "../regeln/kartendauer";
import { lehreVorWirkung, mitErklaerterKarte, mitLanghinweis } from "../regeln/kartenlehre";
import { remisMoeglich, spruecheErlaubt } from "../regeln/zeitkarten";
import { ambroseNichtDa } from "../regeln/abwesenheit";
import { nachKarteInDerPartie } from "./appwertung";
import { gegnerName, sprecherAusPfad } from "./huellentexte";
import { meldungstext, stimmenDerKarte } from "./kartenstimme";
import { useTischblasen } from "./tischkontext";
import type { Kartensorte } from "../schnittstelle/karten";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import type { Leisteneigenschaften } from "../schnittstelle/modul";
import { tSpiel } from "../texte/texte";
import { useAbenteuerstand } from "./dienste";
import { Zugansagen } from "./Zugansagen";
import { wirkeKarte, type Wirkkontext } from "./kartenablauf";
import { eigeneZuege } from "./kartenwirken";
import { Kartenlehre } from "./Kartenlehre";
import { Kartenzeilen } from "./Kartenzeilen";
import { Kulisse } from "./Kulisse";
import { Partiefaecher } from "./Partiefaecher";
import { usePixelrahmen } from "./pixelrahmen";
import { useKartendauer } from "./useKartendauer";
import { useEinmalanzeige } from "./useEinmalanzeige";
import { Brettzeichen } from "./Brettzeichen";

/** Dialogvariable: Ambrose hat beim ersten Spruch erklärt, wo Sprüche hingehören. */
const SPRUCH_ERKLAERT = "spruchErklaert";

/** Keine Markierungen (stabil, damit der Vergleich der Anzeige nicht springt). */
const KEINE: readonly Markierung[] = [];

/** Steht der Satz der Karte als Zeile der Dauer da (Kartenzeilen.tsx) statt als Meldung? */
function mitDauerzeile(sorte: Kartensorte, ergebnis: readonly string[]): boolean {
  const art = sorte.dauer?.art;
  return art === "partie" || (art === "zuege" && ergebnis.length > 0);
}

/** Merkt sich im Spielstand, dass Ambrose die Sprüche erklärt hat. */
function mitErklaerung(stand: Abenteuerstand, erklaert: boolean): Abenteuerstand {
  if (!erklaert) return stand;
  return { ...stand, dialogvariablen: { ...stand.dialogvariablen, [SPRUCH_ERKLAERT]: true } };
}

/** Die Sorten des Decks in Deckreihenfolge, jede einmal. */
function sortenDesDecks(deck: readonly string[], sorten: readonly Kartendaten[]): Kartensorte[] {
  return [...new Set(deck)].flatMap((kennung) => {
    const sorte = sorten.find((s) => s.kennung === kennung) as Kartensorte | undefined;
    return sorte ? [sorte] : [];
  });
}

/**
 * Gibt die Markierungen an das Brett, sobald sie sich ändern: Dauerkarten und die einmalige Anzeige
 * der zuletzt gespielten oder eingesetzten Karte, nur für die gezeigte Stellung.
 */
function useBrettanzeige(
  fen: string,
  markierungen: readonly Markierung[],
  beiMarkierungen: Leisteneigenschaften["beiMarkierungen"],
): void {
  const melde = useRef(beiMarkierungen);
  useEffect(() => {
    melde.current = beiMarkierungen;
  });
  const kennzeichen = `${fen}|${JSON.stringify(markierungen)}`;
  useEffect(() => {
    melde.current(markierungen);
    // Nur bei neuer Stellung oder neuen Markierungen (das Kennzeichen trägt beides).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kennzeichen]);
}

/** Die Spielkarten des Decks als Knöpfe in der Partie (Regelwerk R23, R24; Wirkungen im Dateikopf). */
export function KartenleisteAnzeige({
  partiekennung,
  steuerung,
  beiMarkierungen,
  angetippt,
}: Leisteneigenschaften) {
  const stand = useAbenteuerstand();
  const blasen = useTischblasen();
  const pixelrahmen = usePixelrahmen();
  const leistenklasse = `abenteuer-kartenleiste ${pixelrahmen?.klasse ?? ""}`;
  const [sorten, setzeSorten] = useState<readonly Kartendaten[]>([]);
  const [gegnerliste, setzeGegnerliste] = useState<readonly Gegnerdaten[]>([]);
  const [laeuft, setzeLaeuft] = useState<string | null>(null);
  // Der Satz der zuletzt gespielten Karte gilt, bis der Spieler wieder zieht (Kartenprobe
  // 25.12.2026: „Rot mit „!“ …“ stand noch zwei Züge später da, als nichts mehr hing).
  const [meldung, setzeMeldung] = useState<{ text: string; eigeneZuege: number } | null>(null);
  // Die offene Kartenlehre: vor der Wirkung (erstes Spielen) oder zum Nachlesen (Langdruck).
  const [lehre, setzeLehre] = useState<{
    sorte: Kartensorte;
    vorWirkung: boolean;
    werkzeug?: string;
  } | null>(null);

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
  const decksorten = sortenDesDecks(karten?.deck ?? [], sorten);
  const lage = {
    leserAmZug: partie ? leserAmZug(partie) : false,
    engineDenkt: steuerung.engineDenkt,
    beendet: partie?.ende !== null,
    halbzug: partie?.zuege.length ?? 0,
    eigeneZuege: partie ? eigeneZuege(partie) : 0,
  };
  const eigene = partie?.einstellung.eigeneFarbe ?? "white";
  /** Der Satz unter den Karten; `zuege`: eigene Züge der Partie nach der Wirkung. */
  const melde = (text: string, zuege = lage.eigeneZuege) =>
    setzeMeldung({ text, eigeneZuege: zuege });
  const dauer = useKartendauer(karten, decksorten, steuerung.fen, eigene, lage, angetippt);
  // Die Anzeige der zuletzt gespielten oder eingesetzten Karte ohne Dauer (useEinmalanzeige.ts),
  // mit Sorte und Werkzeug für die Zeichenerklärung am Brett (Brettzeichen.tsx).
  const { einmalig, zeigeEinmal } = useEinmalanzeige(
    { karten, sorten: decksorten, fen: steuerung.fen, eigene, lage, partie },
    (sorte, bild) => melde(meldungstext([], bild.text ? [bild.text] : [], sorte, true)),
  );
  useBrettanzeige(
    steuerung.fen,
    [...dauer.markierungen, ...(einmalig?.markierungen ?? KEINE)],
    beiMarkierungen,
  );
  const amBrett = einmalig ? [...dauer.karten, einmalig] : dauer.karten;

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
        <Zugansagen partie={steuerung.partie} partiekennung={partiekennung} />
        <Kulisse karte={steuerung.partie?.einstellung.abenteuer?.kulisse ?? null} />
      </>
    );
  }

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
  const kontext: Wirkkontext = { steuerung, partie, karten, gegner, spruecheBisher, angetippt };

  /** Legt die Anzeige ab: bei Karten mit Dauer im Speicher der Dauer, sonst für diese Stellung. */
  const zeige = (
    sorte: Kartensorte,
    marken: readonly Markierung[] | null,
    text: string,
    werkzeug?: string,
    nachZug?: number,
  ) => {
    if (marken === null) return;
    const mitDauer = sorte.dauer?.art === "zuege" || sorte.dauer?.art === "partie";
    if (mitDauer) dauer.merke(sorte, { markierungen: marken, text });
    else zeigeEinmal({ sorte, markierungen: marken, werkzeug }, nachZug);
  };

  // Gilt das Werkzeug hier nicht („Hier nicht: Es ist Endspiel.“), steht nur der Grund da, und die
  // Karte bleibt ungespielt in der Hand (25.12.2026, wie der Leerfall der App).
  /** Spielt eine Karte: Wirkung ausführen, im Spielstand verbuchen, die Karte sprechen lassen. */
  const spiele = async (sorte: Kartensorte, werkzeug?: string) => {
    setzeLaeuft(sorte.kennung);
    setzeMeldung(null);
    try {
      const wirkung = await wirkeKarte(kontext, sorte, werkzeug);
      const { ergebnis, spruch, markierungen } = wirkung;
      if (wirkung.gilt === false) return melde(ergebnis.join(" "));
      zeige(sorte, markierungen, ergebnis.join(" "), werkzeug, wirkung.eigeneZuege);
      // Beim ersten Spruch erklärt Ambrose, wo Sprüche hingehören (docs/spiel/10, S2).
      const ersterSpruch =
        sorte.spruch_art === true && stand.dialogvariablen[SPRUCH_ERKLAERT] !== true;
      const ausspielen = { eigeneZuege: lage.eigeneZuege, werkzeug };
      await aendere((d) => ({
        ...d,
        // Mittlere oder starke Karte: keine Wertung der App für diese Partie (A2, R38).
        spiel: nachKarteInDerPartie(
          d.spiel,
          partie.id,
          sorte.stufe === "leicht" ||
            d.abenteuer?.partiekarten?.frei?.includes(sorte.kennung) === true,
        ),
        abenteuer: d.abenteuer
          ? mitErklaerung(
              mitGespielterKarte(d.abenteuer, sorte, wirkung.halbzug ?? lage.halbzug, ausspielen),
              ersterSpruch,
            )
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
        frei: nurAnwesenheit(karten, sorte.kennung),
        ersterSpruch,
      });
      stimmen.forEach((z) => blasen?.zeige(z));
      // Der Satz einer Karte mit Dauer steht als Zeile da, die mit jeder Stellung wechselt.
      if (!mitDauerzeile(sorte, ergebnis))
        melde(meldungstext(stimmen, ergebnis, sorte, blasen !== null), wirkung.eigeneZuege);
    } catch (fehler) {
      if (!(fehler instanceof AuftragAbgebrochen)) melde(t("abenteuer.karteFehler"));
    } finally {
      setzeLaeuft(null);
    }
  };

  /** Setzt eine aktive Karte noch einmal ein (7.12.2026): Anzeige zeigen, Einsatz verbuchen. */
  const einsetze = async (sorte: Kartensorte, werkzeug?: string) => {
    setzeLaeuft(sorte.kennung);
    setzeMeldung(null);
    try {
      const { ergebnis, markierungen, gilt } = await wirkeKarte(kontext, sorte, werkzeug);
      if (gilt === false) return melde(ergebnis.join(" "));
      zeige(sorte, markierungen, ergebnis.join(" "), werkzeug);
      await aendere((d) => ({
        ...d,
        abenteuer: d.abenteuer
          ? mitEinsatz(d.abenteuer, sorte.kennung, lage.halbzug, werkzeug)
          : d.abenteuer,
      }));
      melde(meldungstext([], ergebnis, sorte, blasen !== null));
    } catch (fehler) {
      if (!(fehler instanceof AuftragAbgebrochen)) melde(t("abenteuer.karteFehler"));
    } finally {
      setzeLaeuft(null);
    }
  };

  /** Blendet die Anzeige einer Karte mit Schalter aus oder ein (Röntgenblick, Warnsignale). */
  const umschalte = (sorte: Kartensorte) =>
    void aendere((d) => ({
      ...d,
      abenteuer: d.abenteuer ? mitUmgeschalteterAnzeige(d.abenteuer, sorte.kennung) : d.abenteuer,
    }));

  const ambroseDa = !ambroseNichtDa(stand.dialogvariablen);
  /** Öffnet die Lehre und hält die Uhr an (Lesen kostet keine Bedenkzeit). */
  const oeffneLehre = (sorte: Kartensorte, vorWirkung: boolean, werkzeug?: string) => {
    steuerung.halteUhr(true);
    setzeLehre({ sorte, vorWirkung, werkzeug });
  };
  /** Erst die Lehre, wenn Ambrose die Sorte noch nie erklärt hat; sonst gleich die Wirkung. */
  const spieleMitLehre = (sorte: Kartensorte, werkzeug?: string) => {
    if (lehreVorWirkung(stand, sorte, ambroseDa)) oeffneLehre(sorte, true, werkzeug);
    else void spiele(sorte, werkzeug);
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
    if (offen.vorWirkung) await spiele(offen.sorte, offen.werkzeug);
  };

  return (
    <aside className={leistenklasse} style={pixelrahmen?.stil} data-testid="abenteuer-kartenleiste">
      {zustandszeile}
      <Zugansagen partie={steuerung.partie} partiekennung={partiekennung} />
      <Kulisse karte={steuerung.partie?.einstellung.abenteuer?.kulisse ?? null} />
      <Partiefaecher
        karten={karten}
        sorten={decksorten}
        lage={lage}
        partielage={partielage}
        laeuft={laeuft}
        ambroseDa={ambroseDa}
        ablauf={{
          beiSpielen: spieleMitLehre,
          beiEinsetzen: (sorte, werkzeug) => void einsetze(sorte, werkzeug),
          beiUmschalten: umschalte,
        }}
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
      {meldung?.eigeneZuege === lage.eigeneZuege && (
        <span className="abenteuer-karte-meldung" data-testid="abenteuer-karte-meldung">
          {meldung.text}
        </span>
      )}
      <Brettzeichen karten={amBrett} eigene={eigene} />
      <Kartenzeilen zeilen={dauer.zeilen} />
    </aside>
  );
}
