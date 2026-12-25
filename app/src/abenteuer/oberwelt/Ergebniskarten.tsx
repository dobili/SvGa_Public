/**
 * Karten über der Welt nach einer Partie oder Aufgabenrunde: Ergebnis der Partie (mit Nadel und
 * Wiedereinstieg am Kipppunkt, R14), Ergebnis der Runde, und die Nachfrage, wenn eine Partie oder
 * Runde noch offen ist.
 *
 * Rolle im Gesamtbild: Teil von oberwelt/Oberwelt.tsx, ausgelagert, damit der Bildschirm lesbar
 * bleibt (Wunsch des Haupt-Chats, 10.11.2026). Nur Anzeige; was die Knöpfe tun, entscheidet die
 * Oberwelt über die Rückrufe.
 * Abhängigkeiten: texte/texte.ts, schnittstelle/partie.ts, regeln/rueckweg.ts, teilen/ (Knopf
 * „Teilen“ nach einem gewonnenen Clubkampf).
 */
import { naechsteRunde, noetigePunkte, punktetext, wertungsversuch } from "../regeln/aufgaben";
import { MUENZEN_JE_BUCHRAETSEL } from "../regeln/buchraetsel";
import type { Rundenrueckweg } from "../regeln/rueckweg";
import type { Aufgabenauftrag } from "../schnittstelle/aufgaben";
import type { Wertungshinweis } from "../regeln/wertungshinweis";
import type { Kipppunkt, Nadelstufe, Partieergebnis } from "../schnittstelle/partie";
import { Siegteilen } from "../teilen/Siegteilen";
import type { Teilbildplan } from "../teilen/teilbildplan";
import { nameNachGegen, tSpiel } from "../texte/texte";
import { Tagesraetselkarte } from "./Tagesraetsel";

/** Zug zum Kipppunkt (Halbzug ab 0) in der Zählweise des Lesers. */
function zugNummer(k: Kipppunkt): number {
  return Math.floor(k.halbzug / 2) + 1;
}

/**
 * Ergebnis der Partie, knapp (Spielhülle, docs/spiel/18, Abschnitt 4): Ausgang, die neue Nadel und
 * nach einer Niederlage Ambroses Satz zum Kipppunkt mit dem Wiedereinstieg, wo das Regelwerk ihn
 * erlaubt (R14, R15), im Clubkampf dazu mit der Karte Sanduhr (R25, „Gold bleibt möglich“). Zahl der Züge, Karten und Momente stehen nicht mehr hier; sie lenken ab.
 * Darunter kurze Hinweise zur Wertung (Wunsch des Autors, 8.12.2026): Revanche ohne Münzen, Sieg
 * mit Karte ohne Wertung, Partie gegen einen Bot der App zählt auch in der App.
 * Ist Ambrose nicht da (`ohneAmbrose`, regeln/abwesenheit.ts: Tiefpunkt, nach dem Abschied),
 * bleibt der Wiedereinstieg, aber der Satz ist der des Helden, ohne Ambroses Namen.
 * Nach einem gewonnenen Clubkampf (`teilbild`, teilen/teilbildplan.ts) steht neben dem Ergebnis
 * ein kleiner Knopf „Teilen“; die Hauptknöpfe bleiben, wie sie sind.
 */
