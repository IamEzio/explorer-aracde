import { k } from "../engine/kaplay";
import { createPlayerCombat } from "../combat/player";
import { createBoss } from "../combat/boss";
import { markBossDefeated, load } from "../persistence";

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
      // Boss already beaten — show reward signpost, no fight
      k.add([k.text("The goblin won't come back. The shortcut is yours.", { size: 8 }), k.pos(20, 20)]);
      k.add([k.text("Press SPACE to claim", { size: 8 }), k.pos(20, 40)]);
      k.onKeyPress("space", () => { window.location.href = "/contact-secret"; });
      return;
    }

    k.addLevel(ARENA, {
      tileWidth: TILE, tileHeight: TILE,
      tiles: {
        "#": () => [k.sprite("tiny-dungeon", { frame: 5 }), k.area(), k.body({ isStatic: true })],
        ".": () => [k.sprite("tiny-dungeon", { frame: 0 })],
        "x": () => [k.sprite("tiny-dungeon", { frame: 60 }), k.area(), "exit"],
      },
    });

    const player = k.add([
      k.sprite("player", { anim: "idle-up" }),
      k.pos(2 * TILE, 6 * TILE),
      k.area({ shape: new k.Rect(k.vec2(0, 0), 12, 14) }),
      k.body(), k.anchor("top"), "player",
    ]);

    const boss = k.add([
      k.sprite("goblin"),
      k.pos(8 * TILE, 2 * TILE),
      k.area(),
      k.body({ isStatic: true }),
      k.anchor("top"),
      "boss",
    ]);

    const playerCombat = createPlayerCombat();
    const bossAi = createBoss();

    const hpText = k.add([
      k.text(`HP: ${playerCombat.hp()}  Boss: ${bossAi.hp()}`, { size: 8 }),
      k.pos(8, 8), k.fixed(),
    ]);
    const stateText = k.add([
      k.text(`Boss: ${bossAi.state()}`, { size: 8 }),
      k.pos(8, 20), k.fixed(),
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

      // Advance boss AI
      bossAi.advance(k.dt() * 1000);

      // Boss charge: move toward player
      if (bossAi.state() === "charge") {
        const toPlayer = player.pos.sub(boss.pos);
        if (toPlayer.len() > 4) boss.pos = boss.pos.add(toPlayer.unit().scale(40 * k.dt()));
      }

      // Boss contact damages player
      if (player.pos.dist(boss.pos) < 14) playerCombat.takeHit();

      // Player attack (SPACE)
      if (k.isKeyPressed("space") && playerCombat.canAttack()) {
        playerCombat.useAttack();
        if (player.pos.dist(boss.pos) < 20 && bossAi.vulnerable()) bossAi.takeHit();
      }

      // Update HUD
      hpText.text = `HP: ${playerCombat.hp()}  Boss: ${bossAi.hp()}`;
      stateText.text = `Boss: ${bossAi.state()}`;

      // Death/Victory
      if (!playerCombat.alive()) k.go("cave");        // respawn
      if (!bossAi.alive()) {
        markBossDefeated();
        k.go("cave");
      }
    });

    player.onCollide("exit", () => k.go("village"));
  });
}
