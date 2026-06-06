import { k } from "./engine/kaplay";
import { loadAssets } from "./engine/assets";
import { registerTitleScene } from "./scenes/title";
import { registerVillageScene } from "./scenes/village";
import { registerInteriorScenes } from "./scenes/interior";
import { registerCaveScene } from "./scenes/cave";
import { mountHud } from "./ui/hud";
import { mountMobileControls } from "./ui/mobile-controls";

loadAssets();
mountHud();
mountMobileControls();
registerTitleScene();
registerVillageScene();
registerInteriorScenes();
registerCaveScene();

k.go("title");
