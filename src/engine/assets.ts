import { k } from "./kaplay";

export function loadAssets(): void {
  // Player: 64x64 sheet, 4x4 grid (16x16 frames). Row order: down, left, right, up.
  k.loadSprite("player", "/assets/characters/player.png", {
    sliceX: 4, sliceY: 4,
    anims: {
      "idle-down": 0,
      "walk-down": { from: 0, to: 3, loop: true, speed: 8 },
      "idle-left": 4,
      "walk-left": { from: 4, to: 7, loop: true, speed: 8 },
      "idle-right": 8,
      "walk-right": { from: 8, to: 11, loop: true, speed: 8 },
      "idle-up": 12,
      "walk-up": { from: 12, to: 15, loop: true, speed: 8 },
    },
  });

  // Tilesets — sliceX/sliceY values here are best-effort; if a frame index looks
  // wrong later, count rows/columns in the actual PNG and adjust. These don't
  // need to be perfect at this stage; broken cosmetics don't crash the game.
  k.loadSprite("tiny-town", "/assets/tiles/tiny-town.png", {
    sliceX: 12, sliceY: 11,
  });

  k.loadSprite("tiny-dungeon", "/assets/tiles/tiny-dungeon.png", {
    sliceX: 12, sliceY: 11,
  });

  // Goblin: 170x306 creature tilemap. Use sliceX/sliceY of 10x17 as a guess for
  // 17x17 tiles; tasks 19/20 may need to adjust by inspecting the PNG.
  k.loadSprite("goblin", "/assets/characters/goblin.png", { sliceX: 10, sliceY: 17 });

  k.loadSound("bgm-village", "/assets/audio/bgm-village.ogg");
}
