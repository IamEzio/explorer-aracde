import { k } from "../engine/kaplay";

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
    k.onKeyPress("space", () => k.go("village"));
  });
}
