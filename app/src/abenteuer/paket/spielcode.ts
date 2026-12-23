/**
 * Das Programm des Abenteuers für das Spielen ohne Netz sichern: der Code-Baustein samt ffish
 * (beim Service Worker, Paket „abenteuer“) und die Variantenengine.
 *
 * Warum (Befund 23.12.2026): Beim allerersten Besuch installiert sich der Service Worker noch,
 * während das Spielpaket lädt. Die Bitte um den Code ging dann verloren, das Spiel meldete trotzdem
 * „vollständig“, und ohne Netz kam nach „Spielen“ nur eine Fehlermeldung. Jetzt wartet die Bitte im
 * Hintergrund auf den Service Worker, und „vollständig“ gilt erst, wenn der Code wirklich da ist.
 * Rolle im Gesamtbild: aktton.ts ruft es bei jedem Start des Nachladens; so heilt auch ein Gerät,
 * auf dem der Code von früher fehlt. Liegt alles da, braucht es kein Netz.
 * Abhängigkeiten: app/sprachpaket.ts, engine/fairyEngine.ts.
 */
import { ladeSprachpaket } from "../../app/sprachpaket";
import { ladeFairyVorab } from "../../engine/fairyEngine";
import { PAKET_ABENTEUER } from "../../sw/dateiliste";

/**
 * Sichert das Programm auf dem Gerät. Ausgabe: true, wenn alles da ist; auch ohne Service Worker
 * (privates Fenster, Entwicklung), denn dort gibt es kein Spielen ohne Netz, das fehlen könnte.
 * Sonderfall: Fehlt nur die Variantenengine, false; der nächste Versuch holt sie (nachversuch.ts).
 */
export async function sichereSpielcode(): Promise<boolean> {
  const stand = await ladeSprachpaket(PAKET_ABENTEUER);
  if (!stand) return true;
  try {
    await ladeFairyVorab();
  } catch (fehler) {
    console.warn("Variantenengine fehlt", fehler);
    return false;
  }
  return stand.vorhanden === stand.gesamt;
}
