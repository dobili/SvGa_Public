/**
 * Was ein Dialog in der Welt bewirkt (externe Funktionen in Ink, dialog/geschichte.ts): Fund,
 * Karte, Szene, Zustand, Steckbrief, Tönung, Bezahlen und Selbsteinschätzung wirken sofort auf den Spielstand; Partie, Runde,
 * Gedächtnisstellung, Simultan, Vorführung, Laden, Reise und Abspann merkt sich die Oberwelt und
 * startet sie, wenn der Dialog zu ist.
 *
 * Rolle im Gesamtbild: Ausgelagert aus oberwelt/Oberwelt.tsx (Aufteilen, Schritt 2), damit der
 * Bildschirm unter die Größengrenze kommt. Keine eigenen Zustände: Spielstand, Welt und die Merker
 * kommen über den Kontext.
 * Abhängigkeiten: regeln/funde.ts, regeln/quests.ts, regeln/dialogvariablen.ts, oberwelt/auftraege.ts,
 * oberwelt/toenung.ts, texte/texte.ts.
 */
import type { Wirkungen } from "../dialog/geschichte";
import { variablenNachFund } from "../regeln/dialogvariablen";
import { mitLebendschach } from "../regeln/lebendschach";
import { geschenkImDurchlauf } from "../regeln/durchlauf";
import { mitFund } from "../regeln/funde";
import { bezahle } from "../regeln/muenzen";
import { mitEinsteiger, mitSelbsteinschaetzung } from "../regeln/selbsteinschaetzung";
import { wendeWirkungenAn } from "../regeln/quests";
import type { Partieauftrag } from "../schnittstelle/partie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import { tSpiel } from "../texte/texte";
import { fundmeldungsbild } from "./fundanzeige";
import { alsLehrpartie } from "../regeln/lehrpartie";
import { auftragFuer } from "./auftraege";
import { auftragDesTages } from "./tagespartie";
import { toenungsvariable, type Licht } from "./toenung";
import { lichtJetzt } from "./uhrtoenung";
import type { Weltdaten } from "./weltdaten";

/** Ein veränderbarer Merker (wie ein React-Ref). */
interface Merker<T> {
  current: T;
}

/** Was nach dem Dialog geschehen soll; die Oberwelt liest es in beiDialogende. */
export interface Nachdialogmerker {
  readonly abspann: Merker<boolean>;
  readonly fensterbank: Merker<boolean>;
  readonly reisen: Merker<boolean>;
  readonly tagebuchseite: Merker<string | null>;
  readonly laden: Merker<string | null>;
  readonly auftrag: Merker<Partieauftrag | null>;
  readonly runde: Merker<string | null>;
  readonly gedaechtnis: Merker<string | null>;
  readonly simultan: Merker<string | null>;
  readonly vorfuehrung: Merker<string | null>;
  readonly reise: Merker<{ karte: string; ausloeser: string } | null>;
}

/** Was die Wirkungen von der Oberwelt brauchen. */
export interface Wirkungskontext {
  /** Der aktuelle Spielstand (auch mitten in einem Dialog frisch). */
  readonly stand: () => Abenteuerstand;
  readonly welt: Weltdaten | null;
  readonly schreibe: (neu: Abenteuerstand) => void;
  /** Meldung zeigen, optional mit Bild (Fundbild). */
  readonly meldung: (text: string, bild?: string) => void;
  /** Neue Tönung zeigen (Zustand der Hülle und Szene). */
  readonly toenung: (licht: Licht) => void;
  /** Die Merker; als Funktion, damit die Oberwelt ihre Refs nicht beim Zeichnen weitergibt. */
  readonly merker: () => Nachdialogmerker;
}

/** Ein Fund: in den Spielstand, Variable gefunden<Fund> setzen, Meldung zeigen (E1, E4). */
function gibFund(k: Wirkungskontext, kennung: string): void {
  const aktuell = k.stand();
  const fund = k.welt?.daten.funde.find((f) => f.kennung === kennung);
  const mit = mitFund(aktuell, kennung, new Date(), fund?.muenzen ?? 0);
  if (mit === aktuell) return;
  k.schreibe({
    ...mit,
    dialogvariablen: { ...mit.dialogvariablen, ...variablenNachFund(kennung) },
  });
  k.meldung(
    tSpiel(fund?.extra ? "fund.gefundenExtra" : "fund.gefunden", {
      name: tSpiel(fund?.name ?? kennung),
    }),
    fund ? fundmeldungsbild(fund) : undefined,
  );
}

/**
 * Eine Karte aus dem Dialog (Ink `gibKarte`). Im zweiten Durchlauf wird eine dauerhafte Karte, die
 * der Held schon hat, zu Münzen (regeln/durchlauf.ts); dann sagt eine Meldung, wofür sie kamen,
 * sonst wunderte sich der Leser über Münzen statt der Karte, von der der Dialog spricht.
 */
function gibKarte(k: Wirkungskontext, kennung: string): void {
  const aktuell = k.stand();
  const sorten = k.welt?.daten.karten ?? [];
  const wirkung = geschenkImDurchlauf(aktuell, { art: "karte", karte: kennung }, sorten);
  k.schreibe(wendeWirkungenAn(aktuell, [wirkung], new Date()));
  if (wirkung.art !== "muenzen") return;
  const name = sorten.find((s) => s.kennung === kennung)?.name ?? kennung;
  k.meldung(tSpiel("karte.schonDa", { name: tSpiel(name), anzahl: wirkung.anzahl }));
}

