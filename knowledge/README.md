# Bestiary data

Source of truth for both applications. The build stops if a file does not match `catalog.json`.

- `monsters/`: 437 stat blocks: 416 monsters and 21 retainers.
- `malice/`: 64 Malice blocks.
- `monster_index.json`: search index.
- `catalog.json`: version, counts and SHA-256 of each file. Generated; do not edit.
- `pdf-manifest.json`: list produced by the PDF export script.

The data comes from [Steel Compendium](https://github.com/SteelCompendium/data-unified), most of it through Steel Cauldron. Draw Steel text is reused under the [DRAW STEEL Creator License](https://www.mcdmproductions.com/draw-steel-creator-license); see the [disclaimer](../DISCLAIMER.md).

After changing a file, follow [data versioning](../docs/data-versioning.md#bestiary).
