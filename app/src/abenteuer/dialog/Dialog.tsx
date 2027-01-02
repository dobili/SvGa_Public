/**
 * Das Dialogfenster: eine Ink-Geschichte Zeile für Zeile, mit Sprecher und Auswahl.
 *
 * Rolle im Gesamtbild: React statt Phaser (Entscheidung C4). Bekommt die übersetzte Geschichte
 * und den Startknoten, zeigt je Tipp eine Zeile, die Wahlen gleich unter der Zeile davor (R3); beim Ende der Geschichte
 * gibt es die Variablen zurück (Spielstand). Die Zurück-Taste schließt den Dialog
 * (app/blattstapel.ts). Sprecher „erzaehler“ hat keinen Namen. Eine Zeile mit `#pause` sperrt
 * „Weiter“ für ihre Dauer (dialog/dialogtakt.ts, T3); `#bild:kennung` zeigt ein Bild groß über der
 * Zeile (dialog/Grossansicht.tsx, T7); `#szenenbild:kennung` bis `#szenenbild:aus` deckt die Karte
 * über mehrere Zeilen mit einem Bild (Fahrten, andere Orte; dialog/Szenenbild.tsx). Zu `#brett` steht
 * im Kopf „Im Buch nachlesen“, wenn es das Buch gibt (dialog/ImBuchKnopf.tsx). `#erscheint` blendet das Porträt ein, `#geist` zeigt es halb
 * durchsichtig (T9); Figuren mit geist: true (Ambrose) sind sonst leicht durchsichtig, außer in
 * Erinnerungen (regeln/geist.ts). Nur der Held hört den Geist (regeln/begleiter.ts): Seine Zeilen
 * in Gesprächen mit anderen sind geflüstert (kursiv, „nur du hörst ihn“), `#gedanke` an Zeile oder
 * Wahl zeigt einen Gedanken des Helden (kursiv mit Gedankenzeichen); `#erinnerung` bis `#erinnerung:aus` zeigt den Dialog und die Karte in Sepia (T10); Bühnenanweisungen für die Karte (`#licht`, `#figur`) gehen an `beiZeile`.
 * Bedienung mit dem Daumen (docs/spiel/30): Antippen des Textes geht weiter wie „Weiter“; die
 * Lage von Wahlen und „Weiter“ (hoch und quer) regelt bedienung.css.
 * Abhängigkeiten: dialog/geschichte.ts, dialog/dialogtakt.ts, texte/texte.ts, app/blattstapel.ts.
 */
import { useSchwenkfahrt } from "../oberwelt/schwenkfahrt";
import { useEffect, useRef, useState } from "react";
import { useZurueckSchliesst } from "../../app/blattstapel";
import { tSpiel } from "../texte/texte";
import { tonregie } from "../ton/tonregie";
import { pausendauer } from "./dialogtakt";
import { Grossansicht } from "./Grossansicht";
import { bildpfad } from "./grossbild";
import { Bildschalter } from "./Bildschalter";
import { Szenenbild } from "./Szenenbild";
import { useErzaehlbild } from "./useErzaehlbild";
import { szenenbildpfad } from "./szenenbild";
import { Brettbeispiel } from "./Brettbeispiel";
import { brettmarke } from "./brettmarke";
import { ImBuchKnopf } from "./ImBuchKnopf";
import { Portraet } from "./Portraet";
import { erscheinungDesPortraets } from "../regeln/geist";
import { gefluestert, istGedanke, istGegenueber } from "../regeln/begleiter";
import { useDialogfokus } from "./useDialogfokus";
import { useGeistsprecher } from "./useGeistsprecher";
import { schutzdauer, useSchrittschutz } from "./schrittschutz";
import { useWahlschutz } from "./wahlschutz";
import { istLoseSeite, ohneVermerk } from "./loseseite";
import { LoseSeite } from "./LoseSeite";
import "./loseseite.css";
import { useRolltext } from "./rolltext";
import "./rolltext.css";
import { Sprungknopf } from "./Sprungknopf";
import { sprungtags, useUeberspringen } from "./ueberspringen";
import { Geschichte, type Dialogschritt, type Dialogvariablen, type Wirkungen } from "./geschichte";

const ERZAEHLER = "erzaehler";

