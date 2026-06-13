import { k } from "../engine/kaplay";
import { getNpc, type NpcId } from "../content";
import {
  openDialogue,
  isDialogueOpen,
  justClosedDialogue,
  activeDialogueOwner,
  closeDialogue,
} from "../dialogue/box";
import { markNpcSpoken } from "../persistence";

const WALK_AWAY_THRESHOLD = 40; // px — dialogue auto-closes past this distance

export function spawnNpc(id: NpcId, x: number, y: number): void {
  const data = getNpc(id);

  // Pre-load the sprite if not already loaded. Treat missing sprite as a
  // soft failure — show a magenta square so the NPC is still interactable.
  let spriteName = `npc-${id}`;
  if (!k.getSprite(spriteName)) {
    try {
      k.loadSprite(spriteName, `/assets/characters/${data.sprite}`);
    } catch {
      spriteName = "missing-npc";
      if (!k.getSprite("missing-npc")) {
        // Build a tiny magenta sprite as fallback
        const canvas = document.createElement("canvas");
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext("2d")!;
        ctx.fillStyle = "#f0f";
        ctx.fillRect(0, 0, 16, 16);
        k.loadSprite("missing-npc", canvas.toDataURL());
      }
    }
  }

  const npc = k.add([
    k.sprite(spriteName),
    k.pos(x, y),
    k.area(),
    k.body({ isStatic: true }),
    k.anchor("top"),
    "npc",
    { id, name: data.name },
  ]);

  // Interaction prompt above NPC
  const prompt = k.add([
    k.text("!", { size: 8 }),
    k.pos(x + 4, y - 8),
    k.color(255, 215, 0),
    k.opacity(0),
  ]);

  k.onUpdate(() => {
    const player = k.get("player")[0];
    if (!player) return;
    const dist = player.pos.dist(npc.pos);
    prompt.opacity = dist < 24 && !isDialogueOpen() ? 1 : 0;

    if (
      dist < 24 &&
      (k.isKeyPressed("space") || k.isKeyPressed("e")) &&
      !isDialogueOpen() &&
      !justClosedDialogue()
    ) {
      openDialogue(data.name, data.greeting, () => markNpcSpoken(id), id);
    }

    // Auto-close: if THIS NPC owns the active dialogue and the player has
    // walked away, dismiss it. Only affects this NPC's own dialogue —
    // unrelated NPCs nearby don't close other conversations.
    if (activeDialogueOwner() === id && dist > WALK_AWAY_THRESHOLD) {
      closeDialogue();
    }
  });
}
