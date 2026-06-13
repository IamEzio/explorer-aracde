import { k } from "../engine/kaplay";
import { spawnNpc } from "../npc/npc";
import { VILLAGE_NPCS } from "../npc/placements";
import { playBgm } from "../audio";
import { closeDialogue, isDialogueOpen, justClosedDialogue } from "../dialogue/box";
import { AREAS } from "../content";
import { showAreaPrompt, hideAreaPrompt, activeAreaKey } from "../ui/area-prompt";
import { setControlsDefault } from "../ui/controls-help";
import { hideHealthBars } from "../ui/health-bars";
import { showToast } from "../ui/toast";

// ─────────────────────────────────────────────────────────────────────────────
// Glyph Legend (village)
//   .  grass (walkable)
//   -  road / path (walkable, connects every building entrance)
//   p  player spawn (rendered as grass)
//   T  tree (impassable)              — scattered as accents along edges
//   b  bush (walkable decoration)     — sprinkled across grass for liveliness
//
//   Border:
//     #  horizontal border (top/bottom edges)
//     $  vertical border   (left/right edges)
//     1 2 3 4  corner tiles — NW, NE, SW, SE
//
//   Building tiles (3-wide × 3-tall house, door at center-bottom):
//     {  R  }   ← roof:  top-left, top-mid, top-right
//     [  r  ]   ← mid:   wall-left, mid-window, wall-right
//     A  d  C   ← base:  bottom-left, DOOR, bottom-right    (d = o/t/c/w/e)
//
//   Doors (and what they lead to):
//     o → office
//     t → trophy
//     c → cafe
//     w → workshop
//     e → education
//     P  path tile leading east → wilderness
//
// Layout notes:
//   • Office and trophy houses sit flush with the top border — their roof
//     row (row 0) intentionally overlaps the north fence, since there's no
//     space above for a separate roof row.
//   • Road network: row 3 (front of office/trophy) ↔ col 7 trunk ↔
//     row 11 (workshop front) and row 13 (cafe / education front). Every
//     building's exit tile lands the player directly on the road.
//   • Decorations (T trees, b bushes) sit only on grass — never on the road
//     or in front of a door — so they're never in the player's way.
// ─────────────────────────────────────────────────────────────────────────────

const TILE = 16;

const MAP = [
  "1#{R}######{R}#########2",  // top border; roofs overlap fence: office (2-4), trophy (11-13)
  "$.[r]*...b.[r].T...T.b.$",  // office + trophy mid walls; bushes + trees in gaps
  "$.AoC*...l.AaC.f*f.....$",  // office door @3, trophy door @12
  "$.------------..T.^.*..$",  // road: front-yard for office + trophy
  "$..*...-.....*.^..t...*$",  // road trunk @ col 7; decor either side
  "$^..*..-..*....t***...*$",  // existing trees (15,17) flanked by bushes
  "$t.....-..*.p..^.**....$",  // player spawn row
  "$..**..-.......t.T..T.<P", // existing trees + new tree near wilderness exit
  "$*{R}..-.*......fff*.T.$",  // workshop roof + trunk; bushes east, tree right edge
  "$*[r]b.-..............*$",  // workshop mid + trunk
  "$.AwCb.-..{R}*...*x/y*.$", // workshop door @3; cafe roof (10-12), education roof (18-20)
  "$.------*.[r]*^.*.u|v.b$", // road: workshop front-yard → trunk; cafe + edu mid walls
  "$*z....-z.AcC.t.l.AeC.^$", // trunk continues; cafe door @11, edu door @19; tree between
  "$b.f*..--------------*t$", // south road; bottom-left bushes, bottom-right tree
  "3######################4",
];

// Glyph → target scene mapping for proximity check
const DOORS: Record<string, string> = {
  o: "office",
  a: "trophy",
  c: "cafe",
  w: "workshop",
  e: "education",
  P: "wilderness",
};

