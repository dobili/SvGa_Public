#!/usr/bin/env bash
# Baut Fairy-Stockfish einkernig nach WebAssembly (ohne Threads, ohne SharedArrayBuffer), für die
# Schachvarianten des Schach-Abenteuers (docs/spiel/10_Sprueche_Schauplaetze_Varianten.md 3a).
# Grund: Das npm-Paket fairy-stockfish-nnue.wasm braucht Threads und damit Cross-Origin-Isolation,
# die GitHub Pages nicht setzt (Entscheidung 13.10.2026: keine COOP/COEP-Kopfzeilen).
# Voraussetzung: emsdk (source emsdk_env.sh), git, node. Aufruf: werkzeuge/fairy_einkernig/bauen.sh
# Ergebnis: app/engine-quelle/fairy-stockfish-einkernig.{js,wasm} (die App legt sie mit Fassung im
# Namen nach public/engine-varianten/, skripte/kopiere-variantenengine.mjs) und Lizenztexte.
set -euo pipefail
HIER="$(cd "$(dirname "$0")" && pwd)"
ZIEL="$HIER/../../app/public/engine-varianten"
QUELLZIEL="$HIER/../../app/engine-quelle"
QUELLE="${FAIRY_QUELLE:-/tmp/fairy-stockfish.wasm}"
STAND=718ebc6801702408f6650598cc52bcf87946696c   # fairy-stockfish/fairy-stockfish.wasm, Zweig nnue
if [ ! -d "$QUELLE/.git" ]; then git clone https://github.com/fairy-stockfish/fairy-stockfish.wasm.git "$QUELLE"; fi
git -C "$QUELLE" fetch -q origin "$STAND" || true
git -C "$QUELLE" checkout -q -f "$STAND"
git -C "$QUELLE" apply "$HIER/einkernig.patch"
( cd "$QUELLE/src" && make build ARCH=wasm nnue=no largeboards=no COMP=em++ -j"$(nproc)" )
mkdir -p "$ZIEL" "$QUELLZIEL"
cat "$QUELLE/src/stockfish.js" "$HIER/worker-ende.js" > "$QUELLZIEL/fairy-stockfish-einkernig.js"
cp "$QUELLE/src/stockfish.wasm" "$QUELLZIEL/fairy-stockfish-einkernig.wasm"
cp "$QUELLE/Copying.txt" "$ZIEL/LIZENZ-fairy-stockfish.txt"
cp "$QUELLE/AUTHORS" "$ZIEL/AUTOREN-fairy-stockfish.txt"
git -C "$QUELLE" checkout -q -f "$STAND"
echo "fertig: $ZIEL"
