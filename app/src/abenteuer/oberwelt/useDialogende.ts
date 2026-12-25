/**
 * Dialoge der Oberwelt: öffnen, Wirkungen an Ink geben (dialogwirkungen.ts) und nach dem Ende
 * ausführen, was der Dialog angestoßen hat: Variablen sichern, Reise, Abspann, Laden, Übergang mit
 * Bedingung, Vorführung, Simultan, Gedächtnisstellung, Aufgabenrunde oder Partie (in dieser
 * Reihenfolge; die ersten vier schließen einander nicht aus, ab der Vorführung gilt nur eins).
 *
 * Rolle im Gesamtbild: Ausgelagert aus oberwelt/Oberwelt.tsx (Aufteilen, Schritt 5). Arbeitet auf
 * dem gemeinsamen Kern (kern.ts) und startet Partien und Runden über usePartiestart.ts und
 * useAufgabenrunde.ts.
 * Abhängigkeiten: regeln/dialogvariablen.ts, oberwelt/dialogwirkungen.ts, oberwelt/weltdaten.ts,
 * dialog/stillesende.ts (Übergang ohne Text: kein Fenster), oberwelt/fassungswechsel.ts.
 */
import { fahreNach } from "./fahrt";
import { useRef, useState } from "react";
import { knotennamenAus, type Dialogvariablen, type Wirkungen } from "../dialog/geschichte";
import { stillesEnde } from "../dialog/stillesende";
import { nurVorstellung } from "../dialog/vorstellung";
import { erfuellt } from "../regeln/bedingung";
import {
  bedingteFigurUmgeschlagen,
  dingbedingungen,
  moebelbedingungen,
} from "../regeln/figurbedingung";
import { begleiterFuer, begleiterGeaendert } from "../regeln/gefolge";
import { variablenAusBesitz, variablenNachDialog } from "../regeln/dialogvariablen";
import { mitLernort, neuGelernt, type Lernort } from "../regeln/variantenbuch";
import { wartendeKnoten } from "../regeln/vorstellungen";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { ortsfehler } from "../texte/ortsfehler";
import { tSpiel } from "../texte/texte";
import { dialogwirkungen, type Nachdialogmerker } from "./dialogwirkungen";
import { szeneAus, type Oberweltkern } from "./kern";
import { fassungGewechselt } from "./fassungswechsel";
import { findeKarte } from "../daten/laden";
import { AUFTRITT } from "./auftrittsbild";
import { mitGemerktemDialog } from "./nachergebnis";
import { mitOffenemGespraech, ohneOffenesGespraech, ZWISCHENPUNKTE } from "./offenesgespraech";
import type { Runden } from "./useAufgabenrunde";
import type { Partien } from "./usePartiestart";
import { ladeDialog, type Weltdaten } from "./weltdaten";

/** Dialogvariablen, wie die Bedingungen sie lesen. */
type Variablen = Readonly<Record<string, unknown>>;

/** Ein offener Dialog: die übersetzte Geschichte, der Knoten und der Name der Datei. */
export interface OffenerDialog {
  readonly json: string;
  readonly datei: string;
  readonly knoten: string;
}

/** Ein Ziel auf einer Karte (Karte und Auslöser, auf dem der Held erscheint). */
interface Ziel {
  readonly karte: string;
  readonly ausloeser: string;
}

/** Was die Oberwelt von den Dialogen sieht und auslöst. */
export interface Dialoge {
  readonly dialog: OffenerDialog | null;
  /** Öffnet den Dialog „datei.knoten“ aus dem Paket. */
  readonly oeffneDialog: (verweis: string) => void;
  /** Erst der Dialog (Abschied, Ankunft, Sperre), dann der Wechsel, wenn `wenn` erfüllt ist. */
  readonly oeffneUebergang: (
    verweis: string,
    ziel: Ziel,
    wenn: string | null,
    fahrzeug?: boolean,
  ) => void;
  readonly wirkungen: Wirkungen;
  readonly beiDialogende: (variablen: Dialogvariablen) => void;
  /**
   * Ein neuer Knoten des offenen Dialogs: erst die Variablen aus Ink sichern (Zwischenstand), dann
   * das Quest-Ereignis melden, damit beide zusammen im Stand stehen.
   */
  readonly beiKnoten: (knoten: string, variablen: Dialogvariablen) => void;
  readonly abspann: boolean;
  readonly schliesseAbspann: () => void;
  /** Fensterbank mit den Funden (T15), nach `zeigeFensterbank()` im Dialog. */
  readonly fensterbank: boolean;
  readonly schliesseFensterbank: () => void;
  /** Reisefenster der Monatskarte: Knopf „Reisen“ oder `zeigeReisen()` an einer Haltestelle. */
  readonly reisen: boolean;
  readonly setzeReisen: (offen: boolean) => void;
  /** Tagebuchseite mit Schreibanimation (Name des Eintrags), nach `schreibeTagebuch` im Dialog. */
  readonly tagebuchseite: string | null;
  readonly schliesseTagebuchseite: () => void;
  readonly offenerLaden: string | null;
  readonly schliesseLaden: () => void;
  /** Vorführung (Statist mit `zeigt` oder Dialog), solange das kleine Brett offen ist. */
  readonly vorfuehrung: string | null;
  readonly zeigeVorfuehrung: (kennung: string | null) => void;
}