export function registerVillageScene(): void {
  k.scene("village", (entry?: string) => {
    playBgm("bgm-village");
    setControlsDefault();
    hideHealthBars();

    // Healers' welcome after dying in the boss fight
    if (entry === "fainted") {
      showToast("You fainted at the battle. Our healers brought you here.");
    }

    // Grass background — single rect under the map. Matches the tiny-town
    // grass-floor tile (frame 0 is a solid rgb(132,198,105)), so any gap
    // between tile sprites blends into the same green instead of showing
    // the page background.
    k.add([
      k.rect(24 * TILE, 15 * TILE),
      k.color(132, 198, 105),
      k.pos(0, 0),
      k.z(-100),
    ]);

    k.addLevel(MAP, {
      tileWidth: TILE,
      tileHeight: TILE,
      tiles: {
        "#": () => [k.sprite("tiny-town", { frame: 45 }), k.area(), k.body({ isStatic: true })],
        "$": () => [k.sprite("tiny-town", { frame: 58 }), k.area(), k.body({ isStatic: true })],
        "1": () => [k.sprite("tiny-town", { frame: 44 }), k.area(), k.body({ isStatic: true })],
        "2": () => [k.sprite("tiny-town", { frame: 46 }), k.area(), k.body({ isStatic: true })],
        "3": () => [k.sprite("tiny-town", { frame: 68 }), k.area(), k.body({ isStatic: true })],
        "4": () => [k.sprite("tiny-town", { frame: 70 }), k.area(), k.body({ isStatic: true })],
        ".": () => [k.sprite("tiny-town", { frame: 0 })],
        // Road tiles are walkable (no k.body) — the player can stand and walk on them.
        "-": () => [k.sprite("tiny-town", { frame: 43 })],
        "T": () => [k.sprite("tiny-town", { frame: 28 }), k.area(), k.body({ isStatic: true }), "tree-cluster"],
        "t": () => [k.sprite("tiny-town", { frame: 16 }), k.area(), k.body({ isStatic: true }), "tree-cluster"],
        "^": () => [k.sprite("tiny-town", { frame: 4 }), k.area(), k.body({ isStatic: true }), "tree-cluster"],
        // Decorative bush — walkable (no k.body), purely cosmetic.
        "b": () => [k.sprite("tiny-town", { frame: 17 })],
        "*": () => [k.sprite("tiny-town", { frame: 1  })],
        "z": () => [k.sprite("tiny-town", { frame: 57  })],
        "<": () => [k.sprite("tiny-town", { frame: 24  })],
        "l": () => [k.sprite("tiny-town", { frame: 83  })],
        "f": () => [k.sprite("tiny-town", { frame: 2 })],
        // Doors are now barriers (k.body) — player can't walk through; SPACE near a door enters.
        "o": () => [k.sprite("tiny-town", { frame: 85 }), k.area(), k.body({ isStatic: true })],
        "a": () => [k.sprite("tiny-town", { frame: 85 }), k.area(), k.body({ isStatic: true })],
        "c": () => [k.sprite("tiny-town", { frame: 85 }), k.area(), k.body({ isStatic: true })],
        "w": () => [k.sprite("tiny-town", { frame: 85 }), k.area(), k.body({ isStatic: true })],
        "e": () => [k.sprite("tiny-town", { frame: 85 }), k.area(), k.body({ isStatic: true })],
        "A": () => [k.sprite("tiny-town", { frame: 72 }), k.area(), k.body({ isStatic: true })],
        "C": () => [k.sprite("tiny-town", { frame: 75 }), k.area(), k.body({ isStatic: true })],
        "R": () => [k.sprite("tiny-town", { frame: 49 }), k.area(), k.body({ isStatic: true })],
        "{": () => [k.sprite("tiny-town", { frame: 48 }), k.area(), k.body({ isStatic: true })],
        "}": () => [k.sprite("tiny-town", { frame: 50 }), k.area(), k.body({ isStatic: true })],
        "r": () => [k.sprite("tiny-town", { frame: 63 }), k.area(), k.body({ isStatic: true })],
        "[": () => [k.sprite("tiny-town", { frame: 60 }), k.area(), k.body({ isStatic: true })],
        "]": () => [k.sprite("tiny-town", { frame: 62 }), k.area(), k.body({ isStatic: true })],
        "x": () => [k.sprite("tiny-town", { frame: 52 }), k.area(), k.body({ isStatic: true })],
        "y": () => [k.sprite("tiny-town", { frame: 54 }), k.area(), k.body({ isStatic: true })],
        "/": () => [k.sprite("tiny-town", { frame: 53 }), k.area(), k.body({ isStatic: true })],
        "u": () => [k.sprite("tiny-town", { frame: 64 }), k.area(), k.body({ isStatic: true })],
        "v": () => [k.sprite("tiny-town", { frame: 66 }), k.area(), k.body({ isStatic: true })],
        "|": () => [k.sprite("tiny-town", { frame: 67 }), k.area(), k.body({ isStatic: true })],
        "p": () => [k.sprite("tiny-town", { frame: 0 })], // grass under spawn
        "P": () => [k.sprite("tiny-town", { frame: 25 }), k.area(), k.body({ isStatic: true })],
      },
    });

    k.add([
      k.text("Anshuman's World", { size: 8 }),
      k.pos(8, 8),
      k.fixed(),
    ]);



    // Where the player spawns depends on where they came from. Default is
    // the "p" tile (fresh entry from title, or after fainting). Returning
    // from an area lands them one tile outside the door they came through.
    const DOOR_GLYPH: Record<string, string> = {
      office: "o",
      trophy: "t",
      cafe: "c",
      workshop: "w",
      education: "e",
      wilderness: "P",
    };

    let spawn = { x: 0, y: 0 };
    let entryFacing: "up" | "down" | "left" | "right" = "down";
    const glyph = entry ? DOOR_GLYPH[entry] : undefined;
    if (glyph) {
      // Find the door tile and spawn one tile outside it.
      outer: for (let r = 0; r < MAP.length; r++) {
        const c = MAP[r].indexOf(glyph);
        if (c !== -1) {
          if (entry === "wilderness") {
            // P sits on the east border — spawn one tile west, facing left.
            spawn = { x: (c - 1) * TILE, y: r * TILE };
            entryFacing = "left";
          } else {
            // Building doors — spawn one tile south, facing down.
            spawn = { x: c * TILE, y: (r + 1) * TILE };
            entryFacing = "down";
          }
          break outer;
        }
      }
    } else {
      // Default / "fainted" — spawn at the "p" tile.
      for (let r = 0; r < MAP.length; r++) {
        const c = MAP[r].indexOf("p");
        if (c !== -1) { spawn = { x: c * TILE, y: r * TILE }; break; }
      }
    }

    const player = k.add([
      k.sprite("player", { anim: `idle-${entryFacing}` }),
      k.pos(spawn.x, spawn.y),
      k.area({ shape: new k.Rect(k.vec2(0, 0), 12, 14) }),
      k.body(),
      k.anchor("top"),
      "player",
    ]);

    const SPEED = 80;
    let facing: "up" | "down" | "left" | "right" = entryFacing;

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

      // Door proximity prompt — scan MAP directly (more reliable than k.get tags)
      let nearest: { dist: number; to: string } | null = null;
      const px = player.pos.x;
      const py = player.pos.y;
      for (let r = 0; r < MAP.length; r++) {
        const row = MAP[r];
        for (let c = 0; c < row.length; c++) {
          const to = DOORS[row[c]];
          if (!to) continue;
          const dx = c * TILE - px;
          const dy = r * TILE - py;
          const dd = Math.sqrt(dx * dx + dy * dy);
          if (dd < 32 && (!nearest || dd < nearest.dist)) {
            nearest = { dist: dd, to };
          }
        }
      }
      if (nearest) {
        const info = AREAS[nearest.to] ?? { name: nearest.to, description: "" };
        showAreaPrompt(nearest.to, info, "enter");
      } else if (activeAreaKey() !== null) {
        hideAreaPrompt();
      }

      // SPACE to enter area. Uses k.isKeyPressed so the mobile A-button
      // patch in mobile-controls.ts also triggers this. Skips if dialogue
      // is open or just closed (so the close-press doesn't transit too).
      if (
        !isDialogueOpen() &&
        !justClosedDialogue() &&
        k.isKeyPressed("space") &&
        activeAreaKey()
      ) {
        const key = activeAreaKey()!;
        hideAreaPrompt();
        closeDialogue();
        k.go(key);
      }
    });

    VILLAGE_NPCS.forEach((p) => spawnNpc(p.id, p.x, p.y));
  });
}
