/**
 * Bilder der Großansicht und des Szenenbilds aus dem Paket laden (dialog/Grossansicht.tsx,
 * dialog/Szenenbild.tsx).
 *
 * Warum eine eigene Datei: Beide Ansichten brauchen dasselbe Laden mit Merkliste; eine Datei mit
 * Komponenten soll nur Komponenten ausgeben (schnelles Neuladen beim Entwickeln).
 * Die Merkliste gilt bis zur nächsten Änderung am Paket (paket/paketmerker.ts, Befund 25.11.2026).
 * Bilder mit Schrift haben eine Fassung je Sprache, Bilder mit dem Kind eine je Figur
 * (`<name>.en.webp`, `<name>.heldin.webp`, dialog/bildsprache.ts).
 * Abhängigkeiten: paket/paketlader.ts, paket/paketmerker.ts, dialog/bildsprache.ts,
 * regeln/heldfigur.ts.
 */
import { useEffect, useState } from "react";
import { paketdateiAlsAdresseOderNull } from "../paket/paketlader";
import { paketmerkliste, usePaketstand } from "../paket/paketmerker";
import { heldfigurJetzt } from "../regeln/heldfigur";
import { spielsprache } from "../texte/texte";
import { ladeFassung } from "./bildsprache";

/** Einmal geladene Bilder (null: fehlt im Paket), damit ein zweites Zeigen nicht neu lädt. */
const geladen = paketmerkliste<Promise<string | null>>();

function lade(pfad: string): Promise<string | null> {
  const sprache = spielsprache();
  const figur = heldfigurJetzt();
  const schluessel = `${sprache}:${figur}:${pfad}`;
  let adresse = geladen.get(schluessel);
  if (!adresse) {
    adresse = ladeFassung(pfad, sprache, figur, paketdateiAlsAdresseOderNull);
    geladen.set(schluessel, adresse);
  }
  return adresse;
}

/**
 * Adresse eines Bildes aus dem Paket, sobald es geladen ist; null, solange es lädt, fehlt oder kein
 * Pfad da ist. Auch für das Szenenbild (dialog/Szenenbild.tsx).
 * Beispiel: „bilder/busfahrt.webp“ → „blob:…“ nach dem Laden.
 */
export function usePaketbild(pfad: string | null): string | null {
  const paketstand = usePaketstand();
  const [bild, setzeBild] = useState<{ pfad: string; adresse: string | null } | null>(null);
  useEffect(() => {
    if (pfad === null) return;
    let aktiv = true;
    void lade(pfad).then((adresse) => {
      if (aktiv) setzeBild({ pfad, adresse });
    });
    return () => {
      aktiv = false;
    };
  }, [pfad, paketstand]);
  return bild && bild.pfad === pfad ? bild.adresse : null;
}
