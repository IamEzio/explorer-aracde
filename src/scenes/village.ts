import { k } from "../engine/kaplay";
import { spawnNpc } from "../npc/npc";
import { VILLAGE_NPCS } from "../npc/placements";
import { playBgm } from "../audio";

// Legend:
//   #  wall / tree boundary
//   .  grass walkable
//   o  office district door
//   t  trophy hall door
//   c  cafe & reading nook door
//   w  workshop door
//   e  education door
//   T  tree cluster (hides cave entrance area, added in Task 17)
//   C  hidden cave entrance (below tree cluster, goes to "cave" scene)
//   p  player spawn (rendered as grass; player added in Task 7)
const MAP = [
  "########################",
  "#......................#",
  "#..o........t..........#",
  "#......................#",
  "#......................#",
  "#..............T.T.....#",
  "#...........p..........#",
  "#..............T.T.....#",
  "#................C.....#",
  "#......................#",
  "#..w........e..........#",
  "#......................#",
  "#..........c...........#",
  "#......................#",
  "########################",
];

const TILE = 16;

export function registerVillageScene(): void {
  k.scene("village", () => {
    playBgm("bgm-village");

    k.addLevel(MAP, {
      tileWidth: TILE,
      tileHeight: TILE,
      tiles: {
        "#": () => [
          k.sprite("tiny-town", { frame: 5 }),     // tree/wall frame
          k.area(),
          k.body({ isStatic: true }),
        ],
        ".": () => [k.sprite("tiny-town", { frame: 0 })], // grass
        "T": () => [
          k.sprite("tiny-town", { frame: 5 }),
          k.area(),
          k.body({ isStatic: true }),
          "tree-cluster",
        ],
        "o": () => [k.sprite("tiny-town", { frame: 60 }), k.area(), "door", { to: "office" }],
        "t": () => [k.sprite("tiny-town", { frame: 60 }), k.area(), "door", { to: "trophy" }],
        "c": () => [k.sprite("tiny-town", { frame: 60 }), k.area(), "door", { to: "cafe" }],
        "w": () => [k.sprite("tiny-town", { frame: 60 }), k.area(), "door", { to: "workshop" }],
        "e": () => [k.sprite("tiny-town", { frame: 60 }), k.area(), "door", { to: "education" }],
        "C": () => [k.sprite("tiny-dungeon", { frame: 30 }), k.area(), "door", { to: "cave" }],
        "p": () => [k.sprite("tiny-town", { frame: 0 })],   // grass under spawn
      },
    });

    k.add([
      k.text("Village", { size: 8 }),
      k.pos(8, 8),
      k.fixed(),
    ]);

    // Player spawn (find "p" tile coordinate in MAP)
    let spawn = { x: 0, y: 0 };
    MAP.forEach((row, y) => {
      const x = row.indexOf("p");
      if (x !== -1) spawn = { x: x * TILE, y: y * TILE };
    });

    const player = k.add([
      k.sprite("player", { anim: "idle-down" }),
      k.pos(spawn.x, spawn.y),
      k.area({ shape: new k.Rect(k.vec2(0, 0), 12, 14) }),
      k.body(),
      k.anchor("top"),
      "player",
    ]);

    const SPEED = 80;
    let facing: "up" | "down" | "left" | "right" = "down";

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

    player.onCollide("door", (door) => {
      const to = (door as { to?: string }).to;
      if (to) k.go(to);
    });

    VILLAGE_NPCS.forEach((p) => spawnNpc(p.id, p.x, p.y));
  });
}
