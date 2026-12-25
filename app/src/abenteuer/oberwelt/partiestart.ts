/**
 * Der Spielstand beim Start einer Partie aus der Oberwelt: Karten mit Zeitpunkt „vorher“ wirken
 * (Vorgabe ändert die Startstellung, Schmeichelei das Profil), Verbrauchskarten werden abgezogen,
 * Position, laufende Partie, Wertung und Partiekarten kommen in den Stand (Regelwerk R24, R26).
 *
 * Rolle im Gesamtbild: Reine Logik für usePartiestart.ts (getestet in partiestart.test.ts),
 * ausgelagert aus oberwelt/Oberwelt.tsx (Aufteilen, Schritt 3).
 * Abhängigkeiten: regeln/karten.ts, regeln/wertung.ts, regeln/zeitkarten.ts, oberwelt/auftraege.ts.
 */
import { bilanzNach } from "../regeln/farbausgleich";
import { GRUNDSTELLUNG } from "../anbindung/partiestart";
import { vorgabeFen, vorgabeMoeglich } from "../regeln/karten";
import { deckNachKartenregel } from "../regeln/kartenregel";
import { appWertungsklasse } from "../regeln/appwertung";
import { zaehltFuerA } from "../regeln/wertung";
import { abzugDerUhr } from "../regeln/zeitklassenwertung";
import { spruecheErlaubt } from "../regeln/zeitkarten";
import type { Kartenspiel, Kartensorte } from "../schnittstelle/karten";
import type { Partieauftrag } from "../schnittstelle/partie";
import type { Abenteuerstand, Weltposition } from "../schnittstelle/spielstand";
import { mitSchmeichelei, ohneKopien, sichtbarerZustand } from "./auftraege";

/** Was die Karten „vorher“ aus dem Deck machen. */
interface Vorherwirkung {
  readonly auftrag: Partieauftrag;
  readonly startstellung: Partieauftrag["startstellung"];
  readonly gespielt: readonly Kartenspiel[];
  readonly karten: Abenteuerstand["karten"];
}

/** Karten mit Zeitpunkt „vorher“: Sprüche nur gegen Straßengegner (docs/spiel/10, S2). */
function wendeVorherAn(
  aktuell: Abenteuerstand,
  begegnung: Partieauftrag,
  deck: readonly string[],
  schonGespielt: readonly Kartenspiel[],
  sorten: readonly Kartensorte[],
): Vorherwirkung {
  let auftrag = begegnung;
  let startstellung = auftrag.startstellung;
  const gegnerfarbe = auftrag.farbe === "white" ? "black" : "white";
  const gespielt: Kartenspiel[] = [...schonGespielt];
  let karten = aktuell.karten;
  for (const kennung of deck) {
    const sorte = sorten.find((s) => s.kennung === kennung);
    if (!sorte || sorte.zeitpunkt !== "vorher") continue;
    if (sorte.spruch_art && !spruecheErlaubt(auftrag.profil.rolle)) continue;
    if (sorte.wirkung.art === "schmeichelei") auftrag = mitSchmeichelei(auftrag, aktuell);
    if (sorte.wirkung.art === "vorgabe") {
      const neu = vorgabeFen(GRUNDSTELLUNG, sorte.wirkung.feld, gegnerfarbe);
      if (neu) startstellung = { art: "fen", fen: neu };
    }
    gespielt.push({ kennung, stufe: sorte.stufe, halbzug: 0 });
    if (sorte.art === "verbrauch") {
      karten = karten
        .map((k) => (k.kennung === kennung ? { ...k, anzahl: k.anzahl - 1 } : k))
        .filter((k) => k.anzahl > 0);
    }
  }
  return { auftrag, startstellung, gespielt, karten };
}

/**
 * Das Deck ohne Vorgaben, wenn die Partie nicht als ganze in der Grundstellung beginnt (R24).
 * Sicherung hinter der Deckwahl: Eine Vorgabe ersetzt nie die Stellung der Begegnung, sie bleibt
 * dann ungespielt im Besitz (Kartenprobe 25.12.2026).
 */
