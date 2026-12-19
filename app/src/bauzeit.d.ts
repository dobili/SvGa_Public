/**
 * Konstanten, die Vite beim Bauen einsetzt (vite.config.ts, `define`).
 *
 * Rolle im Gesamtbild: `__VEROEFFENTLICHUNG__` ist true, wenn mit VEROEFFENTLICHUNG=1 gebaut wird
 * (Fassung für die Leser ab 1.0, AP 17). Dann fehlen die Aufgabenseite des Autors und die
 * englische Vorschau; als feste Zahl im Code entfernt der Bundler die Teile ganz.
 * Abhängigkeiten: keine.
 */
declare const __VEROEFFENTLICHUNG__: boolean;
/**
 * Die Fassung, die ohne Angabe in Adresse, Tab und Verweis gilt (pwa/fassung.ts): „voll“ im
 * gewöhnlichen Bau, „spiel“ im Bau der eigenen Spielseite Chessfare (APP_FASSUNG=spiel, npm-Skript
 * build:chessfare, docs/spiel/CHESSFARE_WEB.md, Wunsch des Autors 3.12.2026).
 */
declare const __STANDARDFASSUNG__: "voll" | "buch" | "spiel";
/**
 * true, wenn die Leiste den Reiter „Abenteuer“ nicht zeigt: nur in der Leserfassung
 * (VEROEFFENTLICHUNG=1). Auf main und beta ist er sichtbar (Wunsch des Autors, 19.12.2026).
 */
declare const __ABENTEUERREITER_VERBORGEN__: boolean;
