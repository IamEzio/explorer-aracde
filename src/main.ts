import { k } from "./engine/kaplay";
import { loadAssets } from "./engine/assets";
import { registerTitleScene } from "./scenes/title";

loadAssets();
registerTitleScene();

k.scene("village", () => {
  k.add([k.text("Village placeholder", { size: 16 }), k.pos(20, 20)]);
});

k.go("title");
