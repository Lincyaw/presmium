#!/bin/sh
# Builds the web page and the slides into ./preview. Usage: tools/build-preview.sh   (Node 24.22.3+ must be active)
set -e
here=$(cd "$(dirname "$0")/.." && pwd)
cd "$here/testing-basics"
node ../node_modules/@lincyaw/presmium/bin/presmium.mjs build . --to web,slides --out "$here/preview"
