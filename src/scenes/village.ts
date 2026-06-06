import { k } from "../engine/kaplay";

// Legend:
//   #  wall / tree boundary
//   .  grass walkable
//   o  office district door
//   t  trophy hall door
//   c  cafe & reading nook door
//   w  workshop door
//   e  education door
//   T  tree cluster (hides cave entrance area, added in Task 17)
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
  "#......................#",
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
        "p": () => [k.sprite("tiny-town", { frame: 0 })],   // grass under spawn
      },
    });

    k.add([
      k.text("Village", { size: 8 }),
      k.pos(8, 8),
      k.fixed(),
    ]);
  });
}