/** Die Merker der Wirkungen: was nach dem Dialog geschehen soll. */
function useMerker(): Nachdialogmerker {
  return {
    abspann: useRef(false),
    fensterbank: useRef(false),
    reisen: useRef(false),
    tagebuchseite: useRef<string | null>(null),
    laden: useRef<string | null>(null),
    auftrag: useRef(null),
    runde: useRef<string | null>(null),
    gedaechtnis: useRef<string | null>(null),
    simultan: useRef<string | null>(null),
    vorfuehrung: useRef<string | null>(null),
    reise: useRef<Ziel | null>(null),
  };
}

/** Liest einen Merker und leert ihn. */
function nimm<T>(merker: { current: T }, leer: T): T {
  const wert = merker.current;
  merker.current = leer;
  return wert;
}

/** Nach dem Dialog: höchstens eins von Vorführung, Simultan, Gedächtnis, Runde, Partie. */
function starteFolge(
  m: Nachdialogmerker,
  folgen: {
    readonly vorfuehrung: (k: string) => void;
    readonly runden: Runden;
    readonly partie: Partien;
  },
): void {
  const zeigen = nimm(m.vorfuehrung, null);
  const simultan = nimm(m.simultan, null);
  const merken = nimm(m.gedaechtnis, null);
  const runde = nimm(m.runde, null);
  const auftrag = nimm(m.auftrag, null);
  if (zeigen) folgen.vorfuehrung(zeigen);
  else if (simultan) folgen.runden.starteSimultan(simultan);
  else if (merken) folgen.runden.starteGedaechtnis(merken);
  else if (runde) folgen.runden.starteRunde(runde);
  else if (auftrag) folgen.partie.waehleOderStarte(auftrag);
}

/**
 * Dialoge der Oberwelt. Beispiel: Der Dialog mit Jo ruft `beginnePartie("mapleFalls.jo")`; beim
 * Ende sichert `beiDialogende` die Variablen und startet über die Deckwahl die Partie.
 */
/**
 * Stehen nach einem Gespräch andere Begleiter auf der Karte als beim Aufbau (Dialogvariable oder
 * Bedingung des Orts, regeln/gefolge.ts)? In Erinnerungen nie.
 */
function begleiterNeu(w: Weltdaten | null, variablen: Readonly<Record<string, unknown>>): boolean {
  if (!w || w.ort.art === "erinnerung") return false;
  return begleiterGeaendert(w.begleiter, begleiterFuer(w.ort.begleiter, variablen, w.kennung));
}

/**
 * Kommt oder geht durch das Gespräch eine Figur dieses Orts mit Bedingung (regeln/figurbedingung.ts)?
 * Beispiel: Hale und {rivale} verlassen den Clubraum, sobald kenntHale gilt. Dazu `auftritt.wartet`
 * (regeln/auftritt.ts): Wartet eine Figur noch am Übergang (`wartetNoch`, kein `#gehe` hat sie
 * geholt), kommt sie nach dem Neuaufbau herein; wer schon hereinkam, bleibt ohne Neuaufbau stehen.
 * Dazu Dinge und Möbel mit `wenn` (das Abzeichen im Saloon verschwindet gleich nach dem Aufheben).
 */
function figurenNeu(
  w: Weltdaten | null,
  staende: { readonly vorher: Variablen; readonly nachher: Variablen },
  wartetNoch: (name: string) => boolean,
): boolean {
  if (!w) return false;
  const wartende = w.ort.figuren.filter((f) =>
    wartetNoch(f.kennung.slice(f.kennung.indexOf(".") + 1)),
  );
  return bedingteFigurUmgeschlagen(
    [
      ...w.ort.figuren.map((f) => f.wenn),
      ...wartende.map((f) => f.auftritt?.wartet),
      ...moebelbedingungen(w.karte),
      ...dingbedingungen(w.ort.ausloeser, w.kennung).values(),
    ],
    staende.vorher,
    staende.nachher,
  );
}

