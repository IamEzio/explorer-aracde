import { k } from "../engine/kaplay";
import { createPlayerCombat, PLAYER_MAX_HP } from "../combat/player";
import { createBoss, BOSS_MAX_HP } from "../combat/boss";
import { markBossDefeated, load } from "../persistence";
import { closeDialogue, isDialogueOpen, justClosedDialogue } from "../dialogue/box";
import { AREAS } from "../content";
import { showAreaPrompt, hideAreaPrompt, activeAreaKey } from "../ui/area-prompt";
import { showHealthBars, updateHealthBars, hideHealthBars } from "../ui/health-bars";
import { setControlsDungeon, setControlsDefault } from "../ui/controls-help";

const TILE = 16;
const ARENA = [
  "############",
  "#..........#",
  "#..........#",
  "#..........#",
  "#..........#",
  "#..........#",
  "#..........#",
  "#####xx#####",
];

export function registerCaveScene(): void {
  k.scene("cave", () => {
    if (load().bossDefeated) {
      // Boss already beaten — show reward signpost, no fight.
      hideHealthBars();
      setControlsDefault();
      k.add([k.text("The goblin won't come back. The shortcut is yours.", { size: 8 }), k.pos(20, 20)]);
      k.add([k.text("Press SPACE to claim", { size: 8 }), k.pos(20, 40)]);
      k.onKeyPress("space", () => { closeDialogue(); window.location.href = "/contact-secret"; });
      return;
    }

    // Switch the bottom-right help box to fight rules
    setControlsDungeon();

    k.addLevel(ARENA, {
      tileWidth: TILE, tileHeight: TILE,
      tiles: {
        "#": () => [k.sprite("tiny-dungeon", { frame: 5 }), k.area(), k.body({ isStatic: true })],
        ".": () => [k.sprite("tiny-dungeon", { frame: 0 })],
        // Exit is now a barrier — player can't walk through. SPACE near it leaves.
        "x": () => [k.sprite("tiny-dungeon", { frame: 60 }), k.area(), k.body({ isStatic: true })],
      },
    });

    const player = k.add([
      k.sprite("player", { anim: "idle-up" }),
      k.pos(2 * TILE, 6 * TILE),
      k.area({ shape: new k.Rect(k.vec2(0, 0), 12, 14) }),
      k.body(),
      k.anchor("top"),
      k.color(255, 255, 255), // for hit-flash tinting
      "player",
    ]);

    // Boss starts with a static body so the player can't walk through it
    // while it's resting. The body is removed during the charge phase so the
    // charging boss doesn't push the player around (and out of the arena).
    const boss = k.add([
      k.sprite("goblin"),
      k.pos(8 * TILE, 2 * TILE),
      k.area(),
      k.body({ isStatic: true }),
      k.anchor("top"),
      k.color(255, 255, 255), // for hit-flash tinting
      "boss",
    ]);

    let bossHasBody = true;
    const setBossSolid = (solid: boolean) => {
      if (solid === bossHasBody) return;
      if (solid) {
        // Nudge the boss away from the player before reattaching the body so
        // re-adding it doesn't snap-push the player off-arena if they're flush.
        if (player.pos.dist(boss.pos) < 18) {
          const away = boss.pos.sub(player.pos).unit().scale(10);
          boss.pos = boss.pos.add(away);
        }
        boss.use(k.body({ isStatic: true }));
      } else {
        boss.unuse("body");
      }
      bossHasBody = solid;
    };

    // Flash a sprite red briefly to signal a successful strike.
    const flashHit = (obj: typeof player | typeof boss) => {
      obj.color = k.rgb(255, 80, 80);
      k.wait(0.18, () => { obj.color = k.rgb(255, 255, 255); });
    };

    const playerCombat = createPlayerCombat();
    const bossAi = createBoss();

    // One hit per charge phase — boss freezes after landing it.
    let hitThisCharge = false;
    let prevBossState = bossAi.state();

    // Top-of-screen HP bars
    showHealthBars("Anshuman", PLAYER_MAX_HP, "Procrastination Goblin", BOSS_MAX_HP);

    // Boss state indicator (small text near the boss so you know when it's safe to attack)
    const stateText = k.add([
      k.text(`Boss: ${bossAi.state()}`, { size: 8 }),
      k.pos(8, 8), k.fixed(),
    ]);

    let facing: "up" | "down" | "left" | "right" = "up";
    const SPEED = 80;

    k.onUpdate(() => {
      // Movement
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

      // Exit proximity — scan ARENA directly. Cave exits back to wilderness.
      let nearestExit: { dist: number } | null = null;
      const px = player.pos.x;
      const py = player.pos.y;
      for (let r = 0; r < ARENA.length; r++) {
        const row = ARENA[r];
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
        showAreaPrompt("wilderness-exit", AREAS.wilderness, "leave");
      } else if (activeAreaKey() === "wilderness-exit") {
        hideAreaPrompt();
      }

      // SPACE on exit prompt leaves cave. Check this BEFORE the attack
      // handler so a SPACE near the exit doesn't also trigger an attack.
      if (
        !isDialogueOpen() &&
        !justClosedDialogue() &&
        k.isKeyPressed("space") &&
        activeAreaKey() === "wilderness-exit"
      ) {
        hideAreaPrompt();
        hideHealthBars();
        closeDialogue();
        k.go("wilderness", "from-cave");
        return;
      }

      // Advance boss AI
      bossAi.advance(k.dt() * 1000);

      // Reset the once-per-charge guard when the boss leaves charge phase
      const isCharging = bossAi.state() === "charge";
      if (prevBossState === "charge" && !isCharging) hitThisCharge = false;
      prevBossState = bossAi.state();

      // Boss is solid during rest (can't walk through) but body is
      // dropped during charge so it doesn't push the player around.
      setBossSolid(!isCharging);

      // Boss charges only while still allowed (haven't landed a hit yet this
      // charge). On contact: damage + freeze for the rest of this phase.
      if (isCharging && !hitThisCharge) {
        const toPlayer = player.pos.sub(boss.pos);
        if (toPlayer.len() > 14) {
          // Still closing — step toward the player
          boss.pos = boss.pos.add(toPlayer.unit().scale(40 * k.dt()));
        } else {
          // Contact made — apply damage once, then freeze
          playerCombat.takeHit();
          flashHit(player);
          k.shake(5);
          hitThisCharge = true;
        }
      }

      // Player attack (SPACE). Only lands while boss is resting (vulnerable).
      if (k.isKeyPressed("space") && playerCombat.canAttack()) {
        playerCombat.useAttack();
        if (player.pos.dist(boss.pos) < 20 && bossAi.vulnerable()) {
          bossAi.takeHit();
          flashHit(boss);
          k.shake(3);
        }
      }

      // Update HUD
      updateHealthBars(playerCombat.hp(), bossAi.hp());
      stateText.text = `Boss: ${bossAi.state()}`;

      // Defeat — go to village with a "fainted" notice instead of restarting the fight.
      if (!playerCombat.alive()) {
        hideHealthBars();
        setControlsDefault();
        closeDialogue();
        k.go("village", "fainted");
        return;
      }

      // Victory — persist and reload the cave scene so the reward branch shows.
      if (!bossAi.alive()) {
        markBossDefeated();
        hideHealthBars();
        setControlsDefault();
        closeDialogue();
        k.go("cave");
        return;
      }
    });
  });
}
