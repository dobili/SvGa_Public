/**
 * Erweiterungen der Partieansicht: Leisten unter dem Brett, die Pakete eintragen, ohne Partie.tsx
 * zu ändern (Muster wie app/zusatzansichten.ts; Entscheidung A4 des Autors, 07.11.2026).
 *
 * Rolle im Gesamtbild: Die Partieansicht ist der dichteste Bildschirm der App. Statt sie für
 * jedes Paket umzubauen, prüft sie je Partie die Liste: Jede Erweiterung sagt mit `passt`, ob
 * sie zu dieser Partie gehört (etwa nur zu Partien des Schach-Abenteuers), und bekommt dann
 * ihren Platz unter dem Spielfeld.
 * Die Leiste des Abenteuers wird erst nachgeladen, wenn eine Partie des Abenteuers sie zeigt: kein
 * Spielcode im Startpfad der Buch-Fassung (bau/startpfad.ts, Auftrag 4.12.2026). Dieselbe Regel
 * `passt` steht im Baustein des Spiels (abenteuer/anbindung/Kartenleiste.tsx).
 * Abhängigkeiten: abenteuer/schnittstelle/modul.ts (Typ), app/nachladen.tsx.
 */
import type { Partieerweiterung } from "../../../abenteuer/schnittstelle/modul";
import type { Partieeinstellung } from "../../../spiel/partie";
import { nachgeladen } from "../../../app/nachladen";

/** Die Kartenleiste des Abenteuers unter dem Brett, nur für Partien mit Feld `abenteuer`. */
const abenteuerErweiterung: Partieerweiterung = {
  kennung: "abenteuer",
  passt: (einstellung) => einstellung.abenteuer !== undefined,
  Leiste: nachgeladen(() =>
    import("../../../abenteuer/anbindung/KartenleisteAnzeige").then((m) => m.KartenleisteAnzeige),
  ),
};

/** Alle Erweiterungen; Pakete fügen je eine Zeile an. */
export const PARTIE_ERWEITERUNGEN: readonly Partieerweiterung[] = [abenteuerErweiterung];

/** Die Erweiterungen, die zu dieser Partie passen. */
export function passendeErweiterungen(
  einstellung: Partieeinstellung,
  liste: readonly Partieerweiterung[] = PARTIE_ERWEITERUNGEN,
): Partieerweiterung[] {
  return liste.filter((e) => e.passt(einstellung));
}
