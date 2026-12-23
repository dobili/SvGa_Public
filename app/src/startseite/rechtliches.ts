/**
 * Stil für die statischen Seiten Impressum und Datenschutz (Entscheidung 15.10.2026).
 *
 * Rolle im Gesamtbild: Diese Seiten brauchen fast kein Verhalten, nur Schriften und Stil der
 * Startseite. Über dieses kleine Modul bündelt Vite die Stildateien für sie.
 * Seit 8.12.2026 auch für die Spielseite Chessfare (webseiten.css).
 * Seit 22.12.2026 nimmt es in der App aus dem Store Links mit data-nur-webseite weg: Die
 * Startseite bietet App und Spiel kostenlos an, darauf verweisen die Store-Apps nicht (Autor).
 * Abhängigkeiten: Fontsource, ui/stil/basis.css, startseite.css, webseiten.css, pwa/fassung.ts.
 */
import "@fontsource/source-sans-3/latin-400.css";
import "@fontsource/source-sans-3/latin-600.css";
import "@fontsource/source-serif-4/latin-600.css";
import "../ui/stil/basis.css";
import "../ui/stil/ergaenzungen.css";
import "./startseite.css";
import "./webseiten.css";
import { istStoreApp } from "../pwa/fassung";

if (istStoreApp()) {
  document.querySelectorAll("[data-nur-webseite]").forEach((link) => link.remove());
}
