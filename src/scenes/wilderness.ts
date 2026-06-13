import { k } from "../engine/kaplay";
import { spawnNpc } from "../npc/npc";
import { WILDERNESS_NPCS } from "../npc/placements";
import { AREAS } from "../content";
import { showAreaPrompt, hideAreaPrompt, activeAreaKey } from "../ui/area-prompt";
import { closeDialogue, isDialogueOpen, justClosedDialogue } from "../dialogue/box";
import { setControlsDefault } from "../ui/controls-help";
import { hideHealthBars } from "../ui/health-bars";

// ─────────────────────────────────────────────────────────────────────────────
// Wilderness: a real 3×3-cell maze.
//
// Cell grid (rows × cols):
//
//   [A NW] | [B N ] | [C NE — CAVE]      ← cave hidden here, NOT SE
//   ───────┼────────┼─────────────
//   [D W ] | [E M ] | [F E — dead end]   ← player enters in D (west)
//   ───────┼────────┼─────────────
//   [G SW ] | [H S ] | [I SE — visible but unreachable]
//
// Real path:  D → A → B → C   (north-east arc)
// Decoys:     D → E → F  (dead end)
//             D → E → H  (dead end)
//             D → G → H  (dead end)
//
// First-instinct trap: walking east from entry hits a wall; the gap to E
// is closer than the gap going north to A, so most players try east first.
// The cave is also at the NORTH (row 2), not the south — most players
// associate "cave" with bottom-of-map.
//
// Glyph Legend (wilderness)
//   .  grass (walkable, no entity)
//   ,  flower grass (walkable, no entity)
//   T  decorative tree (sprite only, no collider)
//   t  maze wall tree (sprite + collider)
//   b  bush (sprite + collider)
//   ~  water (sprite + collider)
//   #  horizontal border wall (top/bottom edges)
//   $  vertical border wall (left/right edges)
//   1  border corner — top-left
//   2  border corner — top-right
//   3  border corner — bottom-left
//   4  border corner — bottom-right
//   x  exit back to village (west edge, row 15)
//   X  cave entrance (row 2, col 40 — NE corner)
//
// Map is fully static (laid out below) — same format as village.ts. The greedy
// rect-merger at scene init builds physics bodies from the solid glyphs.
// ─────────────────────────────────────────────────────────────────────────────

const W = 48;
const H = 30;
const TILE = 16;

const MAP = [
  "1##############################################2",
  "$..............t...............t...............$",
  "$...........T..t...............t.......,X......$",
  "$....b......b..t..tttttttttt...t...T.,.........$",
  "$..............t.....,......T..t...,...........$",
  "$..................,.................T.........$",
  "$..b........T....,......~~~~~~...tttt..........$",
  "$......b.......t........~~~~~~.t...T........,..$",
  "$..............t...............t..........,....$",
  "$ttttttt..ttttttttttttttttttttttttttttttttttttt$",
  "$..............t.T......,......t...............$",
  "$.......,......t......t........t...T...........$",
  "$..b..,........t......t.....T..t...............$",
  "$...,...b.............t........t............T..$",
  "$..........b..........t........ttttttttttttttt.$",
  "x..............t......t......,.................$",
  "$.....b......,.t...........,..........~~~~.....$",
  "$....T.....,...t.ttttt.........t......~~~~.....$",
  "$........,.....t...............t...............$",
  "$ttttttttttttt..tttttttttt..ttttttttttttttttttt$",
  "$..............t.......T.......t..,............$",
  "$..............t..,.t..........t,..............$",
  "$..tttttttt....t,...t..........t....T....T.....$",
  "$.....t.......,t....t..........t...............$",
  "$.....t........t....t....b.....t.........,.....$",
  "$.....t.............t..........t......T,...T...$",
  "$....Tt................,...b...t.....,.........$",
  "$..............t.....,......T..t....T.....T....$",
  "$..............t...............t...............$",
  "3##############################################4",
];