/**
 * Erinnerung (T10): `#erinnerung` schaltet den Sepia-Rahmen ein, `#erinnerung:aus` aus; eine Zeile
 * ohne die Marke ändert nichts. Beispiel: Ambrose erzählt von 1858.
 */
function erinnerungNach(vorher: boolean, s: Dialogschritt): boolean {
  if (s.art !== "zeile" || s.zeile.tags.erinnerung === undefined) return vorher;
  return s.zeile.tags.erinnerung !== "aus";
}

/** Der Sprecher einer Zeile als Liste (leer ohne `#sprecher`), für die Merkliste des Dialogs. */
function sprecherVon(s: Dialogschritt): readonly string[] {
  return s.art === "zeile" && s.zeile.tags.sprecher ? [s.zeile.tags.sprecher] : [];
}

/**
 * Folgen auf eine Zeile gleich die Wahlen, zeigt der Dialog sie unter dieser Zeile (R3 aus dem
 * Spieltest „einstieg“): Der Schritt wird zur Wahl, die Zeile bleibt als Text darüber stehen.
 * Sonst bleibt der Schritt, wie er ist. Eine Pause der Zeile sperrt die Wahlen wie sonst „Weiter“.
 */
function mitWahlen(geschichte: Geschichte, s: Dialogschritt): Dialogschritt {
  if (s.art !== "zeile") return s;
  const wahlen = geschichte.wahlenNachZeile();
  return wahlen.length > 0 ? { art: "wahl", wahlen } : s;
}

