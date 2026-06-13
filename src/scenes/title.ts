import { k } from "../engine/kaplay";
import { closeDialogue } from "../dialogue/box";

export function registerTitleScene(): void {
  k.scene("title", () => {
    k.add([
      k.text("Anshuman's World", { size: 24 }),
      k.pos(k.center().x, k.center().y - 30),
      k.anchor("center"),
    ]);
    k.add([
      k.text("Press SPACE to begin", { size: 10 }),
      k.pos(k.center().x, k.center().y + 10),
      k.anchor("center"),
    ]);
    k.onKeyPress("space", () => { closeDialogue(); k.go("village"); });

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      // Future: add subtle title animation here.
      // For now, simply documenting that the guard exists.
    }
  });
}
