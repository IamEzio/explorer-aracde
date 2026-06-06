import { k } from "./engine/kaplay";
import { loadAssets } from "./engine/assets";
import { registerTitleScene } from "./scenes/title";
import { registerVillageScene } from "./scenes/village";

loadAssets();
registerTitleScene();
registerVillageScene();

k.go("title");
