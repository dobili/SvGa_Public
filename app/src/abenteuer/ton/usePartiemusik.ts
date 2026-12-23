/**
 * Kampfmusik in der Partie (Befund des Autors, 10.12.2026: „In Partien läuft keine Kampfmusik“).
 *
 * Ursache: Die Partie läuft in einer eigenen Vollbildansicht (app/zusatzansichten.ts, PartieHuelle).
 * Beim Wechsel dorthin verließ die Welt das Abenteuer (ton/useAbenteuerton.ts: `verlassen`), und
 * das eben gesetzte Kampfthema (oberwelt/usePartiestart.ts) verklang mit allem anderen.
 * Jetzt führt die Hülle den Ton der Partie selbst: Lautstärken aus den Einstellungen, das
 * Kampfthema der Begegnung nach Akt (ton/kampfmusik.ts), beim Verlassen ausblenden. Kommt die Welt
 * zurück, blendet die Karte ihre Musik ein (ton/musikblende.ts: erst aus, dann ein).
 * Eine schon beendete Partie (aus „Meine Partien“ geöffnet) bleibt ohne Kampfmusik.
 * Partien ohne Kampfthema (Reisebrett, Finale) behalten den Ton der Karte (23.12.2026).
 * Abhängigkeiten: ton/kampfmusik.ts, ton/tonregie.ts, ton/useAbenteuerton.ts, anbindung/dienste.ts.
 */
import { useEffect, useState } from "react";
import type { Partie } from "../../spiel/partie";
import { useAbenteuerstand } from "../anbindung/dienste";
import type { Begegnungsdaten } from "../daten/laden";
import { kampfthemaFuer } from "./kampfmusik";
import { tonregie } from "./tonregie";
import { useAbenteuerton } from "./useAbenteuerton";

/**
 * Das Kampfthema einer Partie des Abenteuers oder null (Reisebrett, eigene Musik der Momente,
 * Begegnung noch nicht geladen, kein Spielstand).
 * Beispiel: Clubkampf in Maple Falls → „mapleFalls.clubkampf“.
 */
export function partiethema(begegnung: Begegnungsdaten | null, akt: number | null): string | null {
  if (!begegnung || akt === null) return null;
  const eigeneMusik = (begegnung.momente ?? []).some((m) => Boolean(m.musik));
  return kampfthemaFuer({ kennung: begegnung.kennung, eigeneMusik }, akt);
}

/** Ton der Partie in der Hülle. Eingaben: Partie, ihre Begegnung (oder null, solange sie lädt). */
export function usePartiemusik(partie: Partie, begegnung: Begegnungsdaten | null): void {
  const stand = useAbenteuerstand();
  // Lief die Partie beim Öffnen? Sonst (nachgespielt, angesehen) keine Kampfmusik.
  const [lief] = useState(partie.ende === null);
  const thema = lief ? partiethema(begegnung, stand?.handlung.akt ?? null) : null;
  useAbenteuerton();
  // Erst wenn die Begegnung geladen ist, steht fest, dass die Partie kein Kampfthema hat.
  const ohneThema = lief && begegnung !== null && stand !== null && thema === null;
  useEffect(() => {
    if (ohneThema) tonregie.partieMitKartenton();
    else tonregie.partieBeginnt(thema);
  }, [thema, ohneThema]);
}
