#!/bin/bash
set -euo pipefail
# Always work in apps/monster-manual, since this script deletes folders.
cd "$(dirname "${BASH_SOURCE[0]}")/.."

# Clone monsters list from draw-steel Foundry module on Github.

OUTPUT_PATH="data/monsters-original"

echo "🔄 Cloning monster data from Steel Compendium bestiary..."
git clone https://github.com/SteelCompendium/data-bestiary-json
rm -rf "$OUTPUT_PATH"
mkdir -p "$OUTPUT_PATH"
mv data-bestiary-json/Monsters/* "$OUTPUT_PATH"
rm -rf data-bestiary-json

echo "✅ Monster data clone complete!"