/**
 * Diagramm im Wiki des Dashboards: ein Codeblock „```mermaid“ als Bild (Wunsch des Autors,
 * 20.12.2026: Aufbau, Weg einer Spielszene und Freigabe als Bilder statt nur als Text).
 *
 * Rolle im Gesamtbild: Markdown.tsx zeigt Codeblöcke; ist die Sprache „mermaid“, kommt dieser
 * Baustein. Die Bibliothek mermaid (MIT, docs/LIZENZEN.md) ist groß und wird deshalb erst geladen,
 * wenn eine Seite ein Diagramm enthält, und nur im Dashboard: Ihre Bausteine kommen nicht in den
 * Offline-Speicher der Leser (vite.config.ts, adminbausteine). Gelingt das Zeichnen nicht, steht
 * der Text des Diagramms da wie ein gewöhnlicher Codeblock.
 * Sicherheit: mermaid läuft mit securityLevel „strict“ (bereinigt das erzeugte SVG); die Quellen
 * sind ohnehin die eigenen Dateien aus docs/.
 * Abhängigkeiten: mermaid (nur dynamisch geladen).
 */
import { useEffect, useId, useState } from "react";

/** Zeichnet den Text mit mermaid; liefert das SVG als Text. */
async function zeichne(kennung: string, text: string): Promise<string> {
  const { default: mermaid } = await import("mermaid");
  const dunkel = window.matchMedia("(prefers-color-scheme: dark)").matches;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: dunkel ? "dark" : "default",
  });
  const { svg } = await mermaid.render(kennung, text);
  return svg;
}

/** Ein Diagramm; bis es gezeichnet ist (oder wenn es scheitert) der Text. */
export function Diagramm({ text }: { text: string }) {
  const kennung = `diagramm-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [svg, setzeSvg] = useState<string | null>(null);
  useEffect(() => {
    let aktiv = true;
    zeichne(kennung, text)
      .then((ergebnis) => {
        if (aktiv) setzeSvg(ergebnis);
      })
      .catch((grund: unknown) => console.warn("Diagramm nicht gezeichnet:", grund));
    return () => {
      aktiv = false;
    };
  }, [kennung, text]);
  if (svg === null) return <pre className="admin-code">{text}</pre>;
  // Das SVG kommt von mermaid mit securityLevel „strict“ (bereinigt), nicht aus Lesertext.
  return (
    <div
      className="admin-diagramm"
      data-testid="wiki-diagramm"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