/** Das Dialogfenster einer Ink-Geschichte; gibt am Ende die Variablen für den Spielstand zurück (Ablauf im Dateikopf). */
export function Dialog({
  json,
  knoten,
  wirkungen,
  variablen,
  heldname,
  beiKnoten,
  beiEnde,
  beiZeile,
  buehneWartet = false,
  abbrechen,
  andereHoeren,
}: {
  readonly json: string;
  readonly knoten: string;
  readonly wirkungen: Wirkungen;
  readonly variablen: Dialogvariablen;
  readonly heldname: string;
  /**
   * Ein Knoten der Geschichte wurde erreicht (für Quests), auch der Startknoten; dazu die Variablen
   * aus Ink in diesem Augenblick, damit die Oberwelt sie mit dem Quest-Schritt sichert.
   */
  readonly beiKnoten: (knoten: string, variablen: Dialogvariablen) => void;
  readonly beiEnde: (variablen: Dialogvariablen) => void;
  /** Jede neue Zeile mit ihren Tags (Bühnenanweisungen der Oberwelt, T6 und T9). */
  readonly beiZeile?: (tags: Readonly<Record<string, string>>) => void;
  /** Ein geführter Weg läuft (`#gehe`, oberwelt/useBuehne.ts): „Weiter“ und Wahlen warten. */
  readonly buehneWartet?: boolean;
  /** Beim Warten auf ein Fahrzeug (Befund 8, 14.12.2026): Knopf „Abbrechen“ beendet das Gespräch. */
  readonly abbrechen?: () => void;
  /**
   * Hört außer dem Helden jemand zu (Figur in Hörweite, Begleiter; oberwelt/hoerweite.ts)? Dann
   * flüstert der Geist auch als Erster (Bündel 7, 7.12.2026). Ohne Angabe (Partiemomente) nur nach
   * einer anderen Figur im Gespräch.
   */
  readonly andereHoeren?: () => boolean;
}) {
  // Die Geschichte lebt, solange der Dialog offen ist; die Oberwelt baut den Dialog je Knoten neu
  // auf (key), deshalb genügt das einmalige Anlegen hier.
  const [geschichte] = useState(() => new Geschichte(json, wirkungen, variablen, heldname));
  const [letzteZeile, setzeLetzteZeile] = useState<Dialogschritt | null>(() => {
    geschichte.starte(knoten);
    const erster = geschichte.weiter();
    return erster.art === "zeile" ? erster : null;
  });
  const [schritt, setzeSchritt] = useState<Dialogschritt>(() =>
    letzteZeile ? mitWahlen(geschichte, letzteZeile) : geschichte.weiter(),
  );
  const [erster] = useState(schritt);
  // Pause (#pause, #pause:3): „Weiter“ ist so lange gesperrt. Gesetzt wird sie mit der Zeile (in
  // weiter), aufgehoben von der Uhr; jede neue Zeile startet sie neu.
  const dauerVon = (s: Dialogschritt) => (s.art === "zeile" ? pausendauer(s.zeile.tags) : 0);
  const [pausiert, setzeWartet] = useState(() => (letzteZeile ? dauerVon(letzteZeile) > 0 : false));
  // Kameraschwenk (oberwelt/schwenkschicht.ts): Die Zeile erscheint erst am Ziel; ein Tippen auf
  // „Weiter“ oder das Fenster lässt die Fahrt ans Ziel springen.
  const fahrt = useSchwenkfahrt();
  // Zeile mit `#fahrzeug`: gesperrt vom ersten Bild an, auch bevor die Bühne sie übernommen hat
  // (der Effekt unten läuft ein Bild später), und kein Überspringen des Schwenks über „Weiter“: Der
  // Knopf bliebe danach bis zum Ende der Fahrt gesperrt und flackerte (teil22). Ein Tipp aufs
  // Fenster überspringt den Schwenk weiterhin.
  const [gespielt, setzeGespielt] = useState<Dialogschritt | null>(null);
  const mitFahrzeug =
    beiZeile !== undefined &&
    letzteZeile?.art === "zeile" &&
    letzteZeile.zeile.tags.fahrzeug !== undefined;
  const [erinnerung, setzeErinnerung] = useState(() =>
    letzteZeile ? erinnerungNach(false, letzteZeile) : false,
  );
  const [springt, setzeSpringt] = useState(false);
  const szene = letzteZeile?.art === "zeile" ? szenenbildpfad(letzteZeile.zeile.tags) : null;
  const erzaehlbild = useErzaehlbild(szene, schritt, springt);
  const buehne = buehneWartet || fahrt.laeuft || (mitFahrzeug && gespielt !== letzteZeile);
  const wartet = pausiert || buehne || erzaehlbild.frei || erzaehlbild.zu;
  const fenster = useRef<HTMLElement>(null);
  const geister = useGeistsprecher();
  // Wer in diesem Gespräch schon gesprochen hat: Nach einer anderen Figur flüstert der Geist.
  const [gesprochen, setzeGesprochen] = useState<readonly string[]>(() =>
    letzteZeile?.art === "zeile" ? sprecherVon(letzteZeile) : [],
  );
  useEffect(() => {
    // Musik, Geräusche und Klänge der Zeile (#musik, #geraeusch, #klang; ton/tonregie.ts).
    if (letzteZeile?.art === "zeile") {
      tonregie.dialogzeile(sprungtags(letzteZeile.zeile.tags, springt));
      beiZeile?.(letzteZeile.zeile.tags);
      // Zusammen mit der Sperre der Bühne in einem Zug, sonst wäre „Weiter“ dazwischen ein Bild frei.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (letzteZeile.zeile.tags.fahrzeug !== undefined) setzeGespielt(letzteZeile);
    }
    const dauer = letzteZeile ? dauerVon(letzteZeile) : 0;
    if (dauer === 0) return;
    const uhr = window.setTimeout(() => setzeWartet(false), dauer);
    return () => window.clearTimeout(uhr);
    // Nur bei einer neuen Zeile, nicht wenn die Oberwelt neue Rückrufe reicht.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [letzteZeile]);
  // Ein Knoten ohne Zeile (nur Wirkungen, dann END) endet sofort; ohne diese Meldung bliebe der
  // Aufrufer offen (Befund beim Partiemoment, T11).
  useEffect(() => {
    if (schritt.art === "ende") beiEnde(geschichte.variablen());
    // Nur beim Öffnen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /** Meldet jeden Knoten, der neu besucht wurde (Besuchszahl, dialog/geschichte.ts). */
  const meldeKnoten = () => {
    const neu = geschichte.neueKnoten();
    if (neu.length === 0) return;
    const variablen = geschichte.variablen();
    for (const knoten of neu) beiKnoten(knoten, variablen);
  };

  /** Ein Fehler in der Geschichte beendet das Gespräch; das Erreichte wird gesichert, nicht verworfen. */
  const oderEnde = (schritt: () => void) => {
    try {
      schritt();
    } catch (fehler) {
      console.error("Gespräch abgebrochen:", knoten, fehler);
      tonregie.dialogBeendet();
      beiEnde(geschichte.variablen());
    }
  };

  const weiter = () => oderEnde(naechste);
  const naechste = () => {
    meldeKnoten();
    const naechster = geschichte.weiter();
    meldeKnoten();
    if (naechster.art === "ende") {
      tonregie.dialogBeendet();
      beiEnde(geschichte.variablen());
      return;
    }
    setzeSchritt(mitWahlen(geschichte, naechster));
    if (naechster.art === "zeile") {
      setzeWartet(dauerVon(naechster) > 0);
      setzeErinnerung((vorher) => erinnerungNach(vorher, naechster));
      setzeLetzteZeile(naechster);
      setzeGesprochen((bisher) => [...new Set([...bisher, ...sprecherVon(naechster)])]);
    }
  };

  const waehle = (index: number) =>
    oderEnde(() => {
      geschichte.waehle(index);
      naechste();
    });

  const mitSprung = useUeberspringen({
    springt,
    setzeSpringt,
    schritt,
    gesperrt: buehne || erzaehlbild.zu,
    weiter,
    waehle,
  });

  useZurueckSchliesst(true, () => {
    tonregie.dialogBeendet();
    beiEnde(geschichte.variablen());
  });

  // Jede neue Zeile beginnt oben: Quer rollt die Seitenspalte (querformat.css), und nach dem
  // Rollen zu den Antworten stand die nächste Zeile sonst halb außerhalb.
  useEffect(() => {
    fenster.current?.scrollTo?.({ top: 0 });
  }, [schritt]);
  // Neue Wahlen kurz gesperrt: Ein Doppeltipp auf „Weiter“ wählt sonst ungelesen (wahlschutz.ts).
  const geschuetzt = useWahlschutz(schritt, schritt.art === "wahl", wartet);
  // Jede neue Zeile ebenso, die erste eines Gesprächs etwas länger (schrittschutz.ts).
  const zeileGeschuetzt = useSchrittschutz(
    schritt,
    schutzdauer(schritt, schritt === erster),
    wartet,
  );
  // Fokus auf „Weiter“ oder die erste Wahl, je Schritt und nach einer Pause (Tastatur, Bildschirmleser).
  useDialogfokus(fenster, schritt, letzteZeile, wartet || geschuetzt);

  // Langer Text: Solange unten etwas folgt, rollt der Tipp, statt weiterzugehen (rolltext.ts).
  const { rest, fest, ueberKnopf, rolle } = useRolltext(fenster, schritt);
  const tippe = rest ? rolle : weiter;

  if (schritt.art === "ende") return null;
  const zeile = letzteZeile?.art === "zeile" ? letzteZeile.zeile : null;
  const sprecher = zeile?.tags.sprecher ?? ERZAEHLER;
  const andereSprachen = gesprochen.some((name) => istGegenueber(name, geister));
  const andereDa = andereSprachen || (andereHoeren?.() ?? false);
  const fluestert = gefluestert(zeile?.tags, geister, andereDa, erinnerung);
  const gedanke = istGedanke(zeile?.tags);
  const gedanken = schritt.art === "wahl" ? geschichte.gedankenwahlen() : null;
  const bild = zeile ? bildpfad(zeile.tags) : null;
  const brett = zeile ? brettmarke(zeile.tags) : null;
  const textWeiter = schritt.art !== "wahl" && !wartet && !zeileGeschuetzt;
  // Fund einer losen Buchseite: die Seite frei über der Welt, das Fenster darunter (loseseite.ts).
  const seite = istLoseSeite(sprecher, brett);
  return (
    <>
      <Szenenbild pfad={szene} kasten={fenster} ablauf={erzaehlbild} />
      <section
        className={erinnerung ? "abenteuer-dialog abenteuer-dialog-erinnerung" : "abenteuer-dialog"}
        ref={fenster}
        data-rest={rest ? "ja" : undefined}
        data-fest={fest ? "ja" : undefined}
        data-bildfrei={erzaehlbild.frei ? "ja" : undefined}
        hidden={erzaehlbild.zu}
        role="dialog"
        aria-label={
          sprecher !== ERZAEHLER ? tSpiel(`figur.${sprecher}.name`) : tSpiel("dialog.titel")
        }
        aria-live="polite"
        data-testid="abenteuer-dialog"
        onClick={fahrt.laeuft ? fahrt.springe : undefined}
      >
        {szene && <Bildschalter zu={false} beiKlick={erzaehlbild.klappe} />}
        {bild && <Grossansicht pfad={bild} />}
        {brett &&
          !bild &&
          (seite && zeile ? (
            <LoseSeite marke={brett} text={zeile.text} />
          ) : (
            <Brettbeispiel marke={brett} />
          ))}
        {sprecher !== ERZAEHLER && (
          <div
            className="abenteuer-dialog-kopf"
            data-erscheinung={erscheinungDesPortraets(zeile?.tags, sprecher, geister, erinnerung)}
          >
            <Portraet
              sprecher={sprecher}
              stimmung={zeile?.tags.stimmung ?? null}
              zeile={zeile?.text}
              variablen={geschichte.variablen()}
            />
            <p className="abenteuer-dialog-sprecher">
              {tSpiel(`figur.${sprecher}.name`)}
              {fluestert && (
                <span className="abenteuer-dialog-fluestern" data-testid="abenteuer-fluestern">
                  {tSpiel("dialog.nurDu")}
                </span>
              )}
            </p>
            {brett && <ImBuchKnopf marke={brett} />}
          </div>
        )}
        {gedanke && sprecher === ERZAEHLER && (
          <p className="abenteuer-dialog-sprecher abenteuer-dialog-denkt">
            {tSpiel("dialog.gedanke", { held: heldname })}
          </p>
        )}
        {/* Antippen des Textes geht auch weiter (docs/spiel/30, Abschnitt 2); der Knopf bleibt für
          Tastatur und Bildschirmleser, deshalb hier nur die Maus- und Fingergeste. */}
        <p
          className="abenteuer-dialog-text"
          data-weiter={textWeiter ? "ja" : undefined}
          data-schwenk={fahrt.laeuft ? "ja" : undefined}
          data-ton={fluestert ? "fluestern" : gedanke ? "gedanke" : undefined}
          onClick={textWeiter ? tippe : undefined}
        >
          {seite && zeile ? ohneVermerk(zeile.text) : (zeile?.text ?? "")}
        </p>
        {/* Nur bei selbst gewählten Fahrten (`>abbrechbar`, Befund S2 15.12.2026): eigener Knopf auf
          der Gegenseite von „Weiter“, damit gewohntes Tippen nicht abbricht. */}
        {abbrechen && (
          <button
            type="button"
            className="abenteuer-dialog-abbrechen"
            data-testid="abenteuer-dialog-abbrechen"
            onClick={() => {
              abbrechen();
              tonregie.dialogBeendet();
              beiEnde(geschichte.variablen());
            }}
          >
            {tSpiel("dialog.abbrechen")}
          </button>
        )}
        {/* Nur in der Welt, nicht für Sätze in der Partie (die ohne Bühne laufen). */}
        {beiZeile && !abbrechen && mitSprung && (
          <Sprungknopf springt={springt} setze={setzeSpringt} />
        )}
        {rest && (
          <div
            className="abenteuer-dialog-mehr"
            data-testid="abenteuer-dialog-mehr"
            aria-hidden="true"
            style={{ bottom: ueberKnopf }}
          >
            <span>▼</span>
          </div>
        )}
        {schritt.art === "wahl" ? (
          <div className="abenteuer-dialog-wahlen">
            {schritt.wahlen.map((wahl, i) => (
              <button
                key={wahl}
                type="button"
                disabled={wartet || geschuetzt}
                data-gedanke={gedanken?.has(i) ? "ja" : undefined}
                aria-label={
                  gedanken?.has(i) ? tSpiel("dialog.gedankenwahl", { text: wahl }) : undefined
                }
                onClick={() => waehle(i)}
              >
                {wahl}
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            className="abenteuer-dialog-weiter"
            disabled={wartet && (mitFahrzeug || !fahrt.laeuft)}
            data-pause={wartet ? "ja" : undefined}
            aria-disabled={zeileGeschuetzt ? true : undefined}
            onClick={fahrt.laeuft || zeileGeschuetzt ? undefined : tippe}
          >
            {tSpiel("dialog.weiter")}
          </button>
        )}
      </section>
      {erzaehlbild.zu && <Bildschalter zu beiKlick={erzaehlbild.klappe} />}
    </>
  );
}
