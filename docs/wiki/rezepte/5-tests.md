# So lässt du die Tests laufen, lokal und in CI

## Ziel

Du prüfst, ob ein Stand in Ordnung ist, bevor er gespeichert wird. Jeder gespeicherte Stand
besteht alle Tests (Regel 5 in [CLAUDE.md](../../../CLAUDE.md)).

## Dateien

- `app/package.json`: Befehle `pruefen`, `build`, `test:e2e`
- `app/playwright.config.ts`: Einstellungen der Oberflächentests (Handygröße, Chromium, WebKit)
- `app/tests/e2e/*.spec.ts`: Oberflächentests
- `pipeline/tests/`: Tests der Pipeline und des Spiels (pytest)
- `.github/workflows/pruefen.yml`: was GitHub bei jedem Push prüft

## Schritte

1. **App, schnell:** `npm run pruefen` im Ordner `app/`. Das sind Typen (TypeScript), Stil (ESLint
   und Prettier) und alle Komponententests (Vitest).
2. **Oberfläche:** Erst `npm run build`, dann `npm run test:e2e`. Die Tests starten selbst einen
   Vorschau-Server und klicken die gebaute App in Handygröße durch.
3. In der Cloud-Sitzung passt das vorhandene Chromium nicht zur Playwright-Version. Darum nur
   Chromium und mit festem Pfad; den Ordner vorher mit `ls /opt/pw-browsers` nachsehen. WebKit
   läuft nur in GitHub Actions.
4. **Pipeline und Spiel:** `python -m pytest -q` im Hauptordner (sucht in `pipeline/tests`).
   Stil der Pipeline: `ruff check pipeline` und `ruff format --check pipeline`.
5. **Einzelne Datei:** Gib den Pfad mit, das geht viel schneller.
6. **CI:** Jeder Push startet „Prüfen“ mit drei Teilen: Pipeline, App (mit Ink-Übersetzung, Build
   mit Größenbudget, Buch-Fassung ohne Spielcode) und Oberfläche in sieben Jobs (Chromium und
   WebKit). Ergebnis auf GitHub im Reiter „Actions“.

## Prüfen

```bash
cd app
npm run pruefen
npm run build
CHROMIUM_PFAD=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome PLAYWRIGHT_NUR_CHROMIUM=1 npm run test:e2e
npx vitest run src/analyse/k1-zaehlen.test.ts           # eine Datei
npx playwright test tests/e2e/abbildungsnummern.spec.ts # eine Oberflächendatei
cd ..
python -m pytest -q
python -m pytest pipeline/tests/test_abenteuer_feldbelegung.py
```

## Typische Fehler

- `npm run test:e2e` ohne vorheriges `npm run build`: Es läuft gegen einen alten oder fehlenden Bau.
- Falscher Chromium-Pfad: Der Ordner unter `/opt/pw-browsers` wechselt je Umgebung (auch
  `chromium-1194/chrome-linux/chrome` kam vor).
- `npx vitest` findet `src/daten/generiert/` nicht: Einmal `npm run vorbereiten` (steckt auch in
  `npm run pruefen`), das erzeugt die Typen aus den Schemas.
- Stilfehler: `npm run stil:reparieren` formatiert selbst.
- Ein Test der Pipeline überspringt sich: Ihm fehlt die Engine (`cd app && npm ci`), das private
  Paket (`SVGA_PRIVAT`) oder er läuft nur mit `ABENTEUER_SIMULATION=1`.
- Zwei Arbeitskopien testen zugleich: jeder einen eigenen Port mit `PLAYWRIGHT_PORT`.