/** Tönung der aktuellen Karte setzen: Dialogvariable toenung.<karte>, dann anzeigen. */
function setzeToenung(k: Wirkungskontext, name: string): void {
  const welt = k.welt;
  if (!welt) return;
  const aktuell = k.stand();
  const neu = { ...aktuell.dialogvariablen, [toenungsvariable(welt.kennung)]: name };
  k.schreibe({ ...aktuell, dialogvariablen: neu });
  k.toenung(lichtJetzt(welt, { ...aktuell, dialogvariablen: neu }));
}

/**
 * Die Wirkungen eines Dialogs für die Geschichte (dialog/geschichte.ts).
 * Beispiel: gibFund("finchLaeuferA") schreibt den Fund und zeigt „Gefunden: Finchs Läufer (A)“.
 */
export function dialogwirkungen(k: Wirkungskontext): Wirkungen {
  const m = k.merker;
  const mitWirkung = (w: Parameters<typeof wendeWirkungenAn>[1][number]) =>
    k.schreibe(wendeWirkungenAn(k.stand(), [w], new Date()));
  return {
    schreibeTagebuch: (name) => {
      // Die Seite steht sofort im Spielstand (einmal je Name); die Animation folgt nach dem Dialog.
      const aktuell = k.stand();
      const eintraege = aktuell.eintraege ?? [];
      if (!eintraege.some((e) => e.name === name)) {
        const geschrieben = new Date().toISOString();
        k.schreibe({ ...aktuell, eintraege: [...eintraege, { name, geschrieben }] });
      }
      m().tagebuchseite.current = name;
    },
    zeigeFensterbank: () => {
      m().fensterbank.current = true;
    },
    zeigeReisen: () => {
      m().reisen.current = true;
    },
    zeigeAbspann: () => {
      m().abspann.current = true;
    },
    oeffneLaden: (kennung) => {
      m().laden.current = kennung;
    },
    gibFund: (kennung) => gibFund(k, kennung),
    gibKarte: (kennung) => gibKarte(k, kennung),
    setzeSzene: (szene) => {
      const aktuell = k.stand();
      k.schreibe({ ...aktuell, handlung: { ...aktuell.handlung, szene } });
    },
    beginnePartie: (begegnung) => {
      if (k.welt) m().auftrag.current = auftragFuer(begegnung, k.welt.daten, k.stand());
    },
    // Erste Begegnung mit einer Variante: dieselbe Partie, der Gegner schont (regeln/lehrpartie.ts).
    beginneLehrpartie: (begegnung) => {
      const auftrag = k.welt && auftragFuer(begegnung, k.welt.daten, k.stand());
      if (auftrag) m().auftrag.current = alsLehrpartie(auftrag);
    },
    // Gegner des Tages nach dem Abspann (regeln/tagesgegner.ts): keine Begegnung der Spieldaten.
    beginneTagespartie: () => {
      if (k.welt) m().auftrag.current = auftragDesTages(k.welt.daten, k.stand(), new Date());
    },
    beginneAufgaben: (runde) => {
      m().runde.current = runde;
    },
    // Lebendschach (regeln/lebendschach.ts): gleich in den Stand, useLebendschach.tsx beginnt,
    // sobald der Dialog zu ist; so übersteht es auch ein Neuladen.
    beginneLebendschach: (kennung) => {
      const aktuell = k.stand();
      const dialogvariablen = mitLebendschach(aktuell.dialogvariablen, kennung);
      k.schreibe({ ...aktuell, dialogvariablen });
    },
    beginneGedaechtnis: (kennung) => {
      m().gedaechtnis.current = kennung;
    },
    beginneSimultan: (kennung) => {
      m().simultan.current = kennung;
    },
    zeigeVorfuehrung: (kennung) => {
      m().vorfuehrung.current = kennung;
    },
    reise: (karte, ausloeser) => {
      m().reise.current = { karte, ausloeser };
    },
    setzeToenung: (name) => setzeToenung(k, name),
    zahle: (muenzen) => {
      const aktuell = k.stand();
      const bezahlt = bezahle(aktuell, muenzen);
      if (bezahlt !== aktuell) k.schreibe(bezahlt);
    },
    // Selbsteinschätzung (regeln/selbsteinschaetzung.ts): sofort, damit die erste Partie passt.
    schaetzeStaerke: (punkte) => {
      const aktuell = k.stand();
      const geschaetzt = mitSelbsteinschaetzung(aktuell, punkte);
      if (geschaetzt !== aktuell) k.schreibe(geschaetzt);
    },
    // Einsteiger (16.12.2026): Start 400 oder 500, wer die Regeln gerade erst lernt.
    schaetzeEinsteiger: (stufe) => {
      const aktuell = k.stand();
      const geschaetzt = mitEinsteiger(aktuell, stufe);
      if (geschaetzt !== aktuell) k.schreibe(geschaetzt);
    },
    setzeZustand: (gegner, faktor, grund) => mitWirkung({ art: "zustand", gegner, faktor, grund }),
    schalteSteckbrief: (gegner, zeile) => mitWirkung({ art: "steckbrief", gegner, zeile }),
  };
}
