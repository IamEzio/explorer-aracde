# Asset Provenance

All assets are public domain (CC0). Listed for record-keeping; no attribution required by license.

| File(s) | Source | License | URL |
|---|---|---|---|
| tiles/tiny-town.png | Kenney Tiny Town | CC0 | https://kenney.nl/assets/tiny-town |
| tiles/tiny-dungeon.png | Kenney Tiny Dungeon | CC0 | https://kenney.nl/assets/tiny-dungeon |
| tiles/roguelike-sheet.png, tiles/roguelike-sheet-magenta.png | Kenney Roguelike/RPG Pack | CC0 | https://kenney.nl/assets/roguelike-rpg-pack |
| characters/player.png, characters/npc-*.png | OpenGameArt Top Down Adventure Assets | CC0 | https://opengameart.org/content/top-down-adventure-assets |
| characters/goblin.png | OpenGameArt Tiny Creatures (clintbellanger) — creature tilemap used as boss sprite sheet | CC0 | https://opengameart.org/content/tiny-creatures |
| ui/panel-beige.png, ui/panel-blue.png | Kenney UI Pack RPG Expansion | CC0 | https://kenney.nl/assets/ui-pack-rpg-expansion |
| audio/bgm-village.ogg | OpenGameArt 15 Melodic RPG Chiptunes (track 03: Town) | CC0 | https://opengameart.org/content/15-melodic-rpg-chiptunes |

## Notes

- All assets were downloaded from their canonical sources on 2026-06-06.
- The Kenney packs' original versioned download URLs (as specified in the initial plan) had rotated;
  current URLs were scraped from each asset's landing page.
- `characters/goblin.png` is the full Tiny Creatures tilemap — individual frames can be extracted
  by the KaPlay sprite factory using frame offsets. Pick any goblin-like tile from the sheet.
- `characters/player.png` is a 64×64 (4-column × 4-row) sprite sheet composited from the OGA
  pack's hero1–hero15 individual frames (each 16×16). Layout: row 0 = walk-down (hero1–4),
  row 1 = walk-left (hero5–8), row 2 = walk-right (hero9–12), row 3 = walk-up (hero13–15,
  hero15 duplicated to fill the 4th slot). Load with KaPlay `sliceX: 4, sliceY: 4`.
- The tile maps from Kenney Tiny Town and Tiny Dungeon use individual 16×16 tiles packed into
  a single tilemap PNG — use with KaPlay's `loadSpriteAtlas` or a tile index lookup.
