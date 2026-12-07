/**
 * Zuschneider für das eigene Profilbild (Wunsch des Autors vom 7.12.2026): das gewählte Foto in
 * einem quadratischen Fenster mit den runden Ecken der Porträts, verschieben mit Finger oder Maus (Pfeiltasten am
 * Rechner), vergrößern mit dem Regler.
 *
 * Rolle im Gesamtbild: Teil von EigenesBildWahl.tsx. Die Rechnung steht in zuschnitt.ts. Kurz
 * nach jeder Änderung schneidet eigenesBild.ts das Quadrat aus und gibt es nach oben; die Vorschau
 * oben im Profileditor zeigt es dann sofort im echten Porträtrahmen des Lesers.
 * Abhängigkeiten: zuschnitt.ts, eigenesBild.ts, React, i18n; Stil in ui/stil/profil.css.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { t } from "../../i18n/sprache";
import { schneideAus } from "./eigenesBild";
import {
  anfangslage,
  begrenzteLage,
  bildlage,
  quadratImOriginal,
  ZOOM_MAX,
  ZOOM_MIN,
  type Lage,
} from "./zuschnitt";

/** Seitenlänge des Fensters in CSS-Pixeln (passt auf ein 360er-Handy mit Rand). */
const FENSTER = 240;
/** So lange nach der letzten Bewegung wird ausgeschnitten (ms), nicht bei jedem Zwischenschritt. */
const WARTEN = 150;
/** Schritt der Pfeiltasten in Pixeln des Fensters. */
const TASTENSCHRITT = 8;
const ZOOMSCHRITT = 0.01;
const TASTEN: Record<string, readonly [number, number]> = {
  ArrowLeft: [-TASTENSCHRITT, 0],
  ArrowRight: [TASTENSCHRITT, 0],
  ArrowUp: [0, -TASTENSCHRITT],
  ArrowDown: [0, TASTENSCHRITT],
};

/** Zeichnet das Bild in der Lage auf die Leinwand (scharf auch auf Retina). */
function zeichne(leinwand: HTMLCanvasElement, bild: ImageBitmap, lage: Lage): void {
  const dichte = window.devicePixelRatio || 1;
  leinwand.width = FENSTER * dichte;
  leinwand.height = FENSTER * dichte;
  const stift = leinwand.getContext("2d");
  if (!stift) return;
  const b = bildlage(lage, bild.width, bild.height, FENSTER);
  stift.setTransform(dichte, 0, 0, dichte, 0, 0);
  stift.imageSmoothingQuality = "high";
  stift.drawImage(bild, b.links, b.oben, b.breite, b.hoehe);
}

/** Lage mit Ziehen: Zeiger merken, Verschiebung addieren, begrenzen. */
function useZiehen(bild: ImageBitmap, lage: Lage, setzeLage: (l: Lage) => void) {
  const letzter = useRef<{ x: number; y: number } | null>(null);
  const schiebe = (dx: number, dy: number) =>
    setzeLage(
      begrenzteLage(
        { ...lage, dx: lage.dx + dx, dy: lage.dy + dy },
        bild.width,
        bild.height,
        FENSTER,
      ),
    );
  return {
    onPointerDown: (e: PointerEvent<HTMLCanvasElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      letzter.current = { x: e.clientX, y: e.clientY };
    },
    onPointerMove: (e: PointerEvent<HTMLCanvasElement>) => {
      if (!letzter.current) return;
      schiebe(e.clientX - letzter.current.x, e.clientY - letzter.current.y);
      letzter.current = { x: e.clientX, y: e.clientY };
    },
    onPointerUp: () => (letzter.current = null),
    onKeyDown: (e: KeyboardEvent<HTMLCanvasElement>) => {
      const schritt = TASTEN[e.key];
      if (!schritt) return;
      e.preventDefault();
      schiebe(schritt[0], schritt[1]);
    },
  };
}

/** Kurz nach der letzten Änderung ausschneiden und melden. */
function useAusschnitt(bild: ImageBitmap, lage: Lage, beiZuschnitt: (daten: string) => void) {
  useEffect(() => {
    const zeit = window.setTimeout(() => {
      const daten = schneideAus(bild, quadratImOriginal(lage, bild.width, bild.height, FENSTER));
      if (daten) beiZuschnitt(daten);
    }, WARTEN);
    return () => window.clearTimeout(zeit);
  }, [bild, lage, beiZuschnitt]);
}

/**
 * Fenster und Zoomregler. `bild`: das geladene Foto; `beiZuschnitt`: neues Quadrat als
 * Daten-URL. Beispiel: Foto im Hochformat → Gesicht oben in der Mitte, Regler auf 1; ziehen nach links zeigt
 * mehr von rechts.
 */
export function Zuschneider({
  bild,
  beiZuschnitt,
}: {
  bild: ImageBitmap;
  beiZuschnitt: (daten: string) => void;
}) {
  const leinwand = useRef<HTMLCanvasElement>(null);
  const [lage, setzeLage] = useState<Lage>(() => anfangslage(bild.width, bild.height, FENSTER));
  const ziehen = useZiehen(bild, lage, setzeLage);
  useEffect(() => {
    if (leinwand.current) zeichne(leinwand.current, bild, lage);
  }, [bild, lage]);
  useAusschnitt(bild, lage, beiZuschnitt);
  const zoome = (zoom: number) =>
    setzeLage(begrenzteLage({ ...lage, zoom }, bild.width, bild.height, FENSTER));
  return (
    <div className="zuschneider" data-testid="zuschneider">
      <div className="zuschneider-fenster" style={{ width: FENSTER, height: FENSTER }}>
        <canvas
          ref={leinwand}
          className="zuschneider-bild"
          style={{ width: FENSTER, height: FENSTER }}
          tabIndex={0}
          role="img"
          aria-label={t("profil.eigen.zuschnitt")}
          data-testid="zuschneider-bild"
          {...ziehen}
        />
        <span className="zuschneider-rahmen" aria-hidden="true" />
      </div>
      <label className="zuschneider-zoom">
        <span className="einstellung-name">{t("profil.eigen.zoom")}</span>
        <input
          type="range"
          min={ZOOM_MIN}
          max={ZOOM_MAX}
          step={ZOOMSCHRITT}
          value={lage.zoom}
          data-testid="zuschneider-zoom"
          onChange={(e) => zoome(Number(e.target.value))}
        />
      </label>
      <p className="hinweis">{t("profil.eigen.zuschnittHinweis")}</p>
    </div>
  );
}
