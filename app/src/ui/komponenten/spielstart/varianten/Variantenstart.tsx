/**
 * Feste Startleiste unten auf der Seite „Schachvarianten“: gewählte Variante, Gegner, Farbe und
 * Uhr, daneben „Spielen“.
 *
 * Rolle im Gesamtbild: Wie die Leiste der übrigen Unterseiten von Spielen (Startleiste.tsx, gleicher
 * Stil), damit man nach der Wahl nicht an allen Varianten vorbei nach unten muss (22.12.2026).
 * Anders als dort ist die Zusammenfassung kein Knopf: Die Wahl steht schon auf der Seite.
 * Abhängigkeiten: BeginnenKnopf, Variantenwahl.tsx (Typ), variantentexte.ts, i18n, lucide-react.
 */
import { Shuffle } from "lucide-react";
import { t } from "../../../../i18n/sprache";
import { BeginnenKnopf } from "../BeginnenKnopf";
import type { Wahlteile } from "./Variantenwahl";
import { variantenname } from "./variantentexte";

/** Größe des Zeichens links (Bildpunkte). */
const ZEICHENGROESSE = 24;

/** „Mittel · Weiß · ohne Uhr“ oder „zu zweit · 10 + 5“. */
function zusammenfassung(wahl: Wahlteile): string {
  const uhr = t(wahl.uhr ? "spielvarianten.leiste.uhr" : "spielvarianten.leiste.ohneUhr");
  if (wahl.gegner === "mensch") return `${t("spielvarianten.leiste.zuZweit")} · ${uhr}`;
  const staerke = t(`spielvarianten.staerke.${wahl.staerke}`);
  return `${staerke} · ${t(`spielvarianten.farbe.${wahl.farbe}`)} · ${uhr}`;
}

/** Die Leiste. Beispiel: „Blindschach“, darunter „Mittel · Weiß · ohne Uhr“, rechts „Spielen“. */
export function Variantenstart({
  kennung,
  wahl,
  laufend,
  moeglich,
  beiBeginn,
}: {
  kennung: string;
  wahl: Wahlteile;
  laufend: boolean;
  moeglich: boolean;
  beiBeginn: () => void;
}) {
  const variante = variantenname(kennung);
  const vorlesen =
    wahl.gegner === "mensch"
      ? t("spielvarianten.spielenZuZweit", { variante })
      : t("spielvarianten.spielenGegen", {
          variante,
          staerke: t(`spielvarianten.staerke.${wahl.staerke}`),
        });
  return (
    <div className="startleiste" data-testid="startleiste" data-tour="spielen-beginnen">
      <div className="startleiste-wer">
        <span className="startleiste-bild">
          <Shuffle size={ZEICHENGROESSE} aria-hidden="true" />
        </span>
        <span className="startleiste-text">
          <strong>{variante}</strong>
          <span>{zusammenfassung(wahl)}</span>
        </span>
      </div>
      <BeginnenKnopf
        text={t("spielvarianten.spielen")}
        vorlesen={vorlesen}
        laufend={laufend}
        moeglich={moeglich}
        hinweis={null}
        beiBeginn={beiBeginn}
      />
    </div>
  );
}