/**
 * Wo eine Variante gelernt wird (regeln/variantenbuch.ts): Ort der Karte und die Figur des Gesprächs
 * (Knoten „datei.knoten“, wenn es `figur.<knoten>.name` gibt). Beispiel: „weg-summit-crossroads.bell“
 * → Lehrer „figur.bell.name“ (Rangerin Bell).
 */
function lernortJetzt(ort: string | undefined, verweis: string | null): Lernort {
  const knoten = verweis?.split(".", 2)[1] ?? "";
  const schluessel = `figur.${knoten}.name`;
  return { ort: ort ?? "", lehrer: knoten && tSpiel(schluessel) !== schluessel ? schluessel : "" };
}

/**
 * Schaltet das Gespräch die Fassung oder Jahreszeit der Karte um, auf der der Held steht
 * (fassungswechsel.ts)? Beispiel: archivGeordnet im Archiv von Cedar Creek. In Erinnerungen nie.
 */
function fassungNeu(
  w: Weltdaten | null,
  staende: { readonly vorher: Variablen; readonly nachher: Variablen },
): boolean {
  if (!w || w.ort.art === "erinnerung") return false;
  const fund = findeKarte(w.daten, w.kennung);
  return fund ? fassungGewechselt(fund.karte, staende.vorher, staende.nachher) : false;
}