export function Partieergebniskarte(props: {
  readonly ergebnis: Partieergebnis;
  readonly gegner: string;
  /** Club des Ortes; null, wo der Ort keinen hat (Weg, Seeufer): dann ohne Clubnamen. */
  readonly club: string | null;
  readonly neueNadel: Nadelstufe | null;
  readonly kipppunkt: Kipppunkt | "suche" | null;
  /** Ambrose ist nicht da: Kipppunkt ohne seinen Namen (Vorgabe: er ist da). */
  readonly ohneAmbrose?: boolean;
  /** Hinweise zur Wertung (regeln/wertungshinweis.ts): Revanche, Karte, App; fehlt: keine. */
  readonly hinweise?: readonly Wertungshinweis[];
  /** Plan des Bildes zum Teilen nach einem gewonnenen Clubkampf; fehlt oder null: kein Knopf. */
  readonly teilbild?: Teilbildplan | null;
  readonly beiWiedereinstieg: (k: Kipppunkt) => void;
  /** Nur im verlorenen Clubkampf mit einer Sanduhr im Besitz (sanduhr.ts); fehlt: kein Knopf. */
  readonly beiSanduhr?: (k: Kipppunkt) => void;
  readonly beiWeiter: () => void;
}) {
  const { ergebnis, kipppunkt } = props;
  const mitKipppunkt = kipppunkt !== null && kipppunkt !== "suche";
  const allein = props.ohneAmbrose === true;
  const suche = allein ? "ergebnis.kipppunktSucheAllein" : "ergebnis.kipppunktSuche";
  const satz = allein ? "ergebnis.kipppunktAllein" : "ergebnis.kipppunkt";
  const ausgang = (
    <p>
      <strong>
        {tSpiel(`ergebnis.${ergebnis.ausgang}`, { gegner: nameNachGegen(props.gegner) })}
      </strong>
    </p>
  );
  return (
    <section className="abenteuer-ergebnis" role="status" data-testid="abenteuer-ergebnis">
      {props.teilbild ? (
        <div className="abenteuer-ergebnis-kopf">
          {ausgang}
          <Siegteilen plan={props.teilbild} />
        </div>
      ) : (
        ausgang
      )}
      {props.neueNadel && (
        <p>
          <strong>
            {props.club
              ? tSpiel(`ergebnis.nadel.${props.neueNadel}`, { club: props.club })
              : tSpiel(`ergebnis.nadelOhneClub.${props.neueNadel}`)}
          </strong>
        </p>
      )}
      {(props.hinweise ?? []).map((h) => (
        <p key={h} className="abenteuer-ergebnis-hinweis" data-testid={`abenteuer-hinweis-${h}`}>
          {tSpiel(`ergebnis.hinweis.${h}`)}
        </p>
      ))}
      {kipppunkt === "suche" && <p className="lade">{tSpiel(suche)}</p>}
      {mitKipppunkt && <p>{tSpiel(satz, { zug: zugNummer(kipppunkt) })}</p>}
      <div className="knopfreihe">
        {mitKipppunkt && (
          <button
            type="button"
            className="knopf-haupt"
            onClick={() => props.beiWiedereinstieg(kipppunkt)}
            data-testid="abenteuer-wiedereinstieg"
          >
            {tSpiel("ergebnis.nochEinmal", { zug: zugNummer(kipppunkt) })}
          </button>
        )}
        {mitKipppunkt && props.beiSanduhr && (
          <button
            type="button"
            className="knopf-zweit"
            onClick={() => props.beiSanduhr?.(kipppunkt)}
            data-testid="abenteuer-wiedereinstieg-sanduhr"
          >
            {tSpiel("ergebnis.mitSanduhr")}
            <small className="abenteuer-knopfzusatz">{tSpiel("ergebnis.mitSanduhrGold")}</small>
          </button>
        )}
        <button
          type="button"
          className={mitKipppunkt ? "knopf-zweit" : "knopf-haupt"}
          onClick={props.beiWeiter}
        >
          {tSpiel("ergebnis.weiter")}
        </button>
      </div>
    </section>
  );
}

/** Eine Runde aus genau einer Aufgabe (Probe auf dem Dachboden, Trockner-Stellung). */
const EINZELAUFGABE = 1;

/**
 * Der Satz der Ergebniskarte einer gewöhnlichen Runde. Eine Runde aus einer einzigen Aufgabe
 * bekommt keinen Punktesatz (Prüfrunde 24.12.2026, schwacher Neuling: „0 von 1 Punkten. Zum
 * Bestehen brauchst du 1.“ nach der ersten verfehlten Aufgabe klang nach Prüfung), sondern
 * „Gelöst!“ oder „Das war es noch nicht.“; mehrere Aufgaben nennen Punkte und Grenze wie bisher.
 * Beispiel: Ambroses Matt-Probe, verfehlt → „Das war es noch nicht.“; Sams Reihe, 1 von 3 →
 * „1 von 3 Punkten. Zum Bestehen brauchst du 2,5. …“.
 */