function ohneFremdeVorgabe(
  deck: readonly string[],
  begegnung: Partieauftrag,
  sorten: readonly Kartensorte[],
): readonly string[] {
  if (vorgabeMoeglich(begegnung)) return deck;
  return deck.filter((k) => sorten.find((s) => s.kennung === k)?.wirkung.art !== "vorgabe");
}

/**
 * Stand und Auftrag für die App beim Start einer Partie. Vorgaben zählen als gespielt
 * (Halbzug 0) und fehlen deshalb im verbleibenden Deck; freie Karten kommen dazu. Im
 * Wiedereinstieg bleiben die schon gespielten Karten im Deck (sie zählen gegen `gespielt`, R15),
 * und die Erneuerung eines Refresh vor dem Kipppunkt (`erneuert`, R24a) gilt weiter.
 * Beispiel: Deck [„vorgabeF7“], Begegnung Jo → Startstellung ohne den Bauern f7 des Gegners,
 * gespielt [{ vorgabeF7, Halbzug 0 }], Deck im Stand leer.
 * Neues Spiel+: Das Deck wird nach der Kartenregel des Durchlaufs gekürzt (regeln/kartenregel.ts);
 * freie Karten der Begegnung kommen weiter dazu.
 */
export function partiestart(
  aktuell: Abenteuerstand,
  begegnung: Partieauftrag,
  gewaehlt: readonly string[],
  schonGespielt: readonly Kartenspiel[],
  sorten: readonly Kartensorte[],
  position: Weltposition,
  erneuert: readonly string[] = [],
): { readonly stand: Abenteuerstand; readonly auftrag: Partieauftrag } {
  const deck = ohneFremdeVorgabe(deckNachKartenregel(aktuell, gewaehlt), begegnung, sorten);
  const v = wendeVorherAn(aktuell, begegnung, deck, schonGespielt, sorten);
  const auftrag = v.auftrag;
  // Bot der App ohne eigene Karte vorher: zählt auch für die Wertung der App (A2, 8.12.2026).
  const appKlasse = appWertungsklasse({ ...auftrag, startstellung: v.startstellung }, v.gespielt);
  const stand: Abenteuerstand = {
    ...aktuell,
    karten: v.karten,
    position,
    laufendePartie: auftrag.kennung,
    // Farbausgleich (regeln/farbausgleich.ts): jede neue Partie zählt, der Wiedereinstieg nicht.
    farbbilanz:
      auftrag.format.art === "wiedereinstieg"
        ? (aktuell.farbbilanz ?? 0)
        : bilanzNach(aktuell.farbbilanz, auftrag.farbe),
    // Für die Abenteuerwertung (R2, R38): Zielstärke vor dem Zustandsfaktor und ob sie zählt.
    laufendeWertung: {
      zielElo: auftrag.staerke.zielElo,
      zaehlt: zaehltFuerA(auftrag),
      zustand: sichtbarerZustand(auftrag),
      // Zeitwahl (19.11.2026): A zählt dann je Zeitklasse (regeln/zeitklassenwertung.ts).
      ...(auftrag.zeitwahl === true
        ? {
            zeitwahl: true,
            uhrAbzug: abzugDerUhr(true, auftrag.uhr, auftrag.staerke.stufenJePhase),
          }
        : {}),
      ...(appKlasse ? { appKlasse } : {}),
    },
    partiekarten: {
      deck: [
        // Nur die eben angewandten Karten „vorher“ verlassen das Deck (Kopie für Kopie).
        ...ohneKopien(
          deck,
          v.gespielt.slice(schonGespielt.length).map((k) => k.kennung),
        ),
        ...(auftrag.freieKarten ?? []).filter((k) => !deck.includes(k)),
      ],
      ...(auftrag.freieKarten ? { frei: auftrag.freieKarten } : {}),
      ...(erneuert.length > 0 ? { erneuert } : {}),
      gespielt: v.gespielt,
      wiedereinstieg: auftrag.format.art === "wiedereinstieg",
      letzterHalbzug: null,
      gegner: auftrag.profil.kennung,
      uhr: auftrag.uhr,
    },
  };
  return {
    stand,
    auftrag: {
      ...auftrag,
      startstellung: v.startstellung,
      deck: { karten: deck },
      ...(appKlasse ? { appWertung: true } : {}),
    },
  };
}
