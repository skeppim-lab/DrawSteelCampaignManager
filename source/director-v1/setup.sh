#!/usr/bin/env bash
# Crea ~/proyectosIa2027/dnd, inicializa git y sube a GitHub (requiere gh autenticado).
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"
DEST="$HOME/proyectosIa2027/dnd"
mkdir -p "$DEST"
[ "$SRC" != "$DEST" ] && cp -r "$SRC/index.html" "$SRC/README.md" "$SRC/setup.sh" "$SRC/tests" "$DEST"/
cd "$DEST"
[ -d .git ] || git init -b main
git add .
git commit -m "Forja del Director: panel Draw Steel" || true
gh repo create dnd-drawsteel-director --public --source=. --remote=origin --push
echo "Listo: $DEST"
