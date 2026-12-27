/**
 * Rückmeldung nach dem Ergebnis: Nach einer Partie, Aufgabenrunde, einem Rätsel, Simultan oder
 * einer Gedächtnisstellung aus einem Dialog spricht die Figur von selbst weiter.
 *
 * Warum (Wunsch des Autors nach dem ersten Anspielen, 19.11.2026): „Bei der ersten Partie gegen
 * Ambrose wird man danach einfach in die Spielwelt geworfen, keine Reaktion von Ambrose.“ Die
 * Dialoge kannten die Reaktion schon (etwa maple-falls-dachboden.nach_erster_partie), aber nur,
 * wenn man die Figur noch einmal ansprach. Jetzt merkt sich der Spielstand den Dialog, der die
 * Folge gestartet hat (`nachErgebnis`), und die Oberwelt öffnet ihn wieder, sobald die
 * Ergebniskarte geschlossen ist. Der Einstiegsknoten verzweigt über die Dialogvariablen nach dem
 * Ausgang. `danach` in begegnungen.json oder runden.json geht vor.
 *
 * Rolle im Gesamtbild: useDialogende.ts merkt den Dialog, Oberwelt.tsx ruft `reagiere` beim
 * Schließen der Ergebniskarte, useAufgabenrunde.ts nach Simultan und Gedächtnisstellung. Die
 * Gesamtsimulation macht dasselbe (pipeline/abenteuer/gesamtsimulation-dialoge.cjs), das
 * Prüfwerkzeug pipeline/abenteuer/rueckmeldung.cjs prüft jede Rückmeldung.
 * Neuladen mitten in der Rückmeldung (schwacher Spieler im Spieler-Durchlauf, 19.11.2026): Der
 * Spielstand merkt die geöffnete Rückmeldung (`rueckmeldungOffen`) bis zum Ende des Gesprächs
 * (useDialogende.ts); nach dem Neuladen öffnet die Oberwelt sie wieder (useOffeneRueckmeldung).
 * Vorher war sie danach fort, etwa Victors „Das ist falsch.“ nach der Auswertung in Silicon Bay.
 * Abhängigkeiten: React, schnittstelle/spielstand.ts, regeln/lehrpartie.ts, kern.ts.
 */
import { useEffect, useRef } from "react";
import { istLehrpartie, lehrabbruch } from "../regeln/lehrpartie";
import type { Abenteuerstand } from "../schnittstelle/spielstand";
import type { Oberweltkern } from "./kern";
import { beimLaden } from "./offenesgespraech";

/**
 * Der Dialog der Rückmeldung: `danach` der Daten, sonst der gemerkte Dialog; null ohne beides.
 * Beispiel: ohne `danach`, gemerkt „maple-falls-dachboden.dachboden_brett“ → derselbe Verweis.
 */
export function rueckmeldedialog(
  stand: Pick<Abenteuerstand, "nachErgebnis">,
  danach: string | undefined,
): string | null {
  return danach ?? stand.nachErgebnis ?? null;
}

/**
 * Der Stand nach dem Ende eines Dialogs: Startet er eine Folge (Partie, Runde, Simultan,
 * Gedächtnis), merkt er sich den Dialog; sonst bleibt der Stand, wie er ist.
 * Beispiel: Dialog „maple-falls-park.skater_jo“ startet eine Partie → nachErgebnis gesetzt.
 */
export function mitGemerktemDialog(
  stand: Abenteuerstand,
  verweis: string | null,
  folgeStartet: boolean,
): Abenteuerstand {
  if (!folgeStartet || !verweis) return stand;
  return { ...stand, nachErgebnis: verweis };
}

/** Die Rückmeldung der Oberwelt: zeigen (und vergessen) oder nur vergessen. */
export interface NachErgebnis {
  /**
   * Öffnet den Dialog der Rückmeldung (`danach` geht vor), vergisst den gemerkten Dialog und merkt
   * die Rückmeldung als offen, bis das Gespräch endet.
   */
  readonly reagiere: (danach?: string) => void;
  /** Vergisst den gemerkten Dialog (Abbruch einer Runde). */
  readonly vergiss: () => void;
  /**
   * Partie nicht zu Ende gespielt (Deckwahl geschlossen, offene Partie aufgegeben): vergisst den
   * Dialog. Nur nach einer Lehrpartie spricht die Figur, sonst käme ihr Angebot nie wieder (N119).
   */
  readonly brichPartieAb: (kennung: string) => void;
}

/** Rückmeldung über den Kern der Oberwelt; `oeffneDialog` öffnet einen Ink-Knoten. */
export function nachErgebnis(
  k: Oberweltkern,
  oeffneDialog: (verweis: string) => void,
): NachErgebnis {
  const vergiss = () => {
    const aktuell = k.standRef.current;
    if (aktuell?.nachErgebnis) k.schreibe({ ...aktuell, nachErgebnis: null });
  };
  const reagiere = (danach?: string) => {
    const aktuell = k.standRef.current;
    if (!aktuell) return;
    const verweis = rueckmeldedialog(aktuell, danach);
    k.schreibe({ ...aktuell, nachErgebnis: null, rueckmeldungOffen: verweis });
    if (verweis) oeffneDialog(verweis);
  };
  return {
    reagiere,
    vergiss,
    brichPartieAb: (kennung) => {
      const aktuell = k.standRef.current;
      if (!aktuell || !istLehrpartie(kennung)) return vergiss();
      k.schreibe(lehrabbruch(aktuell, kennung));
      const begegnung = kennung.split("#")[0];
      reagiere(k.welt?.daten.begegnungen.find((b) => b.kennung === begegnung)?.danach);
    },
  };
}

/**
 * Nach dem Neuladen: Steht im Spielstand ein offenes Gespräch (offenesgespraech.ts; bis 0.4.26 nur eine
 * Rückmeldung), öffnet die Oberwelt es einmal,
 * sobald die Welt da ist und kein Fenster offen ist. `bereit` sagt das; geprüft wird nur beim
 * ersten Mal, damit eine im laufenden Spiel geöffnete Rückmeldung nicht zweimal kommt.
 * Beispiel: Neuladen in Victors „Das ist falsch.“ → nach dem Laden spricht Victor wieder.
 */
export function useOffeneRueckmeldung(
  k: Oberweltkern,
  oeffneDialog: (verweis: string) => void,
  bereit: boolean,
): void {
  // Nur was schon beim Aufbau offen war: Nach einer Runde öffnet `reagiere` das Gespräch selbst;
  // das zählte sonst als erster Versuch nach dem Laden (Prüfrunde 24.12.2026).
  const geprueft = useRef(!k.standRef.current?.rueckmeldungOffen);
  useEffect(() => {
    if (!bereit || geprueft.current) return;
    geprueft.current = true;
    const aktuell = k.standRef.current;
    const offen = aktuell && beimLaden(aktuell);
    if (!offen) return;
    k.schreibe(offen.stand);
    if (offen.verweis) oeffneDialog(offen.verweis);
    // Nur beim ersten Mal, wenn die Welt bereit ist; k und oeffneDialog sind je Zeichnen neu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bereit]);
}
