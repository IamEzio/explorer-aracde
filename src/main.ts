import { k } from "./engine/kaplay";
import { loadAssets } from "./engine/assets";
import { registerTitleScene } from "./scenes/title";
import { registerVillageScene } from "./scenes/village";
import { registerInteriorScenes } from "./scenes/interior";
import { registerCaveScene } from "./scenes/cave";
import { registerWildernessScene } from "./scenes/wilderness";
import { mountHud } from "./ui/hud";
import { mountMobileControls } from "./ui/mobile-controls";
import { mountControlsHelp } from "./ui/controls-help";

loadAssets();
mountHud();
mountControlsHelp();
mountMobileControls();
registerTitleScene();
registerVillageScene();
registerInteriorScenes();
registerCaveScene();
registerWildernessScene();

k.go("title");
