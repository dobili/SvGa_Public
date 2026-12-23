/**
 * Verbindet die Einstellungen der App mit der Tonregie des Abenteuers: Lautstärken und
 * Stummschalter wirken sofort, beim Verlassen des Abenteuers blendet alles aus (T1, T2).
 * Musik von Anfang an (Wunsch des Autors, 28.11.2026): Das Abenteuer klingt unabhängig vom
 * allgemeinen Ton der App (dessen Vorgabe „aus“ gilt für die Lern-App); still wird es nur über
 * seinen eigenen Stummschalter oder die Lautstärkeregler.
 * Zurück aus dem Hintergrund (Befund des Autors, 23.12.2026: nach einer Nachricht keine Musik mehr):
 * Das iPhone hält den Tonerzeuger an, wenn man die App wechselt. Wecken durfte ihn bis dahin nur der
 * eingeschaltete Ton der Lern-App, dessen Vorgabe „aus“ ist; das Abenteuer blieb stumm. Jetzt weckt
 * es ihn selbst, beim Zurückkommen und bei jeder Berührung, und holt Stücke nach, deren Laden der
 * Wechsel abgebrochen hat.
 *
 * Rolle im Gesamtbild: aufgerufen in anbindung/AbenteuerAnsicht.tsx und für die Partie in
 * ton/usePartiemusik.ts.
 * Abhängigkeiten: app/einstellungen.ts, app/ton.ts, ton/tonregie.ts.
 */
import { useEffect } from "react";
import { useEinstellungen } from "../../app/einstellungen";
import { entsperreTon, halteTonWach, setzeTonsitzung } from "../../app/ton";
import { tonregie } from "./tonregie";

/**
 * Weckt den Ton beim Zurückkommen und bei jeder Berührung und meldet dem iPhone Musik (für
 * Bluetooth-Kopfhörer, app/ton.ts `setzeTonsitzung`). Ausgabe: Abmelden. Ist das Abenteuer stumm
 * oder verlassen, gilt das nicht mehr: Dann läuft die eigene Musik des Spielers ungestört.
 * Sonderfall: Lässt der Browser den Ton ohne Berührung nicht zu (iPhone), beginnt er mit der nächsten.
 */
export function haltAbenteuertonWach(): () => void {
  setzeTonsitzung("playback");
  const schlafeNicht = halteTonWach();
  const beiSichtwechsel = () => {
    if (document.visibilityState !== "visible") return;
    entsperreTon();
    tonregie.nachgeladen();
  };
  document.addEventListener("visibilitychange", beiSichtwechsel);
  return () => {
    schlafeNicht();
    setzeTonsitzung("auto");
    document.removeEventListener("visibilitychange", beiSichtwechsel);
  };
}

/** Stellt Lautstärken ein und blendet beim Verlassen aus. Eingaben: keine; Ausgabe: keine. */
export function useAbenteuerton(): void {
  const { abenteuerton } = useEinstellungen();
  const { stumm } = abenteuerton;
  // Vor dem ersten Ton, damit der Tonerzeuger gleich in der richtigen Tonsitzung entsteht.
  useEffect(() => {
    if (!stumm) return haltAbenteuertonWach();
  }, [stumm]);
  useEffect(() => {
    tonregie.stelleEin(abenteuerton, true);
  }, [abenteuerton]);
  useEffect(() => {
    return () => tonregie.verlassen();
  }, []);
}