function rundensatz(e: {
  readonly punkte: number;
  readonly moeglich: number;
  readonly bestanden: boolean;
  readonly auftrag: Aufgabenauftrag;
}): string {
  if (e.moeglich === EINZELAUFGABE)
    return tSpiel(e.bestanden ? "aufgaben.einzelnGeloest" : "aufgaben.einzelnVerfehlt");
  return tSpiel(e.bestanden ? "aufgaben.bestanden" : "aufgaben.nichtBestanden", {
    punkte: punktetext(e.punkte),
    moeglich: e.moeglich,
    // R31, Notausgang: ab dem vierten Versuch die Hälfte der Punkte.
    noetig: punktetext(noetigePunkte(e.moeglich, wertungsversuch(e.auftrag))),
  });
}

/** Ergebnis einer Aufgabenrunde, mit „Noch einmal“, wenn sie nicht bestanden ist. */
export function Rundenergebniskarte(props: {
  readonly ergebnis: Omit<Rundenrueckweg, "stand"> & { auftrag: Aufgabenauftrag };
  readonly club: string;
  readonly beiNochmal: (runde: string) => void;
  readonly beiWeiter: () => void;
}) {
  const e = props.ergebnis;
  // Tagesrätsel (regeln/tagesraetsel.ts): eigene Karte mit Serie, ohne „Noch einmal“.
  if (e.tagesraetsel)
    return <Tagesraetselkarte ergebnis={e.tagesraetsel} beiWeiter={props.beiWeiter} />;
  // Buchrätsel (Auftrag F): kein Bestehen und keine leichtere Runde, nur gelöst und Münzen.
  const buch = e.auftrag.buchraetsel === true;
  const naechste = naechsteRunde(e.auftrag);
  return (
    <section className="abenteuer-ergebnis" role="status" data-testid="abenteuer-rundenergebnis">
      <p>
        <strong>
          {buch
            ? tSpiel("aufgaben.buchraetsel", {
                richtig: e.punkte,
                moeglich: e.moeglich,
                muenzen: e.punkte * MUENZEN_JE_BUCHRAETSEL,
              })
            : rundensatz(e)}
        </strong>
      </p>
      {e.reiheGeschafft && <p>{tSpiel("aufgaben.reiheBestanden", { club: props.club })}</p>}
      {/* Proben (`einmal`, Ambrose auf dem Dachboden) gibt es nur einmal. */}
      {!e.bestanden && !buch && !e.auftrag.einmal && naechste === "notausgang" && (
        <p data-testid="abenteuer-runde-notausgang">{tSpiel("aufgaben.notausgang")}</p>
      )}
      <div className="knopfreihe">
        {!e.bestanden && !buch && !e.auftrag.einmal && (
          <button
            type="button"
            className="knopf-haupt"
            onClick={() => props.beiNochmal(e.auftrag.runde)}
            data-testid="abenteuer-runde-nochmal"
          >
            {tSpiel(naechste === "leichter" ? "aufgaben.nochEinmal" : "aufgaben.nochEinmalGleich")}
          </button>
        )}
        <button
          type="button"
          className={e.bestanden || buch || e.auftrag.einmal ? "knopf-haupt" : "knopf-zweit"}
          onClick={props.beiWeiter}
        >
          {tSpiel("ergebnis.weiter")}
        </button>
      </div>
    </section>
  );
}

/** Nachfrage zu einer offenen Partie oder Runde: weitermachen oder abbrechen (Textschlüssel). */
export function Fortsetzungskarte(props: {
  readonly text: string;
  readonly weiter: string;
  readonly abbrechen: string;
  readonly beiWeiter: () => void;
  readonly beiAbbrechen: () => void;
}) {
  return (
    <section className="abenteuer-ergebnis" role="status">
      <p>{tSpiel(props.text)}</p>
      <div className="knopfreihe">
        <button type="button" className="knopf-haupt" onClick={props.beiWeiter}>
          {tSpiel(props.weiter)}
        </button>
        <button type="button" className="knopf-zweit" onClick={props.beiAbbrechen}>
          {tSpiel(props.abbrechen)}
        </button>
      </div>
    </section>
  );
}