export function registerWildernessScene(): void {
  k.scene("wilderness", (from?: string) => {
    setControlsDefault();
    hideHealthBars();
    // Spawn point depends on where the player came from.
    //   default / from village → west entry at row 15
    //   "from-cave"            → just outside the cave in cell C (NE corner)
    const spawnCol = from === "from-cave" ? 40 : 2;
    const spawnRow = from === "from-cave" ? 5 : 15;
    // Grass background — single rect under the map (cheap)
    k.add([
      k.rect(W * TILE, H * TILE),
      k.color(76, 142, 64),
      k.pos(0, 0),
      k.z(-100),
    ]);

    // Tile rendering: sprite-only, no per-tile colliders. With ~340 barrier
    // tiles, having a body on each one made every physics step iterate
    // hundreds of static bodies, causing the "lanky" feel during movement.
    // Below we add a small number of MERGED rect colliders that cover the
    // same area in 40-ish bodies instead of 340.
    //
    // Frame indices align with village.ts:
    //   #=45 (h-border), $=58 (v-border), 1/2/3/4=44/46/68/70 (corners),
    //   T/t=28 (tree), b=29 (bush), ~=9 (water), x=60 (path/door), X=30 (cave).
    k.addLevel(MAP, {
      tileWidth: TILE,
      tileHeight: TILE,
      tiles: {
        ".": () => [],
        ",": () => [],
        "T": () => [k.sprite("tiny-town", { frame: 28 })],
        "t": () => [k.sprite("tiny-town", { frame: 28 })],
        "#": () => [k.sprite("tiny-town", { frame: 45 })],
        "$": () => [k.sprite("tiny-town", { frame: 58 })],
        "1": () => [k.sprite("tiny-town", { frame: 44 })],
        "2": () => [k.sprite("tiny-town", { frame: 46 })],
        "3": () => [k.sprite("tiny-town", { frame: 68 })],
        "4": () => [k.sprite("tiny-town", { frame: 70 })],
        "b": () => [k.sprite("tiny-town", { frame: 6 })],
        "~": () => [k.sprite("tiny-town", { frame: 9 })],
        "x": () => [k.sprite("tiny-town", { frame: 60 })],
        "X": () => [k.sprite("tiny-dungeon", { frame: 30 })],
      },
    });

    // Greedy maximal-rectangle merge over the solid tiles. For each
    // unprocessed solid cell we extend right as far as possible, then down
    // while every row in that band is still solid. The result covers every
    // barrier tile with one big static body per rectangle.
    //
    // Border glyphs `#` / `$` / `1` / `2` / `3` / `4` are all solid so the
    // outer frame remains impassable. `x` (village exit) is also solid —
    // SPACE near it leaves; it's intentionally a barrier so the player
    // can't slip out without confirming.
    const SOLID = new Set(["#", "$", "1", "2", "3", "4", "t", "b", "~", "x", "X"]);
    const processed: boolean[][] = Array.from({ length: H }, () => new Array(W).fill(false));
    for (let r = 0; r < H; r++) {
      const row = MAP[r];
      for (let c = 0; c < W; c++) {
        if (processed[r][c] || !SOLID.has(row[c])) continue;

        // Greedy width
        let width = 0;
        while (c + width < W && SOLID.has(MAP[r][c + width]) && !processed[r][c + width]) {
          width++;
        }

        // Greedy height: every row in [r, r+height) must be solid for the full width
        let height = 1;
        while (r + height < H) {
          let ok = true;
          for (let dc = 0; dc < width; dc++) {
            if (!SOLID.has(MAP[r + height][c + dc]) || processed[r + height][c + dc]) {
              ok = false; break;
            }
          }
          if (!ok) break;
          height++;
        }

        // Mark all cells in the rect as processed
        for (let dr = 0; dr < height; dr++) {
          for (let dc = 0; dc < width; dc++) {
            processed[r + dr][c + dc] = true;
          }
        }

        // One static body for the whole rect — no sprite (the tile sprites
        // above already provide the visual).
        k.add([
          k.pos(c * TILE, r * TILE),
          k.area({ shape: new k.Rect(k.vec2(0, 0), width * TILE, height * TILE) }),
          k.body({ isStatic: true }),
        ]);
      }
    }

    // Player spawn — position depends on entry source (see above)
    const player = k.add([
      k.sprite("player", { anim: from === "from-cave" ? "idle-down" : "idle-right" }),
      k.pos(spawnCol * TILE, spawnRow * TILE),
      k.area({ shape: new k.Rect(k.vec2(0, 0), 12, 14) }),
      k.body(),
      k.anchor("top"),
      "player",
    ]);

    const SPEED = 80;
    let facing: "up" | "down" | "left" | "right" = from === "from-cave" ? "down" : "right";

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

      // Door proximity — only scan cells within ~3 tiles of the player.
      // (Scanning the whole 48×30 MAP every frame contributed to "lanky"
      // movement on top of the wilderness's already-heavy collider count.)
      let nearest: { dist: number; to: string } | null = null;
      const px = player.pos.x;
      const py = player.pos.y;
      const playerCol = Math.floor(px / TILE);
      const playerRow = Math.floor(py / TILE);
      const RADIUS = 3;
      const r0 = Math.max(0, playerRow - RADIUS);
      const r1 = Math.min(MAP.length - 1, playerRow + RADIUS);
      const c0 = Math.max(0, playerCol - RADIUS);
      for (let r = r0; r <= r1; r++) {
        const row = MAP[r];
        const c1 = Math.min(row.length - 1, playerCol + RADIUS);
        for (let c = c0; c <= c1; c++) {
          const ch = row[c];
          const to = ch === "x" ? "village" : ch === "X" ? "cave" : null;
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
        const action = nearest.to === "village" ? "leave" : "enter";
        showAreaPrompt(nearest.to, info, action);
      } else if (activeAreaKey() !== null) {
        hideAreaPrompt();
      }

      // SPACE to enter/leave area. In onUpdate (not onKeyPress) so the mobile
      // A-button patch in mobile-controls.ts also triggers it.
      if (
        !isDialogueOpen() &&
        !justClosedDialogue() &&
        k.isKeyPressed("space") &&
        activeAreaKey()
      ) {
        const key = activeAreaKey()!;
        hideAreaPrompt();
        closeDialogue();
        // When leaving back to village, tell village.ts so it spawns the
        // player just outside the wilderness path tile (P) instead of at
        // the "p" tile.
        if (key === "village") k.go("village", "wilderness");
        else k.go(key);
      }
    });

    WILDERNESS_NPCS.forEach((p) => spawnNpc(p.id, p.x, p.y));
  });
}
