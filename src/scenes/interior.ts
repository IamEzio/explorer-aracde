import { k } from "../engine/kaplay";
import { spawnNpc } from "../npc/npc";
import { INTERIOR_NPCS } from "../npc/placements";
import { closeDialogue, isDialogueOpen, justClosedDialogue } from "../dialogue/box";
import { AREAS } from "../content";
import { showAreaPrompt, hideAreaPrompt, activeAreaKey } from "../ui/area-prompt";
import { setControlsDefault } from "../ui/controls-help";
import { hideHealthBars } from "../ui/health-bars";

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
      setControlsDefault();
      hideHealthBars();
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
          // Exit door is now a barrier — player can't walk through. SPACE near it leaves.
          "x": () => [
            k.sprite("tiny-dungeon", { frame: 60 }),
            k.area(),
            k.body({ isStatic: true }),
          ],
        },
      });

      // Player spawn in the middle of the room — far enough from both the
      // exit tile and any NPC at row 3 that a stray SPACE press (especially
      // a mobile tap) won't immediately leave or open a dialogue.
      const player = k.add([
        k.sprite("player", { anim: "idle-up" }),
        k.pos(6 * TILE, 4 * TILE),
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

        // Exit proximity — scan MAP directly
        let nearestExit: { dist: number } | null = null;
        const px = player.pos.x;
        const py = player.pos.y;
        for (let r = 0; r < INTERIOR_MAP.length; r++) {
          const row = INTERIOR_MAP[r];
          for (let c = 0; c < row.length; c++) {
            if (row[c] !== "x") continue;
            const dx = c * TILE - px;
            const dy = r * TILE - py;
            const dd = Math.sqrt(dx * dx + dy * dy);
            if (dd < 32 && (!nearestExit || dd < nearestExit.dist)) {
              nearestExit = { dist: dd };
            }
          }
        }
        if (nearestExit) {
          showAreaPrompt("village-exit", AREAS.village, "leave");
        } else if (activeAreaKey() === "village-exit") {
          hideAreaPrompt();
        }

        // SPACE to leave. Mobile A-button also triggers this via the
        // patched k.isKeyPressed in mobile-controls.ts.
        if (
          !isDialogueOpen() &&
          !justClosedDialogue() &&
          k.isKeyPressed("space") &&
          activeAreaKey() === "village-exit"
        ) {
          hideAreaPrompt();
          closeDialogue();
          // Pass the source scene name so village.ts can spawn the player
          // just outside the door they exited (instead of at the "p" tile).
          k.go("village", sceneName);
        }
      });

      INTERIOR_NPCS[sceneName].forEach((p) => spawnNpc(p.id, p.x, p.y));

      k.add([k.text(sceneName, { size: 8 }), k.pos(8, 8), k.fixed()]);
    });
  });
}
