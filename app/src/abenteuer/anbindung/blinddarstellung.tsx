/**
 * Darstellung im Blindschach (Wunsch des Autors, 14.12.2026): Vor jeder Blindpartie (Variante
 * „blind“) fragt die Hülle „Ganz blind“ oder „Mit Damesteinen“. Mit Damesteinen stehen auf allen
 * besetzten Feldern runde Steine in Weiß und Schwarz: Man sieht, wo etwas steht, aber nicht, was.
 * Die Wahl merkt sich das Spiel als Vorgabe (Dialogvariable `blindDarstellung`), sie bleibt jedes
 * Mal änderbar. Die Zugansagen (Zugansagen.tsx) gelten in beiden Fassungen; für Nadel und Wertung
 * zählt Blindschach wie bisher nie.
 *
 * Rolle im Gesamtbild: Hook und Ansicht für PartieHuelle.tsx. Der Damestein ist ein Brettstil
 * (ui/brett/brettstil.ts) mit den Feldfarben des Lesers; der Stein ist das Raster DAMESTEIN von S3.
 * Abhängigkeiten: brettstil.ts, masse.ts, app/einstellungen.ts, dienste.ts, Blindwahl.tsx.
 * Beispiel: Gretas Blindschach-Abend, Vorgabe „damesteine“ → Wahl mit „Mit Damesteinen“ vorne,
 * Tipp darauf → Steine statt Figuren, Ansagen darunter.
 */
import { useLayoutEffect, useState, type ReactElement } from "react";
import type { Partie } from "../../spiel/partie";
import { useEinstellungen } from "../../app/einstellungen";
import { setzeBrettstil, type Brettstilvorgabe } from "../../ui/brett/brettstil";
import { BRETTFARBEN, type Brettpalette } from "../../ui/brett/masse";
import { Blindwahl, Damestein } from "./Blindwahl";
import { schreibeDialogvariablen, useAbenteuerstand } from "./dienste";

/** Dialogvariable mit der Vorgabe. */
export const BLIND_DARSTELLUNG = "blindDarstellung";
/** Die zwei Fassungen. */
export type Blinddarstellung = "blind" | "damesteine";

/** Vorgabe aus den Dialogvariablen; ohne Angabe „ganz blind“ wie bisher. */
export function blindvorgabe(
  variablen: Readonly<Record<string, number | string | boolean>> | undefined,
): Blinddarstellung {
  return variablen?.[BLIND_DARSTELLUNG] === "damesteine" ? "damesteine" : "blind";
}

const VORGABEN = new Map<Brettpalette, Brettstilvorgabe>();
/** Brettstil mit Damesteinen auf den Feldfarben des Lesers (einmal je Palette). */
function damesteinvorgabe(palette: Brettpalette): Brettstilvorgabe {
  const fertig = VORGABEN.get(palette) ?? { palette, Figur: Damestein };
  VORGABEN.set(palette, fertig);
  return fertig;
}

/** Was die Hülle braucht: Klasse (Figuren verstecken) und, solange gewählt wird, die Wahl. */
export interface Blindhuelle {
  readonly klasse: string;
  readonly wahl: ReactElement | null;
}

/**
 * Darstellung einer Partie in der Hülle. Eingabe: die Partie (oder null). Ausgabe: Klasse und Wahl.
 * Gefragt wird, solange in einer Blindpartie noch kein Zug gespielt ist; danach (auch nach dem
 * Neuladen) gilt die gemerkte Vorgabe.
 */
export function useBlindhuelle(partie: Partie | null | undefined): Blindhuelle {
  const stand = useAbenteuerstand();
  const { brettfarben } = useEinstellungen();
  const [gewaehlt, setzeGewaehlt] = useState<string | null>(null);
  const blind = partie?.einstellung.abenteuer?.variante === "blind";
  const vorgabe = blindvorgabe(stand?.dialogvariablen);
  const fragen = blind && partie.zuege.length === 0 && gewaehlt !== partie.id;
  const steine = blind && !fragen && vorgabe === "damesteine";
  useLayoutEffect(
    () => (steine ? setzeBrettstil(damesteinvorgabe(BRETTFARBEN[brettfarben])) : undefined),
    [steine, brettfarben],
  );
  const waehle = (d: Blinddarstellung) => {
    if (stand) void schreibeDialogvariablen({ ...stand.dialogvariablen, [BLIND_DARSTELLUNG]: d });
    setzeGewaehlt(partie?.id ?? null);
  };
  return {
    klasse: blind && !steine ? "abenteuer-huelle-blind" : "",
    wahl: fragen ? <Blindwahl vorgabe={vorgabe} beiWahl={waehle} /> : null,
  };
}
