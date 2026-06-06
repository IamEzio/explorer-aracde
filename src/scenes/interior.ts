import { k } from "../engine/kaplay";
import { spawnNpc } from "../npc/npc";
import { INTERIOR_NPCS } from "../npc/placements";

const TILE = 16;

// Small generic interior, 12x8 tiles. # = wall, . = floor, x = exit (door back to village).
const INTERIOR_MAP = [
  "############",
  "#..........#",
  "#..........#",
  "#..........#",
  "#..........#",
  "#..........#",
  "#..........#",
  "#####xx#####",
];

export function registerInteriorScenes(): void {
  Object.keys(INTERIOR_NPCS).forEach((sceneName) => {
    k.scene(sceneName, () => {
      k.addLevel(INTERIOR_MAP, {
        tileWidth: TILE,
        tileHeight: TILE,
        tiles: {
          "#": () => [
            k.sprite("tiny-dungeon", { frame: 5 }),
            k.area(),
            k.body({ isStatic: true }),
          ],
          ".": () => [k.sprite("tiny-dungeon", { frame: 0 })],
          "x": () => [
            k.sprite("tiny-dungeon", { frame: 60 }),
            k.area(),
            "exit",
          ],
        },
      });

      // Player spawn near the exit tile (so re-entry is forgiving)
      const player = k.add([
        k.sprite("player", { anim: "idle-up" }),
        k.pos(5 * TILE, 6 * TILE),
        k.area({ shape: new k.Rect(k.vec2(0, 0), 12, 14) }),
        k.body(),
        k.anchor("top"),
        "player",
      ]);

      const SPEED = 80;
      let facing: "up" | "down" | "left" | "right" = "up";

      k.onUpdate(() => {
        const dir = k.vec2(0, 0);
        if (k.isKeyDown("left") || k.isKeyDown("a")) { dir.x -= 1; facing = "left"; }
        if (k.isKeyDown("right") || k.isKeyDown("d")) { dir.x += 1; facing = "right"; }
        if (k.isKeyDown("up") || k.isKeyDown("w")) { dir.y -= 1; facing = "up"; }
        if (k.isKeyDown("down") || k.isKeyDown("s")) { dir.y += 1; facing = "down"; }
        if (dir.x !== 0 || dir.y !== 0) {
          player.move(dir.unit().scale(SPEED));
          const anim = `walk-${facing}`;
          if (player.getCurAnim()?.name !== anim) player.play(anim);
        } else {
          const anim = `idle-${facing}`;
          if (player.getCurAnim()?.name !== anim) player.play(anim);
        }
        k.camPos(player.pos);
      });

      // Exit on stepping onto exit tile — returns to village
      player.onCollide("exit", () => k.go("village"));

      INTERIOR_NPCS[sceneName].forEach((p) => spawnNpc(p.id, p.x, p.y));

      k.add([k.text(sceneName, { size: 8 }), k.pos(8, 8), k.fixed()]);
    });
  });
}