export function useDialogende(k: Oberweltkern, partie: Partien, runden: Runden): Dialoge {
  const [dialog, setzeDialog] = useState<OffenerDialog | null>(null);
  const [abspann, setzeAbspann] = useState(false);
  const [fensterbank, setzeFensterbank] = useState(false);
  const [reisen, setzeReisen] = useState(false);
  const [tagebuchseite, setzeTagebuchseite] = useState<string | null>(null);
  const [offenerLaden, setzeOffenerLaden] = useState<string | null>(null);
  const [vorfuehrung, setzeVorfuehrung] = useState<string | null>(null);
  // Dialogvariablen beim Öffnen des Dialogs: Was die Hülle danach setzt, überschreibt Ink nicht.
  const variablenBeimOeffnen = useRef<Abenteuerstand["dialogvariablen"]>({});
  // Zuletzt gesicherte Variablen aus Ink (Zwischenstand): keine Änderung der Hülle.
  const zuletztAusInk = useRef<Abenteuerstand["dialogvariablen"]>({});
  // Ein Übergang mit Dialog (orte.json `dialog`, `wenn`): der Wechsel folgt nach dem Dialog.
  const uebergang = useRef<{ ziel: Ziel; wenn: string | null; fahrzeug: boolean } | null>(null);
  // Der zuletzt geöffnete Dialog („datei.knoten“), für die Rückmeldung nach dem Ergebnis.
  const geoeffnet = useRef<string | null>(null);
  const m = useMerker();
  /**
   * Öffnet den Dialog. Mit `amUebergang` fragt es Ink zuerst zur Probe (dialog/stillesende.ts):
   * Sagt der Knoten nichts (offene Wegsperre), folgt gleich das Dialogende mit dem Kartenwechsel,
   * ohne Fenster.
   */
  const oeffneDialog = (verweis: string, amUebergang = false, schonBetreten?: boolean) => {
    const [datei, knoten] = verweis.split(".", 2);
    if (!datei || !knoten) return;
    geoeffnet.current = verweis;
    variablenBeimOeffnen.current = k.standRef.current?.dialogvariablen ?? {};
    zuletztAusInk.current = {};
    ladeDialog(datei)
      .then((geladen) => {
        const json = JSON.stringify(geladen);
        const stand = k.standRef.current;
        // Ein gemerktes Gespräch, das es nicht mehr gibt (umbenannt), verfällt.
        if (stand?.rueckmeldungOffen === verweis && !knotennamenAus(json).includes(knoten))
          return k.schreibe(ohneOffenesGespraech(stand));
        const vars = stand ? { ...stand.dialogvariablen, ...variablenAusBesitz(stand) } : {};
        const still =
          amUebergang && stand ? stillesEnde(json, knoten, vars, stand.held.name) : null;
        if (still) return beiDialogende(still);
        // Karte schon betreten und der Dialog stellt nur vor: nicht noch einmal (vorstellung.ts).
        const daten = k.weltRef.current?.daten;
        const wartend = daten && stand ? wartendeKnoten(stand, daten) : new Set<string>();
        const name = stand?.held.name ?? "";
        if (schonBetreten && nurVorstellung(json, { datei, knoten }, vars, name, wartend)) return;
        // Das offene Gespräch steht im Speicher, bevor der Kern ihn anhält (kern.ts, schreibe): Nach
        // dem Neuladen beginnt es von vorn (nachergebnis.ts). Am Übergang nicht: Der Held steht noch
        // davor und geht einfach wieder hinein.
        const jetzt = k.standRef.current;
        // Beim Betreten (schonBetreten ist angegeben) stimmt das Feld im Stand, die Szene entsteht erst.
        const feld = jetzt && (schonBetreten === undefined ? k.position(jetzt) : jetzt.position);
        if (jetzt && feld)
          k.schreibe(mitOffenemGespraech(jetzt, amUebergang ? null : verweis, feld));
        // Meldungen aus dem Dialog (Quest, Fund) warten bis zu seinem Ende (meldungsstau.ts).
        k.dialogOffen(true);
        setzeDialog({ json, datei, knoten });
      })
      .catch((fehler: unknown) => {
        const stand = k.standRef.current;
        if (stand?.rueckmeldungOffen) k.schreibe(ohneOffenesGespraech(stand));
        k.setzeMeldung(ortsfehler(fehler, tSpiel("oberwelt.dialogFehlt", { datei })));
      });
  };
  /** Stand mit den Variablen aus Ink (Hülle gewinnt, regeln/dialogvariablen.ts); null ohne Stand. */
  const mitVariablen = (variablen: Dialogvariablen): Abenteuerstand | null => {
    const aktuell = k.standRef.current;
    if (!aktuell) return null;
    const dialogvariablen = variablenNachDialog(
      variablenBeimOeffnen.current,
      aktuell.dialogvariablen,
      variablen,
      zuletztAusInk.current,
    );
    zuletztAusInk.current = variablen;
    return { ...aktuell, dialogvariablen };
  };
  // Zwischenstand bei jedem neuen Knoten: Quest-Schritte prüfen ihre Bedingungen mit den Variablen
  // dieses Augenblicks. In den Speicher kommt beides erst am Ende (kern.ts, schreibe); so trennt auch
  // ein Neuladen Schritt und Variablen nicht (ironwood.mamasFinale, Chaos-Simulation 14.11.2026).
  const sichereVariablen = (variablen: Dialogvariablen) => {
    const neu = mitVariablen(variablen);
    if (neu) k.schreibe(neu);
  };
  const beiDialogende = (variablen: Dialogvariablen) => {
    setzeDialog(null);
    // Neue Schachvariante: Meldung noch im Dialog, damit sie sich hinter Quest und Fund anstellt.
    const gelernt = neuGelernt(variablenBeimOeffnen.current, variablen);
    for (const v of gelernt)
      k.setzeMeldung(tSpiel("variante.gelernt", { name: tSpiel(`variante.${v.kennung}.name`) }));
    // Endet das Gespräch mit dem Abspann, entfallen die Meldungen daraus („Erledigt: Die
    // Landesmeisterschaft“ erschien sonst erst im Epilog auf dem Dachboden, Durchlauf 1.12.2026).
    k.dialogOffen(false, m.abspann.current);
    const ohneDialog = mitVariablen(variablen);
    if (!ohneDialog) return;
    // Startet der Dialog eine Folge, öffnet er sich nach dem Ergebnis wieder (nachergebnis.ts).
    const folgeStartet = Boolean(
      m.auftrag.current || m.runde.current || m.simultan.current || m.gedaechtnis.current,
    );
    // Das Gespräch ist zu Ende: Eine offene Rückmeldung gilt als gelesen (nachergebnis.ts).
    const gelesen = ohneOffenesGespraech(ohneDialog);
    const gemerkt = mitGemerktemDialog(gelesen, geoeffnet.current, folgeStartet);
    const wo = lernortJetzt(k.weltRef.current?.ort.name, geoeffnet.current);
    const neu = { ...gemerkt, dialogvariablen: mitLernort(gemerkt.dialogvariablen, gelernt, wo) };
    k.schreibe(neu);
    const reise = nimm(m.reise, null);
    const u = nimm(uebergang, null);
    // `wenn` ist eine Bedingung (regeln/bedingung.ts); Besitz zählt mit (hatLaterne,
    // hatGummistiefel: Sperren S4, S8, S9, S11, S14).
    const bedingungen = { ...neu.dialogvariablen, ...variablenAusBesitz(neu) };
    const weiter = u && (!u.wenn || erfuellt(u.wenn, bedingungen)) ? u.ziel : null;
    // Folgt der Kartenwechsel am Übergang, baut sich die alte Karte nicht erst neu auf (sonst ging
    // Juno am Ortsschild zum Ausgang, während sie schon als Begleiterin dastand, 28.11.2026).
    // Wie bisher gewinnt der Übergang, wenn beide da sind (er wechselte zuletzt).
    const wechsel = weiter ?? reise;
    // Nach Zug, Bus, Fähre, Boot oder reise() zu Fuß ankommen (fahrt.ts, 11.12.2026).
    const fahrt = weiter ? Boolean(u?.fahrzeug) : reise !== null;
    if (wechsel && fahrt) fahreNach(k, wechsel.karte, wechsel.ausloeser);
    else if (wechsel) k.wechsleKarte(wechsel.karte, wechsel.ausloeser);
    // Neuer Begleiter (regeln/gefolge.ts), eine neue Fassung der Karte (fassungswechsel.ts) oder eine
    // Figur, deren Bedingung umschlug: Die Karte stellt sich neu auf (wer zur Tür ging, ist dann
    // fort und versperrt sie nicht mehr; das geordnete Archiv ist gleich zu sehen).
    else if (
      begleiterNeu(k.weltRef.current, neu.dialogvariablen) ||
      fassungNeu(k.weltRef.current, {
        vorher: variablenBeimOeffnen.current,
        nachher: neu.dialogvariablen,
      }) ||
      figurenNeu(
        k.weltRef.current,
        { vorher: variablenBeimOeffnen.current, nachher: neu.dialogvariablen },
        (name) => szeneAus(k.spiel)?.children.getByName(name)?.getData(AUFTRITT) === "wartet",
      )
    )
      k.stelleNeuAuf();
    if (nimm(m.abspann, false)) setzeAbspann(true);
    if (nimm(m.fensterbank, false)) setzeFensterbank(true);
    if (nimm(m.reisen, false)) setzeReisen(true);
    const seite = nimm(m.tagebuchseite, null);
    if (seite) setzeTagebuchseite(seite);
    const laden = nimm(m.laden, null);
    if (laden) setzeOffenerLaden(laden);
    starteFolge(m, { vorfuehrung: setzeVorfuehrung, runden, partie });
  };
  return {
    dialog,
    oeffneDialog: (verweis) => oeffneDialog(verweis),
    oeffneUebergang: (verweis, ziel, wenn, fahrzeug = false) => {
      uebergang.current = { ziel, wenn, fahrzeug };
      oeffneDialog(verweis, true);
    },
    // Die Refs (Spielstand, Merker) liest dialogwirkungen erst, wenn Ink eine Funktion aufruft.
    wirkungen: dialogwirkungen({
      stand: () => k.standRef.current ?? k.stand ?? fehlenderStand(),
      welt: k.welt,
      schreibe: k.schreibe,
      meldung: k.setzeMeldung,
      toenung: k.zeigeToenung,
      merker: () => m,
    }),
    beiDialogende,
    beiKnoten: (knoten, variablen) => {
      sichereVariablen(variablen);
      if (!dialog) return;
      const verweis = `${dialog.datei}.${knoten}`;
      k.melde({ art: "dialog", knoten: verweis });
      const jetzt = k.standRef.current;
      if (jetzt && ZWISCHENPUNKTE.has(verweis))
        k.schreibeFest(mitOffenemGespraech(jetzt, verweis, k.position(jetzt)));
    },
    abspann,
    schliesseAbspann: () => setzeAbspann(false),
    fensterbank,
    schliesseFensterbank: () => setzeFensterbank(false),
    reisen,
    setzeReisen,
    tagebuchseite,
    schliesseTagebuchseite: () => setzeTagebuchseite(null),
    offenerLaden,
    schliesseLaden: () => setzeOffenerLaden(null),
    vorfuehrung,
    zeigeVorfuehrung: setzeVorfuehrung,
  };
}

/** Ein Dialog ohne Spielstand kann es nicht geben: Die Oberwelt zeigt dann keinen Dialog. */
function fehlenderStand(): never {
  throw new Error("Dialog ohne Spielstand");
}
